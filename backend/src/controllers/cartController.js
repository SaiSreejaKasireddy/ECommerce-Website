const {
    addToCart,getUserCart,updateCartQuantity,removeFromCart,clearCart
} = require("../services/cartService");

async function addCartItem(req, res) {
    try {
        const userId = req.user.id;

        const result = await addToCart(
            userId,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Product added to cart successfully",
            data: result
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
}

async function getCart(req, res) {
    try {
        const userId = req.user.id;

        const result = await getUserCart(userId);

        return res.status(200).json({
            success: true,
            message: "Cart retrieved successfully",
            data: result
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
}
async function updateCartItem(req, res) {
    try {
        const userId = req.user.id;
        const itemId = req.params.itemId;
        const { quantity } = req.body;

        const result = await updateCartQuantity(
            userId,
            itemId,
            quantity
        );

        return res.status(200).json({
            success: true,
            message: "Cart quantity updated successfully",
            data: result
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
}
async function removeCartItem(req, res) {
    try {
        const userId = req.user.id;
        const itemId = req.params.itemId;

        const result = await removeFromCart(userId, itemId);

        return res.status(200).json({
            success: true,
            message: "Product removed from cart successfully",
            data: result
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
}
async function clearUserCart(req, res) {
    try {
        const userId = req.user.id;

        const result = await clearCart(userId);

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully",
            data: result
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
}
module.exports = {
    addCartItem,getCart,updateCartItem,removeCartItem,clearUserCart
};