const Template = require('../models/Template');
const Account = require('../models/Account');
const { getAIGenerationPrompt, getAIIterationPrompt } = require('../prompts/templatePrompts');
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const createTemplate = async (accountId, templateData) => {
  const template = new Template({ ...templateData, accountId });
  await template.save();
  return template;
};

const getTemplatesByAccountId = async (accountId) => {
  return await Template.find({ accountId, isArchived: false }).sort({ createdAt: -1 });
};

const getTemplateById = async (templateId, accountId) => {
  const template = await Template.findOne({ _id: templateId, accountId });
  if (!template) {
    throw new Error('Plantilla no encontrada o no pertenece a esta cuenta.');
  }
  return template;
};

const updateTemplate = async (templateId, updateData, accountId) => {
  const template = await getTemplateById(templateId, accountId);
  Object.assign(template, updateData);
  await template.save();
  return template;
};

const archiveTemplate = async (templateId, accountId) => {
  const template = await getTemplateById(templateId, accountId);
  template.isArchived = true;
  await template.save();
  return { message: 'Plantilla archivada con éxito.' };
};

const generateAITemplate = async (accountId, style) => {
  const account = await Account.findById(accountId).lean();
  if (!account) {
    throw new Error('Cuenta no encontrada.');
  }

  const prompt = getAIGenerationPrompt(account, style);

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });

  const content = JSON.parse(response.choices[0].message.content);
  return content; // Devuelve { subject, body }
};

const iterateAITemplate = async (accountId, iterationData) => {
  const account = await Account.findById(accountId).lean();
  if (!account) {
    throw new Error('Cuenta no encontrada.');
  }

  const prompt = getAIIterationPrompt(account, iterationData);

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ "role": "user", "content": prompt }],
    response_format: { type: "json_object" },
    temperature: 0.5,
  });

  const content = JSON.parse(response.choices[0].message.content);
  return content;
};

module.exports = {
  createTemplate,
  getTemplatesByAccountId,
  getTemplateById,
  updateTemplate,
  archiveTemplate,
  generateAITemplate,
  iterateAITemplate,
}; 