
import { useEffect, useState } from "react";
import "./studentPromotion.css";
import { handleError, handleSuccess } from "../../toastmsg";

function StudentPromotion() {

    const [students, setStudents] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [selectedSemester, setSelectedSemester] = useState("");

    const token = localStorage.getItem("token");
    const API = import.meta.env.VITE_API_URL;

    const getStudents = async (semesterId = "") => {
        try {
            const url = semesterId ? `${API}/studentPromotion/students?semesterId=${semesterId}` : `${API}/studentPromotion/students`;

            const response = await fetch(url, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setStudents(data.students);
                setSemesters(data.semesters);
                setSelectedSemester(data.selectedSemesterId);
            } else {
                handleError(data.message);
            }

        } catch (error) {
            handleError("Failed to load students");
        }
    };

    useEffect(() => {
        getStudents();
    }, []);

    const handleSemesterChange = (semesterId) => {
        setSelectedSemester(semesterId);
        getStudents(semesterId);
    };

    const promoteStudent = async (studentId) => {
        try {
            const response = await fetch(
                `${API}/studentPromotion/promote/${studentId}`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (data.success) {
                handleSuccess(data.message);
                getStudents(selectedSemester);
            } else {
                handleError(data.message);
            }

        } catch (error) {
            handleError("Promotion failed");
        }
    };

    return (
        <div className="promotion-page">

            <div className="promotion-header">
                <h2>Student Promotion</h2>
                <p>Promote students to their next semester.</p>
            </div>

            <div className="semester-select-box">
                <label>Select Semester</label>

                <select value={selectedSemester} onChange={(e) => handleSemesterChange(e.target.value)}
                >
                    {semesters.map((semester) => (
                        <option key={semester._id}value={semester._id} >
                            {semester.year}-{semester.term}
                        </option>
                    ))}
                </select>
            </div>

            <div className="promotion-table-box">
                <table className="promotion-table">

                    <thead>
                        <tr>
                            <th>SL</th>
                            <th>Student ID</th>
                            <th>Student Name</th>
                            <th>Current Semester</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {students.length > 0 ? (
                            students.map((student, index) => (
                                <tr key={student._id}>
                                    <td>{index + 1}</td>
                                    <td>{student.studentId}</td>
                                    <td>{student.studentName}</td>
                                    <td>
                                        {student.currentSemester?.year}-
                                        {student.currentSemester?.term}
                                    </td>
                                    <td>
                                        {student.resultPublished ? (
                                            <button
                                                className="promote-btn"
                                                onClick={() => promoteStudent(student._id)}
                                            >
                                                Promote
                                            </button>
                                        ) : (
                                            <span className="not-eligible">
                                                Result Not Published
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" className="no-students">
                                    No students found in this semester.
                                </td>
                            </tr>
                        )}
                    </tbody>

                </table>
            </div>

        </div>
    );
}

export default StudentPromotion;
