CREATE TABLE IF NOT EXISTS product_images (
    filename TEXT PRIMARY KEY,
    content_type TEXT NOT NULL,
    content BYTEA NOT NULL
);
