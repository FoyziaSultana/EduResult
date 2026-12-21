import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./navbar.css";
function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [permissions, setPermissions] = useState([]);
    const [loggedIn, setLoggedIn] = useState(false);

    useEffect(() => {

        const checkLogin = async () => {
            const token = localStorage.getItem("token");

            setLoggedIn(!!token);

            if (!token) {
                setPermissions([]);
                return;
            }

            try {
                const response = await fetch(
                    `${import.meta.env.VITE_API_URL}/userPermission/permissions`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (response.ok && data.success) {
                    setPermissions(data.permissions || []);
                } else {
                    setPermissions([]);
                }
            } catch (error) {
            }
        };

        checkLogin();

        window.addEventListener("login", checkLogin);

        return () => {
            window.removeEventListener("login", checkLogin);
        };
    }, [location.pathname]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("loggedInUser");
        setLoggedIn(false);
        navigate("/");
    };
    return (
        <header className="navbar">
            <div className="navbar-container">

                <div className="navbar-logo">
                    <div className="logo-icon">
                        <i className="fa-solid fa-graduation-cap"></i>
                    </div>

                    <span className="logo-text">EduResult</span>
                </div>




                <nav className="navbar-menu">
                    <Link to="/" className={location.pathname === "/" ? "active" : ""} >
                        Home
                    </Link>

                    <Link to="/features" className={location.pathname === "/features" ? "active" : ""} >
                        Features
                    </Link>

                    <Link to="/portal" className={location.pathname === "/portal" ? "active" : ""} >
                        Portals
                    </Link>

                    {loggedIn && permissions.includes("view_dashboard") && (
    <Link
        to="/dashboard"
        className={location.pathname === "/dashboard" ? "dashboard-btn active" : "dashboard-btn"}
    >
        Dashboard
    </Link>
)}

{loggedIn && permissions.includes("view_student_dashboard") && (
    <Link
        to="/dashboard/student-dashboard"
        className={location.pathname === "/dashboard/student-dashboard" ? "dashboard-btn active" : "dashboard-btn"}
    >
        Dashboard
    </Link>
)}

                </nav>


                <div className="navbar-actions">

                    {!loggedIn && (<Link to="/login" className="login-btn">
                        Login
                        <i className="fa-solid fa-arrow-right-to-bracket"></i>
                    </Link>
                    )}
                    {loggedIn && (<button onClick={handleLogout} className="login-btn">
                        Logout
                    </button>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Navbar;

