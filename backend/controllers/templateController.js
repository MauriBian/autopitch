const templateService = require('../services/templateService');

const createTemplate = async (req, res) => {
  try {
    const template = await templateService.createTemplate(req.user.id, req.body);
    res.status(201).json(template);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getTemplates = async (req, res) => {
  try {
    const templates = await templateService.getTemplatesByAccountId(req.user.id);
    res.json(templates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTemplateById = async (req, res) => {
  try {
    const template = await templateService.getTemplateById(req.params.id, req.user.id);
    res.json(template);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

const updateTemplate = async (req, res) => {
  try {
    const template = await templateService.updateTemplate(req.params.id, req.body, req.user.id);
    res.json(template);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const archiveTemplate = async (req, res) => {
  try {
    const result = await templateService.archiveTemplate(req.params.id, req.user.id);
    res.json(result);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

const generateAITemplate = async (req, res) => {
  try {
    const { style } = req.body;
    const aiContent = await templateService.generateAITemplate(req.user.id, style);
    res.json(aiContent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const iterateAITemplate = async (req, res) => {
  try {
    const aiContent = await templateService.iterateAITemplate(req.user.id, req.body);
    res.json(aiContent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createTemplate,
  getTemplates,
  getTemplateById,
  updateTemplate,
  archiveTemplate,
  generateAITemplate,
  iterateAITemplate,
}; 