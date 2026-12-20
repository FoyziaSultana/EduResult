
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const permissionMiddleware = require("../middleware/permissionMiddlewareForaccess");
const { getMySemesters, getSemesterMarks, createSemesterResult, getCalculatedResults, submitSemesterResult, getDeptControllerResult, approveSemesterResult, getApprovedResults, publishSemesterResult, getStudentResults, getMyMarksheet, getStudentAcademicSummary } = require("../controllers/semesterResultController");

router.get("/my-semesters", authMiddleware, permissionMiddleware("process_semester_results"), getMySemesters);

router.get("/marks/:semesterId", authMiddleware, permissionMiddleware("process_semester_results"), getSemesterMarks);

router.post( "/calculate/:semesterId", authMiddleware, permissionMiddleware("process_semester_results"), createSemesterResult);

router.get( "/calculated/:semesterId", authMiddleware, permissionMiddleware("process_semester_results"), getCalculatedResults);

router.put("/submit/:semesterId", authMiddleware, permissionMiddleware("process_semester_results"), submitSemesterResult);

router.get("/submitted", authMiddleware, permissionMiddleware("view_submitted_semester_results"), getDeptControllerResult);

router.put( "/approve/:semesterId", authMiddleware, permissionMiddleware("approve_semester_results"), approveSemesterResult);

router.get( "/approved", authMiddleware, permissionMiddleware("view_approved_semester_results"), getApprovedResults);

router.put("/publish/:semesterId", authMiddleware, permissionMiddleware("publish_semester_results"), publishSemesterResult);

router.get( "/student-results", authMiddleware, getStudentResults);

router.get("/my-marksheet", authMiddleware, getMyMarksheet);
router.get( "/student-academic-summary", authMiddleware, getStudentAcademicSummary );

module.exports = router;
