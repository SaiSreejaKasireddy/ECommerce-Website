
const {
    createProductReview,
    getProductReviews,
    updateProductReview,
    removeProductReview
} = require("../src/services/reviewService");

const {
    createUser,
    deleteUser
} = require("../src/models/userModel");

const {
    getProductsById
} = require("../src/models/productModel");

const db = require("../src/config/db");

let testUserId;
let anotherUserId;
let testProduct;

beforeAll(async () => {
    testUserId = await createUser({
        first_name: "Review",
        last_name: "Tester",
        email: `review.test.${Date.now()}@example.com`,
        password: "testpassword",
        phone: "9876543210"
    });

    anotherUserId = await createUser({
        first_name: "Another",
        last_name: "Reviewer",
        email: `review.other.${Date.now()}@example.com`,
        password: "testpassword",
        phone: "9876543211"
    });

    testProduct = await getProductsById(1);

    if (!testProduct) {
        throw new Error("Test product with ID 1 not found");
    }
});

afterEach(async () => {
    if (testUserId && anotherUserId) {
        await db.promise().query(
            "DELETE FROM reviews WHERE user_id IN (?, ?)",
            [testUserId, anotherUserId]
        );
    }
});

test("createProductReview should add a review successfully", async () => {
    const result = await createProductReview(
        testUserId,
        testProduct.id,
        5,
        "Excellent product"
    );

    expect(result.affectedRows).toBe(1);

    const data = await getProductReviews(testProduct.id);

    expect(data.reviews).toHaveLength(1);
    expect(data.reviews[0].rating).toBe(5);
    expect(data.reviews[0].comment).toBe("Excellent product");
});

test("getProductReviews should return an empty review list initially", async () => {
    const result = await getProductReviews(testProduct.id);

    expect(result.reviews).toEqual([]);
    expect(Number(result.ratingSummary.total_reviews)).toBe(0);
    expect(Number(result.ratingSummary.average_rating)).toBe(0);
});

test("getProductReviews should calculate average rating correctly", async () => {
    await createProductReview(testUserId, testProduct.id, 4, "Good");
    await createProductReview(anotherUserId, testProduct.id, 2, "Average");

    const result = await getProductReviews(testProduct.id);

    expect(result.reviews).toHaveLength(2);
    expect(Number(result.ratingSummary.total_reviews)).toBe(2);
    expect(Number(result.ratingSummary.average_rating)).toBe(3);
});

test("createProductReview should reject duplicate reviews", async () => {
    await createProductReview(
        testUserId,
        testProduct.id,
        5,
        "First review"
    );

    await expect(
        createProductReview(
            testUserId,
            testProduct.id,
            4,
            "Second review"
        )
    ).rejects.toMatchObject({
        statusCode: 409
    });
});

test("createProductReview should reject rating below 1", async () => {
    await expect(
        createProductReview(testUserId, testProduct.id, 0, "Invalid")
    ).rejects.toMatchObject({
        statusCode: 400
    });
});

test("createProductReview should reject rating above 5", async () => {
    await expect(
        createProductReview(testUserId, testProduct.id, 6, "Invalid")
    ).rejects.toMatchObject({
        statusCode: 400
    });
});

test("createProductReview should reject non-integer ratings", async () => {
    await expect(
        createProductReview(testUserId, testProduct.id, 4.5, "Invalid")
    ).rejects.toMatchObject({
        statusCode: 400
    });
});

test("createProductReview should reject invalid product IDs", async () => {
    await expect(
        createProductReview(testUserId, -5, 5, "Invalid")
    ).rejects.toMatchObject({
        statusCode: 400
    });
});

test("createProductReview should reject non-existent products", async () => {
    await expect(
        createProductReview(testUserId, 999999, 5, "Invalid")
    ).rejects.toMatchObject({
        statusCode: 404
    });
});

test("updateProductReview should update an existing review", async () => {
    await createProductReview(
        testUserId,
        testProduct.id,
        5,
        "Original review"
    );

    const result = await updateProductReview(
        testUserId,
        testProduct.id,
        4,
        "Updated review"
    );

    expect(result.affectedRows).toBe(1);

    const data = await getProductReviews(testProduct.id);

    expect(data.reviews[0].rating).toBe(4);
    expect(data.reviews[0].comment).toBe("Updated review");
});

test("updateProductReview should reject a review belonging to another user", async () => {
    await createProductReview(
        testUserId,
        testProduct.id,
        5,
        "My review"
    );

    await expect(
        updateProductReview(
            anotherUserId,
            testProduct.id,
            3,
            "Trying to update another review"
        )
    ).rejects.toMatchObject({
        statusCode: 404
    });
});

test("removeProductReview should delete an existing review", async () => {
    await createProductReview(
        testUserId,
        testProduct.id,
        5,
        "Review to delete"
    );

    const result = await removeProductReview(
        testUserId,
        testProduct.id
    );

    expect(result.affectedRows).toBe(1);

    const data = await getProductReviews(testProduct.id);

    expect(data.reviews).toHaveLength(0);
});

test("removeProductReview should reject a review that does not exist", async () => {
    await expect(
        removeProductReview(testUserId, testProduct.id)
    ).rejects.toMatchObject({
        statusCode: 404
    });
});

afterAll(async () => {
    if (testUserId && anotherUserId) {
        await db.promise().query(
            "DELETE FROM reviews WHERE user_id IN (?, ?)",
            [testUserId, anotherUserId]
        );

        await deleteUser(testUserId);
        await deleteUser(anotherUserId);
    }

    await db.promise().end();
});
