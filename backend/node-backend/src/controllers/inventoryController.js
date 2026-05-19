const Inventory = require('../models/Inventory');

const axios = require('axios');

exports.addItem = async (req, res) => {
    try {
        const item = new Inventory({
            ...req.body,
            userId: req.user.id // Link item to logged-in user
        });
        await item.save();
        res.status(201).json(item);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

const Chat = require('../models/Chat'); // Import Chat model

exports.updateStock = async (req, res) => {
    try {
        const { id } = req.params;
        const { currentStock, leadTime } = req.body;

        // Ensure user owns the item
        let item = await Inventory.findOne({ _id: id, userId: req.user.id });
        if (!item) return res.status(404).json({ error: "Item not found or unauthorized" });

        // Update local fields
        if (currentStock !== undefined) item.currentStock = currentStock;
        if (leadTime !== undefined) item.leadTime = leadTime;
        item.lastUpdated = Date.now();

        // Call ML Service
        try {
            const mlResponse = await axios.post('http://127.0.0.1:8000/predict-stock-risk', {
                store: item.storeId || 1,
                dept: item.deptId || 1,
                current_stock: item.currentStock,
                lead_time: item.leadTime
            });

            const { alert, days_until_stockout } = mlResponse.data;
            const previousStatus = item.status;
            item.status = alert ? "Critical" : "Safe";
            item.daysLeft = days_until_stockout;
            item.lastMLRun = Date.now();

            // SYSTEM ALERT: If status changed to Critical
            if (item.status === "Critical" && previousStatus !== "Critical") {
                const alertMsg = new Chat({
                    senderId: "SYSTEM",
                    receiverId: req.user.id,
                    message: `⚠️ Critical Alert: ${item.itemName} is predicted to run out in ${days_until_stockout} days. Reorder recommended.`,
                    type: "system"
                });
                await alertMsg.save();
            }

        } catch (mlError) {
            console.error("ML Service Error:", mlError.message);
            item.status = "Warning (ML Offline)";
        }

        await item.save();
        res.json(item);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getInventoryStatus = async (req, res) => {
    try {
        // Fetch only items belonging to the logged-in user
        const items = await Inventory.find({ userId: req.user.id }).sort({ lastUpdated: -1 });
        res.json(items);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};