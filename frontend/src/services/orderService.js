import axios from "axios";

const BASE_URL =
"http://localhost:5000/api/orders";

export const placeOrder = async (token, paymentMethod, payment, deliveryAddress) => {
  const response = await axios.post(BASE_URL, { paymentMethod, payment, deliveryAddress }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  window.dispatchEvent(new Event("cart:changed"));
  return response;
};

export const startTestPayment = token => axios.post(`${BASE_URL}/payment/test`, {}, {
  headers: { Authorization: `Bearer ${token}` }
});

let checkoutScript;

export async function openTestCheckout({ key, orderId, amount, currency }) {
  if (!window.Razorpay) {
    checkoutScript ??= new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        checkoutScript = undefined;
        reject(new Error("Could not load Razorpay checkout."));
      };
      document.head.append(script);
    });
    await checkoutScript;
  }

  return new Promise(resolve => {
    const checkout = new window.Razorpay({
      key,
      order_id: orderId,
      amount,
      currency,
      name: "Vendor Supplier Connect",
      description: "Test payment. No real charge.",
      handler: resolve,
      modal: { ondismiss: () => resolve(null) }
    });
    checkout.open();
  });
}
export const getMyOrders = (token) => {
  return axios.get(
    `${BASE_URL}/my-orders`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
};

export const getSupplierOrders = (token) => {
  return axios.get(
    `${BASE_URL}/supplier`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
};

export const acceptOrder = (id, token) => {
  return axios.put(
    `${BASE_URL}/${id}/accept`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
};

export const rejectOrder = (id, token) => {
  return axios.put(
    `${BASE_URL}/${id}/reject`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
};
