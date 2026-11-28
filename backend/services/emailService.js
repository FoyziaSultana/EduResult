
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendAccountEmail = async (email, password) => {

    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "EduResult Account Information",
        html: `
            <h2>Welcome to EduResult</h2>
            <p>Your account has been created successfully.</p>
            <p><b>Email:</b> ${email}</p>
            <p><b>Temporary Password:</b> ${password}</p>
            <p>Please login and change your password.</p>
        `
    });

};

module.exports = sendAccountEmail;
