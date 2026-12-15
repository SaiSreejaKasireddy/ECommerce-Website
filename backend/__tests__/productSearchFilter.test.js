
const {
    searchProducts,
    getFilteredProducts
} = require("../src/models/productModel");

const {
    filterProducts
} = require("../src/services/productService");

const db = require("../src/config/db");

// PRODUCT SEARCH TESTS

test("searchProducts should return matching products", async () => {
    const products = await searchProducts("HeadPhones");

    expect(Array.isArray(products)).toBe(true);
    expect(products.length).toBeGreaterThan(0);
});

test("searchProducts should return empty array for unavailable keyword", async () => {
    const products = await searchProducts("xyz123");

    expect(products).toEqual([]);
});


// PRODUCT FILTERING TESTS

test("getFilteredProducts should filter by category", async () => {
    const products = await getFilteredProducts({
        category_id: 1
    });

    expect(products.length).toBeGreaterThan(0);

    products.forEach(product => {
        expect(product.category_id).toBe(1);
    });
});

test("getFilteredProducts should filter by minimum price", async () => {
    const products = await getFilteredProducts({
        minPrice: 500
    });

    products.forEach(product => {
        expect(Number(product.price)).toBeGreaterThanOrEqual(500);
    });
});

test("getFilteredProducts should filter by maximum price", async () => {
    const products = await getFilteredProducts({
        maxPrice: 1000
    });

    products.forEach(product => {
        expect(Number(product.price)).toBeLessThanOrEqual(1000);
    });
});

test("getFilteredProducts should return only in-stock products", async () => {
    const products = await getFilteredProducts({
        inStock: "true"
    });

    products.forEach(product => {
        expect(product.stock).toBeGreaterThan(0);
    });
});


// PRODUCT SORTING TESTS

test("getFilteredProducts should sort products by ascending price", async () => {
    const products = await getFilteredProducts({
        sort: "price_asc"
    });

    for (let i = 0; i < products.length - 1; i++) {
        expect(Number(products[i].price))
            .toBeLessThanOrEqual(Number(products[i + 1].price));
    }
});

test("getFilteredProducts should sort products by descending price", async () => {
    const products = await getFilteredProducts({
        sort: "price_desc"
    });

    for (let i = 0; i < products.length - 1; i++) {
        expect(Number(products[i].price))
            .toBeGreaterThanOrEqual(Number(products[i + 1].price));
    }
});

test("getFilteredProducts should sort products by newest first", async () => {
    const products = await getFilteredProducts({
        sort: "newest"
    });

    for (let i = 0; i < products.length - 1; i++) {
        expect(new Date(products[i].created_at).getTime())
            .toBeGreaterThanOrEqual(
                new Date(products[i + 1].created_at).getTime()
            );
    }
});

test("getFilteredProducts should combine multiple filters", async () => {
    const products = await getFilteredProducts({
        category_id: 1,
        minPrice: 500,
        maxPrice: 2000,
        inStock: "true",
        sort: "price_asc"
    });

    products.forEach(product => {
        expect(product.category_id).toBe(1);
        expect(Number(product.price)).toBeGreaterThanOrEqual(500);
        expect(Number(product.price)).toBeLessThanOrEqual(2000);
        expect(product.stock).toBeGreaterThan(0);
    });

    for (let i = 0; i < products.length - 1; i++) {
        expect(Number(products[i].price))
            .toBeLessThanOrEqual(Number(products[i + 1].price));
    }
});




// SERVICE VALIDATION TESTS

test("filterProducts should reject invalid category ID", async () => {
    await expect(
        filterProducts({ category_id: "abc" })
    ).rejects.toThrow("Invalid category ID");
});

test("filterProducts should reject negative minimum price", async () => {
    await expect(
        filterProducts({ minPrice: -500 })
    ).rejects.toThrow("Invalid minimum price");
});

test("filterProducts should reject negative maximum price", async () => {
    await expect(
        filterProducts({ maxPrice: -100 })
    ).rejects.toThrow("Invalid maximum price");
});

test("filterProducts should reject minimum price greater than maximum price", async () => {
    await expect(
        filterProducts({
            minPrice: 2000,
            maxPrice: 500
        })
    ).rejects.toThrow("Minimum price cannot exceed maximum price");
});

test("filterProducts should reject invalid stock filter", async () => {
    await expect(
        filterProducts({ inStock: "yes" })
    ).rejects.toThrow("inStock must be true or false");
});

test("filterProducts should reject invalid sorting option", async () => {
    await expect(
        filterProducts({ sort: "random" })
    ).rejects.toThrow("Invalid sorting option");
});



test("searchProductsByKeyword should reject empty keyword", async () => {
    const { searchProductsByKeyword } =
        require("../src/services/productService");

    await expect(
        searchProductsByKeyword("")
    ).rejects.toThrow("Search keyword is required");
});

afterAll(async () => {
    await db.promise().end();
});
