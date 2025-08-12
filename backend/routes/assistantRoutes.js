const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { queryAssistant } = require('../controllers/assistantController');

// @route   POST api/assistant/query
// @desc    Enviar una consulta al asistente IA
// @access  Private
router.post('/query', authMiddleware, queryAssistant);

module.exports = router; 