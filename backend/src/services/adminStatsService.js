const {
    getUserStats,
    getProductStats,
    getOrderStats,
    getSalesStats,
    getRevenueTrend,
    getMonthlySalesTrend,
    getOrdersTrend,
    getOrderStatusDistribution,
    getCategorySales,
    getTopSellingProducts,
    getInventoryDistribution,
    getCategoryStats,
    getCustomerStats,
    getCustomerGrowth,
    getReviewStats,
    getRatingDistribution,
    getRecentOrders,
    getRecentCustomers,
    getLowStockProducts
} = require("../models/adminStatsModel");



async function getAdminDashboardStats() {
    const [
        users,
        products,
        orders,
        sales,
        revenueTrend,
        monthlySalesTrend,
        ordersTrend,
        orderStatusDistribution,
        categorySales,
        topSellingProducts,
        inventoryDistribution,
        categoryStats,
        customers,
        customerGrowth,
        reviews,
        ratingDistribution,
        recentOrders,
        recentCustomers,
        lowStockProducts
    ] = await Promise.all([
        getUserStats(),
        getProductStats(),
        getOrderStats(),
        getSalesStats(),
        getRevenueTrend(),
        getMonthlySalesTrend(),
        getOrdersTrend(),
        getOrderStatusDistribution(),
        getCategorySales(),
        getTopSellingProducts(),
        getInventoryDistribution(),
        getCategoryStats(),
        getCustomerStats(),
        getCustomerGrowth(),
        getReviewStats(),
        getRatingDistribution(),
        getRecentOrders(),
        getRecentCustomers(),
        getLowStockProducts()
    ]);

    return {
        overview: {
            totalUsers: users.totalUsers,
            totalCustomers: users.totalCustomers,
            totalProducts: products.totalProducts,
            totalOrders: orders.totalOrders,
            totalRevenue: sales.totalRevenue
        },

        users,
        products,
        orders,
        sales,
        customers,
        reviews,

        charts: {
            revenueTrend,
            monthlySalesTrend,
            ordersTrend,
            orderStatusDistribution,
            categorySales,
            topSellingProducts,
            inventoryDistribution,
            categoryStats,
            customerGrowth,
            ratingDistribution
        },

        recentOrders,
        recentCustomers,
        lowStockProducts
    };
}

module.exports = {
    getAdminDashboardStats
};
