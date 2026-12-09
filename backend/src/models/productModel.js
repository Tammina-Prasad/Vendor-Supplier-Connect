const db = require("../config/db");


async function createProduct(
    supplierId,
    categoryId,
    name,
    description,
    imageUrl,
    price,
    stock,
    unit,
    minimumOrderQuantity
) {

    const result = await db.query(
        `
        INSERT INTO products
        (
            supplier_id,
            category_id,
            name,
            description,
            image_url,
            price,
            stock,
            unit,
            minimum_order_quantity
        )
        VALUES
        (
            $1,$2,$3,$4,$5,$6,$7,$8,$9
        )
        RETURNING *
        `,
        [
            supplierId,
            categoryId,
            name,
            description,
            imageUrl,
            price,
            stock,
            unit,
            minimumOrderQuantity
        ]
    );

    return result.rows[0];
}

async function reduceStock(
    productId,
    quantity
) {

    const result =
    await db.query(
        `
        UPDATE products
        SET stock = stock - $1
        WHERE id = $2
        RETURNING *
        `,
        [
            quantity,
            productId
        ]
    );

    return result.rows[0];

}
async function getProductsByIds(
 ids
){

 const result =
 await db.query(
 `
 SELECT

  p.*,

  c.name AS category_name,

  s.company_name

 FROM products p

 JOIN categories c
 ON p.category_id = c.id

 JOIN suppliers s
 ON p.supplier_id = s.id

 WHERE p.id = ANY($1)

 AND p.is_active = true
 AND s.status = 'VERIFIED'
 ORDER BY array_position($1::uuid[], p.id)
 `,
 [ids]
 );

 return result.rows;

}
async function getSupplierProducts(
    supplierId
) {

    const result = await db.query(
        `
        SELECT
            p.*,
            c.name AS category_name
        FROM products p
        JOIN categories c
            ON p.category_id = c.id
        WHERE p.supplier_id = $1
        AND p.is_active = true
        ORDER BY p.created_at DESC
        `,
        [supplierId]
    );

    return result.rows;
}


async function getProductById(
    productId
) {

    const result = await db.query(
        `
        SELECT
            p.*,
            c.name AS category_name
        FROM products p
        JOIN categories c
            ON p.category_id = c.id
        WHERE p.id = $1
        AND p.is_active = true
        `,
        [productId]
    );

    return result.rows[0];
}


async function getProductByIdAndSupplier(
    productId,
    supplierId
) {

    const result = await db.query(
        `
        SELECT *
        FROM products
        WHERE id = $1
        AND supplier_id = $2
        AND is_active = true
        `,
        [
            productId,
            supplierId
        ]
    );

    return result.rows[0];
}


async function updateProduct(
    productId,
  
    name,
    description,
    imageUrl,
    price,
    stock,
    unit,
    minimumOrderQuantity
) {

    const result = await db.query(
        `
        WITH updated AS (
            UPDATE products
        SET

            
            name = $1,
            description = $2,
            image_url = $3,
            price = $4,
            stock = $5,
            unit = $6,
            minimum_order_quantity = $7

        WHERE id = $8

        RETURNING *
        ), removed_embedding AS (
            DELETE FROM product_embeddings e
            USING updated
            WHERE e.product_id = updated.id
            AND (
                (SELECT name FROM products WHERE id = updated.id) IS DISTINCT FROM updated.name
                OR (SELECT description FROM products WHERE id = updated.id) IS DISTINCT FROM updated.description
            )
        )
        SELECT * FROM updated
        `,
        [
         
            name,
            description,
            imageUrl,
            price,
            stock,
            unit,
            minimumOrderQuantity,
            productId
        ]
    );

    return result.rows[0];
}


async function softDeleteProduct(
    productId
) {

    const result = await db.query(
        `
        UPDATE products
        SET is_active = false
        WHERE id = $1
        RETURNING *
        `,
        [productId]
    );

    return result.rows[0];
}


async function getAllProducts() {

    const result = await db.query(
        `
        SELECT

            p.*,

            c.name AS category_name,

            s.company_name

        FROM products p

        JOIN categories c
            ON p.category_id = c.id

        JOIN suppliers s
            ON p.supplier_id = s.id

        WHERE p.is_active = true
        AND s.status = 'VERIFIED'

        ORDER BY p.created_at DESC
        `
    );

    return result.rows;
}


async function searchProducts(
    search
) {

    const result = await db.query(
        `
        SELECT

            p.*,

            c.name AS category_name,

            s.company_name

        FROM products p

        JOIN categories c
            ON p.category_id = c.id

        JOIN suppliers s
            ON p.supplier_id = s.id

        WHERE

            p.is_active = true
            AND s.status = 'VERIFIED'

            AND

            (
                LOWER(p.name)
                LIKE LOWER($1)

                OR

                LOWER(c.name)
                LIKE LOWER($1)
                OR LOWER(p.description) LIKE LOWER($1)
            )

        ORDER BY p.created_at DESC
        `,
        [`%${search}%`]
    );

    return result.rows;
}

module.exports = {

    createProduct,

    getSupplierProducts,

    getProductById,

    getProductByIdAndSupplier,

    updateProduct,

    softDeleteProduct,

    getAllProducts,

    searchProducts,
    reduceStock,
    

 getProductsByIds
};