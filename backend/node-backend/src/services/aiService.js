require("dotenv").config();

const axios = require("axios");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// ------------------------------
// GEMINI INITIALIZATION
// ------------------------------
if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY not found in environment variables");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash"
});

// ------------------------------
// PYTHON ML SERVICE CALL (YOLO / INVENTORY)
// ------------------------------
exports.verifyPhoto = async (imagePath) => {
    try {
        const response = await axios.post(
            `${process.env.AI_URL}/verify`,
            { imagePath }
        );

        return response.data.verified;

    } catch (error) {
        console.error("Photo verification failed:", error.message);
        throw new Error("Photo verification service unavailable");
    }
};

// ------------------------------
// INVOICE IMAGE ANALYSIS
// ------------------------------
exports.evaluateInvoiceFromImage = async (imageBuffer, mimeType) => {
    try {
        const prompt = `
        You are an operational risk expert. Analyze this invoice image.
        
        Extract the following details:
        1. Supplier Name (if visible, else "Unknown")
        2. Total Amount (number only)
        3. Product Category (Electronics, FMCG, Furniture, etc.)
        
        Then, evaluate the payment delay risk based on the supplier, amount, and category.
        
        Return ONLY valid JSON in this format:
        {
          "supplierName": "string",
          "amount": number,
          "productCategory": "string",
          "risk_level": "Low | Medium | High",
          "estimated_probability": number (0-100),
          "reasoning": "short explanation of risk factors",
          "recommended_action": "short action suggestion"
        }
        `;

        const result = await model.generateContent([
            prompt,
            {
                inlineData: {
                    data: imageBuffer.toString("base64"),
                    mimeType: mimeType || "image/jpeg"
                }
            }
        ]);

        let responseText = result.response.text();
        responseText = responseText.replace(/```json|```/g, "").trim();

        return JSON.parse(responseText);

    } catch (error) {
        console.error("Gemini Vision evaluation failed:", error.message);
        throw new Error("Failed to analyze invoice image");
    }
};

// ------------------------------
// GEMINI PAYMENT RISK EVALUATION
// ------------------------------
exports.evaluatePaymentRisk = async ({
    invoiceAmount,
    supplierStatus,   // "New" or "Existing"
    isTrustworthy,    // "Yes" / "No" / "Unknown"
    productCategory
}) => {

    const prompt = `
You are an operational risk assistant for a small business.

Invoice Amount: ₹${invoiceAmount}
Supplier Status: ${supplierStatus}
Trustworthy: ${isTrustworthy}
Product Category: ${productCategory}

Consider:
- Higher invoice amounts increase financial risk.
- New suppliers carry more uncertainty.
- Electronics (TV, LCD, appliances) typically have higher risk and longer payment cycles.
- FMCG items (snacks, notebooks, daily goods) usually have lower risk and shorter payment cycles.
- If supplier is trustworthy and established, risk reduces.

Return ONLY valid JSON in this exact format:

{
  "risk_level": "Low | Medium | High",
  "estimated_probability": number (0-100),
  "reasoning": "short explanation",
  "recommended_action": "short action suggestion"
}
`;

    try {
        const result = await model.generateContent({
            contents: [
                {
                    role: "user",
                    parts: [{ text: prompt }]
                }
            ],
            generationConfig: {
                temperature: 0.2,
                responseMimeType: "application/json"
            }
        });

        let responseText = result.response.text();

        // Clean possible markdown wrapping
        responseText = responseText.replace(/```json|```/g, "").trim();

        return JSON.parse(responseText);

    } catch (error) {
        console.error("Gemini evaluation failed:", error.message);

        return {
            risk_level: "Unknown",
            estimated_probability: 0,
            reasoning: "AI evaluation failed. Manual review recommended.",
            recommended_action: "Manual verification required."
        };
    }
};
