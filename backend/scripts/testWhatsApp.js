require('dotenv').config();
const { sendWhatsApp } = require('../src/services/notificationService');

const testWhatsApp = async () => {
    // Usage: node scripts/testWhatsApp.js <phone_number> <message>
    const [phone, ...messageParts] = process.argv.slice(2);
    const message = messageParts.join(' ') || "Hello! This is a test message from the Student Risk Monitor System.";

    if (!phone) {
        console.log("Usage: node scripts/testWhatsApp.js <phone_number> [message]");
        console.log("Example: node scripts/testWhatsApp.js +919876543210 'Testing risk alerts'");
        process.exit(1);
    }

    console.log(`--- WHATSAPP TEST ---`);
    console.log(`To:      ${phone}`);
    console.log(`Message: ${message}`);
    console.log(`----------------------`);

    const result = await sendWhatsApp(phone, message);

    if (result) {
        console.log("SUCCESS: Message processed.");
    } else {
        console.log("FAILED: Check your Twilio credentials in the .env file.");
    }
};

testWhatsApp();
