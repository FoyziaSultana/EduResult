
const mongoose = require("mongoose");

const courseAssignmentSchema = new mongoose.Schema({

    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Teacher",
        required: true
    },

    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "courses",
        required: true,
        unique: true
    },

    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department",
        required: true
    },

    status: {
        type: String,
        enum: ["Active", "Inactive"],
        default: "Active"
    }

}, {
    timestamps: true
});

const CourseAssignmentModel = mongoose.model( "CourseAssignment", courseAssignmentSchema );

module.exports = CourseAssignmentModel;
