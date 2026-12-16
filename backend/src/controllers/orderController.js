const {fetchAllOrders,addOrder,fetchOrderById,editOrderStatus,removeOrder}=require("../services/orderService");



async function getOrders(req, res, next) {
    try {
        const orders = await fetchAllOrders();

        res.status(200).json({
            success: true,
            data: orders
        });
    } catch (error) {
        next(error);
    }
}

async function getOrderById(req, res, next) {
    try {
        const orderId = req.params.id;
        const userId = req.user.id;
        const userRole = req.user.role;

        const order = await fetchOrderById(orderId);

        // Customers can only access their own orders.
        if (
            userRole !== "admin" &&
            Number(order.user_id) !== Number(userId)
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to access this order"
            });
        }

        res.status(200).json({
            success: true,
            data: order
        });
    } catch (error) {
        next(error);
    }
}



async function createOrder(req, res, next) {
    try {
        const userId = req.user.id;

        const orderData = {
            ...req.body,
            user_id: userId
        };

        const orderId = await addOrder(orderData);

        res.status(201).json({
            success: true,
            message: "Order created successfully",
            orderId: orderId
        });
    } catch (error) {
        next(error);
    }
}




async function updateOrder(req, res, next) {
    try {
        const orderId = req.params.id;
        const { status } = req.body;

        await editOrderStatus(orderId, status);

        res.status(200).json({
            success: true,
            message: "Order status updated successfully"
        });
    } catch (error) {
        next(error);
    }
}



async function deleteOrder(req, res, next) {
    try {
        const orderId = req.params.id;

        await removeOrder(orderId);

        res.status(200).json({
            success: true,
            message: "Order deleted successfully"
        });
    } catch (error) {
        next(error);
    }
}


module.exports={
    getOrders,
    createOrder,
    getOrderById,
    updateOrder,
    deleteOrder
};
