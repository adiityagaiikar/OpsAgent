const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

async function testInvoiceAnalysis() {
    try {
        // Create a dummy image file (1x1 pixel PNG)
        const dummyImageBuffer = Buffer.from(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
            'base64'
        );
        
        const formData = new FormData();
        formData.append('image', dummyImageBuffer, {
            filename: 'test-invoice.png',
            contentType: 'image/png'
        });

        console.log("Sending request to /api/payment-delay/analyze...");

        const response = await axios.post('http://localhost:5000/api/payment-delay/analyze', formData, {
            headers: {
                ...formData.getHeaders()
            }
        });

        console.log("Response Status:", response.status);
        console.log("Analysis Result:", JSON.stringify(response.data, null, 2));

        if (response.data.invoiceId && response.data.risk_level) {
            console.log("TEST PASSED: Invoice analyzed and saved.");
        } else {
            console.log("TEST FAILED: Invalid response structure.");
        }

    } catch (error) {
        console.error("TEST FAILED:", error.message);
        if (error.response) {
            console.error("Server Response:", error.response.data);
        }
    }
}

testInvoiceAnalysis();
