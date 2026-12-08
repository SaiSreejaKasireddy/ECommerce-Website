const {
    addAddress,getUserAddresses,getUserAddressById,updateUserAddress,deleteUserAddress,makeDefaultAddress
} = require("../services/addressService");


async function createUserAddress(req, res) {
    try {
        const userId = req.user.id;

        const result = await addAddress(
            userId,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Address added successfully",
            data: result
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
}

async function getAllAddresses(req, res) {
    try {
        const userId = req.user.id;

        const result = await getUserAddresses(userId);

        return res.status(200).json({
            success: true,
            message: "Addresses retrieved successfully",
            data: result
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
}
async function getAddress(req, res) {
    try {
        const userId = req.user.id;
        const addressId = req.params.addressId;

        const result = await getUserAddressById(
            userId,
            addressId
        );

        return res.status(200).json({
            success: true,
            message: "Address retrieved successfully",
            data: result
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
}

async function updateUserAddressController(req, res) {
    try {
        const userId = req.user.id;
        const addressId = req.params.addressId;

        const result = await updateUserAddress(
            userId,
            addressId,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Address updated successfully",
            data: result
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
}


async function deleteAddressController(req, res) {
    try {
        const userId = req.user.id;
        const addressId = req.params.addressId;

        const result = await deleteUserAddress(
            userId,
            addressId
        );

        return res.status(200).json({
            success: true,
            message: "Address deleted successfully",
            data: result
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
}

async function setDefaultAddressController(req, res) {
    try {
        const userId = req.user.id;
        const addressId = req.params.addressId;

        const result = await makeDefaultAddress(
            userId,
            addressId
        );

        return res.status(200).json({
            success: true,
            message: "Default address updated successfully",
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
    createUserAddress,
    getAllAddresses,
    getAddress,
    updateUserAddressController,
    deleteAddressController,
    setDefaultAddressController
};