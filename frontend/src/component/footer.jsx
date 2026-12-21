
import { Link, useLocation } from "react-router-dom";
import "./footer.css";

function Footer() {

    const location = useLocation();

    const activePortal = new URLSearchParams(location.search).get("portal");

    return (
        <footer className="footer">

            <div className="footer-container">

                <div className="footer-brand">

                    <div className="footer-logo">
                        <div className="footer-logo-icon">
                            <i className="fa-solid fa-graduation-cap"></i>
                        </div>

                        <span>EduResult</span>
                    </div>

                    <p className="footer-description">
                        Next-generation automated result management system
                        bringing speed, accuracy, and secure academic result
                        processing to modern educational institutions.
                    </p>

                </div>


                <div className="footer-column">

                    <h4>Portals</h4>

                    <ul>
                        <li>
                            <Link to="/login?portal=student" className={activePortal === "student" ? "active" : ""} >
                                Student Login
                            </Link>
                        </li>

                        <li>
                            <Link to="/login?portal=faculty" className={activePortal === "faculty" ? "active" : ""} >
                                Faculty Grade Portal
                            </Link>
                        </li>

                        <li>
                            <Link to="/login?portal=admin" className={activePortal === "admin" ? "active" : ""}>
                                Controller Admin
                            </Link>
                        </li>
                    </ul>

                </div>


                <div className="footer-column">

                    <h4>Resources</h4>

                    <ul>
                        <li>
                            <Link to="/grading" className={location.pathname === "/grading" ? "active" : ""} >
                                Grading Scale Policy
                            </Link>
                        </li>

                        <li>
                            <Link to="/cgpa" className={location.pathname === "/cgpa" ? "active" : ""} >
                                CGPA Calculation Rules
                            </Link>
                        </li>
                    </ul>

                </div>


                <div className="footer-column">

                    <h4>Help & Legal</h4>

                    <ul>
                        <li>
                            <Link to="/privacy" className={location.pathname === "/privacy" ? "active" : ""}>
                                Privacy Policy
                            </Link>
                        </li>

                        <li>
                            <Link to="/terms" className={location.pathname === "/terms" ? "active" : ""}>
                                Terms of Service
                            </Link>
                        </li>
                    </ul>

                </div>

            </div>


            <div className="footer-bottom">

                <div className="footer-bottom-container">

                    <p>
                        © 2026 EduResult Management System. All rights reserved.
                    </p>

                </div>

            </div>

        </footer>
    );
}

export default Footer;
