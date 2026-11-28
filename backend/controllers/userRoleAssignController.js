const userModel = require("../models/userSchema");
const roleModel = require("../models/roleModel");


const rolesAssignToUser = async (req, res) => {
    try {
        const { userId, roles, department } = req.body;

        const user = await userModel.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found!",
                success: false
            });
        }

        const roleData = await roleModel.find({
            _id: { $in: roles }
        });

        if (roleData.length !== roles.length) {
            return res.status(400).json({
                message: "Roles are not valid!",
                success: false
            });
        }

        const isDeptController = roleData.some(
            role => role.roleName === "Department Controller"
        );

        if (isDeptController) {
            if (!department) {
                return res.status(400).json({
                    message: "Department is required!",
                    success: false
                });
            }

            const DepartmentModel = require("../models/departmentModel");

            const departmentData = await DepartmentModel.findById(department);

            if (!departmentData) {
                return res.status(400).json({
                    message: "Invalid Department!",
                    success: false
                });
            }

            user.department = department;
        }
        else {
            user.department = null;
        }

        user.roles = roles;

        await user.save();

        res.status(200).json({
            message: "Roles assigned successfully",
            success: true
        });

    }
    catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error",
            success: false
        });
    }
};


const getAllUsers = async (req, res) => {
    try {
        const users = await userModel.find()
            .populate("roles", "roleName");

        res.status(200).json({
            success: true,
            users
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error",
            success: false
        });
    }
};

module.exports = { rolesAssignToUser, getAllUsers };