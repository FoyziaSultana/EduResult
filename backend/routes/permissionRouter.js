const express = require('express');
const { createPermission, getAllPermissions } = require('../controllers/permissionController');

const router = express.Router();


router.post('/createPermission', createPermission);
router.get('/all',getAllPermissions);

module.exports = router;