
require("dotenv").config();

const db = require("../src/config/db");
const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");

describe("Order API Security", () => {

    let testOrderId;
    let customerToken;
    let adminToken;
    let anotherCustomerToken;

    // Generate authentication tokens
    beforeAll(() => {
        customerToken = jwt.sign(
            { id: 2, role: "customer" },
            process.env.JWT_SECRET
        );

        anotherCustomerToken = jwt.sign(
            { id: 3, role: "customer" },
            process.env.JWT_SECRET
        );

        adminToken = jwt.sign(
            { id: 1, role: "admin" },
            process.env.JWT_SECRET
        );
    });

    // Create a temporary test order
    beforeAll(async () => {
        const [result] = await db.promise().query(
            `INSERT INTO orders
             (user_id, total_amount, shipping_address)
             VALUES (?, ?, ?)`,
            [2, 1499, "Jest Security Test Address"]
        );

        testOrderId = result.insertId;

        await db.promise().query(
            `INSERT INTO order_items
             (order_id, product_id, quantity, price)
             VALUES (?, ?, ?, ?)`,
            [testOrderId, 1, 1, 1499]
        );
    });

    // Clean up temporary test order
    afterAll(async () => {
        try {
            if (testOrderId) {
                await db.promise().query(
                    "DELETE FROM order_items WHERE order_id = ?",
                    [testOrderId]
                );

                await db.promise().query(
                    "DELETE FROM orders WHERE id = ?",
                    [testOrderId]
                );
            }
        } finally {
            await db.promise().end();
        }
    });

    test("Unauthenticated user should not access orders", async () => {
        const response = await request(app)
            .get("/api/orders");

        expect(response.statusCode).toBe(401);
    });

    test("Customer should not access all orders", async () => {
        const response = await request(app)
            .get("/api/orders")
            .set("Authorization", `Bearer ${customerToken}`);

        expect(response.statusCode).toBe(403);
    });

    test("Customer should not update order status", async () => {
        const response = await request(app)
            .put(`/api/orders/${testOrderId}`)
            .set("Authorization", `Bearer ${customerToken}`)
            .send({ status: "shipped" });

        expect(response.statusCode).toBe(403);
    });

    test("Customer should not delete orders", async () => {
        const response = await request(app)
            .delete(`/api/orders/${testOrderId}`)
            .set("Authorization", `Bearer ${customerToken}`);

        expect(response.statusCode).toBe(403);
    });

    test("Customer should access their own order", async () => {
        const response = await request(app)
            .get(`/api/orders/${testOrderId}`)
            .set("Authorization", `Bearer ${customerToken}`);

        expect(response.statusCode).toBe(200);
    });

    test("Another customer should not access that order", async () => {
        const response = await request(app)
            .get(`/api/orders/${testOrderId}`)
            .set("Authorization", `Bearer ${anotherCustomerToken}`);

        expect(response.statusCode).toBe(403);
    });

    test("Admin should access any order", async () => {
        const response = await request(app)
            .get(`/api/orders/${testOrderId}`)
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(200);
    });

});
