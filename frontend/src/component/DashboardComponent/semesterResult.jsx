
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./semesterResult.css";
import { handleSuccess, handleError } from "../../toastmsg";

const API = import.meta.env.VITE_API_URL;

const SemesterResult = () => {
    const [semesters, setSemesters] = useState([]);
    const [marks, setMarks] = useState([]);
    const [semester, setSemester] = useState("");
    const [loading, setLoading] = useState(false);
    const [calculating, setCalculating] = useState(false);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");
    const navigate = useNavigate();

    useEffect(() => {
        const getSemesters = async () => {
            try {
                const res = await fetch(`${API}/semesterResult/my-semesters`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await res.json();

                if (data.success) {
                    setSemesters(data.semesters);
                } else {
                    setError(data.message);
                }
            }
            catch (error) {
                console.log(error);
                setError("Could not load semesters.");
            }
        };

        getSemesters();
    }, []);

    const getMarks = async () => {
        if (!semester) return;

        setLoading(true);
        setMarks([]);
        setError("");

        try {
            const res = await fetch(
                `${API}/semesterResult/marks/${semester}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await res.json();

            if (data.success) {
                setMarks(data.marks);
            } else {
                setError(data.message);
            }
        }
        catch (error) {
            console.log(error);
            setError("Could not load submitted marks.");
        }
        finally {
            setLoading(false);
        }
    };

    const calculateResult = async () => {
        if (!semester) return;

        setCalculating(true);

        try {
            const res = await fetch(
                `${API}/semesterResult/calculate/${semester}`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await res.json();

            if (data.success) {
                handleSuccess(data.message);
            } else {
                handleError(data.message);
            }
        }
        catch (error) {
            console.log(error);
            handleError("Could not calculate semester result!");
        }
        finally {
            setCalculating(false);
        }
    };

    const viewCalculatedResults = () => {
        if (!semester) return;

        navigate(`/dashboard/calculated-results?semester=${semester}`);
    };

    return (
        <div className="sr">

            <h2>Semester Result Processing</h2>

            <div className="sr-select">

                <select
                    value={semester}
                    onChange={(e) => {
                        setSemester(e.target.value);
                        setMarks([]);
                        setError("");
                    }}
                >
                    <option value="">Select Semester</option>

                    {semesters.map((s) => (
                        <option key={s._id} value={s._id}>
                            {s.year}-{s.term}
                        </option>
                    ))}
                </select>

                <button
                    onClick={getMarks}
                    disabled={!semester || loading}
                >
                    {loading ? "Loading..." : "View Submitted Marks"}
                </button>

                <button
                    onClick={calculateResult}
                    disabled={!semester || calculating}
                >
                    {calculating ? "Calculating..." : "Calculate Semester Result"}
                </button>

                <button
                    onClick={viewCalculatedResults}
                    disabled={!semester}
                >
                    View Calculated Results
                </button>

            </div>

            {error && <p className="sr-empty">{error}</p>}

            {loading && <p>Loading marks...</p>}

            {!loading && marks.length > 0 && (
                <div className="sr-table">

                    <h3>Submitted Marks</h3>

                    <table>
                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Course</th>
                                <th>Teacher</th>
                                <th>Total</th>
                                <th>GP</th>
                            </tr>
                        </thead>

                        <tbody>
                            {marks.map((m) => (
                                <tr key={m._id}>
                                    <td>
                                        {m.student?.studentName ||
                                        m.student?.name ||
                                        m.student?.studentId ||
                                        "Student"}
                                    </td>

                                    <td>
                                        {m.course?.courseName ||
                                        m.course?.courseCode ||
                                        "Course"}
                                    </td>

                                    <td>
                                        {m.teacher?.teacherName ||
                                        m.teacher?.name ||
                                        "Teacher"}
                                    </td>

                                    <td>{m.total}</td>

                                    <td>{Number(m.gpa).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                </div>
            )}

            {!loading && marks.length === 0 && semester && !error && (
                <p className="sr-empty">
                    No submitted marks found.
                </p>
            )}

        </div>
    );
};

export default SemesterResult;
