
import "./features.css";

function Features() {
    const features = [
        {
            icon: "fa-solid fa-chart-line",
            title: "GPA & CGPA Calculation",
            description:
                "Automatically calculate course GPA, semester GPA and cumulative CGPA based on student academic performance."
        },
        {
            icon: "fa-solid fa-clipboard-list",
            title: "Marks Management",
            description:
                "Teachers can enter attendance, assignment, class test, midterm and final exam marks for assigned courses."
        },
        {
            icon: "fa-solid fa-file-lines",
            title: "Result & Marksheet",
            description:
                "Students can view their academic results, course grades and semester marksheets in one place."
        },
        {
            icon: "fa-solid fa-check-circle",
            title: "Result Review & Approval",
            description:
                "Course marks go through departmental and central review before the final result is published."
        },
        {
            icon: "fa-solid fa-users-gear",
            title: "Academic Management",
            description:
                "Manage students, teachers, departments, semesters, courses and course assignments efficiently."
        },
        {
            icon: "fa-solid fa-shield-halved",
            title: "Role-Based Access Control",
            description:
                "Provide access to different system features based on users' roles and assigned permissions."
        }
    ];

    return (
        <div className="features-page">

            <div className="features-header">
                <h1>EduResult Features</h1>
                <p>
                    Explore the powerful features of EduResult
                    designed to simplify academic result management.
                </p>
            </div>

            <div className="features-container">

                {features.map((item, index) => (
                    <div className="feature-card" key={index}>

                        <div className="feature-icon">
                            <i className={item.icon}></i>
                        </div>

                        <h2>{item.title}</h2>

                        <p>{item.description}</p>

                    </div>
                ))}

            </div>

        </div>
    );
}

export default Features;
