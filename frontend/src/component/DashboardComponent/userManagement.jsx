
import { useEffect, useState } from "react";
import "./userManagement.css";
import { handleSuccess, handleError } from "../../toastmsg";

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [permissions, setPermissions] = useState([]);
    const [email, setEmail] = useState("");
    const [selectedRoles, setSelectedRoles] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [departments, setDepartments] = useState([]);
    const [selectedDept, setSelectedDept] = useState("");

    const [editingUser, setEditingUser] = useState(null);
    const [updating, setUpdating] = useState(false);

    const fetchUsers = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/user/all`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setUsers(data.users);
            }
        }
        catch (error) {
            console.log(error);
        }
    };

    const fetchRoles = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/role/all`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setRoles(data.roles);
            }
        }
        catch (error) {
            console.log(error);
        }
    };

    const fetchDepartments = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/department/all`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setDepartments(data.departments);
            }
        }
        catch (error) {
            console.log(error);
        }
    };

    const fetchPermissions = async () => {
        try {
            const response = await fetch(
                `${import.meta.env.VITE_API_URL}/userPermission/permissions`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            const data = await response.json();

            if (data.success) {
                setPermissions(data.permissions);
            }
        }
        catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        fetchUsers();
        fetchRoles();
        fetchPermissions();
        fetchDepartments();
    }, []);

    const hasPermission = (permissionName) => {
        return permissions.includes(permissionName);
    };

    const isDeptController = () => {
        return roles.some(
            (role) =>
                selectedRoles.includes(role._id) &&
                role.roleName === "Department Controller"
        );
    };

    const handleRoleChange = (roleId) => {
        if (selectedRoles.includes(roleId)) {
            setSelectedRoles(selectedRoles.filter((id) => id !== roleId));
        }
        else {
            setSelectedRoles([...selectedRoles, roleId]);
        }

        setSelectedDept("");
    };


    const handleEditRoles = (user) => {
        setEditingUser(user);
        setSelectedRoles(user.roles?.map((role) => role._id) || []);

        setSelectedDept(
            user.department?._id || user.department || ""
        );
    };
    

    const handleUpdateRoles = async (e) => {
        e.preventDefault();

        if (isDeptController() && !selectedDept) {
            handleSuccess("Please select a department.");
            return;
        }

        try {
            setUpdating(true);

            const response = await fetch(`${import.meta.env.VITE_API_URL}/user/assignRoles`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({
                    userId: editingUser._id,
                    roles: selectedRoles,
                    department: isDeptController() ? selectedDept : null
                })
            });

            const data = await response.json();

            handleSuccess(data.message);

            if (data.success) {
                setEditingUser(null);
                setSelectedRoles([]);
                setSelectedDept("");
                fetchUsers();
            }
        }
        catch (error) {
            handleError("Something went wrong.");
        }
        finally {
            setUpdating(false);
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();

        if (!hasPermission("create_user")) {
            handleError("You do not have permission to create users.");
            return;
        }

        if (!email.trim()) {
            handleError("Please enter an email address.");
            return;
        }

        if (selectedRoles.length === 0) {
            handleError("Please select at least one role.");
            return;
        }

        if (isDeptController() && !selectedDept) {
            handleError("Please select a department.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/createUser`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({
                    UserEmail: email,
                    roles: selectedRoles,
                    department: isDeptController() ? selectedDept : null
                })
            });

            const data = await response.json();

            alert(data.message);

            if (data.success) {
                setEmail("");
                setSelectedRoles([]);
                setSelectedDept("");
                setShowForm(false);
                fetchUsers();
            }
        }
        catch (error) {
            handleError("Something went wrong!");
        }
        finally {
            setLoading(false);
        }
    };

    return (
        <div className="user-management">

            <div className="user-header">
                <h2>User Management</h2>

                {hasPermission("create_user") && (
                    <button
                        className="user-add-btn"
                        onClick={() => {
                            setShowForm(!showForm);
                            setEditingUser(null);
                            setSelectedRoles([]);
                            setSelectedDept("");
                        }}
                    >
                        {showForm ? "Cancel" : "+ Create User"}
                    </button>
                )}
            </div>

            {showForm && hasPermission("create_user") && (
                <div className="user-form-container">

                    <h3>Create New User</h3>

                    <form onSubmit={handleCreateUser}>

                        <div className="user-form-group">
                            <label>Email Address</label>

                            <input type="email" placeholder="Enter user email"
                                value={email} onChange={(e) => setEmail(e.target.value)} required
                            />
                        </div>

                        <div className="user-form-group">
                            <label>Select Roles</label>

                            <div className="user-role-list">
                                {roles.length > 0 ? (
                                    roles.map((role) => (
                                        <label className="user-role-item" key={role._id}>
                                            <input
                                                type="checkbox"
                                                checked={selectedRoles.includes(role._id)}
                                                onChange={() => handleRoleChange(role._id)}
                                            />
                                            <span>{role.roleName}</span>
                                        </label>
                                    ))
                                ) : (
                                    <p>No roles found.</p>
                                )}
                            </div>
                        </div>

                        {isDeptController() && (
                            <div className="user-form-deptGroup">
                                <label>Select Department</label>

                                <select
                                    value={selectedDept}
                                    onChange={(e) => setSelectedDept(e.target.value)}
                                    required
                                >
                                    <option value="">Select Department</option>

                                    {departments.map((dept) => (
                                        <option key={dept._id} value={dept._id}>
                                            {dept.departmentName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <button type="submit" className="user-submit-btn" disabled={loading}>
                            Create User
                        </button>

                    </form>
                </div>
            )}

            {editingUser && hasPermission("assign_roles") && (
                <div className="user-form-container">

                    <h3>Edit User Roles</h3>

                    <p>{editingUser.UserEmail}</p>

                    <form onSubmit={handleUpdateRoles}>

                        <div className="user-form-group">
                            <label>Select Roles</label>

                            <div className="user-role-list">
                                {roles.map((role) => (
                                    <label className="user-role-item" key={role._id}>
                                        <input type="checkbox"
                                            checked={selectedRoles.includes(role._id)}
                                            onChange={() => handleRoleChange(role._id)}
                                        />

                                        <span>{role.roleName}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {isDeptController() && (
                            <div className="user-form-deptGroup">
                                <label>Select Department</label>

                                <select value={selectedDept}
                                    onChange={(e) => setSelectedDept(e.target.value)} required
                                >
                                    <option value="">Select Department</option>

                                    {departments.map((dept) => (
                                        <option key={dept._id} value={dept._id}>
                                            {dept.departmentName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <button type="submit" className="user-submit-btn" disabled={updating} >
                            Update Roles
                        </button>

                        <button type="button" className="user-add-btn" onClick={() => {
                                setEditingUser(null);
                                setSelectedRoles([]);
                                setSelectedDept("");
                            }}
                        >
                            Cancel
                        </button>

                    </form>
                </div>
            )}

            <div className="user-table-container">

                <table className="user-table">

                    <thead>
                        <tr>
                            <th>Email</th>
                            <th>Roles</th>
                            {hasPermission("assign_roles") && <th>Action</th>}
                        </tr>
                    </thead>

                    <tbody>

                        {users.length > 0 ? (
                            users.map((user) => (
                                <tr key={user._id}>
                                    <td>{user.UserEmail}</td>

                                    <td>
                                        {user.roles?.map((role) => role.roleName).join(", ")}
                                    </td>

                                    {hasPermission("assign_roles") && (
                                        <td>
                                            <button
                                                className="add-role-btn"
                                                onClick={() => {
                                                    setShowForm(false);
                                                    setEmail("");
                                                    handleEditRoles(user);
                                                }}
                                            >
                                                Edit Roles
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={hasPermission("assign_roles") ? "3" : "2"}>
                                    No users found.
                                </td>
                            </tr>
                        )}

                    </tbody>

                </table>

            </div>

        </div>
    );
};

export default UserManagement;
