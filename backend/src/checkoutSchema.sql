ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method VARCHAR(24);

CREATE TABLE IF NOT EXISTS checkout_payments (
    provider_order_id TEXT PRIMARY KEY,
    vendor_id UUID NOT NULL REFERENCES vendors(id),
    cart_snapshot JSONB NOT NULL,
    amount_paise BIGINT NOT NULL CHECK (amount_paise > 0),
    completed_orders JSONB
);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_address TEXT;
