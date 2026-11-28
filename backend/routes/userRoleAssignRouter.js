
const express = require('express');

const { rolesAssignToUser, getAllUsers } = require('../controllers/userRoleAssignController');
const authMiddleware = require('../middleware/authMiddleware');
const permissionMiddleware = require('../middleware/permissionMiddlewareForaccess');

const router = express.Router();

router.put('/assignRoles', authMiddleware, permissionMiddleware("assign_roles"), rolesAssignToUser);
router.get('/all', authMiddleware, permissionMiddleware("view_users"), getAllUsers);

module.exports = router;