
require("dotenv").config();

const db = require("../src/config/db");
const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");

describe("Category API Security", () => {
    let customerToken;
    let adminToken;
    let createdCategoryId;

    const uniqueCategoryName = `Security Test Category ${Date.now()}`;

    beforeAll(() => {
        customerToken = jwt.sign(
            { id: 2, role: "customer" },
            process.env.JWT_SECRET
        );

        adminToken = jwt.sign(
            { id: 1, role: "admin" },
            process.env.JWT_SECRET
        );
    });

    test("Guest should be able to view categories", async () => {
        const response = await request(app)
            .get("/api/categories");

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

    test("Guest should not create a category", async () => {
        const response = await request(app)
            .post("/api/categories")
            .send({
                name: uniqueCategoryName,
                description: "Security test category"
            });

        expect(response.statusCode).toBe(401);
    });

    test("Guest should not update a category", async () => {
        const response = await request(app)
            .put("/api/categories/1")
            .send({ name: "Updated Category" });

        expect(response.statusCode).toBe(401);
    });

    test("Guest should not delete a category", async () => {
        const response = await request(app)
            .delete("/api/categories/1");

        expect(response.statusCode).toBe(401);
    });

    test("Customer should not create a category", async () => {
        const response = await request(app)
            .post("/api/categories")
            .set("Authorization", `Bearer ${customerToken}`)
            .send({
                name: uniqueCategoryName,
                description: "Security test category"
            });

        expect(response.statusCode).toBe(403);
    });

    test("Customer should not update a category", async () => {
        const response = await request(app)
            .put("/api/categories/1")
            .set("Authorization", `Bearer ${customerToken}`)
            .send({ name: "Updated Category" });

        expect(response.statusCode).toBe(403);
    });

    test("Customer should not delete a category", async () => {
        const response = await request(app)
            .delete("/api/categories/1")
            .set("Authorization", `Bearer ${customerToken}`);

        expect(response.statusCode).toBe(403);
    });

    test("Admin should successfully create a category", async () => {
        const response = await request(app)
            .post("/api/categories")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                name: uniqueCategoryName,
                description: "Category created by admin security test"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.categoryId).toBeDefined();

        createdCategoryId = response.body.categoryId;
    });

    afterAll(async () => {
        if (createdCategoryId) {
            await db.promise().query(
                "DELETE FROM categories WHERE id = ?",
                [createdCategoryId]
            );
        }

        await db.promise().end();
    });
});
