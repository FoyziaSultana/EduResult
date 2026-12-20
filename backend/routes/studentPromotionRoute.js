
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { promoteStudent, getPromotionStudents } = require("../controllers/studentPromotionController");

router.put("/promote/:studentId", authMiddleware, promoteStudent);
router.get("/students", authMiddleware, getPromotionStudents);

module.exports = router;
