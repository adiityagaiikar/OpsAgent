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
        // const lowStockItems = []; // Mock to prevent error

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

mongoose.connect(process.env.MONGO_URI)
    .then(() => app.listen(5000, () => console.log("🚀 OpsAgent Orchestrator Online")))
    .catch(err => console.log(err));