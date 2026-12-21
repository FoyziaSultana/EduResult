
import { useEffect, useState } from "react";
import { handleSuccess, handleError } from "../../toastmsg";
import usePermission from "../../../reusableComponent/usePermission";
import "./roleManagement.css";

const RoleManagement = () => {

    const { hasPermission, loading: permissionLoading } = usePermission();

    const [roles, setRoles] = useState([]);
    const [permissions, setPermissions] = useState([]);

    const [roleName, setRoleName] = useState("");
    const [description, setDescription] = useState("");
    const [selectedPermissions, setSelectedPermissions] = useState([]);

    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editingRole, setEditingRole] = useState(null);

    const token = localStorage.getItem("token");

    const fetchRoles = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/role/all`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setRoles(data.roles);
            } else {
                handleError(data.message);
            }
        } catch (error) {
            handleError("Failed to load roles");
        }
    };

    const fetchPermissions = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/permission/all`);

            const data = await response.json();

            if (data.success) {
                setPermissions(data.permissions);
            } else {
                handleError(data.message);
            }
        } catch (error) {
            handleError("Failed to load permissions");
        }
    };

    useEffect(() => {
        fetchRoles();
        fetchPermissions();
    }, []);

    const handlePermissionChange = (permissionId) => {
        if (selectedPermissions.includes(permissionId)) {
            setSelectedPermissions(selectedPermissions.filter((id) => id !== permissionId));
        } else {
            setSelectedPermissions([...selectedPermissions, permissionId]);
        }
    };

    const handleCreateRole = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            const response = await fetch(`${import.meta.env.VITE_API_URL}/role/createRole`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    roleName,
                    description,
                    permissions: selectedPermissions
                })
            });

            const data = await response.json();

            if (data.success) {
                handleSuccess(data.message);
                setRoleName("");
                setDescription("");
                setSelectedPermissions([]);
                setShowForm(false);
                fetchRoles();
            } else {
                handleError(data.message);
            }
        } catch (error) {
            handleError("Something went wrong!");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateRole = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            const response = await fetch(`${import.meta.env.VITE_API_URL}/role/update`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    roleId: editingRole._id,
                    roleName,
                    description,
                    permissions: selectedPermissions
                })
            });

            const data = await response.json();

            if (data.success) {
                handleSuccess(data.message);
                setRoleName("");
                setDescription("");
                setSelectedPermissions([]);
                setEditingRole(null);
                setShowForm(false);
                fetchRoles();
            } else {
                handleError(data.message);
            }
        } catch (error) {
            handleError("Something went wrong!");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteRole = async (roleId) => {
        if (!window.confirm("Are you sure you want to delete this role?")) {
            return;
        }

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/role/delete/${roleId}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                handleSuccess(data.message);
                fetchRoles();
            } else {
                handleError(data.message);
            }
        } catch (error) {
            handleError("Something went wrong!");
        }
    };

    if (permissionLoading) {
        return <p>Loading...</p>;
    }

    if (!hasPermission("view_roles")) {
        return <h3>You don't have permission to view roles.</h3>;
    }

    return (
        <div className="role-management">

            <div className="role-header">
                <h2>Role Management</h2>

                {hasPermission("create_role") && (
                    <button className="role-add-btn" onClick={() => {
                        setShowForm(!showForm);
                        setEditingRole(null);
                        setRoleName("");
                        setDescription("");
                        setSelectedPermissions([]);
                    }}>
                        {showForm ? "Cancel" : "+ Add Role"}
                    </button>
                )}
            </div>

            {showForm && (
                <div className="role-form-container">

                    <h3>{editingRole ? "Edit Role" : "Create New Role"}</h3>

                    <form onSubmit={editingRole ? handleUpdateRole : handleCreateRole}>

                        <div className="role-form-group">
                            <label>Role Name</label>
                            <input
                                type="text"
                                placeholder="Enter role name"
                                value={roleName}
                                onChange={(e) => setRoleName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="role-form-group">
                            <label>Description</label>
                            <textarea
                                placeholder="Enter role description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>

                        <div className="role-form-group">
                            <label>Select Permissions</label>

                            <div className="role-permission-list">
                                {permissions.length > 0 ? (
                                    permissions.map((permission) => (
                                        <label className="role-permission-item" key={permission._id}>
                                            <input
                                                type="checkbox"
                                                checked={selectedPermissions.includes(permission._id)}
                                                onChange={() => handlePermissionChange(permission._id)}
                                            />
                                            <span>{permission.permissionName}</span>
                                        </label>
                                    ))
                                ) : (
                                    <p>No permissions found.</p>
                                )}
                            </div>
                        </div>

                        <button type="submit" className="role-submit-btn" disabled={loading}>
                            {loading ? "Please wait..." : editingRole ? "Update Role" : "Create Role"}
                        </button>

                    </form>
                </div>
            )}

            <div className="role-table-container">
                <h3>Existing Roles</h3>

                <table className="role-table">
                    <thead>
                        <tr>
                            <th>Role Name</th>
                            <th>Description</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {roles.length > 0 ? (
                            roles.map((role) => (
                                <tr key={role._id}>
                                    <td>{role.roleName}</td>
                                    <td>{role.description}</td>
                                    <td>
                                        {hasPermission("update_role") && (
                                            <button className="role-edit-btn" onClick={() => {
                                                setEditingRole(role);
                                                setRoleName(role.roleName);
                                                setDescription(role.description || "");
                                                setSelectedPermissions(
                                                    role.permissions
                                                        .map((permission) =>
                                                            typeof permission === "string" ? permission : permission._id
                                                        )
                                                        .filter((id) =>
                                                            permissions.some((permission) => permission._id === id)
                                                        )
                                                );
                                                setShowForm(true);
                                            }}>
                                                Edit
                                            </button>
                                        )}

                                        {hasPermission("delete_role") && (
                                            <button className="role-delete-btn" onClick={() => handleDeleteRole(role._id)}  disabled={role.roleName === "Admin"} >
                                                Delete
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="3">No roles found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

        </div>
    );
};

export default RoleManagement;
