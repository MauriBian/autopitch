const express = require('express');
const router = express.Router();
const templateController = require('../controllers/templateController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/generate-with-ai', authMiddleware, templateController.generateAITemplate);
router.post('/iterate-with-ai', authMiddleware, templateController.iterateAITemplate);
router.get('/', authMiddleware, templateController.getTemplates);
router.post('/', authMiddleware, templateController.createTemplate);
router.get('/:id', authMiddleware, templateController.getTemplateById);
router.put('/:id', authMiddleware, templateController.updateTemplate);
router.delete('/:id', authMiddleware, templateController.archiveTemplate);

module.exports = router; 