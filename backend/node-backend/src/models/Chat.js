const mongoose = require('mongoose');

const ChatSchema = new mongoose.Schema({
    orderId: {
        type: String, // Optional, can start chat before order
        required: false
    },
    senderId: {
        type: String,
        required: true
    },
    receiverId: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    isRead: {
        type: Boolean,
        default: false
    }
});

module.exports = mongoose.model('Chat', ChatSchema);
