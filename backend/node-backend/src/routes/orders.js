const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

// Ensure these functions actually exist in orderController.js
router.post('/create', protect, orderController.createOrder);
router.post('/dispatch', protect, orderController.markDispatched);
router.post('/confirm-arrival', protect, orderController.confirmArrival);
router.get('/', protect, orderController.getOrders);


module.exports = router;