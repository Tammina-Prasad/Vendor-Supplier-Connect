-- Run after src/schemas to populate the category dropdown.
INSERT INTO categories (name)
VALUES
    ('Office Supplies'),
    ('Groceries & Staples'),
    ('Fresh Produce'),
    ('Beverages'),
    ('Packaging & Shipping Supplies'),
    ('Cleaning & Janitorial Supplies'),
    ('Personal Care & Hygiene'),
    ('Hardware & Tools'),
    ('Electrical & Lighting Supplies'),
    ('Clothing & Textiles'),
    ('Vegetables'),
    ('Other')
ON CONFLICT (name) DO NOTHING;
