# Vendor Supplier Connect

I built this project around a simple idea: give vendors one place to find wholesale products and order from verified suppliers.

Suppliers list products with a price, available stock, and a minimum order quantity. Vendors can browse the catalog, choose quantities, and place a Cash on Delivery order with a delivery address. When a supplier accepts an order, the app updates the available stock.

I also added search by meaning. For example, searching for **office stationery** can find a listing named **A4 sheet**. Suppliers can use Groq to draft a product description from the Add Product page.

## Tech stack

- **Frontend** — React and Vite
- **Backend** — Node.js, Express, PostgreSQL, and JWT authentication
- **AI service** — Python, FastAPI, Sentence Transformers (MiniLM), and Groq

## Run it locally

1. Create a PostgreSQL database. From the repo root, run the schema and starter categories in this order.

   ```sh
   psql -d vendor_supplier_connect -f backend/src/schemas
   psql -d vendor_supplier_connect -f backend/src/seedCategories.sql
   ```

2. In `backend/`, copy `.env.example` to `.env`, fill in the database settings and `JWT_SECRET`, then run `npm ci` and `npm start`. The API runs on port 5000 by default.
3. In a second terminal, open `frontend/`, run `npm ci` and `npm run dev`, then open the URL Vite prints.

## Optional AI and payment setup

- **Semantic search** — In `ai_service/`, install `requirements.txt` in a Python virtual environment and run `python -m uvicorn main:app --port 8000`. Run `npm run index:products` from `backend/` to index existing listings. The app can still search by keyword when the AI service is offline.
- **Description drafts** — Copy `ai_service/.env.example` to `ai_service/.env` and add your `GROQ_API_KEY`.
- **Checkout** — Cash on Delivery works without payment credentials. The optional Razorpay checkout uses Test Mode keys.
