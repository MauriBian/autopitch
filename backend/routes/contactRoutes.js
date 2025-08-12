const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/board', authMiddleware, contactController.getContactsForBoard);
router.post('/', authMiddleware, contactController.addContact);
router.get('/', authMiddleware, contactController.getContacts);
router.get('/:id', authMiddleware, contactController.getContactById);
router.put('/:id', authMiddleware, contactController.updateContact);
router.delete('/:id', authMiddleware, contactController.deleteContact);
router.patch('/:contactId/status', authMiddleware, contactController.updateContactStatus);

router.post('/send-email', authMiddleware, contactController.sendEmailToContact);
router.post('/:contactId/generate-subject', authMiddleware, contactController.generateEmailSubject);
router.post('/:contactId/perfect-email', authMiddleware, contactController.perfectEmailDraft);
router.post('/:contactId/generate-template', authMiddleware, contactController.generateEmailTemplateForContact);
router.post('/:id/research', authMiddleware, contactController.researchContact);

module.exports = router; 