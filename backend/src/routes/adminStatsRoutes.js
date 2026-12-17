
const express = require("express");

const {
    getDashboardStats
} = require("../controllers/adminStatsController");

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeMiddleware");

const router = express.Router();

// Admin-only dashboard statistics
router.get(
    "/stats",
    authenticateToken,
    authorizeRoles("admin"),
    getDashboardStats
);

module.exports = router;
