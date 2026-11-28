const mongoose = require("mongoose");

const marksSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "courses",
        required: true
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Teacher",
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
    attendance: {
        type: Number,
        default: 0,
        min: 0,
        max: 10
    },
    assignment: {
        type: Number,
        default: 0,
        min: 0,
        max: 10
    },
    classTest: {
        type: Number,
        default: 0,
        min: 0,
        max: 10
    },
    midterm: {
        type: Number,
        default: 0,
        min: 0,
        max: 20
    },
    final: {
        type: Number,
        default: 0,
        min: 0,
        max: 50
    },
    total: {
        type: Number,
        default: 0
    },
    grade: {
        type: String,
        default: ""
    },
    gpa: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: [
            "Draft",
            "Submitted",
            "Reviewed",
            "Approved",
            "Published"
        ],
        default: "Draft"
    }
}, { timestamps: true });

marksSchema.index(
    { student: 1, course: 1 },
    { unique: true }
);

const MarksModel = mongoose.model("Marks", marksSchema);

module.exports = MarksModel;