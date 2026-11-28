
import { useEffect, useState } from "react";
import { handleError } from "../../toastmsg";
import "./resultPage.css";

const API = import.meta.env.VITE_API_URL;

const Results = () => {
    const [results, setResults] = useState([]);
    const [semester, setSemester] = useState("");

    const getResults = async () => {
        const token = localStorage.getItem("token");

        try {
            const res = await fetch(`${API}/semesterResult/student-results`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await res.json();

            if (data.success) {
                setResults(data.results);
            } else {
                handleError(data.message);
            }
        } catch (error) {
            handleError("Could not load results!");
        }
    };

    useEffect(() => {
        getResults();
    }, []);

    const semesters = [
        ...new Map(
            results.map((item) => [
                item.semester?._id,
                item.semester
            ])
        ).values()
    ];

    const filteredResults = results.filter((item) =>
        semester ? item.semester?._id === semester : true
    );

    return (
        <div className="results-page">
            <h2>Student Results</h2>

            <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
            >
                <option value="">Select Semester</option>

                {semesters.map((item) => (
                    <option key={item._id} value={item._id}>
                        Semester {item.year}-{item.term}
                    </option>
                ))}
            </select>

            <table className="results-table">
                <thead>
                    <tr>
                        <th>Student ID</th>
                        <th>Student Name</th>
                        <th>Semester GPA</th>
                    </tr>
                </thead>

                <tbody>
                    {filteredResults.length > 0 ? (
                        filteredResults.map((item) => (
                            <tr key={item._id}>
                                <td>{item.student?.studentId}</td>
                                <td>{item.student?.studentName}</td>
                                <td>{Number(item.semesterGPA).toFixed(2)}</td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="3">No published results found!</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default Results;
