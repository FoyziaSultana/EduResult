
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import "./semesterResult.css";
import { handleSuccess, handleError } from "../../toastmsg";

const API = import.meta.env.VITE_API_URL;

const CalculatedResults = () => {
    const [searchParams] = useSearchParams();
    const semesterId = searchParams.get("semester");

    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    const getResults = async () => {
        if (!semesterId) {
            setError("Semester not selected!");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const res = await fetch(
                `${API}/semesterResult/calculated/${semesterId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await res.json();

            if (data.success) {
                setResults(data.results);
            } else {
                setError(data.message);
            }
        }
        catch (error) {
            console.log(error);
            setError("Could not load calculated results.");
        }
        finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getResults();
    }, [semesterId]);

    const submitResults = async () => {
        setSubmitting(true);

        try {
            const res = await fetch(
                `${API}/semesterResult/submit/${semesterId}`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await res.json();

            if (data.success) {
                handleSuccess(data.message);
                getResults();
            } else {
                handleError(data.message);
            }
        }
        catch (error) {
            console.log(error);
            handleError("Could not submit semester results!");
        }
        finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="sr">

            <h2>Calculated Semester Results</h2>

            {error && <p className="sr-empty">{error}</p>}

            {loading && <p>Loading results...</p>}

            {!loading && results.length > 0 && (
                <div className="sr-table">

                    <table>
                        <thead>
                            <tr>
                                <th>Student ID</th>
                                <th>Student</th>
                                <th>Courses</th>
                                <th>Total Credits</th>
                                <th>Semester GPA</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {results.map((r) => (
                                <tr key={r._id}>
                                    <td>{r.student?.studentId || "N/A"}</td>

                                    <td>
                                        {r.student?.studentName || "Student"}
                                    </td>

                                    <td>
                                        {r.courses?.map((c, i) => (
                                            <div key={i}>
                                                {c.course?.courseCode ||
                                                c.course?.courseName ||
                                                "Course"}
                                                : {Number(c.gpa).toFixed(2)}
                                            </div>
                                        ))}
                                    </td>

                                    <td>{r.totalCredits}</td>

                                    <td>
                                        {Number(r.semesterGPA).toFixed(2)}
                                    </td>

                                    <td>{r.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                </div>
            )}

            {!loading && results.length === 0 && !error && (
                <p className="sr-empty">
                    No calculated results found.
                </p>
            )}

            {!loading && results.length > 0 && (
                <button
                    onClick={submitResults}
                    disabled={submitting || results.some(r => r.status !== "Draft")}
                >
                    {submitting ? "Submitting..." : "Submit Semester Result"}
                </button>
            )}

        </div>
    );
};

export default CalculatedResults;
