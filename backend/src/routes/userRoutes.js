const express = require("express");
const { getUsers,getUserById,getUserByEmail,createUser,login,updateUser,deleteUser} = require("../controllers/userController");
const authenticateToken = require("../middleware/authMiddleware");
const router = express.Router();

router.get("/", getUsers);
router.get("/profile", authenticateToken, (req, res) => {

    console.log("PROFILE ROUTE HIT");
    console.log("Authenticated User:", req.user);

    res.status(200).json({
        success: true,
        message: "Access granted",
        user: req.user
    });
});
router.get("/email/:email",getUserByEmail);
router.get("/:id",getUserById);
// router post put delete 

router.post("/",createUser);
router.post("/login", login);
router.put("/:id",updateUser);
router.delete("/:id",deleteUser);
module.exports = router;