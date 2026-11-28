
import { useEffect, useState } from "react";
import { handleSuccess, handleError } from "../../toastmsg";
import "./semesterResult.css";

const API = import.meta.env.VITE_API_URL;

const CentralControllerResult = () => {
    const [results, setResults] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [approving, setApproving] = useState("");
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    const getResults = async () => {
        setLoading(true);
        setError("");

        try {
            const res = await fetch(`${API}/semesterResult/submitted`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await res.json();

            if (data.success) {
                setResults(data.results);
            } else {
                setError(data.message);
            }
        } catch (error) {
            setError("Could not load results");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getResults();
    }, []);

    const approveResult = async (semesterId) => {
        setApproving(semesterId);

        try {
            const res = await fetch(`${API}/semesterResult/approve/${semesterId}`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await res.json();

            if (data.success) {
                handleSuccess(data.message);
                getResults();
            } else {
                handleError(data.message);
            }
        } catch (error) {
            handleError("Could not approve results!");
        } finally {
            setApproving("");
        }
    };

    const filteredResults = results.filter((r) => {
        const value = search.toLowerCase();

        return (
            r.student?.studentId?.toLowerCase().includes(value) ||
            r.student?.studentName?.toLowerCase().includes(value) ||
            r.courses?.some((c) =>
                c.course?.courseCode?.toLowerCase().includes(value) ||
                c.course?.courseName?.toLowerCase().includes(value) ||
                Number(c.gpa).toFixed(2).includes(value)
            ) ||
            Number(r.semesterGPA).toFixed(2).includes(value) ||
            String(r.totalCredits).includes(value)
        );
    });

    const semesterGroups = filteredResults.reduce((groups, result) => {
        const semesterId = result.semester?._id;

        if (!groups[semesterId]) {
            groups[semesterId] = [];
        }

        groups[semesterId].push(result);

        return groups;
    }, {});

    return (
        <div className="sr">

            <h2>Submitted Semester Results</h2>

            {loading && <p>Loading results...</p>}

            {error && <p className="sr-empty">{error}</p>}

            {!loading && filteredResults.length > 0 && (
                Object.entries(semesterGroups).map(([semesterId, semesterResults]) => (
                    <div key={semesterId} className="sr-table">

                        <div className="sr-group-header">
                            <h3>
                                {semesterResults[0].department?.departmentName}
                                {" "}Department | Semester{" "}
                                {semesterResults[0].semester?.year}-
                                {semesterResults[0].semester?.term}
                            </h3>

                            <input
                                type="text"
                                className="sr-search"
                                placeholder="Search student..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <table>
                            <thead>
                                <tr>
                                    <th>Student ID</th>
                                    <th>Student</th>
                                    <th>Semester</th>
                                    <th>Courses</th>
                                    <th>Credits</th>
                                    <th>Semester GPA</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {semesterResults.map((r) => (
                                    <tr key={r._id}>
                                        <td>{r.student?.studentId || "N/A"}</td>

                                        <td>
                                            {r.student?.studentName || "Student"}
                                        </td>

                                        <td>
                                            {r.semester?.year}-{r.semester?.term}
                                        </td>

                                        <td>
                                            {r.courses?.map((c, i) => (
                                                <div key={i}>
                                                    {c.course?.courseCode ||
                                                        c.course?.courseName ||
                                                        "Course"}:
                                                    {" "}
                                                    {Number(c.gpa).toFixed(2)}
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

                        <button
                            onClick={() => approveResult(semesterId)}
                            disabled={approving !== ""}
                        >
                            {approving === semesterId
                                ? "Approving..."
                                : "Approve Semester"}
                        </button>

                    </div>
                ))
            )}

            {!loading && filteredResults.length === 0 && !error && (
                <p className="sr-empty">
                    {search
                        ? "No matching students found."
                        : "No submitted results found."}
                </p>
            )}

        </div>
    );
};

export default CentralControllerResult;
