const nodemailer = require("nodemailer");
const User = require("../models/User");

const sendContactMessage = async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        const { username } = req.params;

        // 1. Validate visitor input
        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (
            name.length > 100 ||
            email.length > 254 ||
            subject.length > 150 ||
            message.length > 5000
        ) {
            return res.status(400).json({
                message: "One or more fields exceed the allowed length"
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            });
        }

        // 2. Find portfolio owner
        const owner = await User.findOne({ username }).select("name email");

        if (!owner) {
            return res.status(404).json({
                message: "Portfolio not found"
            });
        }

        // 3. Configure email transporter
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: Number(process.env.SMTP_PORT) === 465,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });

        // 4. Send email to portfolio owner
        await transporter.sendMail({
            from: process.env.MAIL_FROM,
            to: owner.email,
            replyTo: email,
            subject: `Portfolio Contact: ${subject}`,
            text: `
You received a new message through your CodeFolio portfolio.

From: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}
            `
        });

        return res.status(200).json({
            message: "Your message has been sent successfully!"
        });

    } catch (error) {
        console.error("Contact email error:", error);

        return res.status(500).json({
            message: "Unable to send your message. Please try again later."
        });
    }
};

module.exports = { sendContactMessage };