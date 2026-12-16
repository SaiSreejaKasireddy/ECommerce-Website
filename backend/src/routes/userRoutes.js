
const express = require("express");

const {
    getUsers,
    getUserById,
    getUserByEmail,
    createUser,
    login,
    updateUser,
    deleteUser
} = require("../controllers/userController");

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeMiddleware");

const router = express.Router();

// Public routes
router.post("/", createUser);
router.post("/login", login);

// Authenticated profile route
router.get("/profile", authenticateToken, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Access granted",
        user: req.user
    });
});

// Admin-only routes
router.get("/", authenticateToken, authorizeRoles("admin"), getUsers);

router.get("/email/:email",
    authenticateToken,
    authorizeRoles("admin"),
    getUserByEmail
);

router.get("/:id",
    authenticateToken,
    authorizeRoles("admin"),
    getUserById
);

router.put("/:id", authenticateToken, updateUser);

router.delete("/:id",
    authenticateToken,
    authorizeRoles("admin"),
    deleteUser
);

module.exports = router;
