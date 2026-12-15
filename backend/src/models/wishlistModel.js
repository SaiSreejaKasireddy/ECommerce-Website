
const db = require("../config/db");

// Add product to wishlist
async function addToWishlist(userId, productId) {
    const [result] = await db.promise().query(
        `INSERT INTO wishlist (user_id, product_id)
         VALUES (?, ?)`,
        [userId, productId]
    );

    return result;
}

// Get all wishlist products for a user
async function getWishlistByUser(userId) {
    const [rows] = await db.promise().query(
        `SELECT
            w.id AS wishlist_id,
            w.user_id,
            w.product_id,
            w.created_at,
            p.name,
            p.description,
            p.price,
            p.stock,
            p.image_url,
            p.status,
            c.name AS category_name
         FROM wishlist w
         JOIN products p ON w.product_id = p.id
         JOIN categories c ON p.category_id = c.id
         WHERE w.user_id = ?
         ORDER BY w.created_at DESC`,
        [userId]
    );

    return rows;
}

// Remove product from wishlist
async function removeFromWishlist(userId, productId) {
    const [result] = await db.promise().query(
        `DELETE FROM wishlist
         WHERE user_id = ? AND product_id = ?`,
        [userId, productId]
    );

    return result;
}

module.exports = {
    addToWishlist,
    getWishlistByUser,
    removeFromWishlist
};
