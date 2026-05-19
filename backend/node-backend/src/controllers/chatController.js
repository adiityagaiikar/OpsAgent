const Chat = require('../models/Chat');

exports.sendMessage = async (req, res) => {
    try {
        const { receiverId, message, orderId } = req.body;

        const newChat = new Chat({
            senderId: req.user.id, // Authenticated user
            receiverId,
            message,
            orderId
        });

        await newChat.save();
        res.status(201).json(newChat);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getMessages = async (req, res) => {
    try {
        const { otherUserId } = req.params;
        const userId = req.user.id; // Authenticated user

        const messages = await Chat.find({
            $or: [
                { senderId: userId, receiverId: otherUserId },
                { senderId: otherUserId, receiverId: userId }
            ]
        }).sort({ timestamp: 1 });

        res.json(messages);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Fetch ALL messages for the user (Master Feed)
exports.getAllMessages = async (req, res) => {
    try {
        const userId = req.user.id;
        const messages = await Chat.find({
            $or: [
                { senderId: userId },
                { receiverId: userId }
            ]
        }).sort({ timestamp: 1 });
        res.json(messages);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
