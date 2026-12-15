
const {
    addProductToWishlist,
    getUserWishlist,
    removeProductFromWishlist
} = require("../services/wishlistService");

// Add product to wishlist
async function addToWishlistController(req, res, next) {
    try {
        const userId = req.user.id;
        const { productId } = req.body;

        const result = await addProductToWishlist(
            userId,
            Number(productId)
        );

        res.status(201).json({
            success: true,
            message: "Product added to wishlist successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
}

// Get user's wishlist
async function getWishlistController(req, res, next) {
    try {
        const userId = req.user.id;

        const wishlist = await getUserWishlist(userId);

        res.status(200).json({
            success: true,
            count: wishlist.length,
            data: wishlist
        });
    } catch (error) {
        next(error);
    }
}

// Remove product from wishlist
async function removeFromWishlistController(req, res, next) {
    try {
        const userId = req.user.id;
        const productId = Number(req.params.productId);

        await removeProductFromWishlist(userId, productId);

        res.status(200).json({
            success: true,
            message: "Product removed from wishlist successfully"
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    addToWishlistController,
    getWishlistController,
    removeFromWishlistController
};
