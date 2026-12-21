
import "./privacyPolicy.css";

function PrivacyPolicy() {
    return (
        <div className="privacy-page">

            <div className="privacy-container">

                <div className="privacy-header">
                    <h1>Privacy Policy</h1>
                    <p>
                        Learn how EduResult collects, uses, and protects
                        your personal and academic information.
                    </p>
                </div>

                <div className="privacy-content">

                    <section>
                        <h2>1. Introduction</h2>
                        <p>
                            Welcome to EduResult. We value the privacy of our
                            students, teachers, and administrators. This Privacy
                            Policy explains how we collect, use, store, and
                            protect information when you access or use our
                            result management system.
                        </p>
                        <p>
                            By using EduResult, you acknowledge that your
                            information may be handled as described in this
                            policy.
                        </p>
                    </section>

                    <section>
                        <h2>2. Information We Collect</h2>
                        <p>
                            To provide academic and administrative services,
                            EduResult may collect and maintain the following
                            information:
                        </p>

                        <h3>Personal Information</h3>
                        <ul>
                            <li>Full name</li>
                            <li>Student or teacher ID</li>
                            <li>Email address</li>
                            <li>Contact number</li>
                        </ul>

                        <h3>Academic Information</h3>
                        <ul>
                            <li>Department and semester details</li>
                            <li>Course enrollment information</li>
                            <li>Attendance and assessment marks</li>
                            <li>Semester GPA and cumulative CGPA</li>
                            <li>Academic results and records</li>
                        </ul>

                        <h3>Account Information</h3>
                        <ul>
                            <li>Login credentials</li>
                            <li>Assigned user roles and permissions</li>
                            <li>Account activity related to system access</li>
                        </ul>
                    </section>

                    <section>
                        <h2>3. How We Use Your Information</h2>
                        <p>
                            The information collected through EduResult is
                            used for legitimate academic and administrative
                            purposes, including:
                        </p>
                        <ul>
                            <li>Creating and managing user accounts.</li>
                            <li>Maintaining student and teacher records.</li>
                            <li>Managing course and semester information.</li>
                            <li>Recording and processing academic marks.</li>
                            <li>Calculating GPA and CGPA.</li>
                            <li>Publishing semester results and generating marksheets.</li>
                            <li>Providing role-based access to system features.</li>
                            <li>Maintaining the security and proper operation of the platform.</li>
                        </ul>
                    </section>

                    <section>
                        <h2>4. Data Protection and Security</h2>
                        <p>
                            We take reasonable security measures to protect
                            personal and academic information against
                            unauthorized access, alteration, disclosure,
                            or loss.
                        </p>
                        <p>These measures include:</p>
                        <ul>
                            <li>Secure password storage.</li>
                            <li>Authentication for user access.</li>
                            <li>Role-based permissions.</li>
                            <li>Restricted access to academic records.</li>
                            <li>Appropriate database security practices.</li>
                        </ul>
                        <p>
                            However, no digital system can guarantee complete
                            security. We continuously aim to maintain a safe
                            and reliable environment for all users.
                        </p>
                    </section>

                    <section>
                        <h2>5. Information Access and Sharing</h2>
                        <p>
                            Access to information within EduResult depends
                            on the user's assigned role and permissions.
                        </p>
                        <ul>
                            <li>Students can access their own published academic results.</li>
                            <li>Teachers can access information related to their assigned courses.</li>
                            <li>Department Controllers can manage academic information within their authorized departments.</li>
                            <li>Central Controllers can perform system-wide academic operations according to their permissions.</li>
                            <li>Administrators can manage system information based on their assigned access rights.</li>
                        </ul>
                        <p>
                            Personal and academic information should not be
                            accessed, shared, or disclosed without proper
                            authorization.
                        </p>
                    </section>

                    <section>
                        <h2>6. Data Storage and Retention</h2>
                        <p>
                            EduResult stores user and academic information
                            to support ongoing academic and administrative
                            activities.
                        </p>
                        <p>
                            Academic records, including semester results
                            and GPA information, may be retained for future
                            reference, result verification, and institutional
                            record management.
                        </p>
                        <p>
                            Information may be updated or maintained when
                            required for legitimate academic or administrative
                            purposes.
                        </p>
                    </section>

                    <section>
                        <h2>7. User Responsibilities</h2>
                        <p>
                            Every user is responsible for protecting their
                            account and personal login information.
                        </p>
                        <p>Users are expected to:</p>
                        <ul>
                            <li>Keep their passwords confidential.</li>
                            <li>Avoid sharing account access with others.</li>
                            <li>Use the system only for authorized purposes.</li>
                            <li>Provide accurate information when required.</li>
                            <li>Report suspected unauthorized access to the appropriate system authority.</li>
                        </ul>
                    </section>

                    <section>
                        <h2>8. Cookies and Technical Information</h2>
                        <p>
                            EduResult may use essential browser storage and
                            technical information to support login sessions,
                            authentication, and basic system functionality.
                        </p>
                        <p>
                            This information helps the platform operate
                            correctly and provide access to authorized users.
                        </p>
                    </section>

                    <section>
                        <h2>9. Changes to This Privacy Policy</h2>
                        <p>
                            This Privacy Policy may be updated from time
                            to time to reflect changes in system functionality,
                            security practices, or institutional requirements.
                        </p>
                        <p>
                            Any updated version will be published on this
                            page with a revised update date. Users are
                            encouraged to review this page periodically.
                        </p>
                    </section>

                    <section>
                        <h2>10. Privacy Commitment</h2>
                        <p>
                            Protecting personal and academic information
                            is an important responsibility of EduResult.
                        </p>
                        <p>
                            We aim to maintain a secure, transparent,
                            and reliable platform where students, teachers,
                            and administrators can manage academic information
                            with confidence.
                        </p>
                    </section>

                    <div className="privacy-footer">
                        <h3>EduResult Management System</h3>
                        <p>
                            Supporting secure and responsible academic
                            result management.
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default PrivacyPolicy;
