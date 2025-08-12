const assistantService = require('../services/assistantService');

const queryAssistant = async (req, res) => {
    const { query, context } = req.body;
    const userId = req.user.id;

    if (!query) {
        return res.status(400).json({ message: 'La consulta (query) es requerida.' });
    }

    try {
        const reply = await assistantService.generateResponse(userId, query, context);
        res.json({ reply });
    } catch (error) {
        console.error('Error en el controlador del asistente:', error);
        res.status(500).json({ message: error.message || 'Error interno del servidor al procesar la consulta.' });
    }
};

module.exports = {
    queryAssistant,
}; 