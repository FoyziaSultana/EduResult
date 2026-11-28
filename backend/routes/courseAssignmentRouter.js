
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const permissionMiddleware = require("../middleware/permissionMiddlewareForaccess");
const { addAssignment, getAllAssignments, updateAssignment, deleteAssignment, getAssignedCourses, getCourseStudents, } = require("../controllers/courseAssignmentController");


router.post("/add", authMiddleware, permissionMiddleware("add_course_assignment"), addAssignment);
router.get("/all", authMiddleware, permissionMiddleware("view_course_assignment"), getAllAssignments);
router.put("/update/:id", authMiddleware, permissionMiddleware("update_course_assignment"), updateAssignment);
router.delete("/delete/:id", authMiddleware, permissionMiddleware("delete_course_assignment"), deleteAssignment);

router.get("/my-courses", authMiddleware, permissionMiddleware("enter_marks"), getAssignedCourses);
router.get( "/students/:courseId", authMiddleware, permissionMiddleware("enter_marks"), getCourseStudents);

module.exports = router;
