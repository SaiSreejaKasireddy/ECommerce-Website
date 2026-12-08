const con = require("../config/db");
async function getCartByUserId(userId){
   const [rows] = await con.promise().query(
    "SELECT * FROM carts WHERE user_id = ?",
    [userId]
);
    return rows[0];
}

async function createCart(userId){
    const [result]=await con.promise().query(
        "insert into carts (user_id) values (?)",
        [userId]
    );
    return result.insertId;
}

async function getCartItems(cartId) {
    const [rows] = await con.promise().query(
        `SELECT 
            ci.id AS cart_item_id,
            ci.cart_id,
            ci.product_id,
            ci.quantity,
            p.name,
            p.price,
            p.image_url,
            p.stock,
            (ci.quantity * p.price) AS subtotal
        FROM cart_items ci
        JOIN products p ON ci.product_id = p.id
        WHERE ci.cart_id = ?`,
        [cartId]
    );

    return rows;
}
async function getCartItem(cartId,productId){
    const [rows]=await con.promise().query(
        `select * from cart_items where cart_id=? AND product_id=?`,
        [cartId,productId]
    );
    return rows[0];
}
async function addCartItem(cartId,productId,quantity){
    const [result]=await con.promise().query(
        `insert into cart_items (cart_id,product_id,quantity)
        values(?,?,?)
        on duplicate key update quantity=quantity+values(quantity)`,
        [cartId,productId,quantity]
    );
    return result;
}

async function updateCartItem(itemId, quantity) {
    const [result] = await con.promise().query(
        `UPDATE cart_items
         SET quantity = ?
         WHERE id = ?`,
        [quantity, itemId]
    );

    return result;
}
async function removeCartItem(itemId) {
    const [result] = await con.promise().query(
        `DELETE FROM cart_items WHERE id = ?`,
        [itemId]
    );

    return result;
}
async function clearCartItems(cartId) {
    const [result] = await con.promise().query(
        `DELETE FROM cart_items WHERE cart_id = ?`,
        [cartId]
    );

    return result;
}
module.exports={
    getCartByUserId,
    createCart,
    getCartItems,
    getCartItem,
    addCartItem,
    updateCartItem,
    removeCartItem,
    clearCartItems
};