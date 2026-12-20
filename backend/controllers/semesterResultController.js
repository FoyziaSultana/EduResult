const { sendResultEmail } = require("../services/emailService");
const StudentModel = require("../models/studentModel");
const MarksModel = require("../models/markEntryModel");
const UserModel = require("../models/userSchema");
const SemesterModel = require("../models/semesterModel");
const SemesterResultModel = require("../models/semesterResultModel");
const CourseModel = require("../models/courseModel");

const calculateStudentAcademicSummary = async (studentId) => {

    const results = await SemesterResultModel.find({
        student: studentId, status: "Published"
    }).populate("semester").populate("courses.course");

    let totalCredits = 0;
    let totalPoints = 0;

    let latestSemesterGPA = 0;
    let latestYear = 0;
    let latestTerm = 0;

    results.forEach(result => {

        if ( result.semester && (result.semester.year > latestYear || (result.semester.year === latestYear &&
                    result.semester.term > latestTerm)))
        {
            latestYear = result.semester.year;
            latestTerm = result.semester.term;
            latestSemesterGPA = result.semesterGPA;
        }

        result.courses.forEach(item => {
            if (item.course) {
                const credit = item.course.credit;
                totalCredits += credit;
                totalPoints += item.gpa * credit;
            }

        });
    });

    const cgpa = totalCredits ? totalPoints / totalCredits : 0;

    return { cgpa: Number(cgpa.toFixed(2)), latestSemesterGPA, completedSemesters: results.length, totalCredits};
};


const checkSemesterCompletion = async (departmentId, semesterId) => {

    const courses = await CourseModel.find({ department: departmentId, semester: semesterId, status: "Active"});

    const students = await StudentModel.find({ department: departmentId, currentSemester: semesterId, status: "Active" });

    if (courses.length === 0) {
        return { complete: false, message: "No active courses found" };
    }

    if (students.length === 0) {
        return { complete: false, message: "No active students found in this semester" };
    }

    const marks = await MarksModel.find({ department: departmentId, semester: semesterId, status: "Submitted",
        student: { $in: students.map(s => s._id) },
        course: { $in: courses.map(c => c._id) }
    });

    const submittedMarks = new Set(
        marks.map(m => `${m.student}_${m.course}`)
    );

    const incompleteStudents = [];

    students.forEach(student => {

        const missingCourses = courses.filter(course =>
            !submittedMarks.has(`${student._id}_${course._id}`)
        );

        if (missingCourses.length > 0) {
            incompleteStudents.push({
                student: student._id,
                missingCourses: missingCourses.length
            });
        }
    });

    return {
        complete: incompleteStudents.length === 0,
        message: incompleteStudents.length > 0 ? `${incompleteStudents.length} student(s) have incomplete course marks`
            : "All course marks submitted",
        courses, students, marks, incompleteStudents
    };
};


const checkSemesterResultRecords = async ( departmentId, semesterId, status, students, courses) => {

    const results = await SemesterResultModel.find({department: departmentId, semester: semesterId, status});

    if (results.length !== students.length) {
        return false;
    }

    for (const student of students) {

        const result = results.find(
            r => r.student.toString() === student._id.toString()
        );

        if (!result || result.courses.length !== courses.length) {
            return false;
        }

        const resultCourses = result.courses.map(
            item => item.course.toString()
        );

        const allCoursesFound = courses.every(
            course => resultCourses.includes(course._id.toString())
        );

        if (!allCoursesFound) {
            return false;
        }
    }
    return true;
};


const getMySemesters = async (req, res) => {
    try {
        const user = await UserModel.findById(req.user._id);

        if (!user || !user.department) {
            return res.status(403).json({ success: false, message: "No department assigned to your account"});
        }

        const semesters = await SemesterModel.find({ department: user.department, status: "Active"});

        return res.status(200).json({ success: true, semesters });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};


const getSemesterMarks = async (req, res) => {
    try {
        const { semesterId } = req.params;

        const user = await UserModel.findById(req.user._id);

        if (!user || !user.department) {
            return res.status(403).json({ success: false, message: "No department assigned to your account"});
        }

        const semesterData = await SemesterModel.findOne({ _id: semesterId, department: user.department });

        if (!semesterData) {
            return res.status(403).json({ success: false, message: "You cannot access this semester" });
        }

        const marks = await MarksModel.find({ department: user.department, semester: semesterId, status: "Submitted"
        })
            .populate("student")
            .populate("course")
            .populate("teacher");

        return res.status(200).json({ success: true, marks });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

const createSemesterResult = async (req, res) => {
    try {
        const { semesterId } = req.params;

        const user = await UserModel.findById(req.user._id);

        if (!user || !user.department) {
            return res.status(403).json({ success: false, message: "No department assigned" });
        }

        const semesterData = await SemesterModel.findOne({ _id: semesterId, department: user.department });

        if (!semesterData) {
            return res.status(403).json({ success: false, message: "Invalid semester"
            });
        }

        const completion = await checkSemesterCompletion( user.department, semesterId );

        if (!completion.complete) { return res.status(400).json({ success: false, message: completion.message });
        }

        const studentResults = {};

        completion.marks.forEach((m) => {

            const studentId = m.student.toString();

            const course = completion.courses.find(
                c => c._id.toString() === m.course.toString()
            );

            const credit = course.credit;

            if (!studentResults[studentId]) {
                studentResults[studentId] = {
                    student: m.student, courses: [], totalCredits: 0, totalPoints: 0
                };
            }

            studentResults[studentId].courses.push({
                course: m.course, total: m.total, gpa: m.gpa
            });

            studentResults[studentId].totalCredits += credit;
            studentResults[studentId].totalPoints += m.gpa * credit;
        });

        for (const result of Object.values(studentResults)) {

            const semesterGPA = result.totalPoints / result.totalCredits;

            await SemesterResultModel.findOneAndUpdate(
                {
                    student: result.student,
                    semester: semesterId
                },
                {
                    student: result.student,
                    department: user.department,
                    semester: semesterId,
                    courses: result.courses,
                    totalCredits: result.totalCredits,
                    semesterGPA: Number(semesterGPA.toFixed(2)),
                    status: "Draft"
                },
                {
                    upsert: true,
                    returnDocument: "after"
                }
            );
        }

        return res.status(200).json({ success: true, message: "Semester results calculated successfully" });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

const getCalculatedResults = async (req, res) => {
    try {
        const { semesterId } = req.params;

        const user = await UserModel.findById(req.user._id);

        if (!user || !user.department) {
            return res.status(403).json({ success: false, message: "No department assigned" });
        }

        const semesterData = await SemesterModel.findOne({ _id: semesterId, department: user.department });

        if (!semesterData) {
            return res.status(403).json({ success: false, message: "Invalid semester" });
        }

        const results = await SemesterResultModel.find({ department: user.department, semester: semesterId
        })
            .populate("student")
            .populate("courses.course");

        return res.status(200).json({ success: true, results });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

const submitSemesterResult = async (req, res) => {
    try {
        const { semesterId } = req.params;

        const user = await UserModel.findById(req.user._id);

        if (!user || !user.department) {
            return res.status(403).json({ success: false, message: "No department assigned" });
        }

        const semesterData = await SemesterModel.findOne({ _id: semesterId, department: user.department });

        if (!semesterData) {
            return res.status(403).json({ success: false, message: "Invalid semester"
            });
        }

        const completion = await checkSemesterCompletion( user.department, semesterId );

        if (!completion.complete) {
            return res.status(400).json({ success: false, message: completion.message });
        }

        const results = await SemesterResultModel.find({ department: user.department, semester: semesterId, status: "Draft" });

        if (results.length === 0) {
            return res.status(400).json({ success: false, message: "No draft results found" });
        }

        const allResultsComplete = await checkSemesterResultRecords(
            user.department,
            semesterId,
            "Draft",
            completion.students,
            completion.courses
        );

        if (!allResultsComplete) {
            return res.status(400).json({ success: false, message: "Please calculate complete results for all students first"});
        }

        await SemesterResultModel.updateMany(
            {
                department: user.department,
                semester: semesterId,
                status: "Draft"
            },
            {
                $set: { status: "Submitted" }
            }
        );

        return res.status(200).json({ success: true, message: "Semester result submitted successfully" });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};


const getDeptControllerResult = async (req, res) => {
    try {
        const results = await SemesterResultModel.find({ status: "Submitted" })
            .populate("student")
            .populate("department")
            .populate("semester")
            .populate("courses.course");

        return res.status(200).json({ success: true, results });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

const approveSemesterResult = async (req, res) => {
    try {
        const { semesterId } = req.params;

        const semesterData = await SemesterModel.findById(semesterId);

        if (!semesterData) {
            return res.status(404).json({ success: false, message: "Semester not found" });
        }

        const completion = await checkSemesterCompletion( semesterData.department, semesterId );

        if (!completion.complete) {
            return res.status(400).json({ success: false, message: completion.message });
        }

        const results = await SemesterResultModel.find({ semester: semesterId, status: "Submitted" });

        if (results.length === 0) {
            return res.status(400).json({ success: false, message: "No submitted results found" });
        }

        const allResultsComplete = await checkSemesterResultRecords(
            semesterData.department,
            semesterId,
            "Submitted",
            completion.students,
            completion.courses
        );

        if (!allResultsComplete) {
            return res.status(400).json({ success: false, message: "Some student results are incomplete" });
        }

        await SemesterResultModel.updateMany(
            {
                semester: semesterId,
                status: "Submitted"
            },
            {
                status: "Approved"
            }
        );

        return res.status(200).json({ success: true, message: "Semester results approved successfully"
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

const getApprovedResults = async (req, res) => {
    try {
        const results = await SemesterResultModel.find({ status: "Approved" })
            .populate("student")
            .populate("department")
            .populate("semester")
            .populate("courses.course");

        return res.status(200).json({success: true, results });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

const publishSemesterResult = async (req, res) => {
    try {
        const { semesterId } = req.params;

        const semesterData = await SemesterModel.findById(semesterId);

        if (!semesterData) {
            return res.status(404).json({ success: false, message: "Semester not found" });
        }

        const completion = await checkSemesterCompletion( semesterData.department, semesterId );

        if (!completion.complete) { return res.status(400).json({ success: false, message: completion.message }); }

        const approvedResults = await SemesterResultModel.find({ semester: semesterId, status: "Approved" });

        if (approvedResults.length === 0) {
            return res.status(400).json({ success: false, message: "No approved results found" });
        }

        const allResultsComplete = await checkSemesterResultRecords(
            semesterData.department,
            semesterId,
            "Approved",
            completion.students,
            completion.courses
        );

        if (!allResultsComplete) {
            return res.status(400).json({ success: false, message: "Some student results are incomplete"
            });
        }

        await SemesterResultModel.updateMany(
            {
                semester: semesterId,
                status: "Approved"
            },
            {
                status: "Published"
            }
        );

        const publishedResults = await SemesterResultModel.find({
            semester: semesterId,
            status: "Published"
        })
            .populate("student")
            .populate("semester");

        let emailSent = 0;
        let emailFailed = 0;

        for (const result of publishedResults) {
            try {
                const student = result.student;

                if (!student || !student.email || !result.semester) {
                    emailFailed++;
                    continue;
                }

                const academicSummary = await calculateStudentAcademicSummary(
                    student._id
                );

                const semester = `${result.semester.year}-${result.semester.term}`;

                await sendResultEmail(
                    student.email,
                    student.studentName,
                    semester,
                    result.semesterGPA,
                    academicSummary.cgpa
                );

                emailSent++;

            } catch (emailError) {
                emailFailed++;
            }
        }

        return res.status(200).json({
            success: true, message: "Semester results published successfully", emailSent, emailFailed
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error"});
    }
};

const getStudentResults = async (req, res) => {
    try {
        const user = await UserModel.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const student = await StudentModel.findOne({ email: user.UserEmail });

        if (!student) {
            return res.status(404).json({ success: false, message: "Student not found"});
        }

        const results = await SemesterResultModel.find({
            department: student.department,
            status: "Published"
        })
            .populate("student", "studentId studentName")
            .populate("semester", "year term");

        return res.status(200).json({ success: true, results });

    } catch (error) {

        return res.status(500).json({ success: false, message: "Server error" });
    }
};

const getMyMarksheet = async (req, res) => {
    try {
        const user = await UserModel.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const student = await StudentModel.findOne({
            email: user.UserEmail
        });

        if (!student) {
            return res.status(404).json({ success: false, message: "Student not found" });
        }

        const results = await SemesterResultModel.find({ student: student._id, status: "Published"
        })
            .populate({
                path: "student",
                populate: {
                    path: "department"
                }
            })
            .populate("semester", "year term")
            .populate("courses.course");

        return res.status(200).json({ success: true, results });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};


const getStudentAcademicSummary = async (req, res) => {
    try {
        const user = await UserModel.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const student = await StudentModel.findOne({ email: user.UserEmail });

        if (!student) {
            return res.status(404).json({ success: false, message: "Student not found" });
        }

        const academicSummary = await calculateStudentAcademicSummary(student._id);

        return res.status(200).json({ success: true, academicSummary });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
};


module.exports = {
    getMySemesters, getSemesterMarks, createSemesterResult, getCalculatedResults,
    submitSemesterResult, getDeptControllerResult, approveSemesterResult, getApprovedResults,
    publishSemesterResult, getStudentResults, getMyMarksheet, getStudentAcademicSummary
};
