
import { useState, useEffect } from "react";
import "./permissionManagement.css";
import { handleError, handleSuccess } from "../../toastmsg";

function PermissionManagement() {

    const [permissions, setPermissions] = useState([]);
    const [showForm, setShowForm] = useState(false);

    const [permissionInfo, setPermissionInfo] = useState({
        permissionName: "",
        description: ""
    });

    const token = localStorage.getItem("token");
    const API = import.meta.env.VITE_API_URL;

    const getPermissions = async () => {
        try {
            const response = await fetch(`${API}/permission/all`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setPermissions(data.permissions);
            }

        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        getPermissions();
    }, []);

    const handleChange = (e) => {
        setPermissionInfo({
            ...permissionInfo,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(`${API}/permission/createPermission`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(permissionInfo)
            });

            const data = await response.json();

            if (data.success) {
                handleSuccess(data.message);

                setPermissionInfo({
                    permissionName: "",
                    description: ""
                });

                setShowForm(false);
                getPermissions();

            } else {
                handleError(data.message);
            }

        } catch (error) {
            handleError("Failed to create permission");
        }
    };

    return (
        <div className="permission-page">

            <div className="permission-header">
                <h2>Permission Management</h2>
            </div>

            <div className="permission-btn">
                <button
                    className="create-permission-btn"
                    onClick={() => setShowForm(true)}
                >
                    Create Permission
                </button>
            </div>

            {showForm && (
                <form className="permission-form" onSubmit={handleSubmit}>

                    <h3>Create Permission</h3>

                    <input type="text" name="permissionName"
                        placeholder="Permission Name"
                        value={permissionInfo.permissionName} onChange={handleChange}
                    />

                    <input type="text" name="description" placeholder="Description"
                        value={permissionInfo.description} onChange={handleChange}
                    />

                    <button type="submit">Save</button>

                    <button type="button" onClick={() => setShowForm(false)} >
                        Cancel
                    </button>

                </form>
            )}

            <div className="permission-table-box">

                <table className="permission-table">

                    <thead>
                        <tr>
                            <th>SL</th>
                            <th>Permission Name</th>
                            <th>Description</th>
                        </tr>
                    </thead>

                    <tbody>
                        {permissions.map((permission, index) => (
                            <tr key={permission._id}>
                                <td>{index + 1}</td>
                                <td>{permission.permissionName}</td>
                                <td>{permission.description}</td>
                            </tr>
                        ))}
                    </tbody>

                </table>

            </div>

        </div>
    );
}

export default PermissionManagement;
