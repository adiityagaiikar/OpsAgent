const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
    itemName: { type: String, required: true }, // Removed global unique
    currentStock: { type: Number, required: true, default: 0 },
    threshold: { type: Number, required: true, default: 10 },
    unit: { type: String, default: 'units' },
    leadTime: { type: Number, default: 2 },
    storeId: { type: Number, default: 1 },
    deptId: { type: Number, default: 1 },
    category: { type: String },
    status: { type: String, default: "Safe" },
    daysLeft: { type: Number },
    lastMLRun: { type: Date },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    lastUpdated: { type: Date, default: Date.now }
});

// Compound unique index: User + ItemName must be unique
inventorySchema.index({ userId: 1, itemName: 1 }, { unique: true });

module.exports = mongoose.model('Inventory', inventorySchema);