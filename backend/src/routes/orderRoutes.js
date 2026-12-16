
const express = require("express");

const {
    getOrders,
    createOrder,
    getOrderById,
    updateOrder,
    deleteOrder
} = require("../controllers/orderController");

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeMiddleware");

const router = express.Router();

// All order routes require authentication
router.use(authenticateToken);

// Admin can view all orders
router.get("/", authorizeRoles("admin"), getOrders);

// Customer or admin can view an order
router.get("/:id", getOrderById);

// Customer can create their own order
router.post("/", createOrder);

// Only admin can update order status
router.put("/:id", authorizeRoles("admin"), updateOrder);

// Only admin can delete an order
router.delete("/:id", authorizeRoles("admin"), deleteOrder);

module.exports = router;
