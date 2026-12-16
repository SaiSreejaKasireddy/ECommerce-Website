
const express = require("express");

const {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory
} = require("../controllers/categoryController");

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeMiddleware");

const router = express.Router();

// Public access: anyone can view categories
router.get("/", getCategories);

// Admin-only category management
router.post(
    "/",
    authenticateToken,
    authorizeRoles("admin"),
    createCategory
);

router.put(
    "/:id",
    authenticateToken,
    authorizeRoles("admin"),
    updateCategory
);

router.delete(
    "/:id",
    authenticateToken,
    authorizeRoles("admin"),
    deleteCategory
);

module.exports = router;
