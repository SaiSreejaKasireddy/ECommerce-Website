
const { checkout } = require("../models/checkoutModel");

async function processCheckout(userId, addressId) {

    // Step 1: Validate user ID
    if (!Number.isInteger(Number(userId)) || Number(userId) <= 0) {
        const error = new Error("Invalid user ID");
        error.statusCode = 400;
        throw error;
    }

    // Step 2: Validate address ID
    if (!Number.isInteger(Number(addressId)) || Number(addressId) <= 0) {
        const error = new Error("Invalid address ID");
        error.statusCode = 400;
        throw error;
    }

    // Step 3: Process checkout
    const order = await checkout(
        Number(userId),
        Number(addressId)
    );

    return order;
}

module.exports = {
    processCheckout
};
