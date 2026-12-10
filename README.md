# Vendor Supplier Connect

[Try the live demo on Render](https://vendor-supplier-connect.onrender.com/)

## Problem

Small vendors often have to contact several suppliers to check prices, stock, and minimum order quantities. Suppliers also need a way to keep track of incoming orders.

## Solution

I built a marketplace where verified suppliers list wholesale products and vendors can compare them, choose a quantity, and order with Cash on Delivery. Suppliers can accept orders from their dashboard, and the app then updates the available stock.

The live demo uses keyword search. The local AI service adds search by meaning and can draft product descriptions.

## Tech stack

- **Frontend** — React and Vite
- **Backend** — Node.js, Express, and JWT authentication
- **Database** — PostgreSQL on Neon
- **Local AI service** — Python, FastAPI, Sentence Transformers (MiniLM), and Groq
- **Hosting** — Render
