const { createHmac, timingSafeEqual } = require("node:crypto");
const Razorpay = require("razorpay");
const db = require("../config/db");
const CartItem = require("../models/cartItemModel");
const Order = require("../models/orderModel");
const OrderItem = require("../models/orderItemModel");

async function readCart(client, vendorId, lock = false) {
    const { rows: [cart] } = await client.query(
        "SELECT id FROM carts WHERE vendor_id = $1" + (lock ? " FOR UPDATE" : ""),
        [vendorId]
    );
    const items = cart ? await CartItem.getItems(cart.id, client, lock) : [];
    if (!items.length) throw Object.assign(new Error("Cart is empty."), { status: 400 });
    for (const item of items) {
        if (!item.is_active) {
            throw Object.assign(new Error(`${item.product_name} is no longer available. Remove it from your cart.`), { status: 400 });
        }
        if (item.quantity < item.minimum_order_quantity || item.quantity > item.stock) {
            throw Object.assign(new Error(`${item.product_name}: choose a quantity between ${item.minimum_order_quantity} and ${item.stock}.`), { status: 400 });
        }
    }
    return { cart, items };
}

function snapshot(items) {
    return items.map(({ id, product_id, quantity, price }) => [id, product_id, quantity, String(price)]);
}

function linePaise(item) {
    return Math.round(Number(item.price) * 100) * item.quantity;
}

function testGateway() {
    const { RAZORPAY_KEY_ID: keyId, RAZORPAY_KEY_SECRET: secret } = process.env;
    if (!keyId?.startsWith("rzp_test_") || !secret) {
        throw Object.assign(new Error("Online checkout needs Razorpay Test Mode keys. Cash on Delivery is available."), { status: 503 });
    }
    return { keyId, secret, gateway: new Razorpay({ key_id: keyId, key_secret: secret }) };
}

function sendError(res, error) {
    if (!error.status) console.error("Checkout failed:", error.message);
    return res.status(error.status || 500).json({
        message: error.status ? error.message : "Checkout could not be completed. Please try again."
    });
}

async function startTestPayment(req, res) {
    try {
        const { keyId, gateway } = testGateway();
        const { items } = await readCart(db, req.vendor.id);
        const amount = items.reduce((sum, item) => sum + linePaise(item), 0);
        if (!Number.isSafeInteger(amount) || amount < 100) {
            return res.status(400).json({ message: "Online test checkout requires an order total of at least ₹1." });
        }
        const order = await gateway.orders.create({ amount, currency: "INR" });
        await db.query(
            "INSERT INTO checkout_payments (provider_order_id, vendor_id, cart_snapshot, amount_paise) VALUES ($1, $2, $3, $4)",
            [order.id, req.vendor.id, JSON.stringify(snapshot(items)), amount]
        );
        return res.status(201).json({ key: keyId, orderId: order.id, amount, currency: "INR" });
    } catch (error) {
        return sendError(res, error);
    }
}

async function verifyTestPayment(payment, vendorId) {
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = payment || {};
    if (typeof orderId !== "string" || typeof paymentId !== "string" ||
        typeof signature !== "string" || !/^[a-f0-9]{64}$/i.test(signature)) {
        throw Object.assign(new Error("Payment details are incomplete."), { status: 400 });
    }
    const { rows: [attempt] } = await db.query(
        "SELECT * FROM checkout_payments WHERE provider_order_id = $1 AND vendor_id = $2",
        [orderId, vendorId]
    );
    if (!attempt) throw Object.assign(new Error("Payment does not belong to this checkout."), { status: 400 });
    const { secret, gateway } = testGateway();
    const expected = createHmac("sha256", secret).update(`${attempt.provider_order_id}|${paymentId}`).digest();
    if (!timingSafeEqual(expected, Buffer.from(signature, "hex"))) {
        throw Object.assign(new Error("Payment signature could not be verified."), { status: 400 });
    }
    if (!attempt.completed_orders) {
        const paid = await gateway.payments.fetch(paymentId);
        if (paid.order_id !== orderId || paid.status !== "captured" ||
            Number(paid.amount) !== Number(attempt.amount_paise) || paid.currency !== "INR") {
            throw Object.assign(new Error("Test payment has not been captured for this order."), { status: 409 });
        }
    }
    return orderId;
}

async function placeOrder(req, res) {
    const { paymentMethod = "COD", payment } = req.body || {};
    if (paymentMethod !== "COD" && paymentMethod !== "RAZORPAY_TEST") {
        return res.status(400).json({ message: "Choose a supported payment method." });
    }

    const deliveryAddress = typeof req.body?.deliveryAddress === "string"
        ? req.body.deliveryAddress.trim()
        : "";
    if (deliveryAddress.length < 10 || deliveryAddress.length > 500) {
        return res.status(400).json({ message: "Enter a delivery address between 10 and 500 characters." });
    }

    let client;
    try {
        const orderId = paymentMethod === "RAZORPAY_TEST"
            ? await verifyTestPayment(payment, req.vendor.id)
            : null;

        client = await db.connect();
        await client.query("BEGIN");
        if (orderId) {
            const { rows: [attempt] } = await client.query(
                "SELECT * FROM checkout_payments WHERE provider_order_id = $1 AND vendor_id = $2 FOR UPDATE",
                [orderId, req.vendor.id]
            );
            if (attempt.completed_orders) {
                await client.query("COMMIT");
                return res.json({ orders: attempt.completed_orders });
            }
        }

        const { cart, items } = await readCart(client, req.vendor.id, true);
        if (orderId) {
            const { rows: [attempt] } = await client.query(
                "SELECT cart_snapshot FROM checkout_payments WHERE provider_order_id = $1", [orderId]
            );
            if (JSON.stringify(attempt.cart_snapshot) !== JSON.stringify(snapshot(items))) {
                throw Object.assign(new Error("The cart changed during checkout. Review it before placing an order."), { status: 409 });
            }
        }

        const orders = [];
        const bySupplier = Map.groupBy(items, item => item.supplier_id);
        for (const [supplierId, supplierItems] of bySupplier) {
            const totalPaise = supplierItems.reduce((sum, item) => sum + linePaise(item), 0);
            const order = await Order.createOrder(req.vendor.id, supplierId, totalPaise / 100, client, {
                method: paymentMethod,
                status: orderId ? "TEST_PAID" : "PENDING",
                deliveryAddress
            });
            for (const item of supplierItems) {
                await OrderItem.createOrderItem(order.id, item.product_id, item.quantity, item.price, linePaise(item) / 100, client);
                await CartItem.removeItem(cart.id, item.product_id, client);
            }
            orders.push(order);
        }

        if (orderId) {
            await client.query(
                "UPDATE checkout_payments SET completed_orders = $1 WHERE provider_order_id = $2",
                [JSON.stringify(orders), orderId]
            );
        }
        await client.query("COMMIT");
        return res.status(201).json({ message: "Orders placed successfully", orders });
    } catch (error) {
        if (client) await client.query("ROLLBACK");
        return sendError(res, error);
    } finally {
        client?.release();
    }
}

module.exports = { placeOrder, startTestPayment };
