const express = require('express');
const router = express.Router();
const { sendCampaign } = require('../controllers/campaignController');
const authMiddleware = require('../middleware/authMiddleware');

// Aplicar middleware de autenticación a todas las rutas
router.use(authMiddleware);

// Enviar campaña
router.post('/send', sendCampaign);

module.exports = router; 