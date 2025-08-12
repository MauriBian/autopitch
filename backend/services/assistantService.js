const OpenAI = require('openai');
const Account = require('../models/Account');
const Contact = require('../models/Contact');
const SentEmail = require('../models/SentEmail');
const { getSystemPrompt } = require('../prompts/assistantPrompts');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const generateResponse = async (userId, query, context = {}) => {
  try {
    const [account, contacts, sentEmails] = await Promise.all([
      Account.findById(userId).lean(),
      Contact.find({ accountId: userId }).lean(),
      SentEmail.find({ accountId: userId }).populate('contactId', 'companyName').sort({ sentAt: -1 }).limit(50).lean(),
    ]);

    if (!account) {
      throw new Error('Cuenta de usuario no encontrada.');
    }

    let selectedContact = null;
    let navigationContext = 'El usuario no está en una página específica.';
    if (context.route) {
      navigationContext = `El usuario está en la página "${context.route.name}" (ruta: ${context.route.path}).`;
      
      if (context.route.name && context.route.name.toLowerCase() === 'campañas' && context.route.selectedContactId) {
        selectedContact = await Contact.findById(context.route.selectedContactId).lean();
        if (selectedContact) {
          navigationContext += `\nActualmente está viendo los detalles del contacto: ${selectedContact.contactName || 'N/A'} de la empresa ${selectedContact.companyName}.`;
        }
      }
    }

    // Formatear métricas del dashboard si existen
    let dashboardMetricsSummary = "No hay métricas del dashboard disponibles.";
    if (context.dashboardStats) {
      const stats = context.dashboardStats;
      dashboardMetricsSummary = `
- **Métricas Clave:**
  - Contactos Totales: ${stats.contactCount || 0}
  - Mails Enviados: ${stats.sentEmailCount || 0}
  - Tasa de Apertura: ${stats.openRate ? stats.openRate.toFixed(1) + '%' : 'N/A'}
  - Tasa de Contacto (Conversión): ${stats.conversionRate ? stats.conversionRate.toFixed(1) + '%' : 'N/A'}
- **Actividad Reciente (Últimos 7 días):**
  - Nuevos Contactos: ${stats.newContacts || 0}
      `.trim();
    }

    // 3. Formatear el historial de conversación
    let conversationHistoryText = "No hay historial previo en esta sesión.";
    if (context.conversationHistory && context.conversationHistory.length > 0) {
      conversationHistoryText = context.conversationHistory
        .map(msg => `${msg.sender === 'user' ? 'Usuario' : 'Asistente'}: ${msg.content}`)
        .join('\n');
    }

    // 4. Formatear la información para el prompt
    const contactsSummary = contacts.map(c => `- ${c.contactName || 'N/A'} en ${c.companyName} (${c.companyIndustry || 'N/A'})`).join('\n');
    const emailsSummary = sentEmails.map(e => `- Asunto: "${e.subject}" para ${e.contactId ? e.contactId.companyName : e.to}`).join('\n');
    const accountSummary = `
      - Nombre de mi empresa: ${account.companyName || 'No definido'}
      - Mi producto/servicio: ${account.productName || 'No definido'}
      - Características: ${(account.productFeatures || []).join(', ')}
      - Beneficios: ${(account.productBenefits || []).join(', ')}
    `;

    // 5. Construir el prompt para la IA
    const systemPrompt = getSystemPrompt({ selectedContact });
    
    const userPrompt = `Aquí está mi contexto:

### Mi Perfil de Venta
${accountSummary}

### Mis Métricas de Venta
${dashboardMetricsSummary}

### Contexto de Navegación Actual
${navigationContext}

### Historial de la Conversación Actual
${conversationHistoryText}

### Mis Contactos (${contacts.length})
${contactsSummary.substring(0, 2500)}

### Mis Últimos Emails Enviados (${sentEmails.length})
${emailsSummary.substring(0, 2500)}

---

Mi consulta:
**${query}**

Recordá responder SIEMPRE con el formato JSON especificado.`;
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.5,
      max_tokens: 600,
    });

    return response.choices[0].message.content;

  } catch (error) {
    console.error("Error al generar respuesta del asistente:", error);
    // Devolver un JSON de error para que el frontend no se rompa
    return JSON.stringify({
      response: [{
        type: 'text',
        content: 'Hubo un error al conectar con la IA. Por favor, intentá de nuevo más tarde.'
      }]
    });
  }
};

module.exports = {
  generateResponse,
}; 