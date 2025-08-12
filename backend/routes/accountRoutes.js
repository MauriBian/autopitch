const express = require('express');
const router = express.Router();
const accountController = require('../controllers/accountController');
const authMiddleware = require('../middleware/authMiddleware');
const uploadLogo = require('../middleware/s3Upload');

router.post('/register', accountController.register);
router.post('/login', accountController.login);
router.post('/refresh-token', accountController.refreshToken);
router.post('/logout', accountController.logout);

router.get('/account/config', authMiddleware, accountController.getAccountConfig);
router.put('/account/config', authMiddleware, uploadLogo.single('companyLogo'), accountController.updateAccountConfig);

module.exports = router; 