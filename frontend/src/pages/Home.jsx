import { Link } from "react-router-dom";
import "../styles/Home.css";

function Home() {
  return (
    <main>
      <section className="home-hero">
        <div className="home-hero-inner">
          <div className="home-intro">
            <h1>Connecting vendors with reliable suppliers</h1>
            <p>Discover wholesale products, connect with suppliers, and manage your business purchases in one place.</p>
            <div className="home-actions">
              <Link className="home-button home-button-primary" to="/vendor-register">
                Register as a vendor
              </Link>
              <Link className="home-button" to="/supplier-register">
                Join as a supplier
              </Link>
            </div>
          </div>
          <img
            className="home-photo"
            src="/warehouse.jpg"
            alt="Warehouse worker in a safety vest holding a clipboard beside stacked cartons"
            width="1535"
            height="1024"
            fetchPriority="high"
          />
        </div>
      </section>

      <section className="home-section" id="about" aria-labelledby="benefits-title">
        <h2 id="benefits-title">Why Vendor Supplier Connect?</h2>
        <div className="home-features">
          <article>
            <h3>Verified suppliers</h3>
            <p>Browse products from suppliers approved by the platform.</p>
          </article>
          <article>
            <h3>Bulk purchasing</h3>
            <p>Compare wholesale prices and minimum order quantities.</p>
          </article>
          <article>
            <h3>Order management</h3>
            <p>Check the status of your purchases and manage incoming orders.</p>
          </article>
        </div>
      </section>

      <section className="home-section home-process" aria-labelledby="process-title">
        <h2 id="process-title">How it works</h2>
        <ol className="home-steps">
          <li><h3>Create an account</h3><p>Sign up as a vendor or supplier.</p></li>
          <li><h3>Browse or list products</h3><p>Vendors shop wholesale. Suppliers add products to the marketplace.</p></li>
          <li><h3>Manage orders</h3><p>Vendors place orders and suppliers update their status.</p></li>
        </ol>
      </section>
    </main>
  );
}

export default Home;
