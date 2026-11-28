const express = require('express');
const { createRole,  addPermissionToRole, getAllRoles, updateRole, deleteRole } = require('../controllers/roleController');

const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const permissionMiddleware = require("../middleware/permissionMiddlewareForaccess");

router.post('/createRole', authMiddleware, permissionMiddleware("create_role"), createRole);

router.put('/addPermission', authMiddleware, permissionMiddleware("update_role"), addPermissionToRole);

router.get('/all', authMiddleware, permissionMiddleware("view_roles"), getAllRoles);

router.put('/update', authMiddleware, permissionMiddleware("update_role"), updateRole);

router.delete('/delete/:roleId', authMiddleware, permissionMiddleware("delete_role"), deleteRole);

module.exports = router;