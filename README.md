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

## Deploy on Vercel

Import the repository root as a Vercel Services project. Connect a fresh PostgreSQL database using `DATABASE_URL`, then apply `backend/src/schemas` and `backend/src/seedCategories.sql` in that order. Set `JWT_SECRET` in the project settings.

Connect a public Vercel Blob store so suppliers can upload product photos. Vercel injects `BLOB_READ_WRITE_TOKEN`. The app accepts JPG, PNG, and WebP images up to 4 MB. Use a fresh demo database to keep local accounts and orders separate.

The frontend and API share one domain. The backend reaches the private AI container through the `AI_SERVICE_URL` binding in `vercel.json`. Vercel supplies that value automatically. Add `GROQ_API_KEY` in the project settings to enable description drafts.

## Free Render demo

Create a fresh Neon Free database and connect this repository as a Render Blueprint. Enter the Neon connection string as `DATABASE_URL` in Render. The Blueprint uses a single Free web service for React and Express. On first launch it initializes the database and adds the starter categories. PostgreSQL also stores uploaded product photos for this demo.

The Render demo uses Cash on Delivery and keyword search. Run the separate Python service locally for semantic search and description drafts.
