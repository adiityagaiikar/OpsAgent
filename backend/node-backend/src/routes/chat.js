const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, chatController.sendMessage);
router.get('/', protect, chatController.getAllMessages);
router.get('/:otherUserId', protect, chatController.getMessages);

module.exports = router;
