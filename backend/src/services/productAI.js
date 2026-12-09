const ProductEmbedding = require("../models/productEmbeddingModel");

async function requestAI(endpoint, payload, timeout) {
    const origin = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";
    const response = await fetch(new URL(endpoint, origin), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeout)
    });

    if (!response.ok) {
        const body = await response.json().catch(() => null);
        const message = typeof body?.detail === "string" ? body.detail : "The product AI service could not complete the request.";
        throw Object.assign(new Error(message), { status: response.status });
    }
    return response.json();
}

async function embed(text) {
    const { embedding } = await requestAI("/generate-embedding", { text: text.slice(0, 16000) }, 5000);
    if (!Array.isArray(embedding) || embedding.length !== 384 || !embedding.every(Number.isFinite)) {
        throw new Error("Invalid MiniLM embedding");
    }
    return embedding;
}

async function indexProduct(product, categoryName) {
    const text = [product.name, categoryName, product.description].filter(Boolean).join("\n");
    const vector = await embed(text);
    await ProductEmbedding.saveEmbedding(product, vector);
}

module.exports = { requestAI, embed, indexProduct };
