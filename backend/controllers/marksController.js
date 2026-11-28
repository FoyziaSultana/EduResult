
const MarksModel = require("../models/markEntryModel");
const CourseAssignmentModel = require("../models/courseAssignmentModel");
const TeacherModel = require("../models/teachersModel");
const StudentModel = require("../models/studentModel");


const calculateGPA = (total) => {
    if (total >= 80) return 4.00;
    if (total >= 75) return 3.75;
    if (total >= 70) return 3.50;
    if (total >= 65) return 3.25;
    if (total >= 60) return 3.00;
    if (total >= 55) return 2.75;
    if (total >= 50) return 2.50;
    if (total >= 45) return 2.25;
    if (total >= 40) return 2.00;

    return 0.00;
};


const saveMarks = async (req, res) => {
    try {
        const { courseId, studentId } = req.params;
        const { attendance, assignment, classTest, midterm, final } = req.body;

        const marks = [attendance, assignment, classTest, midterm, final];

        if (!attendance || !assignment || !classTest || !midterm || !final ) {
            return res.status(400).json({
                success: false,
                message: "All marks are required"
            });
        }

        const values = marks.map(Number);

        if (
            values[0] < 0 || values[0] > 10 ||
            values[1] < 0 || values[1] > 10 ||
            values[2] < 0 || values[2] > 10 ||
            values[3] < 0 || values[3] > 20 ||
            values[4] < 0 || values[4] > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Marks exceed the allowed range"
            });
        }

        const teacher = await TeacherModel.findOne({
            email: req.user.UserEmail.toLowerCase().trim(),
            status: "Active"
        });

        if (!teacher) { return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const courseAssignment = await CourseAssignmentModel.findOne({
            teacher: teacher._id,
            course: courseId,
            status: "Active"
        }).populate("course");

        if (!courseAssignment) {
            return res.status(403).json({ success: false, message: "This course is not assigned to you" });
        }

        const course = courseAssignment.course;

        const student = await StudentModel.findOne({
            _id: studentId,
            department: course.department,
            currentSemester: course.semester,
            status: "Active"
        });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found in this course"
            });
        }

        const existingMarks = await MarksModel.findOne({
            student: student._id,
            course: course._id
        });

        if (existingMarks && existingMarks.status !== "Draft") {
            return res.status(400).json({
                success: false,
                message: "Submitted marks cannot be edited"
            });
        }

        const total = values.reduce((sum, mark) => sum + mark, 0);
        const gpa = calculateGPA(total);

        const marksData = {
            student: student._id,
            course: course._id,
            teacher: teacher._id,
            department: course.department,
            semester: course.semester,
            attendance: values[0],
            assignment: values[1],
            classTest: values[2],
            midterm: values[3],
            final: values[4],
            total,
            gpa,
            status: "Draft"
        };

        let savedMarks;

        if (existingMarks) {
            savedMarks = await MarksModel.findByIdAndUpdate(
                existingMarks._id,
                marksData,
                { new: true, runValidators: true }
            );
        } else {
            savedMarks = await MarksModel.create(marksData);
        }

        return res.status(200).json({
            success: true,
            message: "Marks saved successfully",
            marks: savedMarks
        });

    } catch (error) {

        return res.status(500).json({ success: false, message: "Server error" });
    }
};



const getCourseMarks = async (req, res) => {
    try {
        const { courseId } = req.params;

        const teacher = await TeacherModel.findOne({
            email: req.user.UserEmail.toLowerCase().trim(),
            status: "Active"
        });

        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const assignment = await CourseAssignmentModel.findOne({
            teacher: teacher._id,
            course: courseId,
            status: "Active"
        });

        if (!assignment) {
            return res.status(403).json({ success: false, message: "This course is not assigned to you" });
        }

        const marks = await MarksModel.find({
            course: courseId,
            teacher: teacher._id
        });

        return res.status(200).json({ success: true, marks });

    } catch (error) {

        return res.status(500).json({ success: false, message: "Server error" });
    }
};



const submitMarks = async (req, res) => {
    try {
        const { courseId } = req.params;

        const teacher = await TeacherModel.findOne({
            email: req.user.UserEmail.toLowerCase().trim(),
            status: "Active"
        });

        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const assignment = await CourseAssignmentModel.findOne({
            teacher: teacher._id,
            course: courseId,
            status: "Active"
        }).populate("course");

        if (!assignment) {
            return res.status(403).json({ success: false, message: "Course not assigned to you" });
        }

        const students = await StudentModel.find({ department: assignment.course.department,
            currentSemester: assignment.course.semester,
            status: "Active"
        });

        const marks = await MarksModel.find({ course: courseId, teacher: teacher._id });

        if (marks.some(item => item.status !== "Draft")) {
            return res.status(400).json({success: false, message: "Marks have already been submitted" });
        }

        const savedStudentIds = marks.map(item => item.student.toString());
        const allStudentsHaveMarks = students.every(student =>
            savedStudentIds.includes(student._id.toString())
        );

        if (!allStudentsHaveMarks || students.length !== marks.length) {
            return res.status(400).json({ success: false, message: "Please save marks for all students first" });
        }

        await MarksModel.updateMany(
            {
                course: courseId,
                teacher: teacher._id,
                status: "Draft"
            },
            {
                $set: { status: "Submitted" }
            }
        );

        return res.status(200).json({ success: true, message: "Marks submitted successfully" });

    } catch (error) {

        return res.status(500).json({ success: false, message: "Server error" });
    }
};


module.exports = { saveMarks, getCourseMarks, submitMarks };
