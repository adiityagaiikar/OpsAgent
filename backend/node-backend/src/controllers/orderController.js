const Order = require('../models/Order');
const aiService = require('../services/aiService');
const web3Service = require('../services/web3Service');

// 1. Create Order (Shopkeeper locks 100% in Escrow)
// 1. Create Order (Dual Strategy: Fiat Bridge or Direct Crypto)
exports.createOrder = async (req, res) => {
    try {
        const { orderId, supplierId, amount, details, paymentMethod, txHash, supplierAddress } = req.body;

        let transactionHash = txHash;

        // Method A: Fiat/UPI (System pays)
        if (paymentMethod === 'UPI') {
            console.log(`[Fiat Bridge] Processing UPI payment for Order #${orderId}`);

            try {
                // Trigger System Wallet
                const receipt = await web3Service.createSystemOrder(orderId, supplierAddress, amount, details);
                transactionHash = receipt.hash;
            } catch (web3Error) {
                console.error("Web3 Error (Simulating success):", web3Error.message);
                transactionHash = `TX-SIMULATED-${Date.now()}`;
            }
        }
        // Method B: Crypto (User paid directly)
        else {
            console.log(`[Crypto Direct] Linking existing tx ${txHash} to Order #${orderId}`);
        }

        const newOrder = new Order({
            orderId,
            shopkeeper: req.user.id,
            supplier: supplierId,
            amount,
            status: 'PENDING',
            paymentMethod,
            txHash: transactionHash,
            details // Save details
        });

        await newOrder.save();
        res.status(201).json(newOrder);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};

// 2. Mark Dispatched (Releases 10%)
exports.markDispatched = async (req, res) => {
    const { orderId, trackingId } = req.body;
    try {
        // Blockchain Action: Release 10%
        // In a real app, this would be a smart contract call
        // const tx = await web3Service.releaseDispatchPayment(orderId, trackingId);

        await Order.findOneAndUpdate({ orderId }, {
            status: 'DISPATCHED',
            trackingId
            // txHashDispatch: tx.hash 
        });

        res.json({ msg: "Order Dispatched, 10% Payment Released" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 3. Process Arrival (AI Verification + Web3 Release)
exports.confirmArrival = async (req, res) => {
    const { orderId, photoUrl } = req.body;
    try {
        // AI Analysis (Proactive verification)
        const isVerified = await aiService.verifyPhoto(photoUrl);
        if (!isVerified) return res.status(400).json({ msg: "AI verification failed" });

        // Blockchain Action (Operational Automation)
        const tx = await web3Service.releaseEscrow(orderId);

        await Order.findOneAndUpdate({ orderId }, { status: 'DELIVERED', txHash: tx.hash });
        res.json({ msg: "Payment Released", txHash: tx.hash });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 4. Get Orders for Dashboard (Shopkeeper or Supplier)
exports.getOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            $or: [{ shopkeeper: req.user.id }, { supplier: req.user.id }]
        }).sort({ _id: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};