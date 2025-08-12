const contactService = require('../services/contactService');
const emailService = require('../services/emailService');

const addContact = async (req, res) => {
  try {
    const newContact = await contactService.createContact(req.user.id, req.body);
    res.status(201).json(newContact);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getContacts = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const searchTerm = req.query.searchTerm || '';

    const result = await contactService.getContactsByAccountId(req.user.id, { page, limit, searchTerm });
    res.json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getContactById = async (req, res) => {
  try {
    const contact = await contactService.getContactById(req.params.id, req.user.id);
    res.json(contact);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

const sendEmailToContact = async (req, res) => {
  try {
    const { to, subject, body, contactId } = req.body;
    await emailService.sendEmail(req.user.id, { to, subject, body, contactId });
    // Maybe update contact's activity history here in the future
    res.status(200).json({ message: 'Email enviado con éxito.' });
  } catch (error) {
    res.status(500).json({ message: 'Error al enviar email', error: error.message });
  }
};

const generateEmailSubject = async (req, res) => {
  try {
    const { contactId } = req.params;
    const subject = await contactService.generateSubject(contactId);
    res.json({ subject });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const perfectEmailDraft = async (req, res) => {
  try {
    const { contactId } = req.params;
    const { emailBody, prompt } = req.body;
    const perfectedEmail = await contactService.perfectEmail(contactId, emailBody, prompt);
    res.json({ perfectedEmail });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const generateEmailTemplateForContact = async (req, res) => {
  try {
    const { contactId } = req.params;
    const { subject, senderInfo } = req.body;
    const updatedContact = await contactService.generateEmailTemplate(contactId, subject, senderInfo);
    res.json(updatedContact);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateContact = async (req, res) => {
  try {
    const updatedContact = await contactService.updateContact(req.params.id, req.body, req.user.id);
    res.json(updatedContact);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteContact = async (req, res) => {
  try {
    const result = await contactService.deleteContact(req.params.id, req.user.id);
    res.json(result);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

const getContactsForBoard = async (req, res) => {
  try {
    const contactsByStatus = await contactService.getContactsGroupedByStatus(req.user.id);
    res.json(contactsByStatus);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener contactos para el tablero', error: error.message });
  }
};

const updateContactStatus = async (req, res) => {
  try {
    const { contactId } = req.params;
    const { status } = req.body;
    const updatedContact = await contactService.updateContactStatus(contactId, status, req.user.id);
    res.json(updatedContact);
  } catch (error) {
    if (error.message.includes('No encontrado')) {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: 'Error al actualizar el estado del contacto', error: error.message });
  }
};

const researchContact = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedContact = await contactService.researchContact(id, req.user.id);
    res.json(updatedContact);
  } catch (error) {
    if (error.message.includes('No encontrado')) {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: 'Error al investigar el contacto', error: error.message });
  }
};

module.exports = {
  addContact,
  getContacts,
  getContactById,
  updateContact,
  deleteContact,
  sendEmailToContact,
  generateEmailSubject,
  perfectEmailDraft,
  generateEmailTemplateForContact,
  getContactsForBoard,
  updateContactStatus,
  researchContact,
}; 