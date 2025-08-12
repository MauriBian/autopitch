const { sendEmail } = require('../services/emailService');
const emailService = require('../services/emailService');

const sendMail = async (req, res) => {
  try {
    const { to, subject, body, contactId } = req.body;
    if (!to || !subject || !body || !contactId) {
      return res.status(400).json({ message: 'Faltan campos requeridos: to, subject, body, contactId.' });
    }

    const mailOptions = { to, subject, body, contactId };
    await emailService.sendEmail(req.user.id, mailOptions);
    
    res.status(200).json({ message: 'Email enviado y registrado con éxito.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSentEmails = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 15;
    
    const result = await emailService.getSentEmailsByAccountId(req.user.id, { page, limit });
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching emails' });
  }
};

const getAllEmails = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 15;
    const searchTerm = req.query.search || '';

    const result = await emailService.getAllEmailsByAccountId(req.user.id, { page, limit, searchTerm });
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getEmailDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.query;
    const accountId = req.user.id;
    const email = await emailService.getEmailDetails(id, type, accountId);
    if (!email) {
      return res.status(404).json({ message: 'Email not found' });
    }
    res.json(email);
  } catch (error) {
    console.error('Error fetching email details:', error);
    res.status(500).json({ message: 'Error fetching email details' });
  }
};

module.exports = {
  sendMail,
  getSentEmails,
  getAllEmails,
  getEmailDetails,
}; 