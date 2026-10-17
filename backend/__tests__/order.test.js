
const {
    getAllOrders,
    createOrder,
    getOrderById,
    updateOrderStatus,
    deleteOrder
} = require("../src/models/orderModel");

const db = require("../src/config/db");

let testOrderId;

// 1. GET — Fetch all orders and fetch an order by ID

test("getAllOrders should return all orders", async () => {
    const orders = await getAllOrders();

    expect(Array.isArray(orders)).toBe(true);

    // Check GET by ID using an order that actually exists.
    if (orders.length > 0) {
        const order = await getOrderById(orders[0].id);

        expect(order).toBeDefined();
        expect(order.id).toBe(orders[0].id);
        expect(Array.isArray(order.items)).toBe(true);
    }
});

// 2. POST — Create a new order
test("createOrder should create a new order", async () => {
    testOrderId = await createOrder({
        user_id: 21,
        shipping_address: "Jest Test Address",
        items: [
            {
                product_id: 1,
                quantity: 1
            }
        ]
    });

    expect(testOrderId).toBeDefined();
    expect(typeof testOrderId).toBe("number");

    const order = await getOrderById(testOrderId);

    expect(order).toBeDefined();
    expect(order.user_id).toBe(21);
    expect(order.shipping_address).toBe("Jest Test Address");
});

// 3. PUT — Update the order status
test("updateOrderStatus should update the order status", async () => {
    const result = await updateOrderStatus(testOrderId, "confirmed");

    expect(result.affectedRows).toBe(1);

    const order = await getOrderById(testOrderId);

    expect(order.status).toBe("confirmed");
});

// 4. DELETE — Delete the test order
test("deleteOrder should delete the order", async () => {
    const result = await deleteOrder(testOrderId);

    expect(result.affectedRows).toBe(1);

    const deletedOrder = await getOrderById(testOrderId);

    expect(deletedOrder).toBeUndefined();
});

afterAll(async () => {
    await db.promise().end();
});
