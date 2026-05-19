const express = require('express');
const router = express.Router();
const rfqController = require('../controllers/rfqController');

router.post('/', rfqController.createRequest);
router.put('/:rfqId/quote', rfqController.sendQuote);
router.post('/:rfqId/accept', rfqController.acceptQuote);

module.exports = router;
