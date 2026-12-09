import { useNavigate } from "react-router-dom";
import { useState, useEffect }
from "react";

import {

 getCart,
 updateCartItem,
 removeFromCart


}
from "../services/cartService";

import {

 placeOrder, startTestPayment, openTestCheckout

}
from "../services/orderService";

import "../styles/cart.css";

function Cart(){

 const [items,
 setItems] =
 useState([]);

 useEffect(()=>{

  loadCart();

 },[]);

 const loadCart =
 async()=>{

  try{

   const token =
   localStorage.getItem(
    "token"
   );

   const response =
   await getCart(
    token
   );

   setItems(
    response.data
   );

  }
  catch(err){

   console.log(err);

  }

 };

const handleQuantity =
async(
 productId,
 quantity
)=>{

 if(quantity < 1){

  return;

 }

 try{

  const token =
  localStorage.getItem(
   "token"
  );

  await updateCartItem(

   productId,

   quantity,

   token

  );

  setItems(

   prev=>

   prev.map(item=>

    item.product_id ===
    productId

    ?

    {
     ...item,
     quantity
    }

    :

    item

   )

  );

 }
 catch(err){

  console.log(err);

 }

};
const handleRemove =
async(productId)=>{

 try{

  const token =
  localStorage.getItem(
   "token"
  );

  await removeFromCart(

   productId,

   token

  );

  setItems(

   prev=>

   prev.filter(
    item=>

    item.product_id !==
    productId
   )

  );

 }
 catch(err){

  console.log(err);

 }

};
 const [paymentMethod, setPaymentMethod] = useState("");
 const [deliveryAddress, setDeliveryAddress] = useState("");
 const [checkoutMessage, setCheckoutMessage] = useState("");
 const [completedPayment, setCompletedPayment] = useState(null);
 const [busy, setBusy] = useState(false);
 const navigate = useNavigate();

 async function handleCheckout() {
  if (!paymentMethod || busy) return;
  const address = deliveryAddress.trim();
  if (address.length < 10 || address.length > 500) {
   setCheckoutMessage("Enter the full delivery address, including the house or shop number, street, city, and PIN code.");
   return;
  }
  setBusy(true);
  setCheckoutMessage("");
  try {
   const token = localStorage.getItem("token");
   let payment = completedPayment;
   if (paymentMethod === "RAZORPAY_TEST" && !payment) {
    const { data } = await startTestPayment(token);
    payment = await openTestCheckout(data);
    if (!payment) {
     setCheckoutMessage("Test checkout cancelled. Your cart is still available.");
     return;
    }
    setCompletedPayment(payment);
   }
   await placeOrder(token, paymentMethod, payment, address);
   navigate("/my-orders");
  } catch (error) {
   setCheckoutMessage(error.response?.data?.message || error.message || "Checkout failed.");
  } finally {
   setBusy(false);
  }
 }

 const totalAmount =
 items.reduce(

  (sum,item)=>

   sum +

   (
    item.price *
    item.quantity
   ),

  0

 );

 return(

  <div
   className=
   "cart-page"
  >

   <div
    className=
    "cart-header"
   >

    <h1>

     My Cart

    </h1>

   </div>

   {

    items.length === 0 &&

    <div
     className=
     "empty-cart"
    >

     Cart Empty

    </div>

   }

   {

    items.map(
     item=>(

      <div
       key={
        item.product_id
       }
       className=
       "cart-card"
      >

       <img

        src={
         `http://localhost:5000${item.image_url}`
        }

        alt={
         item.product_name
        }

        className=
        "cart-image"

       />

       <div
        className=
        "cart-details"
       >

        <h3>

         {
          item.product_name
         }

        </h3>
        <p>

 Supplier :

 <strong>

  {
   item.company_name
  }

 </strong>

</p>

        <p>

         ₹
         {item.price}
         /
         {item.unit}

        </p>

        <p>

         MOQ :
         {
          item.minimum_order_quantity
         }
         {" "}
         {
          item.unit
         }

        </p>

        <div
         className=
         "qty-section"
        >

         <button
          aria-label={`Decrease quantity for ${item.product_name}`}
          disabled={busy || Boolean(completedPayment) || item.quantity <= Math.max(1, item.minimum_order_quantity)}

          onClick={()=>

           handleQuantity(

            item.product_id,

            item.quantity - 1

           )

          }

         >

          -

         </button>

         <span>

          {
           item.quantity
          }

         </span>

         <button
          aria-label={`Increase quantity for ${item.product_name}`}
          disabled={busy || Boolean(completedPayment) || item.quantity >= item.stock}

          onClick={()=>

           handleQuantity(

            item.product_id,

            item.quantity + 1

           )

          }

         >

          +

         </button>

        </div>

       </div>

       <div
        className=
        "cart-right"
       >

        <h3>

         ₹

         {

          item.price *

          item.quantity

         }

        </h3>

        <button
         disabled={busy || Boolean(completedPayment)}

         className=
         "remove-btn"

         onClick={()=>

          handleRemove(
           item.product_id
          )

         }

        >

         Remove

        </button>

       </div>

      </div>

     )
    )

   }

   {

    items.length > 0 &&

    <div
     className=
     "checkout-box"
    >

     <h2>

      Total:
      ₹{totalAmount.toFixed(2)}

     </h2>

     <p>{items.reduce((sum, item) => sum + item.quantity, 0)} units in cart</p>
     <fieldset className="payment-options" disabled={busy || Boolean(completedPayment)}>
      <legend>Choose a payment method</legend>
      <label><input type="radio" name="payment" checked={paymentMethod === "COD"} onChange={() => setPaymentMethod("COD")} /> Cash on Delivery</label>
      <label><input type="radio" name="payment" checked={paymentMethod === "RAZORPAY_TEST"} onChange={() => setPaymentMethod("RAZORPAY_TEST")} /> Razorpay Test Mode</label>
     </fieldset>
     {paymentMethod && (
      <label className="delivery-address">
       Delivery address
       <textarea
        value={deliveryAddress}
        onChange={event => setDeliveryAddress(event.target.value)}
        aria-describedby="delivery-address-hint"
        rows={3}
        required
        minLength={10}
        maxLength={500}
        disabled={busy || Boolean(completedPayment)}
       />
       <small id="delivery-address-hint">Include the house or shop number, street, city, state, and PIN code.</small>
      </label>
     )}
     {checkoutMessage && <p role="alert">{checkoutMessage}</p>}
     <button className="checkout-btn" disabled={!paymentMethod || busy} onClick={handleCheckout}>
      {busy ? "Processing…" : completedPayment ? "Verify test payment" : paymentMethod === "RAZORPAY_TEST" ? "Continue to test payment" : "Confirm order"}
     </button>

    </div>

   }

  </div>

 );

}

export default Cart;