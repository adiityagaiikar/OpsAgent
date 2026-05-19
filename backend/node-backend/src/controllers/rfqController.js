const RFQ = require('../models/RFQ');
const axios = require('axios'); // For ML API calls

// 1. Shopkeeper sends a request
exports.createRequest = async (req, res) => {
    try {
        const { shopkeeperId, manufacturerId, items } = req.body;

        const newRFQ = new RFQ({
            shopkeeperId,
            manufacturerId,
            items,
            status: 'PENDING'
        });

        await newRFQ.save();
        res.status(201).json(newRFQ);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 2. Manufacturer sends a Quote (with AI delay prediction)
exports.sendQuote = async (req, res) => {
    try {
        const { rfqId } = req.params;
        const { initialInvoiceAmount, quoteDetails, daysPastDue, supplierType } = req.body;

        // Call ML Service for Delay Prediction (Payment Risk Model context)
        // Note: Ideally we'd have a separate 'delivery delay' model, but using payment risk structure for now
        let predictedDelay = 0;
        try {
            const mlResponse = await axios.post('http://localhost:8000/predict-payment-risk', {
                invoice_amount: initialInvoiceAmount,
                credit_score: 700, // Mock
                past_delays: 2,    // Mock history
                avg_payment_delay: 5,
                days_past_due: daysPastDue || 0,
                supplier_type: supplierType || 1
            });
            // Mapping probability to delay days for demo
            predictedDelay = Math.round(mlResponse.data.delay_probability * 10);
        } catch (error) {
            console.error("ML Service Unavailable, using default delay");
            predictedDelay = 3; // Fallback
        }

        const updatedRFQ = await RFQ.findByIdAndUpdate(rfqId, {
            status: 'QUOTED',
            initialInvoiceAmount,
            quoteDetails,
            predictedDelay
        }, { new: true });

        res.json(updatedRFQ);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 3. Shopkeeper accepts the quote
exports.acceptQuote = async (req, res) => {
    try {
        const { rfqId } = req.params;

        const rfq = await RFQ.findByIdAndUpdate(rfqId, {
            status: 'ACCEPTED'
        }, { new: true });

        // Logic to trigger Order Creation would go here, 
        // or the client can call createOrder separately with the agreed details.

        res.json({ msg: "Quote Accepted", rfq });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
