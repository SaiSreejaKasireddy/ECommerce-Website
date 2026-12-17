
const con = require("../config/db");

// 1. USER STATISTICS
async function getUserStats() {
    const [rows] = await con.promise().query(`
        SELECT
            COUNT(*) AS totalUsers,
            SUM(CASE WHEN role = 'customer' THEN 1 ELSE 0 END) AS totalCustomers,
            SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) AS totalAdmins,
            SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS activeUsers,
            SUM(CASE WHEN status != 'active' THEN 1 ELSE 0 END) AS inactiveUsers,
            SUM(
                CASE
                    WHEN role = 'customer'
                    AND created_at >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
                    THEN 1 ELSE 0
                END
            ) AS newCustomersThisMonth
        FROM users
    `);

    return rows[0];
}

// 2. PRODUCT STATISTICS
async function getProductStats() {
    const [rows] = await con.promise().query(`
        SELECT
            COUNT(*) AS totalProducts,
            SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS activeProducts,
            SUM(CASE WHEN status != 'active' THEN 1 ELSE 0 END) AS inactiveProducts,
            SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) AS outOfStock,
            SUM(CASE WHEN stock > 0 AND stock <= 5 THEN 1 ELSE 0 END) AS lowStock
        FROM products
    `);

    return rows[0];
}

// 3. ORDER STATISTICS
async function getOrderStats() {
    const [rows] = await con.promise().query(`
        SELECT
            COUNT(*) AS totalOrders,
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pendingOrders,
            SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) AS confirmedOrders,
            SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS shippedOrders,
            SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS deliveredOrders,
            SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelledOrders
        FROM orders
    `);

    return rows[0];
}



// 4. SALES STATISTICS
async function getSalesStats() {
    const [rows] = await con.promise().query(`
        SELECT
            COALESCE(SUM(total_amount), 0) AS totalRevenue,

            COALESCE(
                SUM(
                    CASE
                        WHEN DATE(created_at) = CURDATE()
                        THEN total_amount
                        ELSE 0
                    END
                ), 0
            ) AS todayRevenue,

            COALESCE(
                SUM(
                    CASE
                        WHEN YEAR(created_at) = YEAR(CURDATE())
                        AND MONTH(created_at) = MONTH(CURDATE())
                        THEN total_amount
                        ELSE 0
                    END
                ), 0
            ) AS monthlyRevenue,

            COALESCE(AVG(total_amount), 0) AS averageOrderValue,

            COUNT(*) AS completedSales

        FROM orders
        WHERE status = 'delivered'
    `);

    return rows[0];
}


// 5. REVENUE TREND - LAST 7 DAYS
async function getRevenueTrend() {
    const [rows] = await con.promise().query(`
        SELECT
            DATE(created_at) AS date,
            SUM(total_amount) AS revenue
        FROM orders
        WHERE status = 'delivered'
        AND created_at >= CURDATE() - INTERVAL 6 DAY
        AND created_at < CURDATE() + INTERVAL 1 DAY
        GROUP BY DATE(created_at)
        ORDER BY date ASC
    `);

    return rows;
}

// 6. MONTHLY SALES TREND - LAST 12 MONTHS
async function getMonthlySalesTrend() {
    const [rows] = await con.promise().query(`
        SELECT
            DATE_FORMAT(created_at, '%Y-%m') AS month,
            SUM(total_amount) AS revenue
        FROM orders
        WHERE status = 'delivered'
        AND created_at >= DATE_FORMAT(
            CURDATE() - INTERVAL 11 MONTH,
            '%Y-%m-01'
        )
        AND created_at < DATE_FORMAT(
            CURDATE() + INTERVAL 1 MONTH,
            '%Y-%m-01'
        )
        GROUP BY DATE_FORMAT(created_at, '%Y-%m')
        ORDER BY month ASC
    `);

    return rows;
}


// 7. DAILY ORDER TREND - LAST 7 DAYS
async function getOrdersTrend() {
    const [rows] = await con.promise().query(`
        SELECT
            DATE(created_at) AS date,
            COUNT(*) AS totalOrders
        FROM orders
        WHERE created_at >= CURDATE() - INTERVAL 6 DAY
        AND created_at < CURDATE() + INTERVAL 1 DAY
        GROUP BY DATE(created_at)
        ORDER BY date ASC
    `);

    return rows;
}

// 8. ORDER STATUS DISTRIBUTION
async function getOrderStatusDistribution() {
    const [rows] = await con.promise().query(`
        SELECT
            status,
            COUNT(*) AS total
        FROM orders
        GROUP BY status
        ORDER BY total DESC
    `);

    return rows;
}

// 9. CATEGORY-WISE SALES
async function getCategorySales() {
    const [rows] = await con.promise().query(`
        SELECT
            c.id AS categoryId,
            c.name AS categoryName,
            SUM(oi.quantity) AS unitsSold,
            SUM(oi.quantity * oi.price) AS revenue
        FROM order_items oi
        JOIN orders o ON oi.order_id = o.id
        JOIN products p ON oi.product_id = p.id
        JOIN categories c ON p.category_id = c.id
        WHERE o.status = 'delivered'
        GROUP BY c.id, c.name
        ORDER BY revenue DESC
    `);

    return rows;
}


// 10. TOP SELLING PRODUCTS
async function getTopSellingProducts() {
    const [rows] = await con.promise().query(`
        SELECT
            p.id AS productId,
            p.name AS productName,
            SUM(oi.quantity) AS unitsSold,
            SUM(oi.quantity * oi.price) AS revenue
        FROM order_items oi
        JOIN orders o ON oi.order_id = o.id
        JOIN products p ON oi.product_id = p.id
        WHERE o.status = 'delivered'
        GROUP BY p.id, p.name
        ORDER BY unitsSold DESC
        LIMIT 5
    `);

    return rows;
}


// 11. INVENTORY DISTRIBUTION
async function getInventoryDistribution() {
    const [rows] = await con.promise().query(`
        SELECT
            CASE
                WHEN stock = 0 THEN 'out_of_stock'
                WHEN stock <= 5 THEN 'low_stock'
                ELSE 'in_stock'
            END AS stockStatus,
            COUNT(*) AS totalProducts
        FROM products
        WHERE status = 'active'
        GROUP BY stockStatus
    `);

    return rows;
}


// 12. CATEGORY STATISTICS
async function getCategoryStats() {
    const [rows] = await con.promise().query(`
        SELECT
            c.id AS categoryId,
            c.name AS categoryName,
            COUNT(p.id) AS totalProducts,
            SUM(
                CASE WHEN p.status = 'active' THEN 1 ELSE 0 END
            ) AS activeProducts
        FROM categories c
        LEFT JOIN products p ON c.id = p.category_id
        GROUP BY c.id, c.name
        ORDER BY totalProducts DESC
    `);

    return rows;
}


// 13. CUSTOMER STATISTICS
async function getCustomerStats() {
    const [rows] = await con.promise().query(`
        SELECT
            COUNT(*) AS totalCustomers,

            SUM(
                CASE
                    WHEN created_at >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
                    THEN 1 ELSE 0
                END
            ) AS newCustomersThisMonth,

            SUM(
                CASE
                    WHEN id IN (
                        SELECT user_id
                        FROM orders
                        GROUP BY user_id
                        HAVING COUNT(*) >= 2
                    )
                    THEN 1 ELSE 0
                END
            ) AS returningCustomers

        FROM users
        WHERE role = 'customer'
    `);

    return rows[0];
}


// 14. CUSTOMER GROWTH - LAST 12 MONTHS
async function getCustomerGrowth() {
    const [rows] = await con.promise().query(`
        SELECT
            DATE_FORMAT(created_at, '%Y-%m') AS month,
            COUNT(*) AS newCustomers
        FROM users
        WHERE role = 'customer'
        AND created_at >= DATE_FORMAT(
            CURDATE() - INTERVAL 11 MONTH,
            '%Y-%m-01'
        )
        AND created_at < DATE_FORMAT(
            CURDATE() + INTERVAL 1 MONTH,
            '%Y-%m-01'
        )
        GROUP BY DATE_FORMAT(created_at, '%Y-%m')
        ORDER BY month ASC
    `);

    return rows;
}


// 15. REVIEW STATISTICS
async function getReviewStats() {
    const [rows] = await con.promise().query(`
        SELECT
            COUNT(*) AS totalReviews,
            COALESCE(AVG(rating), 0) AS averageRating
        FROM reviews
    `);

    return rows[0];
}


// 16. RATING DISTRIBUTION
async function getRatingDistribution() {
    const [rows] = await con.promise().query(`
        SELECT
            rating,
            COUNT(*) AS totalReviews
        FROM reviews
        GROUP BY rating
        ORDER BY rating ASC
    `);

    return rows;
}


// 17. RECENT ORDERS
async function getRecentOrders() {
    const [rows] = await con.promise().query(`
        SELECT
            o.id AS orderId,
            o.total_amount AS totalAmount,
            o.status,
            o.created_at AS createdAt,
            u.id AS userId,
            u.first_name AS firstName,
            u.last_name AS lastName,
            u.email
        FROM orders o
        JOIN users u ON o.user_id = u.id
        ORDER BY o.created_at DESC
        LIMIT 5
    `);

    return rows;
}


// 18. RECENT CUSTOMERS
async function getRecentCustomers() {
    const [rows] = await con.promise().query(`
        SELECT
            id,
            first_name AS firstName,
            last_name AS lastName,
            email,
            created_at AS createdAt
        FROM users
        WHERE role = 'customer'
        ORDER BY created_at DESC
        LIMIT 5
    `);

    return rows;
}

// 19. LOW STOCK PRODUCTS
async function getLowStockProducts() {
    const [rows] = await con.promise().query(`
        SELECT
            id,
            name,
            stock,
            price,
            image_url AS imageUrl
        FROM products
        WHERE status = 'active'
        AND stock <= 5
        ORDER BY stock ASC
        LIMIT 10
    `);

    return rows;
}



module.exports = {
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
};