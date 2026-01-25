const nodemailer = require('nodemailer');

// Create a transporter - for now we just mock or use a dummy service
// In production, you would configure this with real credentials
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.EMAIL_PASS || 'your-app-password'
    }
});

const sendEmail = async (to, subject, text, html) => {
    try {
        console.log('📧 [MOCK EMAIL SERVICE] Sending email...');
        console.log(`To: ${to}`);
        console.log(`Subject: ${subject}`);
        console.log(`Body: ${text}`);

        // If we don't have real credentials, we just log and return success
        if (!process.env.EMAIL_USER) {
            console.log('⚠️ No EMAIL_USER defined. Skipping actual Nodemailer send.');
            return { response: 'Mock email sent' };
        }

        const mailOptions = {
            from: process.env.EMAIL_USER || 'noreply@school-app.com',
            to: to,
            subject: subject,
            text: text,
            html: html
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('📧 Email actually sent: ' + info.response);
        return info;
    } catch (error) {
        console.error('❌ Error sending email:', error);
        // We log but don't throw to avoid crashing the main flow if email fails
        return null;
    }
};

module.exports = sendEmail;
