
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserModel = require("../models/userSchema");
const roleModel = require("../models/roleModel");
const generatePassword = require("../passwordTools/generatePassword");
const sendAccountEmail = require("../services/emailService");
const DepartmentModel = require("../models/departmentModel");


const signUp = async (req, res) => {
    try {

        const { UserEmail, UserPassword } = req.body;
        const user = await UserModel.findOne({ UserEmail });
        if (user) {
            return res.status(409).json({
                message: "User already exists!",
                success: false
            });
        }

        const hashedPassword = await bcrypt.hash(UserPassword, 10);

        const userModel = new UserModel({
            UserEmail,
            UserPassword: hashedPassword
        });
        await userModel.save();

        return res.status(201).json({
            message: "Signup successful",
            success: true
        });

    } catch (err) {

        return res.status(500).json({
            message: "Server error",
            success: false
        });
    }
};

const login = async (req, res) => {
    try {
        const { UserEmail, UserPassword } = req.body;
        const user = await UserModel.findOne({ UserEmail });
        if (!user) {
            return res.status(403).json({ message: 'Authentication failed!', success: false });
        }

        const isUserPasswordEqual = await bcrypt.compare(UserPassword, user.UserPassword);
        if (!isUserPasswordEqual) {
            return res.status(403).json({ message: "Password doesn't match!", success: false });
        }

        const jwtToken = jwt.sign({ UserEmail: user.UserEmail, _id: user._id },
            process.env.JWT_SECRET_KEY,
            { expiresIn: '24h' }
        )

        res.status(200).json({ message: "Login successful", success: true, jwtToken, UserEmail, UserName: user.UserName });
    }
    catch (err) {
        res.status(500).json({ message: "Server error", success: false });
    }
}



const createUser = async (req, res) => {
    try {
        const { UserEmail, roles, department } = req.body;

        if (!UserEmail || !roles || roles.length === 0) {
            return res.status(400).json({ message: "Please fillup all information", success: false });
        }

        const email = UserEmail.trim().toLowerCase();

        const existingUser = await UserModel.findOne({ UserEmail: email });

        if (existingUser) {
            return res.status(409).json({ message: "User already exists.", success: false });
        }

        const selectedRoles = [...new Set(roles)];

        const roleData = await roleModel.find({ _id: { $in: selectedRoles } });

        if (roleData.length !== selectedRoles.length) {
            return res.status(400).json({ message: "Invalid Role", success: false });
        }

        if (department) {
            const departmentData = await DepartmentModel.findById(department);

            if (!departmentData) {
                return res.status(400).json({ message: "Invalid Department", success: false });
            }
        }

        const temporaryPassword = generatePassword();
        const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

        const newUser = new UserModel({
            UserEmail: email,
            UserPassword: hashedPassword,
            roles: selectedRoles,
            department: department || null
        });

        await newUser.save();

        try {
            await sendAccountEmail(email, temporaryPassword);
        }
        catch (emailError) {
            console.log("Email Error:", emailError);
            await UserModel.findByIdAndDelete(newUser._id);

            return res.status(500).json({
                message: "Email could not be sent. Account creation failed",
                success: false
            });
        }

        res.status(201).json({
            message: "User created and email sent successfully",
            success: true
        });

    }
    catch (error) {

        res.status(500).json({ message: "Server error", success: false });
    }
};



module.exports = { signUp, login, createUser }