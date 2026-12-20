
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
            <p><b>Your Password:</b> ${password}</p>
            <p>Please login EduResult account with your credential.</p>
        `
    });

};

const sendResultEmail = async (email, studentName, semester, semesterGPA, currentCGPA) => {

    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Your Semester Result Has Been Published",
        html: `
            <h2>Your Semester Result Has Been Published</h2>

            <p>Dear ${studentName},</p>

            <p>Your semester result has been published successfully.</p>

            <table border="1" cellpadding="10" cellspacing="0">
                <tr>
                    <th>Information</th>
                    <th>Result</th>
                </tr>
                <tr>
                    <td>Student Name</td>
                    <td>${studentName}</td>
                </tr>
                <tr>
                    <td>Semester</td>
                    <td>${semester}</td>
                </tr>
                <tr>
                    <td>Semester GPA</td>
                    <td>${Number(semesterGPA).toFixed(2)}</td>
                </tr>
                <tr>
                    <td>Current CGPA</td>
                    <td>${Number(currentCGPA).toFixed(2)}</td>
                </tr>
            </table>

            <p>Your detailed course-wise result is available in your EduResult account.</p>

            <p>Thank you,</p>
            <p>EduResult Team</p>
        `
    });

};


module.exports = sendAccountEmail;
module.exports.sendResultEmail = sendResultEmail;
