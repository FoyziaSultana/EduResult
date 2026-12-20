
import { useEffect, useState } from "react";
import "./studentDashboard.css";
import { handleError } from "../../toastmsg";

function StudentDashboard() {

    const [summary, setSummary] = useState({
        cgpa: 0,
        latestSemesterGPA: 0,
        completedSemesters: 0,
        totalCredits: 0
    });

    const API = import.meta.env.VITE_API_URL;
    const token = localStorage.getItem("token");

    const getAcademicSummary = async () => {
        try {
            const response = await fetch(
                `${API}/semesterResult/student-academic-summary`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (data.success) {
                setSummary(data.academicSummary);
            } else {
                handleError(data.message);
            }

        } catch (error) {
            console.log(error);
            handleError("Failed to load academic summary");
        }
    };

    useEffect(() => {
        getAcademicSummary();
    }, []);

    return (
        <div className="student-dashboard">

            <div className="student-dashboard-header">
                <h2>Student Dashboard</h2>
                <p>Welcome to your academic dashboard.</p>
            </div>

            <div className="academic-summary">

                <div className="summary-card">
                    <h4>Current CGPA</h4>
                    <h2>{summary.cgpa.toFixed(2)}</h2>
                </div>

                <div className="summary-card">
                    <h4>Previous GPA</h4>
                    <h2>{summary.latestSemesterGPA.toFixed(2)}</h2>
                </div>

                <div className="summary-card">
                    <h4>Completed Semesters</h4>
                    <h2>{summary.completedSemesters} / 8</h2>
                </div>

                <div className="summary-card">
                    <h4>Total Credits</h4>
                    <h2>{summary.totalCredits}</h2>
                </div>

            </div>

            <div className="student-dashboard-content">
                <h3>Academic Overview</h3>
                <p>
                    Your CGPA is calculated from all published semester results.
                </p>
            </div>

        </div>
    );
}

export default StudentDashboard;
