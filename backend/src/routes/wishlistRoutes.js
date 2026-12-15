
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");

const {
    addToWishlistController,
    getWishlistController,
    removeFromWishlistController
} = require("../controllers/wishlistController");

// Add product to wishlist
router.post("/", authenticateToken, addToWishlistController);

// Get user's wishlist
router.get("/", authenticateToken, getWishlistController);

// Remove product from wishlist
router.delete("/:productId", authenticateToken, removeFromWishlistController);

module.exports = router;
