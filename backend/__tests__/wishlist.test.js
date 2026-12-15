
const {
    addProductToWishlist,
    getUserWishlist,
    removeProductFromWishlist
} = require("../src/services/wishlistService");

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
    // Create first test customer
    testUserId = await createUser({
        first_name: "Wishlist",
        last_name: "Tester",
        email: `wishlist.test.${Date.now()}@example.com`,
        password: "testpassword",
        phone: "9876543210"
    });

    // Create another customer to test user isolation
    anotherUserId = await createUser({
        first_name: "Another",
        last_name: "Customer",
        email: `wishlist.other.${Date.now()}@example.com`,
        password: "testpassword",
        phone: "9876543211"
    });

    testProduct = await getProductsById(1);

    if (!testProduct) {
        throw new Error("Test product with ID 1 not found");
    }
});

afterEach(async () => {
    // Clean wishlist entries created by these test users
    if (testUserId && anotherUserId) {
        await db.promise().query(
            "DELETE FROM wishlist WHERE user_id IN (?, ?)",
            [testUserId, anotherUserId]
        );
    }
});

test("addProductToWishlist should add a product successfully", async () => {
    const result = await addProductToWishlist(
        testUserId,
        testProduct.id
    );

    expect(result.affectedRows).toBe(1);

    const wishlist = await getUserWishlist(testUserId);

    expect(wishlist).toHaveLength(1);
    expect(wishlist[0].product_id).toBe(testProduct.id);
});

test("getUserWishlist should return an empty wishlist initially", async () => {
    const wishlist = await getUserWishlist(testUserId);

    expect(wishlist).toEqual([]);
});

test("getUserWishlist should return the user's products", async () => {
    await addProductToWishlist(testUserId, testProduct.id);

    const wishlist = await getUserWishlist(testUserId);

    expect(wishlist).toHaveLength(1);
    expect(wishlist[0].name).toBe(testProduct.name);
});

test("removeProductFromWishlist should remove a product successfully", async () => {
    await addProductToWishlist(testUserId, testProduct.id);

    const result = await removeProductFromWishlist(
        testUserId,
        testProduct.id
    );

    expect(result.affectedRows).toBe(1);

    const wishlist = await getUserWishlist(testUserId);

    expect(wishlist).toHaveLength(0);
});

test("addProductToWishlist should reject duplicate products", async () => {
    await addProductToWishlist(testUserId, testProduct.id);

    await expect(
        addProductToWishlist(testUserId, testProduct.id)
    ).rejects.toMatchObject({
        statusCode: 409
    });
});

test("addProductToWishlist should reject invalid product IDs", async () => {
    await expect(
        addProductToWishlist(testUserId, -5)
    ).rejects.toMatchObject({
        statusCode: 400
    });
});

test("addProductToWishlist should reject non-existent products", async () => {
    await expect(
        addProductToWishlist(testUserId, 999999)
    ).rejects.toMatchObject({
        statusCode: 404
    });
});

test("removeProductFromWishlist should reject products not in wishlist", async () => {
    await expect(
        removeProductFromWishlist(testUserId, testProduct.id)
    ).rejects.toMatchObject({
        statusCode: 404
    });
});

test("each user should have an independent wishlist", async () => {
    await addProductToWishlist(testUserId, testProduct.id);

    const firstUserWishlist = await getUserWishlist(testUserId);
    const secondUserWishlist = await getUserWishlist(anotherUserId);

    expect(firstUserWishlist).toHaveLength(1);
    expect(secondUserWishlist).toHaveLength(0);
});

afterAll(async () => {
    if (testUserId && anotherUserId) {
        await db.promise().query(
            "DELETE FROM wishlist WHERE user_id IN (?, ?)",
            [testUserId, anotherUserId]
        );

        await deleteUser(testUserId);
        await deleteUser(anotherUserId);
    }

    await db.promise().end();
});
