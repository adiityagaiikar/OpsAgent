const { google } = require('googleapis');
const Inventory = require('../models/Inventory');

// Placeholder for Service Account key path
// User must provide 'service_account.json' in backend root
const SERVICE_ACCOUNT_FILE = './service_account.json';
const SCOPES = ['https://www.googleapis.com/auth/spreadsheets.readonly'];

// User must provide SpreadSheet ID in .env
// GOOGLE_SHEET_ID=...



async function syncInventory() {
    try {
        const sheetId = process.env.GOOGLE_SHEET_ID;
        if (!sheetId) {
            console.log("GOOGLE_SHEET_ID not set. Skipping sync.");
            return [];
        }

        const auth = new google.auth.GoogleAuth({
            keyFile: SERVICE_ACCOUNT_FILE,
            scopes: SCOPES,
        });

        const sheets = google.sheets({ version: 'v4', auth });

        // Assume Tab Name is 'Stock' and columns are A:D (ItemName, CurrentStock, Threshold, SupplierID)
        const range = 'Stock!A2:E';

        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: sheetId,
            range: range,
        });

        const rows = response.data.values;
        if (!rows || rows.length === 0) {
            console.log('No data found in Sheet.');
            return [];
        }

        console.log(`Syncing ${rows.length} items from Google Sheet...`);
        const alerts = [];

        for (const row of rows) {
            const [itemName, currentStock, threshold, supplierId, sku] = row;

            if (!itemName) continue;

            const stockVal = parseInt(currentStock) || 0;
            const thresholdVal = parseInt(threshold) || 10;

            // Upsert Logic
            let item = await Inventory.findOne({ name: itemName });

            if (item) {
                // Update existing
                item.stock = stockVal;
                item.lowStockThreshold = thresholdVal;
                // item.supplierId = supplierId; // Optional: update supplier if needed
                await item.save();
            } else {
                // Create new
                item = new Inventory({
                    name: itemName,
                    stock: stockVal,
                    lowStockThreshold: thresholdVal,
                    supplierId: supplierId || "Unknown",
                    sku: sku || `SKU-${Date.now()}`,
                    category: "General", // Default
                    price: 0 // Default or fetch from sheet if available
                });
                await item.save();
                console.log(`Created new item: ${itemName}`);
            }

            // Check for Alert
            if (item.stock < item.lowStockThreshold) {
                alerts.push(item);
            }
        }

        return alerts;

    } catch (error) {
        console.error('Google Sheet Sync Failed:', error.message);
        return [];
    }
}

module.exports = { syncInventory };
