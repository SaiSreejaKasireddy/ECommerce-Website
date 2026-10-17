const con=require("../config/db");
async function getAllOrders(){
    const [rows]=await con.promise().query(
         `SELECT
            o.id,
            o.user_id,
            o.total_amount,
            o.status,
            o.shipping_address,
            o.created_at,
            o.updated_at
        FROM orders o`
    );
    return rows;
}


async function createOrder(orderData) {
    const connection = await con.promise().getConnection();

    try {
        await connection.beginTransaction();

        const { user_id, shipping_address, items } = orderData;

        // Calculate the total using prices stored in MySQL.
        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const [products] = await connection.query(
                `SELECT id, price, stock
                 FROM products
                 WHERE id = ?
                 FOR UPDATE`,
                [item.product_id]
            );

            if (products.length === 0) {
                throw new Error(`Product ${item.product_id} not found`);
            }

            const product = products[0];

            if (product.stock < item.quantity) {
                throw new Error(
                    `Insufficient stock for product ${item.product_id}`
                );
            }

            const price = Number(product.price);

            totalAmount += price * item.quantity;

            orderItems.push({
                product_id: product.id,
                quantity: item.quantity,
                price
            });
        }

        const [orderResult] = await connection.query(
            `INSERT INTO orders
                (user_id, total_amount, shipping_address)
             VALUES (?, ?, ?)`,
            [user_id, totalAmount, shipping_address]
        );

        const orderId = orderResult.insertId;

        for (const item of orderItems) {
            await connection.query(
                `INSERT INTO order_items
                    (order_id, product_id, quantity, price)
                 VALUES (?, ?, ?, ?)`,
                [
                    orderId,
                    item.product_id,
                    item.quantity,
                    item.price
                ]
            );

            await connection.query(
                `UPDATE products
                 SET stock = stock - ?
                 WHERE id = ?`,
                [item.quantity, item.product_id]
            );
        }

        await connection.commit();

        return orderId;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}


async function getOrderById(id) {
    const [orders] = await con.promise().query(
        `SELECT
            id,
            user_id,
            total_amount,
            status,
            shipping_address,
            created_at,
            updated_at
         FROM orders
         WHERE id = ?`,
        [id]
    );

    if (orders.length === 0) {
        return undefined;
    }

    const [items] = await con.promise().query(
        `SELECT
            oi.product_id,
            p.name AS product_name,
            oi.quantity,
            oi.price
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = ?`,
        [id]
    );

    return {
        ...orders[0],
        items
    };
}



async function updateOrderStatus(id, status) {
    const [result] = await con.promise().query(
        `UPDATE orders
         SET status = ?
         WHERE id = ?`,
        [status, id]
    );

    return result;
}



async function deleteOrder(id) {
    const [result] = await con.promise().query(
        `DELETE FROM orders
         WHERE id = ?`,
        [id]
    );

    return result;
}


module.exports={
    getAllOrders,
    createOrder,
    getOrderById,
    updateOrderStatus,
    deleteOrder
};