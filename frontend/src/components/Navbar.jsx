import { useEffect, useState } from "react";
import { getCart } from "../services/cartService";
import { Link } from "react-router-dom";

function Navbar() {

   

    const token =
localStorage.getItem(
    "token"
);

const role =
localStorage.getItem(
    "role"
);

const [cartCount, setCartCount] = useState(0);
useEffect(() => {
  if (!token || role !== "VENDOR") return;
  let active = true;
  let request = 0;
  async function refreshCart() {
    const current = ++request;
    try {
      const { data } = await getCart(token);
      if (active && current === request) {
        setCartCount(data.reduce((sum, item) => sum + item.quantity, 0));
      }
    } catch {
      if (active && current === request) setCartCount(0);
    }
  }

  refreshCart();
  window.addEventListener("cart:changed", refreshCart);
  return () => {
    active = false;
    window.removeEventListener("cart:changed", refreshCart);
  };
}, [token, role]);

const homeLink = "/";



    const logout = () => {

        localStorage.removeItem(
            "token"
        );

        localStorage.removeItem(
            "role"
        );

        window.location.href =
        "/";

    };

    return (

        <nav className="navbar">

            <div className="logo">

              <Link to={homeLink}>
 Vendor Supplier Connect
</Link>  

            </div>

            <div className="nav-links">

                {
                    !token &&
                    <>
                        <Link to="/">Home</Link>
                        <a href="/#about">About</a>
                        <Link to="/login">Login</Link>
                    </>
                }
{
 token &&
 role === "VENDOR" &&
 <>
  <Link
   to="/vendor-dashboard"
  >
   Dashboard
  </Link>

  <Link
   to="/products"
  >
   Browse Products
  </Link>

  <Link
   to="/cart"
  >
   Cart ({cartCount})
  </Link>

  <Link
   to="/my-orders"
  >
   Orders
  </Link>

 

  
 </>
}

                {
                    token &&
                    role === "SUPPLIER" &&
                    <>
                        <Link to="/supplier-dashboard">
                            Dashboard
                        </Link>

                        <Link to="/create-product">
                            Add Product
                        </Link>

                        <Link to="/my-products">
                            My Products
                        </Link>

                        <Link to="/supplier-orders">
                            Orders
                        </Link>

                        
                    </>
                }

                {
                    token &&
                    role === "ADMIN" &&
                    <>
                        
                    </>
                }

                {
                    token &&
                    <button
                        className="logout-btn"
                        onClick={logout}
                    >
                        Logout
                    </button>
                }

            </div>

        </nav>

    );

}

export default Navbar;