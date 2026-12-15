const authenticateToken=require("../middleware/authMiddleware");
const authorizeRoles=require("../middleware/authorizeMiddleware");

const express=require ("express");
const {getProducts,getProductById,createProduct,updateProduct,deleteProduct,searchProductsController,filterProductsController}=require("../controllers/productController");
const router=express.Router();
router.get("/",getProducts);
router.get("/search", searchProductsController);
router.get("/filter", filterProductsController);
router.get("/:id",getProductById);
router.post("/",
    authenticateToken,
    authorizeRoles("admin"),
    createProduct);
router.put("/:id",authenticateToken,
    authorizeRoles("admin"),updateProduct);
router.delete("/:id",authenticateToken,
    authorizeRoles("admin"),deleteProduct);
module.exports=router;