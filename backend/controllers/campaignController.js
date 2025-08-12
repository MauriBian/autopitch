const emailService = require('../services/emailService');

const sendCampaign = async (req, res) => {
  try {
    const { contactIds, templateId, stageId } = req.body;
    const userId = req.user.id;

    // Validaciones básicas
    if (!contactIds || !Array.isArray(contactIds) || contactIds.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Se requiere al menos un contacto para enviar la campaña.' 
      });
    }

    if (!templateId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Se requiere una plantilla para enviar la campaña.' 
      });
    }

    if (!stageId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Se requiere una etapa para la campaña.' 
      });
    }

    // Generar un ID único para la campaña
    const campaignId = `campaign_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const campaignData = {
      contactIds,
      templateId,
      stageId,
      campaignId
    };

    // Enviar la campaña
    const results = await emailService.sendCampaign(userId, campaignData);

    // Respuesta exitosa
    res.json({
      success: true,
      message: `Campaña enviada exitosamente. ${results.sent} de ${results.total} emails enviados.`,
      data: {
        campaignId,
        results
      }
    });

  } catch (error) {
    console.error('Error en sendCampaign:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error interno del servidor al enviar la campaña.'
    });
  }
};

module.exports = {
  sendCampaign
}; 