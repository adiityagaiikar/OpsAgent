const mongoose = require('mongoose');

const RFQSchema = new mongoose.Schema({
    shopkeeperId: {
        type: String,
        required: true
    },
    manufacturerId: {
        type: String,
        required: true
    },
    items: [{
        itemName: String,
        quantity: Number,
        targetPrice: Number
    }],
    status: {
        type: String,
        enum: ['PENDING', 'QUOTED', 'ACCEPTED', 'REJECTED'],
        default: 'PENDING'
    },
    // Manufacturer Response
    initialInvoiceAmount: {
        type: Number,
        default: 0
    },
    predictedDelay: {
        type: Number, // In days, calculated by AI
        default: 0
    },
    quoteDetails: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('RFQ', RFQSchema);
