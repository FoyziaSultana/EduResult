import { useEffect, useState } from "react";

const usePermission = () => {
    const [permissions, setPermissions] = useState([]);

    useEffect(() => {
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

            } catch (error) {
                console.log(error);
            }
        };

        fetchPermissions();
    }, []);

    const hasPermission = (permissionName) => {
        return permissions.includes(permissionName);
    };

    return { permissions, hasPermission };
};

export default usePermission;