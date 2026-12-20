
import { useEffect, useState } from "react";
import { handleError } from "../../toastmsg";
import "./marksheet.css";

const API = import.meta.env.VITE_API_URL;

const MyMarksheet = () => {
    const [results, setResults] = useState([]);
    const [semester, setSemester] = useState("");

    const getMarksheet = async () => {
        const token = localStorage.getItem("token");

        try {
            const res = await fetch(`${API}/semesterResult/my-marksheet`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await res.json();

            if (data.success) {
                setResults(data.results);

                if (data.results.length > 0) {
                    const firstSemester = data.results.find(
                        (item) =>
                            item.semester?.year === 1 &&
                            item.semester?.term === 1
                    );

                    if (firstSemester) {
                        setSemester(firstSemester.semester._id);
                    } else {
                        setSemester(data.results[0].semester?._id || "");
                    }
                }
            } else {
                handleError(data.message);
            }
        } catch (error) {
            handleError("Could not load marksheet");
        }
    };

    useEffect(() => {
        getMarksheet();
    }, []);

    const downloadMarksheet = () => {
        window.print();
    };

    const selectedResult = results.find(
        (item) => item.semester?._id === semester
    );

    return (
        <div className="marksheet-page">
            <h2>My Marksheet</h2>

            <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
            >
                <option value="">Select Semester</option>

                {results.map((item) => (
                    <option key={item._id} value={item.semester?._id}>
                        Semester {item.semester?.year}-{item.semester?.term}
                    </option>
                ))}
            </select>

            {selectedResult && (
                <div className="marksheet" id="marksheet">

                    <div className="student-info">
                        <h3>Student Information</h3>

                        <p>
                            <strong>Student ID:</strong>{" "}
                            {selectedResult.student?.studentId}
                        </p>

                        <p>
                            <strong>Name:</strong>{" "}
                            {selectedResult.student?.studentName}
                        </p>

                        <p>
                            <strong>Department:</strong>{" "}
                            {selectedResult.student?.department?.departmentName}
                        </p>

                        <p>
                            <strong>Session:</strong>{" "}
                            {selectedResult.student?.session}
                        </p>

                        <p>
                            <strong>Semester:</strong>{" "}
                            {selectedResult.semester?.year}-
                            {selectedResult.semester?.term}
                        </p>
                    </div>

                    <div className="mark-info">
                        <h3>Marksheet</h3>

                        <table>
                            <thead>
                                <tr>
                                    <th>Course Code</th>
                                    <th>Course Name</th>
                                    <th>Credit</th>
                                    <th>Grade Point</th>
                                </tr>
                            </thead>

                            <tbody>
                                {selectedResult.courses.map((item, index) => (
                                    <tr key={index}>
                                        <td>{item.course?.courseCode}</td>
                                        <td>{item.course?.courseName}</td>
                                        <td>{item.course?.credit}</td>
                                        <td>{item.gpa}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="gpa-info">
                            <p>
                                <strong>Total Credits:</strong>{" "}
                                {selectedResult.totalCredits}
                            </p>

                            <p>
                                <strong>Semester GPA:</strong>{" "}
                                {Number(selectedResult.semesterGPA).toFixed(2)}
                            </p>
                        </div>
                    </div>

                    <button
                        className="download-btn"
                        onClick={downloadMarksheet}
                    >
                        Download Marksheet
                    </button>
                </div>
            )}
        </div>
    );
};

export default MyMarksheet;
