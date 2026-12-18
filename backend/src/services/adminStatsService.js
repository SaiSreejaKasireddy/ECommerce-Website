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




function normalizeNumericValues(data) {
    if (Array.isArray(data)) {
        return data.map(item => normalizeNumericValues(item));
    }

    if (data instanceof Date) {
    return data.toISOString();
}
    if (data !== null && typeof data === "object") {
        const normalized = {};

        for (const key in data) {
            normalized[key] = normalizeNumericValues(data[key]);
        }

        return normalized;
    }

    if (
        typeof data === "string" &&
        /^-?\d+(\.\d+)?$/.test(data)
    ) {
        return Number(data);
    }

    return data;
}


function fillDailyDates(data, valueKey) {
    const result = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);

        const dateKey = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");

        const existingRecord = data.find(item => {
            const itemDate = new Date(item.date);

            const itemKey = [
                itemDate.getFullYear(),
                String(itemDate.getMonth() + 1).padStart(2, "0"),
                String(itemDate.getDate()).padStart(2, "0")
            ].join("-");

            return itemKey === dateKey;
        });

        result.push({
            date: dateKey,
            [valueKey]: existingRecord
                ? Number(existingRecord[valueKey])
                : 0
        });
    }

    return result;
}


function fillMonthlyDates(data, valueKey) {
    const result = [];
    const today = new Date();

    for (let i = 11; i >= 0; i--) {
        const date = new Date(
            today.getFullYear(),
            today.getMonth() - i,
            1
        );

        const monthKey = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0")
        ].join("-");

        const existingRecord = data.find(item => {
            const itemMonth = String(
                item.month
            ).slice(0, 7);

            return itemMonth === monthKey;
        });

        result.push({
            month: monthKey,
            [valueKey]: existingRecord
                ? Number(existingRecord[valueKey])
                : 0
        });
    }

    return result;
}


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
const formattedRevenueTrend = fillDailyDates(
    revenueTrend,
    "revenue"
);

const formattedOrdersTrend = fillDailyDates(
    ordersTrend,
    "totalOrders"
);

const formattedMonthlySalesTrend = fillMonthlyDates(
    monthlySalesTrend,
    "revenue"
);

const formattedCustomerGrowth = fillMonthlyDates(
    customerGrowth,
    "newCustomers"
);
const dashboardData = {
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
            revenueTrend: formattedRevenueTrend,
            monthlySalesTrend: formattedMonthlySalesTrend,

            ordersTrend: formattedOrdersTrend,
            orderStatusDistribution,
            categorySales,
            topSellingProducts,
            inventoryDistribution,
            categoryStats,
            customerGrowth: formattedCustomerGrowth,
            ratingDistribution
        },

        recentOrders,
        recentCustomers,
        lowStockProducts
    };
    return normalizeNumericValues(dashboardData);

}

module.exports = {
    getAdminDashboardStats
};
