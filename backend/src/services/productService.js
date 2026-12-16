const {
    getAllProducts,createProduct,getProductsById,updateProduct,deleteProduct,searchProducts,getFilteredProducts,getPaginatedProducts,
    getProductsCount
}=require("../models/productModel");


async function fetchAllProducts(){
    const products=await getAllProducts();
    return products;
}


async function fetchPaginatedProducts(page = 1, limit = 10) {

    page = Number(page);
    limit = Number(limit);

    // Validate page
    if (!Number.isInteger(page) || page < 1) {
        const error = new Error("Page must be a positive integer");
        error.statusCode = 400;
        throw error;
    }

    // Validate limit
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        const error = new Error("Limit must be between 1 and 100");
        error.statusCode = 400;
        throw error;
    }

    // Calculate offset
    const offset = (page - 1) * limit;

    // Fetch products and total count
    const products = await getPaginatedProducts(limit, offset);
    const totalProducts = Number(await getProductsCount());

    const totalPages = Math.ceil(totalProducts / limit);

    return {
        products,
        pagination: {
            currentPage: page,
            limit,
            totalProducts,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
        }
    };
}

async function addProduct(productData){
    const{
        category_id,
        name,
        description,price,stock,image_url
    }=productData;

    if(!category_id || !name || !price){
        const error=new Error("Category,product name and price are required");
        error.statusCode=400;
        throw error;
    }
    if(price<=0){
        const error=new Error("Price must be greater than 0");
        error.statusCode=400;
        throw error;
    }
    if(stock<0){
        const error=new Error("Stock cannot be negative");
        error.statusCode=400;
        throw error;
    }
    const productId=await createProduct({
        category_id,
        name,
        description,
        price,
        stock,
        image_url
    });
    return productId;
}

async function fetchProductById(id){
    const product=await getProductsById(id);
    if(!product){
        const error=new Error("Product not found");
        error.statusCode=404;
        throw error;
    }
    return product;
}


async function editProduct(id,productData){
    const{
category_id,
name,
description,
price,
stock,
image_url
    }=productData;
    if(!category_id || !name || !price){
        const error=new Error(
            "Category,product name and price are required"
        );
        error.statusCode=400;
        throw error;
    }
    if(price<=0){
        const error=new Error("Price must be greater than 0");
        error.statusCode=400;
        throw error;
    }
    if(stock<0){
        const error=new Error("Stock cannot be negative ");
        error.statusCode=400;
        throw error;
    }
    
    const existingProduct =await getProductsById(id);
    if(!existingProduct){
        const error =new Error("Product not found");
        error.statusCode=404;
        throw error;
    }
    const result=await updateProduct(id,{
        category_id,
        name,
        description,
        price,
        stock,
        image_url
    });
    return result;
}

async function removeProduct(id){
    const existingProduct=await getProductsById(id);
    if(!existingProduct){
        const error=new Error("Product not found");
        error.statusCode=404;
        throw error;
    }
    const result=await deleteProduct(id);
    return result;
}


async function searchProductsByKeyword(keyword) {
    if (!keyword || !keyword.trim()) {
        const error = new Error("Search keyword is required");
        error.statusCode = 400;
        throw error;
    }

    const products = await searchProducts(keyword.trim());

    return products;
}



async function filterProducts(filters) {
    const {
        category_id,
        minPrice,
        maxPrice,
        inStock,
        sort
    } = filters;

    // Validate category ID
    if (
        category_id !== undefined &&
        (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0)
    ) {
        const error = new Error("Invalid category ID");
        error.statusCode = 400;
        throw error;
    }

    // Validate minimum price
    if (
        minPrice !== undefined &&
        (!Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)
    ) {
        const error = new Error("Invalid minimum price");
        error.statusCode = 400;
        throw error;
    }

    // Validate maximum price
    if (
        maxPrice !== undefined &&
        (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0)
    ) {
        const error = new Error("Invalid maximum price");
        error.statusCode = 400;
        throw error;
    }

    // Check price range
    if (
        minPrice !== undefined &&
        maxPrice !== undefined &&
        Number(minPrice) > Number(maxPrice)
    ) {
        const error = new Error("Minimum price cannot exceed maximum price");
        error.statusCode = 400;
        throw error;
    }

    // Validate stock filter
    if (
        inStock !== undefined &&
        !["true", "false"].includes(inStock)
    ) {
        const error = new Error("inStock must be true or false");
        error.statusCode = 400;
        throw error;
    }

    // Validate sorting option
    const allowedSortOptions = [
        "price_asc",
        "price_desc",
        "newest"
    ];

    if (sort !== undefined && !allowedSortOptions.includes(sort)) {
        const error = new Error("Invalid sorting option");
        error.statusCode = 400;
        throw error;
    }

    const products = await getFilteredProducts({
        category_id,
        minPrice: minPrice !== undefined ? Number(minPrice) : undefined,
        maxPrice: maxPrice !== undefined ? Number(maxPrice) : undefined,
        inStock,
        sort
    });

    return products;
}


module.exports = {
    fetchAllProducts,
    fetchPaginatedProducts,
    addProduct,
    fetchProductById,
    editProduct,
    removeProduct,
    searchProductsByKeyword,
    filterProducts
};