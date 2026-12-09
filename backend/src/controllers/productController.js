const Product =
require("../models/productModel");

const Category =
require("../models/categoryModel");

const ProductEmbedding =
require(
 "../models/productEmbeddingModel"
);

const { requestAI, embed, indexProduct } = require("../services/productAI");

function cosineSimilarity(query, vector) {
    if (!Array.isArray(vector) || vector.length !== query.length) return 0;
    let dot = 0;
    let queryNorm = 0;
    let vectorNorm = 0;
    for (let i = 0; i < query.length; i++) {
        dot += query[i] * vector[i];
        queryNorm += query[i] ** 2;
        vectorNorm += vector[i] ** 2;
    }
    return dot / (Math.sqrt(queryNorm) * Math.sqrt(vectorNorm)) || 0;
}

async function semanticSearch(req, res) {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    if (!search) return getAllProducts(req, res);

    try {
        const keywords = await Product.searchProducts(search);
        let query;
        try {
            query = await embed(search);
        } catch {
            return res.json(keywords);
        }

        const stored = await ProductEmbedding.getAllEmbeddings();
        const ids = stored
            .map(item => ({ id: item.product_id, score: cosineSimilarity(query, item.embedding) }))
            .filter(item => item.score > 0.5)
            .sort((a, b) => b.score - a.score)
            .slice(0, 20)
            .map(item => item.id);
        const related = ids.length ? await Product.getProductsByIds(ids) : [];
        const results = new Map([...keywords, ...related].map(item => [item.id, item]));
        return res.json([...results.values()]);
    } catch (error) {
        console.error("Product search failed:", error.message);
        return res.status(500).json({ message: "Could not search products." });
    }
}

async function generateDescription(req, res) {
    try {
        const result = await requestAI("/generate-description", req.body, 25000);
        return res.json(result);
    } catch (error) {
        const message = error.status
            ? error.message
            : "The AI service is unavailable. You can enter a description manually.";
        return res.status(error.status === 422 ? 400 : 503).json({ message });
    }
}

async function createProduct(
    req,
    res
) {

    try {

        const {
            categoryId,
            name,
            description,
            price,
            stock,
            unit,
            minimumOrderQuantity
        } = req.body;

        const category =
            await Category.findCategoryById(
                categoryId
            );

        if (!category) {

            return res.status(404)
                .json({
                    message:
                        "Category not found"
                });

        }

        const imageUrl =
            req.file
                ? `/uploads/products/${req.file.filename}`
                : null;

        const product =
            await Product.createProduct(

                req.supplier.id,

                categoryId,

                name,

                description,

                imageUrl,

                price,

                stock,

                unit,

                minimumOrderQuantity
            );
        try {
            await indexProduct(product, category.name);
        } catch {
            console.warn(`Product ${product.id} saved without an embedding.`);
        }
        res.status(201)
            .json(product);

    }
    catch (err) {

        res.status(500)
            .json({
                message:
                    err.message
            });

    }

}

async function getMyProducts(
    req,
    res
) {

    try {

        const products =
            await Product
                .getSupplierProducts(
                    req.supplier.id
                );

        res.json(products);

    }
    catch (err) {

        res.status(500)
            .json({
                message:
                    err.message
            });

    }

}
async function updateProduct(
    req,
    res
) {

    try {

        const productId =
            req.params.id;

        const existingProduct =
            await Product
                .getProductByIdAndSupplier(
                    productId,
                    req.supplier.id
                );

        if (!existingProduct) {

            return res.status(404)
                .json({
                    message:
                        "Product not found"
                });

        }

        const {

           

            name,

            description,

            price,

            stock,

            unit,

            minimumOrderQuantity

        } = req.body;

        let imageUrl =
            existingProduct.image_url;

        if (req.file) {

            imageUrl =
                `/uploads/products/${req.file.filename}`;

        }

        const updatedProduct =
            await Product.updateProduct(

                productId,

          

                name,

                description,

                imageUrl,

                price,

                stock,

                unit,

                minimumOrderQuantity

            );

        try {
            const category = await Category.findCategoryById(updatedProduct.category_id);
            await indexProduct(updatedProduct, category.name);
        } catch {
            console.warn(`Product ${updatedProduct.id} updated without an embedding.`);
        }

        res.json(
            updatedProduct
        );

    }
    catch (err) {

        res.status(500)
            .json({
                message:
                    err.message
            });

    }

}
async function deleteProduct(
    req,
    res
) {

    try {

        const productId =
            req.params.id;

        const existingProduct =
            await Product
                .getProductByIdAndSupplier(
                    productId,
                    req.supplier.id
                );

        if (!existingProduct) {

            return res.status(404)
                .json({
                    message:
                        "Product not found"
                });

        }

        await Product
            .softDeleteProduct(
                productId
            );

        res.json({
            message:
                "Product deleted successfully"
        });

    }
    catch (err) {

        res.status(500)
            .json({
                message:
                    err.message
            });

    }

}
async function getAllProducts(
    req,
    res
) {

    try {

        const products =
            await Product
                .getAllProducts();

        res.json(products);

    }
    catch (err) {

        res.status(500)
            .json({
                message:
                    err.message
            });

    }

}

async function getProductById(
    req,
    res
) {

    try {

        const product =
            await Product
                .getProductById(
                    req.params.id
                );

        if (!product) {

            return res.status(404)
                .json({
                    message:
                        "Product not found"
                });

        }

        res.json(product);

    }
    catch (err) {

        res.status(500)
            .json({
                message:
                    err.message
            });

    }

}
async function searchProducts(
    req,
    res
) {

    try {

        const search =
            req.query.search;

        const products =
            await Product
                .searchProducts(
                    search
                );

        res.json(products);

    }
    catch (err) {

        res.status(500)
            .json({
                message:
                    err.message
            });

    }

}


module.exports = {

    createProduct,

    getMyProducts,

    updateProduct,

    deleteProduct,

    getAllProducts,

    getProductById,

    searchProducts,
    semanticSearch,
    generateDescription

};