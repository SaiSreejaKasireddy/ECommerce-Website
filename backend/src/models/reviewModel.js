
const db = require("../config/db");

// Add a product review
async function addReview(userId, productId, rating, comment) {
    const [result] = await db.promise().query(
        `INSERT INTO reviews (user_id, product_id, rating, comment)
         VALUES (?, ?, ?, ?)`,
        [userId, productId, rating, comment]
    );

    return result;
}

// Get all reviews for a product
async function getReviewsByProduct(productId) {
    const [rows] = await db.promise().query(
        `SELECT
            r.id,
            r.user_id,
            r.product_id,
            r.rating,
            r.comment,
            r.created_at,
            r.updated_at,
            CONCAT(u.first_name, ' ', u.last_name) AS customer_name
         FROM reviews r
         JOIN users u ON r.user_id = u.id
         WHERE r.product_id = ?
         ORDER BY r.created_at DESC`,
        [productId]
    );

    return rows;
}

// Get a customer's review for a product
async function getUserReview(userId, productId) {
    const [rows] = await db.promise().query(
        `SELECT *
         FROM reviews
         WHERE user_id = ? AND product_id = ?`,
        [userId, productId]
    );

    return rows[0];
}

// Update a review
async function updateReview(userId, productId, rating, comment) {
    const [result] = await db.promise().query(
        `UPDATE reviews
         SET rating = ?, comment = ?
         WHERE user_id = ? AND product_id = ?`,
        [rating, comment, userId, productId]
    );

    return result;
}

// Delete a review
async function deleteReview(userId, productId) {
    const [result] = await db.promise().query(
        `DELETE FROM reviews
         WHERE user_id = ? AND product_id = ?`,
        [userId, productId]
    );

    return result;
}

// Get average rating and total reviews for a product
async function getProductRating(productId) {
    const [rows] = await db.promise().query(
        `SELECT
            COUNT(*) AS total_reviews,
            COALESCE(ROUND(AVG(rating), 2), 0) AS average_rating
         FROM reviews
         WHERE product_id = ?`,
        [productId]
    );

    return rows[0];
}

module.exports = {
    addReview,
    getReviewsByProduct,
    getUserReview,
    updateReview,
    deleteReview,
    getProductRating
};
