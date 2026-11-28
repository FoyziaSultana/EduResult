const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const permissionMiddleware = require("../middleware/permissionMiddlewareForaccess");
const { saveMarks, submitMarks, getCourseMarks} = require("../controllers/marksController");

router.post( "/save/:courseId/:studentId", authMiddleware, permissionMiddleware("enter_marks"), saveMarks);
router.put( "/submit/:courseId", authMiddleware, permissionMiddleware("enter_marks"), submitMarks);
router.get( "/course/:courseId", authMiddleware, permissionMiddleware("enter_marks"), getCourseMarks);
module.exports = router;