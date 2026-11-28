
import "./courseAssignmentManagement.css";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { handleError, handleSuccess } from "../../toastmsg";
import { ToastContainer } from "react-toastify";

function CourseAssignment() {

    const navigate = useNavigate();

    const API_URL = import.meta.env.VITE_API_URL;

    const [assignments, setAssignments] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);


    const getAssignments = async () => {

        try {

            const token = localStorage.getItem("token");

            const response = await fetch(`${API_URL}/courseAssignment/all`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setAssignments(data.assignments || []);
            }
            else {
                handleError(data.message);
            }

        }
        catch (error) {
            handleError("Failed to load assignments!");
        }
        finally {
            setLoading(false);
        }

    };


    useEffect(() => {
        getAssignments();
    }, []);


    const deleteAssignment = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this assignment?"
        );

        if (!confirmDelete) return;

        try {

            const token = localStorage.getItem("token");

            const response = await fetch(`${API_URL}/courseAssignment/delete/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                handleSuccess(data.message);
                getAssignments();
            }
            else {
                handleError(data.message);
            }

        }
        catch (error) {
            handleError("Failed to delete assignment!");
        }

    };


    const filteredAssignments = assignments.filter((item) => {

        const value = search.toLowerCase();

        return (
            item.teacher?.teacherName?.toLowerCase().includes(value) ||
            item.teacher?.teacherId?.toLowerCase().includes(value) ||
            item.course?.courseName?.toLowerCase().includes(value) ||
            item.course?.courseCode?.toLowerCase().includes(value) ||
            item.department?.departmentName?.toLowerCase().includes(value)
        );

    });


    return (

        <div className="assign-container">

            <ToastContainer />

            <div className="assign-header">
                <div>
                    <h2>Course Assignment</h2>
                </div>
            </div>


            <div className="assign-top">

                <button className="assign-add" onClick={() => navigate("/dashboard/course-assignments/add")} >
                    + Assign Course
                </button>

                <input type="text" className="assign-search"
                    placeholder="Search assignments..." value={search} onChange={(e) => setSearch(e.target.value)}
                />

            </div>


            <div className="assign-card">

                { filteredAssignments.length === 0 ? (

                    <p>No assignments found.</p>

                ) : (

                    <div className="assign-table-box">

                        <table className="assign-table">

                            <thead>
                                <tr>
                                    <th>SL</th>
                                    <th>Department</th>
                                    <th>Course Code</th>
                                    <th>Course Name</th>
                                    <th>Teacher ID</th>
                                    <th>Teacher Name</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredAssignments.map((item, index) => (

                                    <tr key={item._id}>

                                        <td>{index + 1}</td>
                                        <td>{item.department?.departmentName}</td>
                                        <td>{item.course?.courseCode}</td>
                                        <td>{item.course?.courseName}</td>
                                        <td>{item.teacher?.teacherId}</td>
                                        <td>{item.teacher?.teacherName}</td>

                                        <td>
                                            <span className={`assign-status ${item.status === "Active" ? "on" : "off"}`}>
                                                {item.status}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="assign-actions">

                                                <button className="assign-edit"
                                                    onClick={() => navigate(`/dashboard/course-assignments/edit/${item._id}`)}
                                                >
                                                    Edit
                                                </button>

                                                <button className="assign-delete"
                                                    onClick={() => deleteAssignment(item._id)}
                                                >
                                                    Delete
                                                </button>

                                            </div>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>

    );

}

export default CourseAssignment;
