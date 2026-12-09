const { randomUUID } = require("node:crypto");
const { mkdir, writeFile } = require("node:fs/promises");
const path = require("node:path");

const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const folder = path.join(__dirname, "../uploads/products");

async function saveProductImage(file) {
    if (!file) return null;

    const bytes = file.buffer;
    let extension;
    let contentType;
    if (bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) {
        [extension, contentType] = ["jpg", "image/jpeg"];
    } else if (bytes.subarray(0, 8).equals(pngSignature)) {
        [extension, contentType] = ["png", "image/png"];
    } else if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") {
        [extension, contentType] = ["webp", "image/webp"];
    } else {
        throw Object.assign(new Error("Upload a JPG, PNG, or WebP image."), { status: 400 });
    }

    const filename = `${randomUUID()}.${extension}`;
    if (process.env.BLOB_READ_WRITE_TOKEN || process.env.VERCEL) {
        if (!process.env.BLOB_READ_WRITE_TOKEN) {
            throw Object.assign(new Error("Product image storage has not been configured."), { status: 503 });
        }
        const { put } = await import("@vercel/blob");
        const blob = await put(`products/${filename}`, bytes, { access: "public", contentType });
        return blob.url;
    }

    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, filename), bytes, { flag: "wx" });
    return `/uploads/products/${filename}`;
}

module.exports = { saveProductImage };
