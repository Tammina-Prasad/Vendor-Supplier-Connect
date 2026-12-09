const db = require("../config/db");

async function saveEmbedding(product, embedding) {
    await db.query(
        `
        INSERT INTO product_embeddings (product_id, embedding)
        SELECT p.id, $2::jsonb
        FROM products p
        WHERE p.id = $1 AND p.is_active = true
            AND p.name = $3 AND p.description IS NOT DISTINCT FROM $4
        FOR UPDATE OF p
        ON CONFLICT (product_id)
        DO UPDATE SET embedding = EXCLUDED.embedding
        `,
        [product.id, JSON.stringify(embedding), product.name, product.description]
    );
}

async function getAllEmbeddings() {
    const result = await db.query(`
        SELECT e.product_id, e.embedding
        FROM product_embeddings e
        JOIN products p ON p.id = e.product_id
        JOIN suppliers s ON s.id = p.supplier_id
        WHERE p.is_active = true AND s.status = 'VERIFIED'
    `);
    return result.rows;
}

module.exports = { saveEmbedding, getAllEmbeddings };
