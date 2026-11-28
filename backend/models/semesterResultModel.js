
const mongoose = require("mongoose");

const semesterResultSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department",
        required: true
    },
    semester: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Semester",
        required: true
    },
    courses: [
        {
            course: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "courses"
            },
            total: Number,
            gpa: Number
        }
    ],
    totalCredits: {
        type: Number,
        default: 0
    },
    semesterGPA: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ["Draft", "Submitted", "Approved", "Published"],
        default: "Draft"
    }
}, { timestamps: true });

semesterResultSchema.index(
    { student: 1, semester: 1 },
    { unique: true }
);

module.exports = mongoose.model("SemesterResult", semesterResultSchema);
