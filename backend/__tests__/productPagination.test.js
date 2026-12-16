
const {
    getPaginatedProducts,
    getProductsCount
} = require("../src/models/productModel");

const {
    fetchPaginatedProducts
} = require("../src/services/productService");

const db = require("../src/config/db");

// MODEL TESTS

test("getPaginatedProducts should return products for page 1", async () => {
    const products = await getPaginatedProducts(10, 0);

    expect(Array.isArray(products)).toBe(true);
    expect(products.length).toBeLessThanOrEqual(10);
});

test("getPaginatedProducts should return products for page 2", async () => {
    const products = await getPaginatedProducts(5, 5);

    expect(Array.isArray(products)).toBe(true);
    expect(products.length).toBeLessThanOrEqual(5);
});

test("getProductsCount should return total product count", async () => {
    const total = await getProductsCount();

    expect(Number(total)).toBeGreaterThan(0);
});

// SERVICE TESTS

test("fetchPaginatedProducts should use default pagination", async () => {
    const result = await fetchPaginatedProducts();

    expect(result.products.length).toBeLessThanOrEqual(10);
    expect(result.pagination.currentPage).toBe(1);
    expect(result.pagination.limit).toBe(10);
});

test("fetchPaginatedProducts should support custom page and limit", async () => {
    const result = await fetchPaginatedProducts(2, 5);

    expect(result.pagination.currentPage).toBe(2);
    expect(result.pagination.limit).toBe(5);
    expect(result.products.length).toBeLessThanOrEqual(5);
});

test("fetchPaginatedProducts should return correct pagination metadata", async () => {
    const result = await fetchPaginatedProducts(1, 5);

    expect(result.pagination.totalProducts).toBeGreaterThan(0);
    expect(result.pagination.totalPages).toBe(
        Math.ceil(result.pagination.totalProducts / 5)
    );
    expect(result.pagination.hasPreviousPage).toBe(false);
});

test("fetchPaginatedProducts should reject page zero", async () => {
    await expect(
        fetchPaginatedProducts(0, 10)
    ).rejects.toThrow("Page must be a positive integer");
});

test("fetchPaginatedProducts should reject negative page", async () => {
    await expect(
        fetchPaginatedProducts(-1, 10)
    ).rejects.toThrow("Page must be a positive integer");
});

test("fetchPaginatedProducts should reject invalid page", async () => {
    await expect(
        fetchPaginatedProducts("abc", 10)
    ).rejects.toThrow("Page must be a positive integer");
});

test("fetchPaginatedProducts should reject zero limit", async () => {
    await expect(
        fetchPaginatedProducts(1, 0)
    ).rejects.toThrow("Limit must be between 1 and 100");
});

test("fetchPaginatedProducts should reject limit greater than 100", async () => {
    await expect(
        fetchPaginatedProducts(1, 101)
    ).rejects.toThrow("Limit must be between 1 and 100");
});

test("fetchPaginatedProducts should return empty products for an out-of-range page", async () => {
    const result = await fetchPaginatedProducts(9999, 10);

    expect(result.products).toEqual([]);
    expect(result.pagination.hasNextPage).toBe(false);
    expect(result.pagination.hasPreviousPage).toBe(true);
});

afterAll(async () => {
    await db.promise().end();
});
