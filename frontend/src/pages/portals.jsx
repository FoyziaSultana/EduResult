
import "./portals.css";

function Portals() {
    return (
        <div className="portals-page">

            <div className="portals-header">
                <h1>EduResult Portals</h1>
                <p>
                    Explore the different portals of EduResult
                    designed for students, teachers and academic administrators.
                </p>
            </div>

            <div className="portals-container">

                <div className="portal-card">
                    <div className="portal-icon student-icon">
                        <i className="fa-solid fa-user-graduate"></i>
                    </div>

                    <h2>Student Portal</h2>
                    <p>
                        Students can view their semester results,
                        GPA, CGPA and academic marksheets.
                    </p>
                </div>

                <div className="portal-card">
                    <div className="portal-icon teacher-icon">
                        <i className="fa-solid fa-chalkboard-user"></i>
                    </div>

                    <h2>Teacher Portal</h2>
                    <p>
                        Teachers can view assigned courses,
                        enter student marks and submit course results.
                    </p>
                </div>

                <div className="portal-card">
                    <div className="portal-icon controller-icon">
                        <i className="fa-solid fa-user-tie"></i>
                    </div>

                    <h2>Department Controller</h2>
                    <p>
                        Department controllers review departmental
                        results and manage result approval.
                    </p>
                </div>

                <div className="portal-card">
                    <div className="portal-icon central-icon">
                        <i className="fa-solid fa-building-columns"></i>
                    </div>

                    <h2>Central Controller</h2>
                    <p>
                        Central controllers review and publish
                        semester results across departments.
                    </p>
                </div>

            </div>
        </div>
    );
}

export default Portals;
