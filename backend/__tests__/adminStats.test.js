const {
    getAdminDashboardStats
} = require("../src/services/adminStatsService");
const {
    getUserStats,
    getProductStats,
    getOrderStats
} = require("../src/models/adminStatsModel");

const db = require("../src/config/db");

// USER STATISTICS TESTS

test("should return user statistics", async () => {
    const result = await getUserStats();

    expect(result).toBeDefined();
    expect(Number(result.totalUsers)).toBeGreaterThanOrEqual(0);
    expect(Number(result.totalCustomers)).toBeGreaterThanOrEqual(0);
    expect(Number(result.totalAdmins)).toBeGreaterThanOrEqual(0);
    expect(Number(result.activeUsers)).toBeGreaterThanOrEqual(0);
    expect(Number(result.inactiveUsers)).toBeGreaterThanOrEqual(0);
});

// PRODUCT STATISTICS TESTS

test("should return product statistics", async () => {
    const result = await getProductStats();

    expect(result).toBeDefined();
    expect(Number(result.totalProducts)).toBeGreaterThanOrEqual(0);
    expect(Number(result.activeProducts)).toBeGreaterThanOrEqual(0);
    expect(Number(result.inactiveProducts)).toBeGreaterThanOrEqual(0);
    expect(Number(result.outOfStock)).toBeGreaterThanOrEqual(0);
    expect(Number(result.lowStock)).toBeGreaterThanOrEqual(0);
});

// ORDER STATISTICS TESTS

test("should return order statistics", async () => {
    const result = await getOrderStats();

    expect(result).toBeDefined();
    expect(Number(result.totalOrders)).toBeGreaterThanOrEqual(0);
    expect(Number(result.pendingOrders)).toBeGreaterThanOrEqual(0);
    expect(Number(result.confirmedOrders)).toBeGreaterThanOrEqual(0);
    expect(Number(result.shippedOrders)).toBeGreaterThanOrEqual(0);
    expect(Number(result.deliveredOrders)).toBeGreaterThanOrEqual(0);
    expect(Number(result.cancelledOrders)).toBeGreaterThanOrEqual(0);
});



test("should return sales statistics", async () => {
    const { getSalesStats } =
        require("../src/models/adminStatsModel");

    const result = await getSalesStats();

    expect(result).toBeDefined();
    expect(Number(result.totalRevenue)).toBeGreaterThanOrEqual(0);
    expect(Number(result.todayRevenue)).toBeGreaterThanOrEqual(0);
    expect(Number(result.monthlyRevenue)).toBeGreaterThanOrEqual(0);
    expect(Number(result.averageOrderValue)).toBeGreaterThanOrEqual(0);
    expect(Number(result.completedSales)).toBeGreaterThanOrEqual(0);
});

test("should return daily revenue trend", async () => {
    const { getRevenueTrend } =
        require("../src/models/adminStatsModel");

    const result = await getRevenueTrend();

    expect(Array.isArray(result)).toBe(true);

    result.forEach(item => {
        expect(item.date).toBeDefined();
        expect(Number(item.revenue)).toBeGreaterThanOrEqual(0);
    });
});


test("should return monthly sales trend", async () => {
    const { getMonthlySalesTrend } =
        require("../src/models/adminStatsModel");

    const result = await getMonthlySalesTrend();

    expect(Array.isArray(result)).toBe(true);

    result.forEach(item => {
        expect(item.month).toBeDefined();
        expect(Number(item.revenue)).toBeGreaterThanOrEqual(0);
    });
});

test("should return daily order trend", async () => {
    const { getOrdersTrend } =
        require("../src/models/adminStatsModel");

    const result = await getOrdersTrend();

    expect(Array.isArray(result)).toBe(true);

    result.forEach(item => {
        expect(item.date).toBeDefined();
        expect(Number(item.totalOrders)).toBeGreaterThan(0);
    });
});

test("should return order status distribution", async () => {
    const { getOrderStatusDistribution } =
        require("../src/models/adminStatsModel");

    const result = await getOrderStatusDistribution();

    expect(Array.isArray(result)).toBe(true);

    result.forEach(item => {
        expect(item.status).toBeDefined();
        expect(Number(item.total)).toBeGreaterThan(0);
    });
});


test("should return category-wise sales", async () => {
    const { getCategorySales } =
        require("../src/models/adminStatsModel");

    const result = await getCategorySales();

    expect(Array.isArray(result)).toBe(true);

    result.forEach(item => {
        expect(item.categoryName).toBeDefined();
        expect(Number(item.unitsSold)).toBeGreaterThan(0);
        expect(Number(item.revenue)).toBeGreaterThanOrEqual(0);
    });
});

test("should return top selling products", async () => {
    const { getTopSellingProducts } =
        require("../src/models/adminStatsModel");

    const result = await getTopSellingProducts();

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeLessThanOrEqual(5);

    result.forEach(item => {
        expect(item.productName).toBeDefined();
        expect(Number(item.unitsSold)).toBeGreaterThan(0);
    });
});

test("should return inventory distribution", async () => {
    const { getInventoryDistribution } =
        require("../src/models/adminStatsModel");

    const result = await getInventoryDistribution();

    expect(Array.isArray(result)).toBe(true);

    result.forEach(item => {
        expect([
            "out_of_stock",
            "low_stock",
            "in_stock"
        ]).toContain(item.stockStatus);

        expect(Number(item.totalProducts)).toBeGreaterThan(0);
    });
});

test("should return category statistics", async () => {
    const { getCategoryStats } =
        require("../src/models/adminStatsModel");

    const result = await getCategoryStats();

    expect(Array.isArray(result)).toBe(true);

    result.forEach(item => {
        expect(item.categoryName).toBeDefined();
        expect(Number(item.totalProducts)).toBeGreaterThanOrEqual(0);
    });
});


test("should return customer statistics", async () => {
    const { getCustomerStats } =
        require("../src/models/adminStatsModel");

    const result = await getCustomerStats();

    expect(result).toBeDefined();
    expect(Number(result.totalCustomers)).toBeGreaterThanOrEqual(0);
    expect(Number(result.newCustomersThisMonth)).toBeGreaterThanOrEqual(0);
    expect(Number(result.returningCustomers)).toBeGreaterThanOrEqual(0);
});

test("should return monthly customer growth", async () => {
    const { getCustomerGrowth } =
        require("../src/models/adminStatsModel");

    const result = await getCustomerGrowth();

    expect(Array.isArray(result)).toBe(true);

    result.forEach(item => {
        expect(item.month).toBeDefined();
        expect(Number(item.newCustomers)).toBeGreaterThan(0);
    });
});

test("should return review statistics", async () => {
    const { getReviewStats } =
        require("../src/models/adminStatsModel");

    const result = await getReviewStats();

    expect(result).toBeDefined();
    expect(Number(result.totalReviews)).toBeGreaterThanOrEqual(0);
    expect(Number(result.averageRating)).toBeGreaterThanOrEqual(0);
});

test("should return rating distribution", async () => {
    const { getRatingDistribution } =
        require("../src/models/adminStatsModel");

    const result = await getRatingDistribution();

    expect(Array.isArray(result)).toBe(true);

    result.forEach(item => {
        expect(Number(item.rating)).toBeGreaterThanOrEqual(1);
        expect(Number(item.rating)).toBeLessThanOrEqual(5);
        expect(Number(item.totalReviews)).toBeGreaterThan(0);
    });
});


test("should return the five most recent orders", async () => {
    const { getRecentOrders } =
        require("../src/models/adminStatsModel");

    const result = await getRecentOrders();

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeLessThanOrEqual(5);

    if (result.length > 0) {
        expect(result[0]).toHaveProperty("orderId");
        expect(result[0]).toHaveProperty("firstName");
        expect(result[0]).toHaveProperty("email");
        expect(result[0]).toHaveProperty("status");
    }
});

test("should return the five most recent customers", async () => {
    const { getRecentCustomers } =
        require("../src/models/adminStatsModel");

    const result = await getRecentCustomers();

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeLessThanOrEqual(5);

    if (result.length > 0) {
        expect(result[0]).toHaveProperty("id");
        expect(result[0]).toHaveProperty("firstName");
        expect(result[0]).toHaveProperty("email");
    }
});

test("should return active low-stock products", async () => {
    const { getLowStockProducts } =
        require("../src/models/adminStatsModel");

    const result = await getLowStockProducts();

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeLessThanOrEqual(10);

    result.forEach(product => {
        expect(Number(product.stock)).toBeLessThanOrEqual(5);
        expect(Number(product.stock)).toBeGreaterThanOrEqual(0);
    });
});



test("should return complete admin dashboard statistics", async () => {
    const result = await getAdminDashboardStats();

    // Check overview
    expect(result).toHaveProperty("overview");
    expect(result.overview).toHaveProperty("totalUsers");
    expect(result.overview).toHaveProperty("totalProducts");
    expect(result.overview).toHaveProperty("totalOrders");
    expect(result.overview).toHaveProperty("totalRevenue");

    // Check statistics
    expect(result).toHaveProperty("users");
    expect(result).toHaveProperty("products");
    expect(result).toHaveProperty("orders");
    expect(result).toHaveProperty("sales");
    expect(result).toHaveProperty("customers");
    expect(result).toHaveProperty("reviews");

    // Check charts
    expect(result).toHaveProperty("charts");

    expect(Array.isArray(result.charts.revenueTrend)).toBe(true);
    expect(Array.isArray(result.charts.monthlySalesTrend)).toBe(true);
    expect(Array.isArray(result.charts.ordersTrend)).toBe(true);
    expect(Array.isArray(result.charts.categorySales)).toBe(true);
    expect(Array.isArray(result.charts.customerGrowth)).toBe(true);
    expect(Array.isArray(result.charts.ratingDistribution)).toBe(true);

    // Check recent activity and alerts
    expect(Array.isArray(result.recentOrders)).toBe(true);
    expect(Array.isArray(result.recentCustomers)).toBe(true);
    expect(Array.isArray(result.lowStockProducts)).toBe(true);
});


// CLOSE DATABASE CONNECTION

afterAll(async () => {
    await db.promise().end();
});
