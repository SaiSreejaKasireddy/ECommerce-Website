const express=require("express");
const { getOrders,createOrder,getOrderById,updateOrder,deleteOrder}=require("../controllers/orderController");
const router=express.Router();
router.get("/",getOrders);
router.get("/:id",getOrderById);
router.post("/",createOrder);
router.put("/:id",updateOrder);
router.delete("/:id",deleteOrder);
module.exports=router;