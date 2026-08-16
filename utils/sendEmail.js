// ================================================
// sendEmail.js
// Reusable helper that sends emails through Mailtrap
// using the SMTP credentials stored in .env
// ================================================

const nodemailer = require("nodemailer"); // library used to send emails via SMTP

// Create a reusable "transporter" object using the Mailtrap SMTP settings
// These values come from your .env file:
//   MAILTRAP_HOST, MAILTRAP_PORT, MAILTRAP_USER, MAILTRAP_PASS
const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_HOST,   // e.g. sandbox.smtp.mailtrap.io
    port: Number(process.env.MAILTRAP_PORT), // e.g. 2525
    auth: {
        user: process.env.MAILTRAP_USER,   // Mailtrap inbox username
        pass: process.env.MAILTRAP_PASS    // Mailtrap inbox password
    }
});

// sendEmail() -> generic function used anywhere we need to email someone
// options = { to, subject, html }
const sendEmail = async (options) => {

    // mailOptions describes the actual email that will be sent
    const mailOptions = {
        from: `${process.env.MAIL_FROM_NAME} <${process.env.MAIL_FROM_EMAIL}>`, // sender name + email
        to: options.to,           // recipient email address
        subject: options.subject, // subject line
        html: options.html        // HTML body of the email
    };

    // transporter.sendMail() actually delivers the email through Mailtrap
    const info = await transporter.sendMail(mailOptions);

    return info; // return Mailtrap's response (message id, etc.)
};

module.exports = sendEmail;
