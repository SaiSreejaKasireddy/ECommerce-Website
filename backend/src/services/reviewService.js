
const {
    addReview,
    getReviewsByProduct,
    getUserReview,
    updateReview,
    deleteReview,
    getProductRating
} = require("../models/reviewModel");

const db = require("../config/db");

// Validate rating and comment
function validateReview(rating, comment) {
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw {
            statusCode: 400,
            message: "Rating must be an integer between 1 and 5"
        };
    }

    if (
        comment !== undefined &&
        comment !== null &&
        typeof comment !== "string"
    ) {
        throw {
            statusCode: 400,
            message: "Comment must be a string"
        };
    }
}

// Check whether product exists
async function checkProductExists(productId) {
    if (!Number.isInteger(productId) || productId <= 0) {
        throw {
            statusCode: 400,
            message: "Invalid product ID"
        };
    }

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
}

// Add a review
async function createProductReview(userId, productId, rating, comment) {
    await checkProductExists(productId);
    validateReview(rating, comment);

    try {
        return await addReview(userId, productId, rating, comment);
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            throw {
                statusCode: 409,
                message: "You have already reviewed this product"
            };
        }

        throw error;
    }
}

// Get reviews for a product
async function getProductReviews(productId) {
    await checkProductExists(productId);

    const reviews = await getReviewsByProduct(productId);
    const ratingSummary = await getProductRating(productId);

    return {
        reviews,
        ratingSummary
    };
}

// Update an existing review
async function updateProductReview(userId, productId, rating, comment) {
    await checkProductExists(productId);
    validateReview(rating, comment);

    const existingReview = await getUserReview(userId, productId);

    if (!existingReview) {
        throw {
            statusCode: 404,
            message: "Review not found"
        };
    }

    return await updateReview(userId, productId, rating, comment);
}

// Delete an existing review
async function removeProductReview(userId, productId) {
    await checkProductExists(productId);

    const result = await deleteReview(userId, productId);

    if (result.affectedRows === 0) {
        throw {
            statusCode: 404,
            message: "Review not found"
        };
    }

    return result;
}

module.exports = {
    createProductReview,
    getProductReviews,
    updateProductReview,
    removeProductReview
};
