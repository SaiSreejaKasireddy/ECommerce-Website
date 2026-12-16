
require("dotenv").config();

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");
const db = require("../src/config/db");

describe("Users API", () => {
    let adminToken;
    let customerToken;

    const testEmail = `jesttest${Date.now()}@test.com`;

    beforeAll(() => {
        adminToken = jwt.sign(
            { id: 1, role: "admin" },
            process.env.JWT_SECRET
        );

        customerToken = jwt.sign(
            { id: 21, role: "customer" },
            process.env.JWT_SECRET
        );
    });

    // ---------------- AUTHORIZATION TESTS ----------------

    test("Guest should not view all users", async () => {
        const response = await request(app)
            .get("/api/users");

        expect(response.statusCode).toBe(401);
    });

    test("Customer should not view all users", async () => {
        const response = await request(app)
            .get("/api/users")
            .set("Authorization", `Bearer ${customerToken}`);

        expect(response.statusCode).toBe(403);
    });

    test("Admin should view all users", async () => {
        const response = await request(app)
            .get("/api/users")
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toBeInstanceOf(Array);
    });

    test("Admin should view a user by ID", async () => {
        const response = await request(app)
            .get("/api/users/21")
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.id).toBe(21);
    });

    test("Admin should receive 404 for nonexistent user", async () => {
        const response = await request(app)
            .get("/api/users/9999")
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("User not found");
    });

    test("Guest should not access user email lookup", async () => {
        const response = await request(app)
            .get("/api/users/email/rahul@test.com");

        expect(response.statusCode).toBe(401);
    });

    test("Admin should access user email lookup without password exposure", async () => {
        const response = await request(app)
            .get("/api/users/email/rahul@test.com")
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.email).toBe("rahul@test.com");
        expect(response.body.data.password).toBeUndefined();
    });

    // ---------------- REGISTRATION TESTS ----------------

    test("Should create a new user", async () => {
        const newUser = {
            first_name: "Jest",
            last_name: "Test",
            email: testEmail,
            password: "Test@1234",
            phone: "9999999999"
        };

        const response = await request(app)
            .post("/api/users")
            .send(newUser);

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.userId).toBeDefined();
    });

    test("Should reject duplicate user email", async () => {
        const duplicateUser = {
            first_name: "Duplicate",
            last_name: "Test",
            email: testEmail,
            password: "test@1234",
            phone: "9999999998"
        };

        const response = await request(app)
            .post("/api/users")
            .send(duplicateUser);

        expect(response.statusCode).toBe(409);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Email already registered");
    });

    test("Should reject missing required fields", async () => {
        const response = await request(app)
            .post("/api/users")
            .send({
                first_name: "Test",
                last_name: "User",
                email: "missing@test.com"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            "All requirements were not entered.."
        );
    });

    test("Should reject invalid email", async () => {
        const response = await request(app)
            .post("/api/users")
            .send({
                first_name: "Test",
                last_name: "User",
                email: "invalidemail",
                password: "Test@1234",
                phone: "9999999996"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            "Enter proper email format"
        );
    });

    test("Should reject short password", async () => {
        const response = await request(app)
            .post("/api/users")
            .send({
                first_name: "Test",
                last_name: "User",
                email: "shortpassword@test.com",
                password: "1234",
                phone: "9999999995"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            "Enter password whose length is greater than 8"
        );
    });

    // ---------------- UPDATE TESTS ----------------

    test("Customer should update their own profile", async () => {
        const response = await request(app)
            .put("/api/users/21")
            .set("Authorization", `Bearer ${customerToken}`)
            .send({
                first_name: "Rahul Updated",
                last_name: "Sharma",
                email: "rahul@test.com",
                phone: "9999999999"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("User updated successfully");
    });

    test("Customer should not update another user's profile", async () => {
        const response = await request(app)
            .put("/api/users/3")
            .set("Authorization", `Bearer ${customerToken}`)
            .send({
                first_name: "Unauthorized",
                last_name: "Update",
                email: "unauthorized@test.com",
                phone: "9999999999"
            });

        expect(response.statusCode).toBe(403);
    });

    test("Guest should not update a user", async () => {
        const response = await request(app)
            .put("/api/users/21")
            .send({
                first_name: "Test",
                last_name: "User",
                email: "rahul@test.com",
                phone: "9999999999"
            });

        expect(response.statusCode).toBe(401);
    });

    test("Admin should update a user", async () => {
        const response = await request(app)
            .put("/api/users/21")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                first_name: "Rahul Updated",
                last_name: "Sharma",
                email: "rahul@test.com",
                phone: "9999999999"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

    test("Admin should receive 404 when updating nonexistent user", async () => {
        const response = await request(app)
            .put("/api/users/9999")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                first_name: "Test",
                last_name: "User",
                email: "nonexistinguser@test.com",
                phone: "9999999999"
            });

        expect(response.statusCode).toBe(404);
        expect(response.body.message).toBe("User not found");
    });

    test("Admin update should reject duplicate email", async () => {
        const response = await request(app)
            .put("/api/users/21")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                first_name: "Rahul",
                last_name: "Sharma",
                email: "priya@test.com",
                phone: "9999999999"
            });

        expect(response.statusCode).toBe(409);
        expect(response.body.message).toBe("Email already registered");
    });

    test("Admin update should reject invalid data", async () => {
        const response = await request(app)
            .put("/api/users/21")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                first_name: "Rahul"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            "First name,last name and email are required"
        );
    });

    // ---------------- DELETE TESTS ----------------

    test("Customer should not delete another user", async () => {
        const response = await request(app)
            .delete("/api/users/21")
            .set("Authorization", `Bearer ${customerToken}`);

        expect(response.statusCode).toBe(403);
    });

    test("Admin should delete a user", async () => {
        const newUser = {
            first_name: "Delete",
            last_name: "Test",
            email: `deletetest${Date.now()}@test.com`,
            password: "Test@1234",
            phone: "9999999997"
        };

        const createResponse = await request(app)
            .post("/api/users")
            .send(newUser);

        expect(createResponse.statusCode).toBe(201);

        const userId = createResponse.body.userId;

        const deleteResponse = await request(app)
            .delete(`/api/users/${userId}`)
            .set("Authorization", `Bearer ${adminToken}`);

        expect(deleteResponse.statusCode).toBe(200);
        expect(deleteResponse.body.success).toBe(true);
        expect(deleteResponse.body.message).toBe("deleted successfully");
    });

    test("Admin should receive 404 when deleting nonexistent user", async () => {
        const response = await request(app)
            .delete("/api/users/9999")
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("User not found");
    });

    afterAll(async () => {
        await db.promise().query(
            "DELETE FROM users WHERE email = ?",
            [testEmail]
        );

        await db.promise().end();
    });
});
