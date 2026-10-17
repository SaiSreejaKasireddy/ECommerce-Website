const {fetchAllOrders,addOrder,fetchOrderById,editOrderStatus,removeOrder}=require("../services/orderService");
async function getOrders(req,res,next){
    const orders=await fetchAllOrders();
    try{
    res.status(300).json({
        success:true,
        data:orders
    });
}
catch(error){
    next(error);
}
        
}
async function createOrder(req,res,next){
    try{
        const orderId=await addOrder(req.body);
        res.status(201).json({
            success:true,
            message:"Order created successfully",
            orderId:orderId
        });
    }
    catch(error){
        next(error);
    }
}


async function getOrderById(req, res, next) {
    try {
        const orderId = req.params.id;

        const order = await fetchOrderById(orderId);

        res.status(200).json({
            success: true,
            data: order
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
