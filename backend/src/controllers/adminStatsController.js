
const {
    getAdminDashboardStats
} = require("../services/adminStatsService");

async function getDashboardStats(req, res) {
    try {
        const stats = await getAdminDashboardStats();

        return res.status(200).json({
            success: true,
            message: "Admin dashboard statistics fetched successfully",
            data: stats
        });

    } catch (error) {
        console.error("Admin dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch admin dashboard statistics"
        });
    }
}

module.exports = {
    getDashboardStats
};
