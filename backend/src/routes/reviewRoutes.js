
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");

const {
    createReviewController,
    getReviewsController,
    updateReviewController,
    deleteReviewController
} = require("../controllers/reviewController");

// Public: View product reviews
router.get("/:productId", getReviewsController);

// Authentication required: Add a review
router.post("/:productId", authenticateToken, createReviewController);

// Authentication required: Update own review
router.put("/:productId", authenticateToken, updateReviewController);

// Authentication required: Delete own review
router.delete("/:productId", authenticateToken, deleteReviewController);

module.exports = router;
