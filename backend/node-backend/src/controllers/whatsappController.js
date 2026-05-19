const whatsappService = require('../services/whatsappService');
const Order = require('../models/Order');
const Inventory = require('../models/Inventory');

exports.handleWebhook = async (req, res) => {
    try {
        const { Body, From } = req.body;

        console.log(`Received WhatsApp from ${From}: ${Body}`);

        if (Body && Body.trim().toUpperCase() === 'YES') {
            // Find the most recent low stock item (Simplification for demo)
            // In production, we'd use session/context or button payloads
            const lowStockItems = await Inventory.find({ $expr: { $lt: ["$stock", "$lowStockThreshold"] } }).sort({ updatedAt: -1 }).limit(1);

            if (lowStockItems.length > 0) {
                const item = lowStockItems[0];
                const orderQty = item.lowStockThreshold * 2;

                const newOrder = new Order({
                    supplierName: "Auto-Replenish Supplier", // Or fetch from item
                    items: item.name,
                    quantity: orderQty,
                    status: "Pending",
                    orderDate: new Date(),
                    deliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // +7 days
                });

                await newOrder.save();
                console.log(`Auto-Order Created: ${newOrder._id}`);

                await whatsappService.sendConfirmation(newOrder._id);
            } else {
                console.log("No low stock items found to order.");
            }
        }

        res.status(200).send('OK');
    } catch (error) {
        console.error('Webhook Error:', error);
        res.status(500).send('Error');
    }
};
