const nodemailer = require('nodemailer');
const twilio = require('twilio'); // Added twilio

// Setup Transporter (Using Mock/Console for Dev if no credentials)
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: 587,
    auth: {
        user: process.env.SMTP_USER || 'ethereal_user',
        pass: process.env.SMTP_PASS || 'ethereal_pass'
    }
});

// Setup Twilio Client
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const whatsappFrom = process.env.TWILIO_WHATSAPP_NUMBER || '+14155238886';

let twilioClient = null;
if (accountSid && authToken && accountSid !== 'your_account_sid_here') {
    twilioClient = new twilio(accountSid, authToken);
}

const sendEmail = async (to, subject, text, html) => {
    try {
        if (!process.env.SMTP_HOST && !process.env.TEST_EMAIL) {
            console.log(`[MOCK EMAIL] To: ${to}, Subject: ${subject}`);
            console.log(`Body: ${text}`);
            return true;
        }

        const info = await transporter.sendMail({
            from: '"Student Risk Monitor" <no-reply@srm.com>',
            to,
            subject,
            text,
            html
        });

        console.log('Email sent: %s', info.messageId);
        return true;
    } catch (error) {
        console.error('Error sending email:', error);
        return false;
    }
};

const sendWhatsApp = async (phone, message) => {
    try {
        if (!twilioClient) {
            console.log(`[WHATSAPP MOCK] To: ${phone}, Message: ${message}`);
            return true;
        }

        // WhatsApp number formatting in Twilio requires "whatsapp:" prefix
        const formattedTo = phone.startsWith('whatsapp:') ? phone : `whatsapp:${phone}`;
        const formattedFrom = whatsappFrom.startsWith('whatsapp:') ? whatsappFrom : `whatsapp:${whatsappFrom}`;

        const response = await twilioClient.messages.create({
            body: message,
            from: formattedFrom,
            to: formattedTo
        });

        console.log(`WhatsApp message sent: ${response.sid}`);
        return true;
    } catch (error) {
        console.error('Error sending WhatsApp:', error.message);
        return false;
    }
};

const notifyRiskAlert = async (student, riskLevel) => {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@srm.com';
    const subject = `Risk Alert: ${student.name} flagged as ${riskLevel} Risk`;
    const message = `Student ${student.name} (Roll: ${student.rollNumber}) has entered ${riskLevel} Risk category.\nPlease review their profile immediately.`;

    // Email Admin
    await sendEmail(adminEmail, subject, message);

    // Send WhatsApp to Admin or Staff (Mock for now, using student number as placeholder)
    const targetPhone = student.phoneNumber || '+910000000000';
    await sendWhatsApp(targetPhone, `ALERT: ${student.name} is now in the ${riskLevel} category.`);
};

module.exports = {
    sendEmail,
    sendWhatsApp,
    notifyRiskAlert
};
