
const CourseAssignmentModel = require("../models/courseAssignmentModel");
const TeacherModel = require("../models/teachersModel");
const CourseModel = require("../models/courseModel");
const StudentModel = require("../models/studentModel");

const addAssignment = async (req, res) => {
    try {

        const { teacher, course } = req.body;

        if (!teacher || !course) {
            return res.status(400).json({ success: false, message: "Please fillup all information" });
        }

        const existingTeacher = await TeacherModel.findById(teacher);

        if (!existingTeacher || existingTeacher.status !== "Active") {
            return res.status(400).json({ success: false, message: "Teacher isn't available" });
        }

        const existingCourse = await CourseModel.findById(course);

        if (!existingCourse || existingCourse.status !== "Active") {
            return res.status(400).json({ success: false, message: "Course isn't available"
            });
        }

        if (existingTeacher.department.toString() !== existingCourse.department.toString()) {
            return res.status(400).json({
                success: false, message: "Teacher and Course must belong to the same department"
            });
        }

        const assignedCourse = await CourseAssignmentModel.findOne({ course });

        if (assignedCourse) {
            return res.status(400).json({
                success: false, message: "This course is already assigned to a teacher"
            });
        }

        const newAssignment = new CourseAssignmentModel({
            teacher, course,
            department: existingCourse.department
        });

        await newAssignment.save();

        return res.status(201).json({
            success: true, message: "Course assigned successfully", assignment: newAssignment
        });

    }
    catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};


const getAllAssignments = async (req, res) => {
    try {

        const assignments = await CourseAssignmentModel.find()
            .populate("teacher", "teacherId teacherName designation")
            .populate("course", "courseCode courseName credit")
            .populate("department", "departmentName departmentCode");

        return res.status(200).json({ success: true, assignments });

    }
    catch (error) {

        return res.status(500).json({ success: false, message: "Server error" });
    }
};


const updateAssignment = async (req, res) => {
    try {

        const { id } = req.params;
        const { teacher, course, status } = req.body;

        if (!teacher || !course) {
            return res.status(400).json({
                success: false,
                message: "Please fillup all information"
            });
        }

        const assignment = await CourseAssignmentModel.findById(id);

        if (!assignment) {
            return res.status(404).json({ success: false, message: "Assignment not found" });
        }

        const existingTeacher = await TeacherModel.findById(teacher);

        if (!existingTeacher || existingTeacher.status !== "Active") {
            return res.status(400).json({ success: false, message: "Teacher isn't found" });
        }

        const existingCourse = await CourseModel.findById(course);

        if (!existingCourse || existingCourse.status !== "Active") {
            return res.status(400).json({ success: false, message: "Course isn't available" });
        }

        if (existingTeacher.department.toString() !== existingCourse.department.toString()) {
            return res.status(400).json({
                success: false, message: "Teacher and Course must belong to the same department"
            });
        }

        const duplicateAssignment = await CourseAssignmentModel.findOne({
            course,
            _id: { $ne: id }
        });

        if (duplicateAssignment) {
            return res.status(400).json({
                success: false, message: "This course is already assigned to another teacher"
            });
        }

        if (status && !["Active", "Inactive"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid assignment status" });
        }

        assignment.teacher = teacher;
        assignment.course = course;
        assignment.department = existingCourse.department;

        if (status) {
            assignment.status = status;
        }

        await assignment.save();

        return res.status(200).json({ success: true, message: "Assignment updated successfully", assignment});

    }
    catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};


const deleteAssignment = async (req, res) => {
    try {

        const { id } = req.params;

        const assignment = await CourseAssignmentModel.findById(id);

        if (!assignment) {
            return res.status(404).json({ success: false, message: "Assignment not found" });
        }

        await CourseAssignmentModel.findByIdAndDelete(id);

        return res.status(200).json({ success: true, message: "Assignment deleted successfully"});

    }
    catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};


const getAssignedCourses = async (req, res) => {
    try {

        const teacher = await TeacherModel.findOne({
            email: req.user.UserEmail.toLowerCase().trim(),
            status: "Active"
        });

        if (!teacher) { return res.status(404).json({ success: false, message: "Teacher not found" }); }

        const assignments = await CourseAssignmentModel.find({ teacher: teacher._id, status: "Active" })
        .populate({
            path: "course",
            populate: [
                { path: "department" },
                { path: "semester" }
            ]
        })
        .populate("department");

        return res.status(200).json({ success: true, assignments });

    }
    catch (error) {

        return res.status(500).json({ success: false, message: "Server error" });
    }
};

const getCourseStudents = async (req, res) => {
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
            return res.status(403).json({ success: false, message: "This course is not assigned to you"
            });
        }

        const students = await StudentModel.find({
            department: assignment.course.department,
            currentSemester: assignment.course.semester,
            status: "Active"
        }).select("studentId studentName email session");

        return res.status(200).json({ success: true, students });

    } catch (error) {

        return res.status(500).json({ success: false, message: "Server error" });
    }
};



module.exports = { addAssignment, getAllAssignments, updateAssignment, deleteAssignment, getAssignedCourses,
    getCourseStudents
};
