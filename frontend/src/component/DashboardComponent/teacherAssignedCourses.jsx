
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import "./teacherAssignedCourses.css";

const TeacherAssignedCourses = () => {
    const [courses, setCourses] = useState([]);
    const [students, setStudents] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [marksData, setMarksData] = useState({});
    const [loading, setLoading] = useState(true);
    const [studentLoading, setStudentLoading] = useState(false);
    const [saving, setSaving] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const token = localStorage.getItem("token");

    const API = import.meta.env.VITE_API_URL;

    useEffect(() => {
        const getCourses = async () => {
            try {
                const response = await fetch(
                    `${API}/courseAssignment/my-courses`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (data.success) {
                    setCourses(data.assignments);
                } else {
                    toast.error(data.message);
                }
            } catch (error) {
                toast.error("Failed to load courses");
            } finally {
                setLoading(false);
            }
        };

        getCourses();
    }, []);


    const getStudents = async (courseId) => {
        setSelectedCourse(courseId);
        setStudents([]);
        setMarksData({});
        setStudentLoading(true);

        try {
            const [studentResponse, marksResponse] = await Promise.all([
                fetch(`${API}/courseAssignment/students/${courseId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }),

                fetch(`${API}/marks/course/${courseId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })
            ]);

            const studentData = await studentResponse.json();
            const marksDataResponse = await marksResponse.json();

            if (!studentData.success) {
                toast.error(studentData.message);
                return;
            }

            if (!marksDataResponse.success) {
                toast.error(marksDataResponse.message);
                return;
            }

            setStudents(studentData.students);

            const savedMarks = {};

            marksDataResponse.marks.forEach((item) => {
                savedMarks[item.student] = {
                    attendance: item.attendance,
                    assignment: item.assignment,
                    classTest: item.classTest,
                    midterm: item.midterm,
                    final: item.final,
                    total: item.total,
                    gpa: item.gpa,
                    status: item.status
                };
            });

            setMarksData(savedMarks);

        } catch (error) {
            toast.error("Failed to load students and marks");
        } finally {
            setStudentLoading(false);
        }
    };

    const handleMarksChange = (studentId, field, value) => {
        setMarksData((prev) => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                [field]: value
            }
        }));
    };

    const getTotal = (studentId) => {
        const studentMarks = marksData[studentId];

        if (!studentMarks) return 0;

        return (
            Number(studentMarks.attendance || 0) +
            Number(studentMarks.assignment || 0) +
            Number(studentMarks.classTest || 0) +
            Number(studentMarks.midterm || 0) +
            Number(studentMarks.final || 0)
        );
    };


    const saveMarks = async (studentId) => {
        const studentMarks = marksData[studentId];

        if (!studentMarks) {
            toast.error("Enter marks first");
            return;
        }

        const fields = [
            "attendance",
            "assignment",
            "classTest",
            "midterm",
            "final"
        ];

        if (
            fields.some(
                (field) =>
                    studentMarks[field] === undefined ||
                    studentMarks[field] === ""
            )
        ) {
            toast.error("Enter all marks");
            return;
        }

        setSaving(studentId);

        try {
            const response = await fetch(
                `${API}/marks/save/${selectedCourse}/${studentId}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        attendance: studentMarks.attendance,
                        assignment: studentMarks.assignment,
                        classTest: studentMarks.classTest,
                        midterm: studentMarks.midterm,
                        final: studentMarks.final
                    })
                }
            );

            const data = await response.json();

            if (data.success) {
                setMarksData((prev) => ({
                    ...prev,
                    [studentId]: {
                        ...prev[studentId],
                        total: data.marks.total,
                        gpa: data.marks.gpa,
                        status: data.marks.status
                    }
                }));

                toast.success("Marks saved successfully");
            } else {
                toast.error(data.message);
            }

        } catch (error) {
            toast.error("Failed to save marks");
        } finally {
            setSaving("");
        }
    };


    const submitMarks = async () => {
        const confirmSubmit = window.confirm(
            "Are you sure you want to submit all marks for this course?"
        );

        if (!confirmSubmit) return;

        setSubmitting(true);

        try {
            const response = await fetch(
                `${API}/marks/submit/${selectedCourse}`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (data.success) {
                toast.success(data.message);

                setMarksData((prev) => {
                    const updatedMarks = {};

                    Object.keys(prev).forEach((studentId) => {
                        updatedMarks[studentId] = {
                            ...prev[studentId],
                            status: "Submitted"
                        };
                    });

                    return updatedMarks;
                });

            } else {
                toast.error(data.message);
            }

        } catch (error) {
            toast.error("Failed to submit marks");
        } finally {
            setSubmitting(false);
        }
    };

    const closeMarks = () => {
        setSelectedCourse(null);
        setStudents([]);
        setMarksData({});
    };

    if (loading) {
        return <div className="mycourses">Loading courses...</div>;
    }

    return (
        <div className="mycourses">

            <div className="course-head">
                <h2>My Assigned Courses</h2>
            </div>

            {courses.length === 0 ? (
                <div className="empty">
                    <p>No courses assigned yet.</p>
                </div>
            ) : (
                <div className="course-list">

                    {courses.map((item) => (
                        <div className="course-box" key={item._id}>

                            <div className="course-top">
                                <span className="code">
                                    {item.course?.courseCode}
                                </span>

                                <span className="credit">
                                    {item.course?.credit} Credits
                                </span>
                            </div>

                            <h3>{item.course?.courseName}</h3>

                            <div className="course-info">

                                <p>
                                    <strong>Department:</strong>{" "}
                                    {item.course?.department?.departmentName ||
                                        item.department?.departmentName}
                                </p>

                                <p>
                                    <strong>Semester:</strong>{" "}
                                    {item.course?.semester?.year}-
                                    {item.course?.semester?.term}
                                </p>

                                <p>
                                    <strong>Credit:</strong>{" "}
                                    {item.course?.credit}
                                </p>

                            </div>

                            <button
                                className="marks-btn"
                                onClick={() => getStudents(item.course?._id)}
                            >
                                Enter Marks
                            </button>

                        </div>
                    ))}

                </div>
            )}

            {selectedCourse && (
                <div className="marks-section">

                    <div className="marks-head">

                        <h2>Student Marks Entry</h2>

                        <button
                            className="cancel-btn"
                            onClick={closeMarks}
                        >
                            Cancel
                        </button>

                    </div>

                    {studentLoading ? (
                        <div className="empty">
                            Loading students...
                        </div>
                    ) : students.length === 0 ? (
                        <div className="empty">
                            No students found for this course.
                        </div>
                    ) : (
                        <>

                            <div className="marks-table-wrap">

                                <table className="marks-table">

                                    <thead>
                                        <tr>
                                            <th>Student ID</th>
                                            <th>Student Name</th>
                                            <th>Attendance<br />(10)</th>
                                            <th>Assignment<br />(10)</th>
                                            <th>Class Test<br />(10)</th>
                                            <th>Mid<br />(20)</th>
                                            <th>Final<br />(50)</th>
                                            <th>Total<br />(100)</th>
                                            <th>Grade Point</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {students.map((student) => {
                                            const studentMarks =
                                                marksData[student._id] || {};

                                            const isSubmitted =
                                                studentMarks.status &&
                                                studentMarks.status !== "Draft";

                                            return (
                                                <tr key={student._id}>

                                                    <td>{student.studentId}</td>

                                                    <td>{student.studentName}</td>

                                                    {[
                                                        ["attendance", 10],
                                                        ["assignment", 10],
                                                        ["classTest", 10],
                                                        ["midterm", 20],
                                                        ["final", 50]
                                                    ].map(([field, max]) => (
                                                        <td key={field}>
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                max={max}
                                                                value={
                                                                    studentMarks[field] ?? ""
                                                                }
                                                                disabled={
                                                                    isSubmitted ||
                                                                    submitting
                                                                }
                                                                onChange={(e) =>
                                                                    handleMarksChange(
                                                                        student._id,
                                                                        field,
                                                                        e.target.value
                                                                    )
                                                                }
                                                            />
                                                        </td>
                                                    ))}

                                                    <td className="total-cell">
                                                        {studentMarks.total ??
                                                            getTotal(student._id)}
                                                    </td>

                                                    <td>
                                                        {studentMarks.gpa !== undefined
                                                            ? Number(studentMarks.gpa).toFixed(2)
                                                            : "-"}
                                                    </td>

                                                    <td>
                                                        {studentMarks.status || "Not Saved"}
                                                    </td>

                                                    <td>
                                                        {!isSubmitted ? (
                                                            <button
                                                                className="save-btn"
                                                                disabled={
                                                                    saving === student._id ||
                                                                    submitting
                                                                }
                                                                onClick={() =>
                                                                    saveMarks(student._id)
                                                                }
                                                            >
                                                                {saving === student._id
                                                                    ? "Saving..."
                                                                    : "Save"}
                                                            </button>
                                                        ) : (
                                                            <span>Saved</span>
                                                        )}
                                                    </td>

                                                </tr>
                                            );
                                        })}

                                    </tbody>

                                </table>

                            </div>

                            {students.every((student) =>
                                marksData[student._id]?.status === "Submitted"
                            ) ? (
                                <div className="submit-section">
                                    <p>All marks have been submitted.</p>
                                </div>
                            ) : (
                                <div className="submit-section">
                                    <button
                                        className="submit-btn"
                                        onClick={submitMarks}
                                        disabled={
                                            submitting ||
                                            saving !== "" ||
                                            !students.every((student) =>
                                                marksData[student._id]?.status === "Draft"
                                            )
                                        }
                                    >
                                        {submitting
                                            ? "Submitting..."
                                            : "Submit Marks"}
                                    </button>
                                </div>
                            )}

                        </>
                    )}

                </div>
            )}

        </div>
    );
};

export default TeacherAssignedCourses;
