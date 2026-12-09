# Vendor Supplier Connect

Vendor Supplier Connect is a B2B marketplace for wholesale orders. Approved suppliers publish products, vendors choose quantities and check out with Cash on Delivery, and suppliers accept incoming orders. Acceptance updates available stock.

## Project structure

- `frontend/` uses React, Vite and React Router.
- `backend/` uses Node.js, Express, PostgreSQL, JWT and bcrypt.
- `ai_service/` uses FastAPI, Sentence Transformers and Groq.

## Run locally

1. Create an empty PostgreSQL database. Apply `backend/src/schemas` and then `backend/src/seedCategories.sql` using `psql -d YOUR_DATABASE -f PATH_TO_FILE`. For a database initialized with the earlier schema, use the additive `backend/src/checkoutSchema.sql` migration for the checkout fields.
2. Copy `backend/.env.example` to `backend/.env` and provide the database settings and a strong `JWT_SECRET`. In `backend/`, run `npm ci` and `npm start`.
3. In `frontend/`, run `npm ci` and `npm run dev`. Open the URL printed by Vite. The frontend expects the API at `http://localhost:5000`.
4. To use the AI features, install `ai_service/requirements.txt` in a Python virtual environment. In `ai_service/`, run `python -m uvicorn main:app --host 127.0.0.1 --port 8000`. The first embedding request downloads the MiniLM model. Run `npm run index:products` from `backend/` to index existing products.

AI descriptions are optional. Copy `ai_service/.env.example` to `ai_service/.env` and set `GROQ_API_KEY` to enable them. MiniLM semantic search works without a Groq key. Search falls back to keywords when the AI service is unavailable.

Cash on Delivery works without payment credentials. Razorpay checkout is for Test Mode and requires test keys in `backend/.env`.
