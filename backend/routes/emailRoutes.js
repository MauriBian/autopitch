const express = require('express');
const router = express.Router();
const emailController = require('../controllers/emailController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/send', authMiddleware, emailController.sendMail);
router.get('/', authMiddleware, emailController.getSentEmails);
router.get('/all', authMiddleware, emailController.getAllEmails);
router.get('/:id', authMiddleware, emailController.getEmailDetails);

module.exports = router; 