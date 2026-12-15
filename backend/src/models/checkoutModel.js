
const con = require("../config/db");

async function checkout(userId, addressId) {
    const connection = await con.promise().getConnection();

    try {
        await connection.beginTransaction();

        // Step 1: Retrieve and lock customer's cart
        const [carts] = await connection.query(
            `SELECT id
             FROM carts
             WHERE user_id = ?
             FOR UPDATE`,
            [userId]
        );

        if (carts.length === 0) {
            const error = new Error("Cart not found");
            error.statusCode = 404;
            throw error;
        }

        const cartId = carts[0].id;

        // Step 2: Validate customer's delivery address
        const [addresses] = await connection.query(
            `SELECT
                id,
                full_name,
                phone,
                address_line1,
                address_line2,
                city,
                state,
                postal_code,
                country
             FROM addresses
             WHERE id = ? AND user_id = ?
             FOR UPDATE`,
            [addressId, userId]
        );

        if (addresses.length === 0) {
            const error = new Error("Delivery address not found");
            error.statusCode = 404;
            throw error;
        }

        const address = addresses[0];

        // Step 3: Retrieve and lock cart items and products
        const [cartItems] = await connection.query(
            `SELECT
                ci.product_id,
                ci.quantity,
                p.name,
                p.price,
                p.stock,
                p.status
             FROM cart_items ci
             JOIN products p ON ci.product_id = p.id
             WHERE ci.cart_id = ?
             FOR UPDATE`,
            [cartId]
        );

        // Check whether the cart is empty
        if (cartItems.length === 0) {
            const error = new Error("Your cart is empty");
            error.statusCode = 400;
            throw error;
        }

        // Step 4: Validate product availability and stock
        for (const item of cartItems) {
            if (item.status !== "active") {
                const error = new Error(
                    `Product ${item.name} is currently unavailable`
                );
                error.statusCode = 400;
                throw error;
            }

            if (item.stock < item.quantity) {
                const error = new Error(
                    `Insufficient stock for product ${item.name}`
                );
                error.statusCode = 400;
                throw error;
            }
        }

        // Step 5: Calculate total amount
        let totalAmountInPaise = 0;

        for (const item of cartItems) {
            const priceInPaise = Math.round(
                Number(item.price) * 100
            );

            totalAmountInPaise += priceInPaise * item.quantity;
        }

        const totalAmount = (
            totalAmountInPaise / 100
        ).toFixed(2);

        // Step 6: Prepare shipping address snapshot
        const shippingAddress = [
            address.full_name,
            address.phone,
            address.address_line1,
            address.address_line2,
            address.city,
            address.state,
            address.postal_code,
            address.country
        ]
            .filter(Boolean)
            .join(", ");

        // Validate shipping address length
        if (shippingAddress.length > 500) {
            const error = new Error(
                "Shipping address exceeds the maximum allowed length"
            );
            error.statusCode = 400;
            throw error;
        }

        // Step 7: Create order record
        const [orderResult] = await connection.query(
            `INSERT INTO orders
                (user_id, total_amount, shipping_address)
             VALUES (?, ?, ?)`,
            [userId, totalAmount, shippingAddress]
        );

        const orderId = orderResult.insertId;

        // Step 8: Insert order items and update product stock
        for (const item of cartItems) {

            // Insert product into order_items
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

            // Reduce available product stock
            const [stockResult] = await connection.query(
                `UPDATE products
                 SET stock = stock - ?
                 WHERE id = ? AND stock >= ? AND status = 'active'`,
                [
                    item.quantity,
                    item.product_id,
                    item.quantity
                ]
            );

            // Verify stock update
            if (stockResult.affectedRows !== 1) {
                const error = new Error(
                    `Unable to update stock for product ${item.name}`
                );
                error.statusCode = 400;
                throw error;
            }
        }

        // Step 9: Clear customer's cart
        await connection.query(
            `DELETE FROM cart_items
             WHERE cart_id = ?`,
            [cartId]
        );

        // Step 10: Commit the transaction
        await connection.commit();

        // Return order details
        return {
            order_id: orderId,
            user_id: userId,
            total_amount: totalAmount,
            status: "pending",
            shipping_address: shippingAddress,
            items: cartItems.map(item => ({
                product_id: item.product_id,
                product_name: item.name,
                quantity: item.quantity,
                price: item.price
            }))
        };

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
}

module.exports = {
    checkout
};
