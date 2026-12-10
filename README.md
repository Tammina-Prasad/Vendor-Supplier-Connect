# Vendor Supplier Connect

[Open the live Render demo](https://vendor-supplier-connect.onrender.com/)

## Deploy on Render

1. Create a PostgreSQL project on the Neon Free plan. In Neon, click **Connect** and copy the pooled connection string.
2. In Render, choose **New → Blueprint**, select this repository on the `main` branch, and use the root `render.yaml`.
3. Paste the Neon connection string into `DATABASE_URL` in Render. Select the **Free** plan and confirm the total is **$0/month** before deploying.
4. When Render shows **Live**, open the service's `.onrender.com` link. The first startup creates the database tables and starter categories.

The first visit after the service has been idle may take about a minute.
