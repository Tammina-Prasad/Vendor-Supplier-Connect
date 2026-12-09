const db = require("./src/config/db");
const { indexProduct } = require("./src/services/productAI");

async function generateEmbeddings() {
    try {
        const { rows } = await db.query(`
            SELECT p.id, p.name, p.description, c.name AS category_name
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.is_active = true
            ORDER BY p.id
        `);
        for (const product of rows) {
            await indexProduct(product, product.category_name);
        }
        console.log(`Indexed ${rows.length} active products.`);
    } catch (error) {
        console.error("Could not index the product catalog:", error.message);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
}

generateEmbeddings();
