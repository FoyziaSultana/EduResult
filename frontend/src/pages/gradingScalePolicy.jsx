
import "./gradingScalePolicy.css";

function GradingScalePolicy() {
    return (
        <div className="grading-page">
            <div className="grading-container">

                <div className="grading-header">
                    <h1>Grading Scale Policy</h1>
                    <p>
                        Learn how student performance is evaluated through
                        marks, letter grades, and grade points in EduResult.
                    </p>
                </div>

                <div className="grading-content">

                    <section>
                        <h2>1. Introduction</h2>
                        <p>
                            EduResult uses a standardized grading system to
                            evaluate students' academic performance. This
                            policy describes how students' obtained marks
                            are converted into letter grades and grade points.
                        </p>
                    </section>

                    <section>
                        <h2>2. Marks Distribution</h2>
                        <p>
                            Each course is evaluated based on the following
                            assessment components:
                        </p>

                        <table>
                            <thead>
                                <tr>
                                    <th>Assessment Component</th>
                                    <th>Marks</th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr>
                                    <td>Attendance</td>
                                    <td>10</td>
                                </tr>
                                <tr>
                                    <td>Assignment / Presentation</td>
                                    <td>10</td>
                                </tr>
                                <tr>
                                    <td>Class Test</td>
                                    <td>10</td>
                                </tr>
                                <tr>
                                    <td>Midterm Examination</td>
                                    <td>20</td>
                                </tr>
                                <tr>
                                    <td>Final Examination</td>
                                    <td>50</td>
                                </tr>
                                <tr>
                                    <th>Total</th>
                                    <th>100</th>
                                </tr>
                            </tbody>
                        </table>
                    </section>

                    <section>
                        <h2>3. Grading Scale</h2>
                        <p>
                            The following grading scale is used to determine
                            the letter grade and grade point for each course.
                        </p>

                        <table>
                            <thead>
                                <tr>
                                    <th>Marks Range</th>
                                    <th>Letter Grade</th>
                                    <th>Grade Point</th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr><td>80–100</td><td>A+</td><td>4.00</td></tr>
                                <tr><td>75–79</td><td>A</td><td>3.75</td></tr>
                                <tr><td>70–74</td><td>A-</td><td>3.50</td></tr>
                                <tr><td>65–69</td><td>B+</td><td>3.25</td></tr>
                                <tr><td>60–64</td><td>B</td><td>3.00</td></tr>
                                <tr><td>55–59</td><td>B-</td><td>2.75</td></tr>
                                <tr><td>50–54</td><td>C+</td><td>2.50</td></tr>
                                <tr><td>45–49</td><td>C</td><td>2.25</td></tr>
                                <tr><td>40–44</td><td>D</td><td>2.00</td></tr>
                                <tr><td>00–39</td><td>F</td><td>0.00</td></tr>
                            </tbody>
                        </table>
                    </section>

                    <section>
                        <h2>4. Grade Assignment</h2>
                        <p>
                            A student's final marks in a course determine
                            the corresponding letter grade and grade point
                            according to the grading scale.
                        </p>
                        <p>
                            For example, a student obtaining 85 marks
                            receives an A+ grade with a grade point of 4.00.
                        </p>
                    </section>

                    <section>
                        <h2>5. F Grade</h2>
                        <p>
                            Students obtaining less than 40 marks in a
                            course receive an F grade with a grade point
                            of 0.00.
                        </p>
                    </section>

                    <section>
                        <h2>6. Result Publication</h2>
                        <p>
                            Grades are finalized through the required
                            result processing and approval procedures.
                            Students can view their grades after the
                            semester result is officially published.
                        </p>
                    </section>

                    <div className="grading-footer">
                        <h3>EduResult Management System</h3>
                        <p>
                            Supporting fair and transparent academic evaluation.
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default GradingScalePolicy;
