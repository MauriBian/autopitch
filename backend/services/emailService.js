const nodemailer = require('nodemailer');
const Account = require('../models/Account');
const SentEmail = require('../models/SentEmail');
const ReceivedEmail = require('../models/ReceivedEmail');
const Contact = require('../models/Contact');

const getAllEmailsByAccountId = async (accountId, { page = 1, limit = 15, searchTerm = '' }) => {
  const skip = (page - 1) * limit;

  let query = { accountId };

  if (searchTerm) {
    const searchRegex = new RegExp(searchTerm, 'i');
    const contacts = await Contact.find({
      accountId,
      $or: [
        { companyName: searchRegex },
        { contactName: searchRegex },
        { contactEmail: searchRegex },
      ],
    }).select('_id');

    const contactIds = contacts.map(c => c._id);

    query = {
      ...query,
      $or: [
        { subject: searchRegex },
        { to: searchRegex },
        { from: searchRegex },
        { contactId: { $in: contactIds } },
      ],
    };
  }

  const sentEmails = await SentEmail.find(query).populate('contactId', 'companyName contactEmail').lean();
  const receivedEmails = await ReceivedEmail.find(query).populate('contactId', 'companyName contactEmail').lean();

  const allEmails = [
    ...sentEmails.map(e => ({ ...e, type: 'sent', date: e.sentAt })),
    ...receivedEmails.map(e => ({ ...e, type: 'received', date: e.receivedAt })),
  ];

  allEmails.sort((a, b) => new Date(b.date) - new Date(a.date));

  const paginatedEmails = allEmails.slice(skip, skip + limit);

  // Mapeo final para asegurar la estructura de contacto
  const data = paginatedEmails.map(email => ({
    ...email,
    contact: email.contactId ? {
      companyName: email.contactId.companyName,
      contactEmail: email.contactId.contactEmail,
    } : {
      companyName: 'Desconocido',
      contactEmail: email.type === 'sent' ? email.to : email.from,
    }
  }));


  return {
    data,
    currentPage: parseInt(page, 10),
    totalPages: Math.ceil(allEmails.length / limit),
    totalEmails: allEmails.length,
  };
};


const getSentEmailsByAccountId = async (accountId, { page = 1, limit = 15 }) => {
  const skip = (page - 1) * limit;

  const query = { accountId };

  const totalEmails = await SentEmail.countDocuments(query);
  const emails = await SentEmail.find(query)
    .populate('contactId', 'contactName companyName')
    .sort({ sentAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return {
    emails,
    totalPages: Math.ceil(totalEmails / limit),
    currentPage: parseInt(page, 10),
  };
};

const sendEmail = async (userId, mailOptions) => {
  try {
    const account = await Account.findById(userId).select('+smtpPassword');
    if (!account || !account.smtpHost || !account.smtpPassword) {
      throw new Error('La configuración SMTP no está completa para esta cuenta.');
    }

    const transportOptions = {
      host: account.smtpHost,
      port: account.smtpPort,
      secure: account.smtpEncryption === 'ssl', // true for 465, false for other ports
      auth: {
        user: account.smtpUser,
        pass: account.smtpPassword,
      },
    };

    if (account.smtpEncryption === 'tls') {
      transportOptions.requireTLS = true;
    }

    const transporter = nodemailer.createTransport(transportOptions);

    const fromAddress = `"${account.senderName}" <${account.senderEmail}>`;

    const sentEmailLog = new SentEmail({
      accountId: userId,
      contactId: mailOptions.contactId,
      to: mailOptions.to,
      from: fromAddress,
      subject: mailOptions.subject,
      body: mailOptions.body,
      messageId: null
    });
    await sentEmailLog.save();

    const apiUrl = process.env.API_URL || `http://localhost:${process.env.PORT || 5001}`;
    const trackingPixel = `<img src="${apiUrl}/api/track/open/${sentEmailLog._id}" width="1" height="1" alt="" style="display:none;"/>`;
    
    const bodyWithTracking = mailOptions.body + trackingPixel;

    const finalMailOptions = {
      from: fromAddress,
      to: mailOptions.to,
      subject: mailOptions.subject,
      html: bodyWithTracking,
    };
    
    // Paso 4: Enviar el email.
    const info = await transporter.sendMail(finalMailOptions);
    console.log('Message sent: %s', info.messageId);

    // Paso 5: Actualizar el registro con el messageId.
    sentEmailLog.messageId = info.messageId;
    await sentEmailLog.save();
    
    return info;

  } catch (error) {
    console.error("Error al enviar email con Nodemailer:", error);
    throw new Error('Falló el envío del correo. Revisa tu configuración SMTP.');
  }
};

const sendCampaign = async (userId, campaignData) => {
  try {
    const { contactIds, templateId, stageId } = campaignData;
    
    const account = await Account.findById(userId).select('+smtpPassword');
    if (!account || !account.smtpHost || !account.smtpPassword) {
      throw new Error('La configuración SMTP no está completa para esta cuenta.');
    }

    const Template = require('../models/Template');
    const template = await Template.findById(templateId);
    if (!template) {
      throw new Error('Plantilla no encontrada.');
    }

    const Contact = require('../models/Contact');
    const contacts = await Contact.find({ 
      _id: { $in: contactIds },
      accountId: userId 
    });
    
    if (contacts.length === 0) {
      throw new Error('No se encontraron contactos válidos para enviar.');
    }

    const transportOptions = {
      host: account.smtpHost,
      port: account.smtpPort,
      secure: account.smtpEncryption === 'ssl',
      auth: {
        user: account.smtpUser,
        pass: account.smtpPassword,
      },
    };

    if (account.smtpEncryption === 'tls') {
      transportOptions.requireTLS = true;
    }

    const transporter = nodemailer.createTransport(transportOptions);
    const fromAddress = `"${account.senderName}" <${account.senderEmail}>`;
    const apiUrl = process.env.API_URL || `http://localhost:${process.env.PORT || 5001}`;

    const contactService = require('./contactService');

    const results = {
      total: contacts.length,
      sent: 0,
      failed: 0,
      errors: []
    };

    for (const contact of contacts) {
      try {
        const senderInfo = {
          name: account.senderName,
          email: account.senderEmail,
          company: account.companyName || 'Sinergia Innovación'
        };

        let personalizedBody = template.body;
        let finalSubject = template.subject;

        try {
          const personalizedContact = await contactService.generateEmailTemplate(
            contact._id, 
            template.subject, 
            senderInfo
          );

          const personalizedSubject = await contactService.generateSubject(contact._id);

          personalizedBody = personalizedContact.emailTemplate || template.body;
          finalSubject = personalizedSubject || template.subject;
        } catch (personalizationError) {
          console.warn(`Error personalizando email para ${contact.contactEmail}:`, personalizationError.message);
        }

        const sentEmailLog = new SentEmail({
          accountId: userId,
          contactId: contact._id,
          to: contact.contactEmail,
          from: fromAddress,
          subject: finalSubject,
          body: personalizedBody,
          messageId: null,
          campaignId: campaignData.campaignId || null,
          stageId: stageId
        });
        await sentEmailLog.save();

        const trackingPixel = `<img src="${apiUrl}/api/track/open/${sentEmailLog._id}" width="1" height="1" alt="" style="display:none;"/>`;
        const bodyWithTracking = personalizedBody + trackingPixel;

        const mailOptions = {
          from: fromAddress,
          to: contact.contactEmail,
          subject: finalSubject,
          html: bodyWithTracking,
        };

        const info = await transporter.sendMail(mailOptions);
        
        sentEmailLog.messageId = info.messageId;
        await sentEmailLog.save();

        results.sent++;
        console.log(`Email personalizado enviado a ${contact.contactEmail}: ${info.messageId}`);

      } catch (error) {
        results.failed++;
        results.errors.push({
          contact: contact.contactEmail,
          error: error.message
        });
        console.error(`Error enviando email personalizado a ${contact.contactEmail}:`, error.message);
      }
    }

    return results;

  } catch (error) {
    console.error("Error al enviar campaña:", error);
    throw new Error(`Error al enviar la campaña: ${error.message}`);
  }
};

const getEmailDetails = async (emailId, type, accountId) => {
  let email;
  if (type === 'sent') {
    email = await SentEmail.findOne({ _id: emailId }).lean();
  } else if (type === 'received') {
    email = await ReceivedEmail.findOne({ _id: emailId }).lean();
  } else {
    throw new Error('Invalid email type specified');
  }
  return email;
};


module.exports = {
  sendEmail,
  getSentEmailsByAccountId,
  getAllEmailsByAccountId,
  getEmailDetails,
  sendCampaign,
}; 