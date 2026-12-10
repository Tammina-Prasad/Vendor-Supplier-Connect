const { readFile } = require("node:fs/promises");
const path = require("node:path");
const db = require("./db");

async function initializeDatabase() {
    if (!process.env.DATABASE_URL) {
        throw new Error("Set DATABASE_URL to the hosted PostgreSQL connection string.");
    }

    const client = await db.connect();
    try {
        await client.query("BEGIN");
        await client.query("SELECT pg_advisory_xact_lock(29817461)");
        const { rows: [existing] } = await client.query("SELECT to_regclass('public.users') IS NOT NULL AS initialized");
        if (!existing.initialized) {
            await client.query(await readFile(path.join(__dirname, "../schemas"), "utf8"));
        }
        await client.query(await readFile(path.join(__dirname, "../seedCategories.sql"), "utf8"));
        await client.query(await readFile(path.join(__dirname, "../productImagesSchema.sql"), "utf8"));
        await client.query("COMMIT");
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}

module.exports = initializeDatabase;
