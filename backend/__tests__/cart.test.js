
const {
    addToCart,
    getUserCart,
    updateCartQuantity,
    removeFromCart,
    clearCart
} = require("../src/services/cartService");

const {
    createUser,
    deleteUser
} = require("../src/models/userModel");

const {
    getProductsById,
    updateProduct
} = require("../src/models/productModel");

const {
    getCartByUserId,
    getCartItems
} = require("../src/models/cartModel");

const db = require("../src/config/db");

let testUserId;
let testProduct;
let testCartItemId;

beforeAll(async () => {
    testUserId = await createUser({
        first_name: "Cart",
        last_name: "Tester",
        email: `cart.test.${Date.now()}@example.com`,
        password: "testpassword",
        phone: "9876543210"
    });

    testProduct = await getProductsById(1);

    if (!testProduct) {
        throw new Error("Test product with ID 1 not found");
    }

    // Ensure product is active and has sufficient stock.
    await db.promise().query(
        "UPDATE products SET status = 'active', stock = 100 WHERE id = ?",
        [testProduct.id]
    );
});

afterEach(async () => {
    if (testUserId) {
        const cart = await getCartByUserId(testUserId);

        if (cart) {
            await db.promise().query(
                "DELETE FROM cart_items WHERE cart_id = ?",
                [cart.id]
            );
        }
    }

    testCartItemId = undefined;
});

test("getUserCart should return an empty cart initially", async () => {
    const cart = await getUserCart(testUserId);

    expect(cart.items).toEqual([]);
    expect(cart.total).toBe(0);
});

test("addToCart should add a product successfully", async () => {
    const cart = await addToCart(testUserId, {
        product_id: testProduct.id,
        quantity: 2
    });

    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].product_id).toBe(testProduct.id);
    expect(cart.items[0].quantity).toBe(2);
});

test("addToCart should increase quantity for an existing product", async () => {
    await addToCart(testUserId, {
        product_id: testProduct.id,
        quantity: 2
    });

    const cart = await addToCart(testUserId, {
        product_id: testProduct.id,
        quantity: 3
    });

    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].quantity).toBe(5);
});

test("addToCart should reject invalid product ID or quantity", async () => {
    await expect(
        addToCart(testUserId, {
            product_id: testProduct.id,
            quantity: 0
        })
    ).rejects.toMatchObject({
        statusCode: 400
    });
});

test("addToCart should reject inactive products", async () => {
    await db.promise().query(
        "UPDATE products SET status = 'inactive' WHERE id = ?",
        [testProduct.id]
    );

    await expect(
        addToCart(testUserId, {
            product_id: testProduct.id,
            quantity: 1
        })
    ).rejects.toThrow("Product is not available");

    await db.promise().query(
        "UPDATE products SET status = 'active' WHERE id = ?",
        [testProduct.id]
    );
});

test("addToCart should reject quantity exceeding available stock", async () => {
    await db.promise().query(
        "UPDATE products SET stock = 2 WHERE id = ?",
        [testProduct.id]
    );

    await expect(
        addToCart(testUserId, {
            product_id: testProduct.id,
            quantity: 3
        })
    ).rejects.toThrow("Insufficient stock");

    await db.promise().query(
        "UPDATE products SET stock = 100 WHERE id = ?",
        [testProduct.id]
    );
});

test("updateCartQuantity should update the cart item quantity", async () => {
    const cart = await addToCart(testUserId, {
        product_id: testProduct.id,
        quantity: 2
    });

    testCartItemId = cart.items[0].cart_item_id;

    const updatedCart = await updateCartQuantity(
        testUserId,
        testCartItemId,
        4
    );

    expect(updatedCart.items[0].quantity).toBe(4);
});

test("removeFromCart should remove the cart item", async () => {
    const cart = await addToCart(testUserId, {
        product_id: testProduct.id,
        quantity: 2
    });

    testCartItemId = cart.items[0].cart_item_id;

    const updatedCart = await removeFromCart(
        testUserId,
        testCartItemId
    );

    expect(updatedCart.items).toHaveLength(0);
    expect(updatedCart.total).toBe("0.00");
});

test("clearCart should remove all items from the cart", async () => {
    await addToCart(testUserId, {
        product_id: testProduct.id,
        quantity: 2
    });

    const result = await clearCart(testUserId);

    expect(result.items).toEqual([]);
    expect(result.total).toBe("0.00");
});

afterAll(async () => {
    if (testUserId) {
        const cart = await getCartByUserId(testUserId);

        if (cart) {
            await db.promise().query(
                "DELETE FROM cart_items WHERE cart_id = ?",
                [cart.id]
            );

            await db.promise().query(
                "DELETE FROM carts WHERE id = ?",
                [cart.id]
            );
        }

        await deleteUser(testUserId);
    }

    await db.promise().end();
});
