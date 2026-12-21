
import "./cgpaCalculationRules.css";

function CGPACalculationRules() {
    return (
        <div className="cgpa-page">
            <div className="cgpa-container">

                <div className="cgpa-header">
                    <h1>CGPA Calculation Rules</h1>
                    <p>
                        Understand how Semester GPA and Cumulative GPA
                        are calculated in the EduResult Management System.
                    </p>
                </div>

                <div className="cgpa-content">

                    <section>
                        <h2>1. Introduction</h2>
                        <p>
                            EduResult calculates students' academic
                            performance using Grade Point Average (GPA)
                            and Cumulative Grade Point Average (CGPA).
                            These calculations consider course grade points
                            and credit hours.
                        </p>
                    </section>

                    <section>
                        <h2>2. Course Grade Point</h2>
                        <p>
                            Each course is assigned a grade point based
                            on the student's obtained marks and the
                            approved grading scale. The grade point
                            represents the student's performance in
                            that particular course.
                        </p>
                    </section>

                    <section>
                        <h2>3. Semester GPA</h2>
                        <p>
                            Semester GPA represents a student's academic
                            performance in a specific semester. It is
                            calculated by considering the grade points
                            and credit hours of all courses in that semester.
                        </p>
                        <p>
                            Courses with higher credit hours have a greater
                            influence on the semester GPA than courses
                            with lower credit hours.
                        </p>
                    </section>

                    <section>
                        <h2>4. Cumulative GPA (CGPA)</h2>
                        <p>
                            CGPA represents a student's overall academic
                            performance throughout the completed semesters.
                        </p>
                        <p>
                            EduResult calculates CGPA by considering the
                            grade points and credit hours of all completed
                            courses across semesters. It provides an overall
                            view of the student's academic progress.
                        </p>
                    </section>

                    <section>
                        <h2>5. Important Rules</h2>
                        <ul>
                            <li>
                                Course credit hours are considered in GPA
                                and CGPA calculations.
                            </li>
                            <li>
                                Each course contributes to the overall
                                academic result according to its credit value.
                            </li>
                            <li>
                                An F grade contributes 0.00 grade points.
                            </li>
                            <li>
                                CGPA includes academic results from
                                completed semesters.
                            </li>
                            <li>
                                CGPA is updated when a new semester
                                result is officially published.
                            </li>
                            <li>
                                Only published results are considered
                                in the student's academic summary.
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2>6. Result Updates</h2>
                        <p>
                            After a semester result is approved and
                            published, EduResult updates the student's
                            academic summary. Students can view their
                            latest semester GPA and cumulative CGPA
                            through their dashboard.
                        </p>
                    </section>

                    <section>
                        <h2>7. Accuracy of Results</h2>
                        <p>
                            EduResult maintains academic records and
                            calculates GPA and CGPA based on the
                            recorded course grades and credit hours.
                            Students should contact the appropriate
                            academic authority if they notice any
                            discrepancy in their results.
                        </p>
                    </section>

                    <div className="cgpa-footer">
                        <h3>EduResult Management System</h3>
                        <p>
                            Making academic performance tracking
                            simple and transparent.
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default CGPACalculationRules;
