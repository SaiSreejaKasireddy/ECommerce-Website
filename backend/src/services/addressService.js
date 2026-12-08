const {
    createAddress,getAddressesByUserId,getAddressById,updateAddress,deleteAddress,setDefaultAddress
} = require("../models/addressModel");

async function addAddress(userId, addressData) {

    // Step 1: Validate required fields
    const requiredFields = [
        "full_name",
        "phone",
        "address_line1",
        "city",
        "state",
        "postal_code"
    ];

    for (const field of requiredFields) {
        if (
            !addressData[field] ||
            typeof addressData[field] !== "string" ||
            !addressData[field].trim()
        ) {
            const error = new Error(`${field} is required`);
            error.statusCode = 400;
            throw error;
        }
    }

    // Step 2: Validate phone number
    if (!/^\+?[0-9]{10,15}$/.test(addressData.phone.trim())) {
        const error = new Error("Invalid phone number");
        error.statusCode = 400;
        throw error;
    }

    // Step 3: Validate address type
    const allowedTypes = ["home", "work", "other"];

    if (
        addressData.address_type &&
        !allowedTypes.includes(addressData.address_type)
    ) {
        const error = new Error("Invalid address type");
        error.statusCode = 400;
        throw error;
    }

    // Step 4: Create address
    const addressId = await createAddress(userId, addressData);

    return {
        address_id: addressId,
        ...addressData
    };
}
async function getUserAddresses(userId) {

    // Retrieve addresses belonging to the customer
    const addresses = await getAddressesByUserId(userId);

    return addresses;
}
async function getUserAddressById(userId, addressId) {

    // Step 1: Validate address ID
    if (
        !Number.isInteger(Number(addressId)) ||
        Number(addressId) <= 0
    ) {
        const error = new Error("Invalid address ID");
        error.statusCode = 400;
        throw error;
    }

    // Step 2: Find address belonging to this user
    const address = await getAddressById(addressId, userId);

    // Step 3: Check whether address exists
    if (!address) {
        const error = new Error("Address not found");
        error.statusCode = 404;
        throw error;
    }

    return address;
}

async function updateUserAddress(userId, addressId, addressData) {

    // Step 1: Validate address ID
    if (
        !Number.isInteger(Number(addressId)) ||
        Number(addressId) <= 0
    ) {
        const error = new Error("Invalid address ID");
        error.statusCode = 400;
        throw error;
    }

    // Step 2: Check whether address belongs to customer
    const existingAddress = await getAddressById(addressId, userId);

    if (!existingAddress) {
        const error = new Error("Address not found");
        error.statusCode = 404;
        throw error;
    }

    // Step 3: Validate required fields
    const requiredFields = [
        "full_name",
        "phone",
        "address_line1",
        "city",
        "state",
        "postal_code"
    ];

    for (const field of requiredFields) {
        if (
            !addressData[field] ||
            typeof addressData[field] !== "string" ||
            !addressData[field].trim()
        ) {
            const error = new Error(`${field} is required`);
            error.statusCode = 400;
            throw error;
        }
    }

    // Step 4: Validate phone number
    if (!/^\+?[0-9]{10,15}$/.test(addressData.phone.trim())) {
        const error = new Error("Invalid phone number");
        error.statusCode = 400;
        throw error;
    }

    // Step 5: Validate address type
    const allowedTypes = ["home", "work", "other"];

    if (
        addressData.address_type &&
        !allowedTypes.includes(addressData.address_type)
    ) {
        const error = new Error("Invalid address type");
        error.statusCode = 400;
        throw error;
    }

    // Step 6: Update address
    await updateAddress(addressId, userId, addressData);

    // Step 7: Return updated address
    return await getAddressById(addressId, userId);
}


async function deleteUserAddress(userId, addressId) {

    // Step 1: Validate address ID
    if (
        !Number.isInteger(Number(addressId)) ||
        Number(addressId) <= 0
    ) {
        const error = new Error("Invalid address ID");
        error.statusCode = 400;
        throw error;
    }

    // Step 2: Check address ownership
    const existingAddress = await getAddressById(
        addressId,
        userId
    );

    if (!existingAddress) {
        const error = new Error("Address not found");
        error.statusCode = 404;
        throw error;
    }

    // Step 3: Delete address
    await deleteAddress(addressId, userId);

    return {
        address_id: Number(addressId),
        message: "Address deleted successfully"
    };
}


async function makeDefaultAddress(userId, addressId) {

    // Step 1: Validate address ID
    if (
        !Number.isInteger(Number(addressId)) ||
        Number(addressId) <= 0
    ) {
        const error = new Error("Invalid address ID");
        error.statusCode = 400;
        throw error;
    }

    // Step 2: Verify address belongs to customer
    const existingAddress = await getAddressById(
        addressId,
        userId
    );

    if (!existingAddress) {
        const error = new Error("Address not found");
        error.statusCode = 404;
        throw error;
    }

    // Step 3: Set selected address as default
    await setDefaultAddress(addressId, userId);

    // Step 4: Return updated address
    return await getAddressById(addressId, userId);
}
module.exports = {
    addAddress,
    getUserAddresses,getUserAddressById,
    updateUserAddress,deleteUserAddress,
    makeDefaultAddress
};