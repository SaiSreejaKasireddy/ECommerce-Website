const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");

const {
    addCartItem,getCart,updateCartItem,removeCartItem,clearUserCart
} = require("../controllers/cartController");

// Add product to cart
router.post(
    "/",
    authenticateToken,
    addCartItem
);
router.get(
    "/",
    authenticateToken,
    getCart
);
router.put("/:itemId", authenticateToken, updateCartItem);
router.delete("/:itemId", authenticateToken, removeCartItem);
router.delete("/", authenticateToken, clearUserCart);

module.exports = router;