require('dotenv').config();
const app = require('./app');
const mongoose = require('mongoose');
const cron = require('node-cron');
const { syncInventory } = require('./src/services/googleSheetService');
const { sendAlert } = require('./src/services/whatsappService');

// Schedule Hourly Stock Check (At minute 0)
cron.schedule('0 * * * *', async () => {
    console.log("⏰ Running Hourly Stock Sync & Alert Check...");
    try {
        const lowStockItems = await syncInventory();

        if (lowStockItems.length > 0) {
            console.log(`⚠️ Found ${lowStockItems.length} low stock items. Sending alerts...`);
            for (const item of lowStockItems) {
                await sendAlert(item);
            }
        } else {
            console.log("✅ All stock levels sufficient.");
        }
    } catch (error) {
        console.error("❌ Cron Job Failed:", error);
    }
});

// --- RENDER PORT FIX ---
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        app.listen(PORT, () => {
            console.log(`🚀 OpsAgent Orchestrator Online on port ${PORT}`);
        });
    })
    .catch(err => console.log("Database Connection Error:", err));