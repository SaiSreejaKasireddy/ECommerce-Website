const {
getCartByUserId,
createCart,
getCartItems,
getCartItem,
addCartItem,
updateCartItem,
removeCartItem,
clearCartItems
}=require("../models/cartModel");

const {
getProductsById
}=require("../models/productModel");

async function addToCart(userId, cartData){
    const {product_id,quantity}=cartData;
    //validate input
    if(
        !Number.isInteger(product_id) ||
        product_id<=0 ||
        !Number.isInteger(quantity) ||
        quantity<=0
    ){
        const error=new Error("Invalid product ID or quantity");
        error.statusCode=400;
        throw error;
    }
    //step2 check whether product exists
    const product=await getProductsById(product_id);
    if(!product){
        const error=new Error("Product not found");
        error.statusCode=404;
        throw error;
    }
    //check product status
    if(product.status!=="active"){
        const error=new Error("Product is not available");
        error.statusCode=400;
        throw error;
    }
    //check stock availability
    if(product.stock<quantity){
        const error=new Error("Insufficient stock");
        error.statusCode=400;
        throw error;
    }
    //find or create customer cart
    let cart=await getCartByUserId(userId);
    if(!cart){
        const cartId=await createCart(userId);
        cart={id:cartId};
    }
    //check whether product already exists or not
    const existingItem=await getCartItem(cart.id,product_id);
    const newQuantity=existingItem ? existingItem.quantity +quantity:quantity;

    //validate total quantity against stock
    if(newQuantity>product.stock){
        const error=new Error("Requested quantity exceeds available stock");
        error.statusCode=400;
        throw error;
    }
    //add or update cart item
    await addCartItem(cart.id,product_id,quantity);

    const cartItems=await getCartItems(cart.id);

    return {
        cart_id:cart.id,
        items:cartItems
    };

}
async function getUserCart(userId) {
    // Find customer's cart
    const cart = await getCartByUserId(userId);

    // If cart doesn't exist
    if (!cart) {
        return {
            cart_id: null,
            items: [],
            total: 0
        };
    }

    // Retrieve cart items
    const cartItems = await getCartItems(cart.id);

    // Calculate total
    const total = cartItems.reduce(
        (sum, item) => sum + Number(item.subtotal),
        0
    );

    return {
        cart_id: cart.id,
        items: cartItems,
        total: total.toFixed(2)
    };
}

async function updateCartQuantity(userId, itemId, quantity) {

    // Step 1: Validate item ID and quantity
    if (
        !Number.isInteger(Number(itemId)) ||
        Number(itemId) <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0
    ) {
        const error = new Error("Invalid cart item ID or quantity");
        error.statusCode = 400;
        throw error;
    }

    // Step 2: Find customer's cart
    const cart = await getCartByUserId(userId);

    if (!cart) {
        const error = new Error("Cart not found");
        error.statusCode = 404;
        throw error;
    }

    // Step 3: Find the cart item
   const items = await getCartItems(cart.id);

    const existingItem = items.find(
        item => item.cart_item_id === Number(itemId)
    );

    if (!existingItem) {
        const error = new Error("Cart item not found");
        error.statusCode = 404;
        throw error;
    }

    // Step 4: Get latest product information
    const product = await getProductsById(existingItem.product_id);

    if (!product || product.status !== "active") {
        const error = new Error("Product is not available");
        error.statusCode = 400;
        throw error;
    }

    // Step 5: Check available stock
    if (quantity > product.stock) {
        const error = new Error("Requested quantity exceeds available stock");
        error.statusCode = 400;
        throw error;
    }

    // Step 6: Update quantity
    await updateCartItem(itemId, quantity);

    // Step 7: Return updated cart
    const cartItems = await getCartItems(cart.id);

    const total = cartItems.reduce(
        (sum, item) => sum + Number(item.subtotal),
        0
    );

    return {
        cart_id: cart.id,
        items: cartItems,
        total: total.toFixed(2)
    };
}
async function removeFromCart(userId, itemId) {

    // Step 1: Validate cart item ID
    if (
        !Number.isInteger(Number(itemId)) ||
        Number(itemId) <= 0
    ) {
        const error = new Error("Invalid cart item ID");
        error.statusCode = 400;
        throw error;
    }

    // Step 2: Find customer's cart
    const cart = await getCartByUserId(userId);

    if (!cart) {
        const error = new Error("Cart not found");
        error.statusCode = 404;
        throw error;
    }

    // Step 3: Verify item belongs to customer's cart
    const items = await getCartItems(cart.id);

    const existingItem = items.find(
        item => item.cart_item_id === Number(itemId)
    );

    if (!existingItem) {
        const error = new Error("Cart item not found");
        error.statusCode = 404;
        throw error;
    }

    // Step 4: Delete cart item
    await removeCartItem(itemId);

    // Step 5: Retrieve updated cart
    const cartItems = await getCartItems(cart.id);

    const total = cartItems.reduce(
        (sum, item) => sum + Number(item.subtotal),
        0
    );

    return {
        cart_id: cart.id,
        items: cartItems,
        total: total.toFixed(2)
    };
}

async function clearCart(userId) {

    // Step 1: Find customer's cart
    const cart = await getCartByUserId(userId);

    if (!cart) {
        return {
            cart_id: null,
            items: [],
            total: "0.00"
        };
    }

    // Step 2: Delete all items from this cart
    await clearCartItems(cart.id);

    // Step 3: Return empty cart
    return {
        cart_id: cart.id,
        items: [],
        total: "0.00"
    };
}
module.exports={
    addToCart,
    getUserCart,
    updateCartQuantity,
    removeFromCart,
    clearCart
};