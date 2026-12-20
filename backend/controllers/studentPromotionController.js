
const StudentModel = require("../models/studentModel");
const UserModel = require("../models/userSchema");
const SemesterModel = require("../models/semesterModel");
const SemesterResultModel = require("../models/semesterResultModel");

const promoteStudent = async (req, res) => {
    try {
        const { studentId } = req.params;

        const user = await UserModel.findById(req.user._id) .populate("roles");

        if (!user || !user.department) {
            return res.status(403).json({ success: false, message: "No department assigned"
            });
        }

        const isDeptController = user.roles.some(
            role => role.roleName === "Department Controller"
        );

        if (!isDeptController) {
            return res.status(403).json({ success: false, message: "Only Department Controller can promote students"});
        }

        const student = await StudentModel.findOne({ _id: studentId, department: user.department });

        if (!student) {
            return res.status(404).json({ success: false, message: "Student not found in your department" });
        }

        const currentSemester = await SemesterModel.findById( student.currentSemester );

        if (!currentSemester) {
            return res.status(404).json({ success: false, message: "Current semester not found" });
        }

        const publishedResult = await SemesterResultModel.findOne({
            student: student._id, semester: currentSemester._id, status: "Published"
        });

        if (!publishedResult) {
            return res.status(400).json({ success: false, message: "Student result is not published yet"});
        }

        let nextYear = currentSemester.year;
        let nextTerm = currentSemester.term + 1;

        if (nextTerm > 2) {
            nextYear++;
            nextTerm = 1;
        }

        if (nextYear > 4) {
            return res.status(400).json({ success: false, message: "Student has completed all semesters"});
        }

        const nextSemester = await SemesterModel.findOne({
            department: user.department,
            year: nextYear,
            term: nextTerm,
            status: "Active"
        });

        if (!nextSemester) {
            return res.status(400).json({ success: false, message: "Next semester is not available" });
        }

        student.currentSemester = nextSemester._id;
        await student.save();

        return res.status(200).json({ success: true, message: `Student promoted to ${nextYear}-${nextTerm} successfully` });

    } catch (error) {

        return res.status(500).json({ success: false, message: "Server error" });
    }
};

const getPromotionStudents = async (req, res) => {
    try {
        const user = await UserModel.findById(req.user._id).populate("roles");

        if (!user || !user.department) {
            return res.status(403).json({ success: false, message: "No department assigned" });
        }

        const isDeptController = user.roles.some(
            role => role.roleName === "Department Controller"
        );

        if (!isDeptController) {
            return res.status(403).json({ success: false, message: "Only Department Controller can view students"});
        }

        const semesters = await SemesterModel.find({
            department: user.department
        }).sort({ year: 1, term: 1 });

        let selectedSemester;

        if (req.query.semesterId) {
            selectedSemester = semesters.find(
                semester => semester._id.toString() === req.query.semesterId
            );

            if (!selectedSemester) {
                return res.status(404).json({ success: false, message: "Semester not found"});
            }
        } else {
            selectedSemester = semesters.find(
                semester => semester.year === 1 && semester.term === 1
            );
        }

        let studentList = [];

        if (selectedSemester) {
            const students = await StudentModel.find({
                department: user.department,
                currentSemester: selectedSemester._id,
                status: "Active"
            }).populate("currentSemester", "year term");

            for (const student of students) {
                const publishedResult = await SemesterResultModel.findOne({
                    student: student._id,
                    semester: selectedSemester._id,
                    status: "Published"
                });

                studentList.push({
                    ...student.toObject(),
                    resultPublished: !!publishedResult
                });
            }
        }

        return res.status(200).json({
            success: true,
            semesters: semesters || [],
            selectedSemesterId: selectedSemester
                ? selectedSemester._id.toString()
                : "",
            students: studentList || []
        });

    } catch (error) {

        return res.status(500).json({ success: false, message: "Server error" });
    }
};

module.exports = { promoteStudent, getPromotionStudents };
