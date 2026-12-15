
const {
    processCheckout
} = require("../src/services/checkoutService");

const {
    addToCart,
    clearCart
} = require("../src/services/cartService");

const {
    addAddress
} = require("../src/services/addressService");

const {
    createUser,
    deleteUser
} = require("../src/models/userModel");

const {
    getProductsById
} = require("../src/models/productModel");

const db = require("../src/config/db");

let testUserId;
let testAddressId;
let testProduct;
let originalStock;
let originalStatus;

const TEST_STOCK = 100;

const addressData = {
    full_name: "Checkout Tester",
    phone: "9876543210",
    address_line1: "Hitech City",
    address_line2: "Near Metro Station",
    city: "Hyderabad",
    state: "Telangana",
    postal_code: "500081",
    country: "India",
    address_type: "home"
};

beforeAll(async () => {
    // Create a dedicated test user
    testUserId = await createUser({
        first_name: "Checkout",
        last_name: "Tester",
        email: `checkout.test.${Date.now()}@example.com`,
        password: "testpassword",
        phone: "9876543212"
    });

    // Create a delivery address
    const address = await addAddress(testUserId, addressData);
    testAddressId = address.address_id;

    // Retrieve the test product
    testProduct = await getProductsById(1);

    if (!testProduct) {
        throw new Error("Test product with ID 1 not found");
    }

    // Save original product details
    originalStock = testProduct.stock;
    originalStatus = testProduct.status;

    // Prepare product for testing
    await db.promise().query(
        `UPDATE products
         SET stock = ?, status = 'active'
         WHERE id = ?`,
        [TEST_STOCK, testProduct.id]
    );
});

beforeEach(async () => {
    // Reset product before every test
    await db.promise().query(
        `UPDATE products
         SET stock = ?, status = 'active'
         WHERE id = ?`,
        [TEST_STOCK, testProduct.id]
    );
});

afterEach(async () => {
    if (testUserId) {
        // Remove test order items
        await db.promise().query(
            `DELETE oi FROM order_items oi
             INNER JOIN orders o ON oi.order_id = o.id
             WHERE o.user_id = ?`,
            [testUserId]
        );

        // Remove test orders
        await db.promise().query(
            "DELETE FROM orders WHERE user_id = ?",
            [testUserId]
        );

        // Clear test cart
        await db.promise().query(
            `DELETE ci FROM cart_items ci
             INNER JOIN carts c ON ci.cart_id = c.id
             WHERE c.user_id = ?`,
            [testUserId]
        );
    }

    // Restore test product for the next test
    await db.promise().query(
        `UPDATE products
         SET stock = ?, status = 'active'
         WHERE id = ?`,
        [TEST_STOCK, testProduct.id]
    );
});

test("processCheckout should successfully place an order", async () => {
    await addToCart(testUserId, {
        product_id: testProduct.id,
        quantity: 2
    });

    const order = await processCheckout(
        testUserId,
        testAddressId
    );

    expect(order.order_id).toBeDefined();
    expect(order.user_id).toBe(testUserId);
    expect(order.status).toBe("pending");

    expect(order.total_amount).toBe(
        (Number(testProduct.price) * 2).toFixed(2)
    );

    expect(order.items).toHaveLength(1);
    expect(order.items[0].quantity).toBe(2);

    // Verify stock reduction
    const [products] = await db.promise().query(
        "SELECT stock FROM products WHERE id = ?",
        [testProduct.id]
    );

    expect(products[0].stock).toBe(TEST_STOCK - 2);

    // Verify cart is cleared
    const [cartItems] = await db.promise().query(
        `SELECT ci.*
         FROM cart_items ci
         INNER JOIN carts c ON ci.cart_id = c.id
         WHERE c.user_id = ?`,
        [testUserId]
    );

    expect(cartItems).toHaveLength(0);
});

test("processCheckout should reject an empty cart", async () => {
    // Create cart and then clear its items
    await addToCart(testUserId, {
        product_id: testProduct.id,
        quantity: 1
    });

    await clearCart(testUserId);

    await expect(
        processCheckout(testUserId, testAddressId)
    ).rejects.toThrow("Your cart is empty");
});

test("processCheckout should reject an invalid address", async () => {
    await addToCart(testUserId, {
        product_id: testProduct.id,
        quantity: 1
    });

    await expect(
        processCheckout(testUserId, 99999999)
    ).rejects.toThrow("Delivery address not found");
});

test("processCheckout should reject insufficient stock", async () => {
    await addToCart(testUserId, {
        product_id: testProduct.id,
        quantity: 1
    });

    // Reduce stock after adding the item to the cart
    await db.promise().query(
        "UPDATE products SET stock = 0 WHERE id = ?",
        [testProduct.id]
    );

    await expect(
        processCheckout(testUserId, testAddressId)
    ).rejects.toThrow(
        `Insufficient stock for product ${testProduct.name}`
    );

    // Verify cart item remains after rollback
    const [cartItems] = await db.promise().query(
        `SELECT ci.*
         FROM cart_items ci
         INNER JOIN carts c ON ci.cart_id = c.id
         WHERE c.user_id = ?`,
        [testUserId]
    );

    expect(cartItems).toHaveLength(1);
});

test("processCheckout should reject inactive products", async () => {
    await addToCart(testUserId, {
        product_id: testProduct.id,
        quantity: 1
    });

    // Make product inactive after adding it to the cart
    await db.promise().query(
        "UPDATE products SET status = 'inactive' WHERE id = ?",
        [testProduct.id]
    );

    await expect(
        processCheckout(testUserId, testAddressId)
    ).rejects.toThrow(
        `Product ${testProduct.name} is currently unavailable`
    );
});

test("processCheckout should reject invalid user and address IDs", async () => {
    await expect(
        processCheckout(0, testAddressId)
    ).rejects.toThrow("Invalid user ID");

    await expect(
        processCheckout(testUserId, 0)
    ).rejects.toThrow("Invalid address ID");
});

afterAll(async () => {
    if (testUserId) {
        // Delete test order items
        await db.promise().query(
            `DELETE oi FROM order_items oi
             INNER JOIN orders o ON oi.order_id = o.id
             WHERE o.user_id = ?`,
            [testUserId]
        );

        // Delete test orders
        await db.promise().query(
            "DELETE FROM orders WHERE user_id = ?",
            [testUserId]
        );

        // Delete test cart items and cart
        await db.promise().query(
            `DELETE ci FROM cart_items ci
             INNER JOIN carts c ON ci.cart_id = c.id
             WHERE c.user_id = ?`,
            [testUserId]
        );

        await db.promise().query(
            "DELETE FROM carts WHERE user_id = ?",
            [testUserId]
        );

        // Delete test address
        await db.promise().query(
            "DELETE FROM addresses WHERE user_id = ?",
            [testUserId]
        );

        // Delete test user
        await deleteUser(testUserId);
    }

    // Restore original product stock and status
    if (testProduct) {
        await db.promise().query(
            `UPDATE products
             SET stock = ?, status = ?
             WHERE id = ?`,
            [originalStock, originalStatus, testProduct.id]
        );
    }

    await db.promise().end();
});
