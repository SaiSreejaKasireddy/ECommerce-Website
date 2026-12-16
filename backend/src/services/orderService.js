const {getAllOrders,createOrder,getOrderById,updateOrderStatus,deleteOrder} =require("../models/orderModel");
async function fetchAllOrders(){
    const orders= await getAllOrders();
    return orders;
}


async function addOrder(orderData) {
    const { user_id, shipping_address, items } = orderData;

    // Validate user ID
    if (!Number.isInteger(Number(user_id)) || Number(user_id) <= 0) {
        const error = new Error("Invalid user ID");
        error.statusCode = 400;
        throw error;
    }

    // Validate required fields
    if (
        !shipping_address ||
        typeof shipping_address !== "string" ||
        !shipping_address.trim() ||
        !Array.isArray(items) ||
        items.length === 0
    ) {
        const error = new Error(
            "User ID, shipping address, and order items are required"
        );
        error.statusCode = 400;
        throw error;
    }

    // Validate each item
    for (const item of items) {
        if (!Number.isInteger(item.product_id) || item.product_id <= 0) {
            const error = new Error("Each item must have a valid product ID");
            error.statusCode = 400;
            throw error;
        }

        if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
            const error = new Error(
                "Each item must have a positive integer quantity"
            );
            error.statusCode = 400;
            throw error;
        }
    }

    const orderId = await createOrder({
        user_id: Number(user_id),
        shipping_address: shipping_address.trim(),
        items
    });

    return orderId;
}



async function fetchOrderById(id) {
    const order = await getOrderById(id);

    if (!order) {
        const error = new Error("Order not found");
        error.statusCode = 404;
        throw error;
    }

    return order;
}



async function editOrderStatus(id, status) {
    const allowedStatuses = [
        "pending",
        "confirmed",
        "shipped",
        "delivered",
        "cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
        const error = new Error("Invalid order status");
        error.statusCode = 400;
        throw error;
    }

    const existingOrder = await getOrderById(id);

    if (!existingOrder) {
        const error = new Error("Order not found");
        error.statusCode = 404;
        throw error;
    }

    await updateOrderStatus(id, status);

    return true;
}




async function removeOrder(id) {
    const existingOrder = await getOrderById(id);

    if (!existingOrder) {
        const error = new Error("Order not found");
        error.statusCode = 404;
        throw error;
    }

    const result = await deleteOrder(id);
    return result;
}


module.exports={
    fetchAllOrders,
    addOrder,
    fetchOrderById,
    editOrderStatus,
    removeOrder
};