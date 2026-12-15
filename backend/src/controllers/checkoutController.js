
const { processCheckout } = require("../services/checkoutService");

async function placeOrder(req, res) {
    try {
        // Get authenticated user's ID
        const userId = req.user.id;

        // Get delivery address ID from request body
        const { addressId } = req.body;

        // Process checkout
        const order = await processCheckout(userId, addressId);

        return res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (error) {
        console.error("Checkout error:", error);

        return res.status(error.statusCode || 500).json({
            message: error.message || "Internal server error"
        });
    }
}

module.exports = {
    placeOrder
};
