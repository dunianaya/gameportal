const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.loginSuperadmin);
router.get('/verify', authController.verifySuperadmin);

module.exports = router;

