const express = require("express");
const router = express.Router();
const multer = require("multer");
const { evaluatePaymentRisk, evaluateInvoiceFromImage } = require("../services/aiService");
const InvoiceRisk = require("../models/InvoiceRisk");

const { protect } = require("../middleware/authMiddleware");
const Order = require("../models/Order");

// Configure Multer for memory storage
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// 1. Automatic Order Analysis (Manufacturer View)
router.get("/orders-analysis", protect, async (req, res) => {
    try {
        // Fetch orders where this user is the Supplier
        const orders = await Order.find({ supplier: req.user.id }).sort({ createdAt: -1 });

        const analyzedOrders = await Promise.all(orders.map(async (order) => {
            // Check if analysis exists
            let riskAnalysis = await InvoiceRisk.findOne({ invoiceId: order.orderId });

            if (!riskAnalysis) {
                // Perform Analysis
                const items = order.details && order.details.items ? order.details.items : [];
                const category = items.length > 0 ? items[0].category : "General";

                const aiResult = await evaluatePaymentRisk({
                    invoiceAmount: order.amount,
                    supplierStatus: "Existing", // Shopkeeper is a platform user
                    isTrustworthy: "Yes",      // Assumed for platform users
                    productCategory: category
                });

                // Save Analysis
                riskAnalysis = new InvoiceRisk({
                    invoiceId: order.orderId,
                    supplierName: `Order #${order.orderId}`,
                    amount: order.amount,
                    productCategory: category,
                    risk_level: aiResult.risk_level,
                    estimated_probability: aiResult.estimated_probability,
                    reasoning: aiResult.reasoning,
                    recommended_action: aiResult.recommended_action
                });
                await riskAnalysis.save();
            }

            // Return combined data
            return {
                ...order.toObject(),
                riskData: riskAnalysis
            };
        }));

        res.json(analyzedOrders);

    } catch (error) {
        console.error("Order analysis failed:", error);
        res.status(500).json({ error: "Failed to analyze orders" });
    }
});

// 2. Text-based Manual Evaluation (Existing)
router.post("/risk", async (req, res) => {
    try {
        const { invoiceAmount, supplierStatus, isTrustworthy, productCategory } = req.body;

        const result = await evaluatePaymentRisk({
            invoiceAmount,
            supplierStatus,
            isTrustworthy,
            productCategory
        });

        res.json(result);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Payment risk evaluation failed" });
    }
});

// 2. Image-based Evaluation (New)
router.post("/analyze", upload.single("image"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No image file provided" });
        }

        // Call Gemini Service
        const analysis = await evaluateInvoiceFromImage(req.file.buffer, req.file.mimetype);

        // Save to Database
        const newInvoiceRisk = new InvoiceRisk({
            invoiceId: `INV-${Date.now()}`, // Generate ID
            supplierName: analysis.supplierName,
            amount: analysis.amount,
            productCategory: analysis.productCategory,
            risk_level: analysis.risk_level,
            estimated_probability: analysis.estimated_probability,
            reasoning: analysis.reasoning,
            recommended_action: analysis.recommended_action
        });

        await newInvoiceRisk.save();

        res.json(newInvoiceRisk);

    } catch (error) {
        console.error("Image analysis failed:", error);
        res.status(500).json({ error: "Invoice analysis failed", details: error.message });
    }
});

// 3. Get All Alerts
router.get("/", async (req, res) => {
    try {
        const alerts = await InvoiceRisk.find().sort({ createdAt: -1 });
        res.json(alerts);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch alerts" });
    }
});

module.exports = router;
