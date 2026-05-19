const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');

const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, inventoryController.getInventoryStatus);
router.post('/add', protect, inventoryController.addItem);
router.put('/:id', protect, inventoryController.updateStock);

module.exports = router;