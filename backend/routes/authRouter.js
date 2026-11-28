const authMiddleware = require('../middleware/authMiddleware');
const permissionMiddleware = require('../middleware/permissionMiddlewareForaccess');
const { signUp, login, createUser } = require('../controllers/authController');
const { signUpValidation, loginValidation } = require('../middleware/authValidation');

const router = require('express').Router();
router.post('/signup',signUpValidation ,signUp);
router.post('/login', loginValidation,login);
router.post('/createUser', authMiddleware, permissionMiddleware("create_user"), createUser);
module.exports = router;