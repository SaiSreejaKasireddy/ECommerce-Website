
require("dotenv").config();

const db = require("../src/config/db");
const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");

describe("Admin Dashboard API Security", () => {
    let customerToken;
    let adminToken;

    beforeAll(() => {
        customerToken = jwt.sign(
            { id: 2, role: "customer" },
            process.env.JWT_SECRET
        );

        adminToken = jwt.sign(
            { id: 48, role: "admin" },
            process.env.JWT_SECRET
        );
    });

    test("Guest should not access admin dashboard", async () => {
        const response = await request(app)
            .get("/api/admin/stats");

        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);
    });

    test("Customer should not access admin dashboard", async () => {
        const response = await request(app)
            .get("/api/admin/stats")
            .set("Authorization", `Bearer ${customerToken}`);

        expect(response.statusCode).toBe(403);
        expect(response.body.success).toBe(false);
    });

    test("Admin should successfully access dashboard statistics", async () => {
        const response = await request(app)
            .get("/api/admin/stats")
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);

        const data = response.body.data;

        expect(data).toHaveProperty("overview");
        expect(data).toHaveProperty("users");
        expect(data).toHaveProperty("products");
        expect(data).toHaveProperty("orders");
        expect(data).toHaveProperty("sales");
        expect(data).toHaveProperty("customers");
        expect(data).toHaveProperty("reviews");
        expect(data).toHaveProperty("charts");

        expect(Array.isArray(data.recentOrders)).toBe(true);
        expect(Array.isArray(data.recentCustomers)).toBe(true);
        expect(Array.isArray(data.lowStockProducts)).toBe(true);
    });

    afterAll(async () => {
        await db.promise().end();
    });
});
