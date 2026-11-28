
const StudentModel = require("../models/studentModel");
const MarksModel = require("../models/markEntryModel");
const UserModel = require("../models/userSchema");
const SemesterModel = require("../models/semesterModel");
const SemesterResultModel = require("../models/semesterResultModel");
const CourseModel = require("../models/courseModel");

const getMySemesters = async (req, res) => {
    try {
        const user = await UserModel.findById(req.user._id);

        if (!user || !user.department) {
            return res.status(403).json({
                success: false,
                message: "No department assigned to your account"
            });
        }

        const semesters = await SemesterModel.find({
            department: user.department,
            status: "Active"
        });

        return res.status(200).json({ success: true, semesters });

    } catch (error) {

        return res.status(500).json({ success: false, message: "Server error" });
    }
};


const getSemesterMarks = async (req, res) => {
    try {
        const { semesterId } = req.params;

        const user = await UserModel.findById(req.user._id);

        if (!user || !user.department) {
            return res.status(403).json({
                success: false,
                message: "No department assigned to your account"
            });
        }

        const semesterData = await SemesterModel.findOne({
            _id: semesterId,
            department: user.department
        });

        if (!semesterData) {
            return res.status(403).json({success: false, message: "You cannot access this semester" });
        }

        const marks = await MarksModel.find({
            department: user.department,
            semester: semesterId,
            status: "Submitted"
        })
            .populate("student")
            .populate("course")
            .populate("teacher");

        return res.status(200).json({ success: true, marks });

    } catch (error) {

        return res.status(500).json({ success: false, message: "Server error" });
    }
};

const createSemesterResult = async (req, res) => {
    try {
        const { semesterId } = req.params;

        const user = await UserModel.findById(req.user._id);

        if (!user || !user.department) {
            return res.status(403).json({
                success: false,
                message: "No department assigned"
            });
        }

        const semesterData = await SemesterModel.findOne({
            _id: semesterId,
            department: user.department
        });

        if (!semesterData) {
            return res.status(403).json({ success: false, message: "Invalid semester" });
        }

        const marks = await MarksModel.find({
            department: user.department,
            semester: semesterId,
            status: "Submitted"
        }).populate("course");

        if (marks.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No submitted marks found"
            });
        }

        const studentResults = {};

        marks.forEach((m) => {
            const studentId = m.student.toString();
            const credit = m.course.credit;

            if (!studentResults[studentId]) {
                studentResults[studentId] = {
                    student: m.student,
                    courses: [],
                    totalCredits: 0,
                    totalPoints: 0
                };
            }

            studentResults[studentId].courses.push({
                course: m.course._id,
                total: m.total,
                gpa: m.gpa
            });

            studentResults[studentId].totalCredits += credit;
            studentResults[studentId].totalPoints += m.gpa * credit;
        });

        for (const result of Object.values(studentResults)) {
            const semesterGPA = result.totalCredits
                ? result.totalPoints / result.totalCredits
                : 0;

            await SemesterResultModel.findOneAndUpdate(
                {
                    student: result.student,
                    semester: semesterId
                },
                {
                    student: result.student,
                    department: user.department,
                    semester: semesterId,
                    courses: result.courses,
                    totalCredits: result.totalCredits,
                    semesterGPA: Number(semesterGPA.toFixed(2)),
                    status: "Draft"
                },
                {
                    upsert: true,
                    new: true
                }
            );
        }

        return res.status(200).json({
            success: true,
            message: "Semester results calculated successfully!"
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


const getCalculatedResults = async (req, res) => {
    try {
        const { semesterId } = req.params;

        const user = await UserModel.findById(req.user._id);

        if (!user || !user.department) {
            return res.status(403).json({
                success: false,
                message: "No department assigned!"
            });
        }

        const semesterData = await SemesterModel.findOne({
            _id: semesterId,
            department: user.department
        });

        if (!semesterData) {
            return res.status(403).json({
                success: false,
                message: "Invalid semester!"
            });
        }

        const results = await SemesterResultModel.find({
            department: user.department,
            semester: semesterId
        })
            .populate("student")
            .populate("courses.course");

        return res.status(200).json({
            success: true,
            results
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

const submitSemesterResult = async (req, res) => {
    try {
        const { semesterId } = req.params;

        const user = await UserModel.findById(req.user._id);

        if (!user || !user.department) {
            return res.status(403).json({
                success: false,
                message: "No department assigned!"
            });
        }

        const semesterData = await SemesterModel.findOne({
            _id: semesterId,
            department: user.department
        });

        if (!semesterData) {
            return res.status(403).json({
                success: false,
                message: "Invalid semester!"
            });
        }

        const results = await SemesterResultModel.find({
            department: user.department,
            semester: semesterId,
            status: "Draft"
        });

        if (results.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No draft results found!"
            });
        }

        await SemesterResultModel.updateMany(
            {
                department: user.department,
                semester: semesterId,
                status: "Draft"
            },
            {
                $set: { status: "Submitted" }
            }
        );

        return res.status(200).json({
            success: true,
            message: "Semester result submitted successfully!"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

const getDeptControllerResult = async (req, res) => {
    try {
        const results = await SemesterResultModel.find({ status: "Submitted" })
            .populate("student")
            .populate("department")
            .populate("semester")
            .populate("courses.course");

        return res.status(200).json({
            success: true,
            results
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

const approveSemesterResult = async (req, res) => {
    try {
        const { semesterId } = req.params;

        const result = await SemesterResultModel.updateMany(
            { semester: semesterId, status: "Submitted" },
            { status: "Approved" }
        );

        if (result.modifiedCount === 0) {
            return res.status(400).json({
                success: false,
                message: "No submitted results found!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Semester results approved successfully!"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

const getApprovedResults = async (req, res) => {
    try {
        const results = await SemesterResultModel.find({ status: "Approved" })
            .populate("student")
            .populate("department")
            .populate("semester")
            .populate("courses.course");

        return res.status(200).json({
            success: true,
            results
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

const publishSemesterResult = async (req, res) => {
    try {
        const { semesterId } = req.params;

        const result = await SemesterResultModel.updateMany(
            { semester: semesterId, status: "Approved" },
            { status: "Published" }
        );

        if (result.modifiedCount === 0) {
            return res.status(400).json({
                success: false,
                message: "No approved results found!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Semester results published successfully!"
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


const getStudentResults = async (req, res) => {
    try {
        const user = await UserModel.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found!"
            });
        }

        const student = await StudentModel.findOne({
            email: user.UserEmail
        });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found!"
            });
        }

        const results = await SemesterResultModel.find({
            department: student.department,
            status: "Published"
        })
            .populate("student", "studentId studentName")
            .populate("semester", "year term");

        return res.status(200).json({
            success: true,
            results
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

const getMyMarksheet = async (req, res) => {
    try {
        const user = await UserModel.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found!"
            });
        }

        const student = await StudentModel.findOne({
            email: user.UserEmail
        });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found!"
            });
        }

        const results = await SemesterResultModel.find({
    student: student._id,
    status: "Published"
})
    .populate({
        path: "student",
        populate: {
            path: "department"
        }
    })
    .populate("semester", "year term")
    .populate("courses.course");

        return res.status(200).json({
            success: true,
            results
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

module.exports = {
    getMySemesters, getSemesterMarks, createSemesterResult, getCalculatedResults,
    submitSemesterResult, getDeptControllerResult, approveSemesterResult, getApprovedResults,
    publishSemesterResult, getStudentResults, getMyMarksheet
};
