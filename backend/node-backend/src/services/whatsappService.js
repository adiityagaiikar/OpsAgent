const twilio = require('twilio');

// User must provide Twilio Creds in .env
// TWILIO_ACCOUNT_SID=...
// TWILIO_AUTH_TOKEN=...
// TWILIO_PHONE_NUMBER=...
// ADMIN_PHONE_NUMBER=...

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;

let client;
if (accountSid && authToken && accountSid.startsWith('AC')) {
    client = twilio(accountSid, authToken);
} else {
    console.warn("⚠️ Twilio credentials missing or invalid. WhatsApp alerts disabled.");
}

async function sendAlert(item) {
    if (!client) return; // Skip if no client
    try {
        const message = await client.messages.create({
            body: `⚠️ *OpsAgent Alert*: ${item.name} is low (Count: ${item.stock}). Recommended Order: ${item.lowStockThreshold * 2}. Reply *YES* to approve.`,
            from: `whatsapp:${process.env.TWILIO_PHONE_NUMBER}`,
            to: `whatsapp:${process.env.ADMIN_PHONE_NUMBER}`
        });
        console.log(`Alert sent for ${item.name}: ${message.sid}`);
        return message.sid;
    } catch (error) {
        console.error('Failed to send WhatsApp Alert:', error.message);
    }
}

async function sendConfirmation(orderId) {
    if (!client) return;
    try {
        const message = await client.messages.create({
            body: `✅ Order created! *#${orderId}*. Waiting for Supplier Dispatch.`,
            from: `whatsapp:${process.env.TWILIO_PHONE_NUMBER}`,
            to: `whatsapp:${process.env.ADMIN_PHONE_NUMBER}`
        });
        console.log(`Confirmation sent for Order ${orderId}: ${message.sid}`);
    } catch (error) {
        console.error('Failed to send WhatsApp Confirmation:', error.message);
    }
}

module.exports = { sendAlert, sendConfirmation };
