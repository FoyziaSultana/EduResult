
import "./courseAssignmentManagement.css";

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { handleError, handleSuccess } from "../../toastmsg";
import { ToastContainer } from "react-toastify";

function EditCourseAssignment() {

    const navigate = useNavigate();
    const { id } = useParams();

    const API_URL = import.meta.env.VITE_API_URL;

    const [departments, setDepartments] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [courses, setCourses] = useState([]);

    const [assignment, setAssignment] = useState({
        department: "",
        teacher: "",
        course: "",
        status: "Active"
    });


    useEffect(() => {
        getAssignment();
        getDepartments();
        getTeachers();
        getCourses();
    }, []);


    const getAssignment = async () => {

        try {

            const token = localStorage.getItem("token");

            const response = await fetch(`${API_URL}/courseAssignment/all`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {

                const selectedAssignment = data.assignments.find(
                    (item) => item._id === id
                );

                if (selectedAssignment) {

                    setAssignment({
                        department: selectedAssignment.department?._id || "",
                        teacher: selectedAssignment.teacher?._id || "",
                        course: selectedAssignment.course?._id || "",
                        status: selectedAssignment.status
                    });

                }
                else {
                    handleError("Assignment not found!");
                }

            }
            else {
                handleError(data.message);
            }

        }
        catch (error) {
            handleError("Failed to load assignment!");
        }

    };


    const getDepartments = async () => {

        try {

            const token = localStorage.getItem("token");

            const response = await fetch(`${API_URL}/department/all`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setDepartments(data.departments || []);
            }

        }
        catch (error) {
            handleError("Failed to load departments!");
        }

    };


    const getTeachers = async () => {

        try {

            const token = localStorage.getItem("token");

            const response = await fetch(`${API_URL}/teacher/view`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setTeachers(data.teachers || []);
            }

        }
        catch (error) {
            handleError("Failed to load teachers!");
        }

    };


    const getCourses = async () => {

        try {

            const token = localStorage.getItem("token");

            const response = await fetch(`${API_URL}/course/all`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setCourses(data.courses || []);
            }

        }
        catch (error) {
            handleError("Failed to load courses!");
        }

    };


    const handleChange = (e) => {

        const { name, value } = e.target;

        if (name === "department") {

            setAssignment({
                ...assignment,
                department: value,
                teacher: "",
                course: ""
            });

        }
        else {

            setAssignment({
                ...assignment,
                [name]: value
            });

        }

    };


    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            const token = localStorage.getItem("token");

            const response = await fetch(`${API_URL}/courseAssignment/update/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(assignment)
            });

            const data = await response.json();

            if (data.success) {

                handleSuccess(data.message);

                setTimeout(() => {
                    navigate("/dashboard/course-assignments");
                }, 1000);

            }
            else {
                handleError(data.message);
            }

        }
        catch (error) {
            handleError("Failed to update assignment!");
        }

    };


    const departmentTeachers = teachers.filter((teacher) =>
        teacher.department?._id === assignment.department &&
        (teacher.status === "Active" || teacher._id === assignment.teacher)
    );


    const departmentCourses = courses.filter((course) =>
        course.department?._id === assignment.department &&
        (course.status === "Active" || course._id === assignment.course)
    );


    return (

        <div className="assign-container">

            <ToastContainer />

            <div className="assign-header">
                <div>
                    <h2>Edit Assignment</h2>
                    <p>Update teacher course assignment</p>
                </div>
            </div>


            <div className="assign-card">

                <form onSubmit={handleSubmit}>

                    <div className="assign-form-grid">

                        <div>
                            <label>Department</label>

                            <select name="department" className="assign-input" value={assignment.department}
                                onChange={handleChange} required
                            >
                                <option value="">Select Department</option>

                                {departments.map((department) => (
                                    <option key={department._id} value={department._id} >
                                        {department.departmentName}
                                    </option>
                                ))}

                            </select>
                        </div>


                        <div>
                            <label>Teacher</label>

                            <select
                                name="teacher" className="assign-input" value={assignment.teacher}
                                onChange={handleChange} required
                            >
                                <option value="">Select Teacher</option>

                                {departmentTeachers.map((teacher) => (
                                    <option key={teacher._id} value={teacher._id} >
                                        {teacher.teacherName} ({teacher.teacherId})
                                    </option>
                                ))}

                            </select>
                        </div>


                        <div>
                            <label>Course</label>

                            <select name="course" className="assign-input"
                                value={assignment.course} onChange={handleChange} required
                            >
                                <option value="">Select Course</option>

                                {departmentCourses.map((course) => (
                                    <option key={course._id} value={course._id} >
                                        {course.courseCode} - {course.courseName}
                                    </option>
                                ))}

                            </select>
                        </div>


                        <div>
                            <label>Status</label>

                            <select name="status" className="assign-input"
                                value={assignment.status} onChange={handleChange}
                            >
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>

                    </div>


                    <div className="assign-form-actions">

                        <button type="button" className="assign-cancel"
                            onClick={() => navigate("/dashboard/course-assignments")}
                        >
                            Cancel
                        </button>

                        <button type="submit" className="assign-submit" >
                            Update Assignment
                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

}

export default EditCourseAssignment;
