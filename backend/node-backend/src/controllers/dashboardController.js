const Inventory = require('../models/Inventory');
const Order = require('../models/Order');
const mongoose = require('mongoose');

exports.getDashboardStats = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role; // 'shopkeeper' or 'supplier'

        // 1. Inventory & Low Stock (Common)
        const inventoryCount = await Inventory.countDocuments({ userId });
        const lowStockCount = await Inventory.countDocuments({ userId, status: { $ne: 'Safe' } });

        // 2. Active Orders (Common)
        const activeOrdersCount = await Order.countDocuments({
            $or: [{ shopkeeper: userId }, { supplier: userId }],
            status: { $in: ['PENDING', 'DISPATCHED', 'SHIPPED'] }
        });

        // 3. Financials & Partners (Role Specific)
        let financialTotal = 0;
        let activePartners = 0;

        if (userRole === 'supplier') {
            // Revenue: Sum of DELIVERED orders where I am the supplier
            const revenueResult = await Order.aggregate([
                { $match: { supplier: new mongoose.Types.ObjectId(userId), status: 'DELIVERED' } },
                { $group: { _id: null, total: { $sum: "$amount" } } }
            ]);
            financialTotal = revenueResult.length > 0 ? revenueResult[0].total : 0;

            // Active Retailers: Unique shopkeepers I have orders with
            const partners = await Order.distinct('shopkeeper', { supplier: userId });
            activePartners = partners.length;

        } else {
            // Spent: Sum of ALL orders (or just DELIVERED/PAID) where I am the shopkeeper
            const spentResult = await Order.aggregate([
                { $match: { shopkeeper: new mongoose.Types.ObjectId(userId) } }, // Count committed spend
                { $group: { _id: null, total: { $sum: "$amount" } } }
            ]);
            financialTotal = spentResult.length > 0 ? spentResult[0].total : 0;

            // Active Suppliers: Unique suppliers I have orders with
            const partners = await Order.distinct('supplier', { shopkeeper: userId });
            activePartners = partners.length;
        }

        // 4. Recent Orders
        const recentOrders = await Order.find({
            $or: [{ shopkeeper: userId }, { supplier: userId }]
        })
            .sort({ _id: -1 }) // Newest first
            .limit(5)
            .populate('shopkeeper', 'name email')
            .populate('supplier', 'name email');

        res.json({
            role: userRole,
            inventoryCount,
            lowStockCount,
            activeOrdersCount,
            financialTotal, // Revenue or Spent
            activePartners,
            recentOrders
        });
    } catch (err) {
        console.error("Dashboard Stats Error:", err);
        res.status(500).json({ error: err.message });
    }
};
