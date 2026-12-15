
const {
    addToWishlist,
    getWishlistByUser,
    removeFromWishlist
} = require("../models/wishlistModel");

const db = require("../config/db");

// Add product to wishlist
async function addProductToWishlist(userId, productId) {

    if (!Number.isInteger(productId) || productId <= 0) {
        throw {
            statusCode: 400,
            message: "Invalid product ID"
        };
    }

    // Check whether product exists
    const [products] = await db.promise().query(
        "SELECT id FROM products WHERE id = ?",
        [productId]
    );

    if (products.length === 0) {
        throw {
            statusCode: 404,
            message: "Product not found"
        };
    }

    try {
        return await addToWishlist(userId, productId);
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            throw {
                statusCode: 409,
                message: "Product already exists in wishlist"
            };
        }

        throw error;
    }
}

// Get user's wishlist
async function getUserWishlist(userId) {
    return await getWishlistByUser(userId);
}

// Remove product from wishlist
async function removeProductFromWishlist(userId, productId) {

    if (!Number.isInteger(productId) || productId <= 0) {
        throw {
            statusCode: 400,
            message: "Invalid product ID"
        };
    }

    const result = await removeFromWishlist(userId, productId);

    if (result.affectedRows === 0) {
        throw {
            statusCode: 404,
            message: "Product not found in wishlist"
        };
    }

    return result;
}

module.exports = {
    addProductToWishlist,
    getUserWishlist,
    removeProductFromWishlist
};
