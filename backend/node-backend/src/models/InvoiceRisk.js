const mongoose = require('mongoose');

const InvoiceRiskSchema = new mongoose.Schema({
    invoiceId: {
        type: String,
        required: true,
        unique: true
    },
    supplierName: {
        type: String,
        default: "Unknown Supplier"
    },
    amount: {
        type: Number,
        default: 0
    },
    risk_level: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Unknown'],
        default: 'Unknown'
    },
    estimated_probability: {
        type: Number,
        default: 0
    },
    reasoning: {
        type: String
    },
    recommended_action: {
        type: String
    },
    productCategory: {
        type: String,
        default: "General"
    },
    imageUrl: {
        type: String // Optional: Store URL if we upload to cloud, or just keep metadata
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('InvoiceRisk', InvoiceRiskSchema);
