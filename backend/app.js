const express=require("express");
const userRoutes=require("./src/routes/userRoutes");
const categoryRoutes=require("./src/routes/categoryRoutes");
const productRoutes=require("./src/routes/productRoutes");
const orderRoutes=require("./src/routes/orderRoutes");
const cartRoutes = require("./src/routes/cartRoutes");
const addressRoutes = require("./src/routes/addressRoutes");
const checkoutRoutes = require("./src/routes/checkoutRoutes");
const wishlistRoutes = require("./src/routes/wishlistRoutes");
const reviewRoutes = require("./src/routes/reviewRoutes");
const adminStatsRoutes = require("./src/routes/adminStatsRoutes");

const errorHandler=require("./src/middleware/errorMiddleware");

const app=express();
app.use(express.json());
app.use("/api/users",userRoutes);
app.use("/api/categories",categoryRoutes);
app.use("/api/products",productRoutes);
app.use("/api/orders",orderRoutes);
app.use("/api/cart",cartRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/checkout", checkoutRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin", adminStatsRoutes);
app.get("/api/health",(req,res)=>{
    res.json({
        success:true,
        message:"Ecommerce website is running successfully"
    });
});
app.use(errorHandler);
module.exports=app;