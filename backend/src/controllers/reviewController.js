
const {
    createProductReview,
    getProductReviews,
    updateProductReview,
    removeProductReview
} = require("../services/reviewService");

// Add a product review
async function createReviewController(req, res, next) {
    try {
        const userId = req.user.id;
        const productId = Number(req.params.productId);
        const { rating, comment } = req.body;

        const result = await createProductReview(
            userId,
            productId,
            rating,
            comment
        );

        res.status(201).json({
            success: true,
            message: "Review added successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
}

// Get all reviews for a product
async function getReviewsController(req, res, next) {
    try {
        const productId = Number(req.params.productId);

        const result = await getProductReviews(productId);

        res.status(200).json({
            success: true,
            count: result.reviews.length,
            ratingSummary: result.ratingSummary,
            data: result.reviews
        });
    } catch (error) {
        next(error);
    }
}

// Update customer's own review
async function updateReviewController(req, res, next) {
    try {
        const userId = req.user.id;
        const productId = Number(req.params.productId);
        const { rating, comment } = req.body;

        await updateProductReview(
            userId,
            productId,
            rating,
            comment
        );

        res.status(200).json({
            success: true,
            message: "Review updated successfully"
        });
    } catch (error) {
        next(error);
    }
}

// Delete customer's own review
async function deleteReviewController(req, res, next) {
    try {
        const userId = req.user.id;
        const productId = Number(req.params.productId);

        await removeProductReview(userId, productId);

        res.status(200).json({
            success: true,
            message: "Review deleted successfully"
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    createReviewController,
    getReviewsController,
    updateReviewController,
    deleteReviewController
};
