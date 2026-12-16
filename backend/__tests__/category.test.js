
require("dotenv").config();

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");
const db = require("../src/config/db");

let adminToken;
const createdCategoryIds = [];

const testSuffix = Date.now();

beforeAll(() => {
    adminToken = jwt.sign(
        { id: 1, role: "admin" },
        process.env.JWT_SECRET
    );
});

// Helper function to create a category using admin authentication
async function createTestCategory(name) {
    const response = await request(app)
        .post("/api/categories")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
            name,
            description: "Temporary category created for testing"
        });

    expect(response.statusCode).toBe(201);

    const categoryId = response.body.categoryId;
    createdCategoryIds.push(categoryId);

    return categoryId;
}

test("GET /api/categories should return all categories", async () => {
    const response = await request(app)
        .get("/api/categories");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
});

test("POST /api/categories should create a new category", async () => {
    const response = await request(app)
        .post("/api/categories")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
            name: `Jest Test Category ${testSuffix}`,
            description: "Temporary category created for testing"
        });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Category created successfully");
    expect(response.body.categoryId).toBeDefined();

    createdCategoryIds.push(response.body.categoryId);
});

test("PUT /api/categories/:id should reject duplicate category name", async () => {
    const firstCategoryId = await createTestCategory(
        `Jest Duplicate First ${testSuffix}`
    );

    const secondCategoryId = await createTestCategory(
        `Jest Duplicate Second ${testSuffix}`
    );

    const response = await request(app)
        .put(`/api/categories/${secondCategoryId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
            name: `Jest Duplicate First ${testSuffix}`,
            description: "Updated description"
        });

    expect(response.statusCode).toBe(409);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Category already exists");
});

test("PUT /api/categories/:id should update a category", async () => {
    const categoryId = await createTestCategory(
        `Jest Update Category ${testSuffix}`
    );

    const response = await request(app)
        .put(`/api/categories/${categoryId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
            name: `Jest Updated Category ${testSuffix}`,
            description: "Updated description"
        });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Category updated successfully");
});

test("DELETE /api/categories/:id should delete a category", async () => {
    const categoryId = await createTestCategory(
        `Jest Delete Category ${testSuffix}`
    );

    const response = await request(app)
        .delete(`/api/categories/${categoryId}`)
        .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
});

test("DELETE /api/categories/:id should return 404 for a nonexistent category", async () => {
    const response = await request(app)
        .delete("/api/categories/999999")
        .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Category not found");
});

afterAll(async () => {
    for (const categoryId of createdCategoryIds) {
        await db.promise().query(
            "DELETE FROM categories WHERE id = ?",
            [categoryId]
        );
    }

    await db.promise().end();
});
