import { useEffect, useState }
from "react";

import {
 getMyOrders
}
from "../services/orderService";

import "../styles/MyOrders.css";

function MyOrders(){

 const [orders,
 setOrders] =
 useState([]);

 useEffect(()=>{

  loadOrders();

 },[]);

 const loadOrders =
 async()=>{

  try{

   const token =
   localStorage.getItem(
    "token"
   );

   const response =
   await getMyOrders(
    token
   );

   setOrders(
    response.data
   );

  }
  catch(err){

   console.log(err);

  }

 };

 const getStatusClass =
 (status)=>{

  if(
   status ===
   "ACCEPTED"
  ){
   return "accepted";
  }

  if(
   status ===
   "REJECTED"
  ){
   return "rejected";
  }

  return "pending";

 };

 return(

  <div
   className=
   "orders-page"
  >

   <div
    className=
    "orders-header"
   >

    <h1>

     My Orders

    </h1>

   </div>

   {
    orders.length === 0 &&

    <div
     className=
     "empty-orders"
    >

     No Orders Found

    </div>
   }

   {
    orders.map(
     order=>(

      <div
       key={order.id}
       className=
       "order-card"
      >

       <div
        className=
        "order-top"
       >

        <div>

         <h3>

          Order #

          {
           order.id
           .slice(0,8)
          }

         </h3>

         <p>

          Supplier

         </p>

         <strong>

          {
           order.company_name
          }

         </strong>

         <p
          style={{
           marginTop:"10px"
          }}
         >

          Total Amount

         </p>

         <h2>

          ₹

          {
           order.total_amount
          }

         </h2>
                {order.delivery_address && (
                  <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                    <strong>Delivery address</strong><br />{order.delivery_address}
                  </p>
                )}
         {order.payment_method === "COD" && <p>Cash on Delivery · Payment due</p>}
         {order.payment_method === "RAZORPAY_TEST" && <p>Razorpay · Test payment confirmed</p>}

        </div>

        <div>

         <span

          className={

           `status-badge ${getStatusClass(
            order.status
           )}`

          }

         >

          {
           order.status
          }

         </span>

        </div>

       </div>

       <div
        className=
        "order-bottom"
       >

        <div>

         <p>

          Ordered On

         </p>

         <strong>

          {
           new Date(
            order.created_at
           )
           .toLocaleDateString()
          }

         </strong>

        </div>

       </div>

      </div>

     )
    )
   }

  </div>

 );

}

export default MyOrders;