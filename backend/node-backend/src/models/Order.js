const mongoose = require('mongoose');
const orderSchema = new mongoose.Schema({
    orderId: { type: String, required: true, unique: true },
    shopkeeper: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    amount: Number,

    paymentMethod: { type: String, enum: ['UPI', 'CRYPTO'], default: 'UPI' },
    status: { type: String, enum: ['PENDING', 'DISPATCHED', 'DELIVERED'], default: 'PENDING' },
    txHash: String,
    trackingId: String,
    details: Object, // Store flexible item details (items, category, etc.)
    supplierAddress: String

});
module.exports = mongoose.model('Order', orderSchema);