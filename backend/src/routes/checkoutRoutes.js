
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const { placeOrder } = require("../controllers/checkoutController");

// Place an order (protected route)
router.post("/", authenticateToken, placeOrder);

module.exports = router;
