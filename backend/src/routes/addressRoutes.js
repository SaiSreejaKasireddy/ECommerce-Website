const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");

const {
    createUserAddress,getAllAddresses,getAddress,updateUserAddressController,deleteAddressController,setDefaultAddressController
} = require("../controllers/addressController");

router.post(
    "/",
    authenticateToken,
    createUserAddress
);

router.get("/", authenticateToken, getAllAddresses);
router.get("/:addressId", authenticateToken, getAddress);

router.put(
    "/:addressId",
    authenticateToken,
    updateUserAddressController
);

router.delete(
    "/:addressId",
    authenticateToken,
    deleteAddressController
);

router.patch(
    "/:addressId/default",
    authenticateToken,
    setDefaultAddressController
);
module.exports = router;