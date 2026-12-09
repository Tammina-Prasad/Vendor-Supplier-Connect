import { useState, useEffect }
from "react";

import {

 getAllProducts,
 semanticSearch

}
from "../services/productService";

import {

 addToCart,
 removeFromCart,
 getCart

}
from "../services/cartService";

import "../styles/products.css";

function Products(){

 const [products,
 setProducts] =
 useState([]);

 const [search,
 setSearch] =
 useState("");

 const [cartItems,
 setCartItems] =
 useState([]);

 useEffect(()=>{

  loadProducts();

  loadCart();

 },[]);

 const loadProducts =
 async()=>{

  const response =
  await getAllProducts();

  setProducts(
   response.data
  );

 };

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

   setCartItems(
    response.data
   );

  }
  catch(err){

   console.log(err);

  }

 };

 const [searchError, setSearchError] = useState("");

 async function handleSearch() {
  setSearchError("");
  try {
   const { data } = await semanticSearch(search);
   setProducts(data);
  } catch (error) {
   setSearchError(error.response?.data?.message || "Could not search products. Please try again.");
  }
 }
 const isVendor = localStorage.getItem("role") === "VENDOR";
 const [quantities, setQuantities] = useState({});
 const [cartError, setCartError] = useState("");
 const [busy, setBusy] = useState(false);
 const cartQuantity = id => cartItems.find(item => item.product_id === id)?.quantity ?? 0;

 async function changeCart(action) {
  setBusy(true);
  setCartError("");
  try {
   await action(localStorage.getItem("token"));
   await loadCart();
  } catch (error) {
   setCartError(error.response?.data?.message || "Could not update the cart.");
  } finally {
   setBusy(false);
  }
 }

 function handleAdd(product) {
  const minimum = Math.max(1, product.minimum_order_quantity);
  const quantity = Number(quantities[product.id] ?? minimum);
  if (!Number.isInteger(quantity) || quantity < minimum || quantity > product.stock) {
   setCartError(`Choose a quantity from ${minimum} to ${product.stock} for ${product.name}.`);
   return;
  }
  return changeCart(token => addToCart({ productId: product.id, quantity }, token));
 }

 function handleRemove(id) {
  return changeCart(token => removeFromCart(id, token));
 }

 return(

  <div
   className=
   "market-page"
  >

   <div
    className=
    "market-header"
   >

    <h1>

     Marketplace

    </h1>

    <div
     className=
     "search-bar"
    >

     <input
      aria-label="Search products"

      value={search}

      placeholder=
      "Search products..."

      onChange={(e)=>

       setSearch(
        e.target.value
       )

      }

     />

     <button
      onClick={
       handleSearch
      }
     >

      Search

     </button>

     <button
      onClick={
       loadProducts
      }
     >

      Reset

     </button>

    </div>

   </div>

   {searchError && <p role="alert">{searchError}</p>}
   {cartError && <p role="alert">{cartError}</p>}
   <div
    className=
    "market-grid"
   >

    {

     products.map(
      product=>(

       <div
        key={product.id}
        className=
        "market-card"
       >

        <img

         src={
          `http://localhost:5000${product.image_url}`
         }

         alt={
          product.name
         }

        />

        <div
         className=
         "market-content"
        >

         <h3>

          {product.name}

         </h3>

         <p>

          Supplier:
          {" "}
          {
           product.company_name
          }

         </p>
          <p>

          
          {product.description}
          

         </p>

         <p>

          ₹
          {product.price}
          /
          {product.unit}

         </p>

         <p>

          Stock:
          {" "}
          {product.stock}
          {" "}
          {product.unit}

         </p>

         <p>

          MOQ:
          {" "}
          {
           product.minimum_order_quantity
          }
          {" "}
          {product.unit}

         </p>

         {isVendor && (
          cartQuantity(product.id) > 0 ? (
           <div className="market-cart-controls">
            <p role="status">In cart: {cartQuantity(product.id)}</p>
            <button className="remove-btn" disabled={busy} onClick={() => handleRemove(product.id)}>
             Remove from cart
            </button>
           </div>
          ) : (
           <div className="market-cart-controls">
            <label>
             Quantity
             <input
              aria-label={`Quantity for ${product.name}`}
              type="number"
              min={Math.max(1, product.minimum_order_quantity)}
              max={product.stock}
              value={quantities[product.id] ?? Math.max(1, product.minimum_order_quantity)}
              onChange={(event) => setQuantities({ ...quantities, [product.id]: event.target.value })}
             />
            </label>
            <button
             className="add-btn"
             disabled={busy || product.stock < Math.max(1, product.minimum_order_quantity)}
             onClick={() => handleAdd(product)}
            >
             Add to cart
            </button>
           </div>
          )
         )}

        </div>

       </div>

      )
     )

    }

   </div>

  </div>

 );

}

export default Products;