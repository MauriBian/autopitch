const Contact = require('../models/Contact');
const axios = require('axios');
const OpenAI = require('openai');
const { generateResearchPrompt } = require('../prompts/researchPrompt');
const { generateEmailPrompt } = require('../prompts/emailGenerationPrompt');
const SentEmail = require('../models/SentEmail');
const Stage = require('../models/Stage');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});



async function searchJina(query) {
  const jinaApiKey = process.env.JINA_KEY;
  const url = `https://s.jina.ai/${encodeURIComponent(query)}`;
  try {
    const response = await axios.get(url, {
      headers: { 'Authorization': `Bearer ${jinaApiKey}` }
    });
    return response.data;
  } catch (error) {
    console.error("Error durante la búsqueda con Jina:", error.response ? error.response.data : error.message);
    return `Hubo un error al realizar la búsqueda en internet sobre "${query}".`;
  }
}

const createContact = async (accountId, data) => {
  const firstStage = await Stage.findOne({ accountId }).sort({ order: 1 });
  if (!firstStage) {
    throw new Error('No se encontraron etapas para esta cuenta. No se puede crear el contacto.');
  }

  const newContact = new Contact({
    accountId,
    companyName: data.company.name,
    companyWebsite: data.company.website,
    companyIndustry: data.company.industry,
    contactName: data.contact.name,
    contactEmail: data.contact.email,
    contactRole: data.contact.role,
    notes: data.notes,
    status: firstStage._id, // Asignar la primera etapa por defecto
  });
  await newContact.save();
  return newContact;
};

const getContactsByAccountId = async (accountId, { page = 1, limit = 10, searchTerm = '' }) => {
  const skip = (page - 1) * limit;
  
  const query = { accountId };
  if (searchTerm) {
    const regex = new RegExp(searchTerm, 'i');
    query.$or = [
      { companyName: regex },
      { contactName: regex },
      { contactEmail: regex },
    ];
  }

  const totalContacts = await Contact.countDocuments(query);
  const contacts = await Contact.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  return {
    contacts,
    totalPages: Math.ceil(totalContacts / limit),
    currentPage: parseInt(page, 10),
  };
};

const getContactById = async (contactId, accountId) => {
  const contact = await Contact.findOne({ _id: contactId, accountId }).lean();
  if (!contact) {
    throw new Error('Contacto no encontrado o no pertenece a esta cuenta.');
  }

  const sentEmails = await SentEmail.find({ contactId: contactId, accountId: accountId })
    .sort({ sentAt: -1 })
    .limit(20)
    .lean();

  const ReceivedEmail = require('../models/ReceivedEmail');
  const receivedEmails = await ReceivedEmail.find({ contactId: contactId, accountId: accountId })
    .sort({ receivedAt: -1 })
    .limit(20)
    .lean();
  
  const activityHistory = [
    ...sentEmails.map(e => ({ ...e, type: 'sent', date: e.sentAt })),
    ...receivedEmails.map(e => ({ ...e, type: 'received', date: e.receivedAt })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));


  return { ...contact, sentEmails, receivedEmails, activityHistory };
};

const researchContact = async (contactId) => {
  const contact = await Contact.findById(contactId);
  if (!contact || !contact.companyWebsite) {
    throw new Error('Contacto no encontrado o sin sitio web.');
  }

  try {
    const jinaApiKey = process.env.JINA_KEY;
    
    // 1. Ejecutar todas las búsquedas en paralelo
    const [
      webContent,
      jinaSearchResults,
    ] = await Promise.all([
      axios.get(`https://r.jina.ai/${contact.companyWebsite}`, { headers: { 'Authorization': `Bearer ${jinaApiKey}` } }).then(res => res.data),
      searchJina(`Información y noticias sobre la empresa ${contact.companyName}`),
    ]);

    const prompt = generateResearchPrompt({
      companyName: contact.companyName,
      productDescription: "automatización de marketing y ventas",
      webContent: webContent.slice(0, 6000),
      jinaSearchResults: jinaSearchResults,
    });

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });
    
    const researchResult = JSON.parse(response.choices[0].message.content);

    contact.research = researchResult;
    await contact.save();
    return contact;

  } catch (error) {
    console.error("Error durante la investigación:", error);
    // Si la investigación falla, se puede guardar el error o simplemente lanzar una excepción.
    throw new Error('Falló la investigación IA.');
  }
};

const generateEmailTemplate = async (contactId, subject, senderInfo) => {
  const contact = await Contact.findById(contactId).populate('accountId');
  if (!contact || !contact.accountId) {
    throw new Error('Contacto o cuenta asociada no encontrados.');
  }

  const account = contact.accountId;

  try {
    const prompt = generateEmailPrompt({
      contact,
      account,
      senderInfo,
      subject,
    });

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
    });

    const emailHtml = response.choices[0].message.content
      .replace(/```html/g, '')
      .replace(/```/g, '')
      .trim();

    contact.emailTemplate = emailHtml;
    await contact.save();
    return contact;

  } catch (error) {
    console.error("Error durante la generación de email:", error);
    throw new Error('Falló la generación de email con IA.');
  }
};

const perfectEmail = async (contactId, emailBody, prompt) => {
  const contact = await Contact.findById(contactId).populate('accountId');
  if (!contact || !contact.accountId) {
    throw new Error('Contacto o cuenta asociada no encontrados.');
  }

  const systemPrompt = `Sos un asistente experto en copywriting y ventas B2B. Tu tarea es modificar un borrador de email en formato HTML.
El usuario te dará un borrador de email en HTML y una instrucción. Debes devolver únicamente el código HTML modificado, sin explicaciones ni nada más.
Mantené la estructura general del HTML y solo aplicá los cambios solicitados en la instrucción. No alteres el DOCTYPE ni las etiquetas <html>, <head> o <body> a menos que sea estrictamente necesario por la instrucción.

- **Email HTML Original:** el HTML que el usuario ya escribió.
- **Instrucción:** el cambio que el usuario quiere aplicar.

Tu única salida debe ser el código HTML perfeccionado.`;

  const userPrompt = `Acá está el email original y la instrucción para modificarlo.

**Instrucción:**
${prompt}

---

**Email HTML Original:**
\`\`\`html
${emailBody}
\`\`\`

Por favor, devolveme únicamente el código HTML modificado.`;
  
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
    });
    
    const perfectedHtml = response.choices[0].message.content
      .replace(/```html/g, '')
      .replace(/```/g, '')
      .trim();
      
    contact.emailTemplate = perfectedHtml;
    await contact.save();
      
    return perfectedHtml;

  } catch (error) {
    console.error("Error durante el perfeccionamiento de email:", error);
    throw new Error('Falló el perfeccionamiento de email con IA.');
  }
};

const generateSubject = async (contactId) => {
  const contact = await Contact.findById(contactId).populate('accountId');
  if (!contact || !contact.accountId) {
    throw new Error('Contacto o cuenta asociada no encontrados.');
  }

  const account = contact.accountId;
  
  const prompt = `Sos un experto en copywriting para ventas B2B. Tu objetivo es crear un asunto de email corto, atractivo y personalizado.

**Información del destinatario:**
- Empresa: ${contact.companyName}
- Industria: ${contact.companyIndustry}
- Contacto: ${contact.contactName || 'Responsable de área'}
- Cargo: ${contact.contactRole || ''}
- Investigación sobre la empresa: ${JSON.stringify(contact.research, null, 2)}

**Información del remitente (mi empresa):**
- Mi empresa: ${account.companyName}
- Mi producto: ${account.productName}
- Descripción del producto: ${account.productFeatures.join(', ')}
- Beneficios clave: ${account.productBenefits.join(', ')}

**Tu tarea:**
Genera 3 opciones de asuntos de email. Los asuntos deben ser:
- Cortos (idealmente menos de 7 palabras).
- Personalizados para el destinatario.
- Intrigantes, que generen curiosidad.
- No deben sonar a spam ni ser demasiado genéricos como "Propuesta" o "Reunión".

Devolve únicamente un array JSON con las 3 opciones, así:
["Asunto 1", "Asunto 2", "Asunto 3"]`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const responseData = JSON.parse(response.choices[0].message.content);
    // Hacemos el código robusto para encontrar el array, sin importar la clave que use la IA.
    const subjects = Array.isArray(responseData) ? responseData : responseData[Object.keys(responseData)[0]];
    
    if (!Array.isArray(subjects) || subjects.length === 0) {
      console.error("La respuesta de la IA no contenía un array de asuntos válido:", responseData);
      throw new Error('La IA no devolvió sugerencias de asunto válidas.');
    }

    // Devolvemos una de las opciones al azar para dar variedad
    const randomSubject = subjects[Math.floor(Math.random() * subjects.length)];
    
    return randomSubject;

  } catch (error) {
    console.error("Error durante la generación de asunto:", error);
    throw new Error('Falló la generación de asunto con IA.');
  }
};

const deleteContact = async (contactId, accountId) => {
  const result = await Contact.findOneAndDelete({ _id: contactId, accountId });
  if (!result) {
    throw new Error('Contacto no encontrado o no autorizado para eliminar.');
  }
  return { message: 'Contacto eliminado con éxito.' };
};

const updateContact = async (contactId, data, accountId) => {
  const contact = await Contact.findOne({ _id: contactId, accountId: accountId });

  if (!contact) {
    throw new Error('Contacto no encontrado o no tienes permiso para editarlo.');
  }

  // Actualizar campos
  contact.companyName = data.companyName || contact.companyName;
  contact.companyWebsite = data.companyWebsite || contact.companyWebsite;
  contact.companyIndustry = data.companyIndustry || contact.companyIndustry;
  contact.contactName = data.contactName;
  contact.contactEmail = data.contactEmail;
  contact.contactRole = data.contactRole;
  contact.notes = data.notes;

  await contact.save();
  return contact;
};

const getContactsGroupedByStatus = async (accountId) => {
  try {
    // Migración: Asignar contactos sin etapa a la primera etapa
    const firstStage = await Stage.findOne({ accountId }).sort({ order: 1 });
    if (firstStage) {
      await Contact.updateMany(
        { accountId, status: null },
        { $set: { status: firstStage._id } }
      );
    }

    const stages = await Stage.find({ accountId }).sort({ order: 'asc' }).lean();
    const contacts = await Contact.find({ accountId }).populate('status').lean();
    
    const grouped = stages.reduce((acc, stage) => {
      acc[stage.name] = {
        ...stage,
        contacts: [],
      };
      return acc;
    }, {});

    contacts.forEach(contact => {
      if (contact.status && grouped[contact.status.name]) {
        grouped[contact.status.name].contacts.push(contact);
      }
    });

    return grouped;
  } catch (error) {
    throw new Error('Error al obtener contactos por estado: ' + error.message);
  }
};

const updateContactStatus = async (contactId, status, accountId) => {
  try {
    const contact = await Contact.findOneAndUpdate(
      { _id: contactId, accountId },
      { $set: { status } },
      { new: true }
    );
    if (!contact) {
      throw new Error('Contacto no encontrado o no pertenece a la cuenta.');
    }
    return contact;
  } catch (error) {
    throw new Error('Error al actualizar el estado del contacto: ' + error.message);
  }
};

module.exports = {
  createContact,
  getContactsByAccountId,
  getContactById,
  researchContact,
  generateEmailTemplate,
  perfectEmail,
  generateSubject,
  updateContact,
  deleteContact,
  getContactsGroupedByStatus,
  updateContactStatus,
}; 