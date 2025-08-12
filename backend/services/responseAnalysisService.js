const OpenAI = require('openai');
const ReceivedEmail = require('../models/ReceivedEmail');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const getClassificationPrompt = (emailBody) => {
  return `Eres un asistente de ventas experto analizando respuestas a correos fríos. Tu objetivo es clasificar el siguiente email y extraer información clave. Responde únicamente con un objeto JSON válido con la siguiente estructura: {"classification": "...", "sentiment": "...", "summary": "...", "suggestedAction": "..."}.

Las clasificaciones posibles son:
- "interesado": El contacto muestra claro interés en el producto o en una reunión (ej: "¿Cuándo podemos hablar?", "Suena interesante").
- "pedir_info": El contacto pide más información, pero no se compromete (ej: "¿Me podés mandar precios?", "¿Tenés un folleto?").
- "referido": El contacto dice que no es la persona correcta y refiere a otra (ej: "No soy yo, pero hablá con Juan Perez en jperez@mail.com").
- "no_interesado": El contacto rechaza la propuesta explícitamente (ej: "No gracias", "Bórrame de tu lista").
- "fuera_de_oficina": Es una respuesta automática de 'Out of Office'.
- "otro": Cualquier otra cosa que no encaje en las anteriores.

El 'sentiment' puede ser "positivo", "neutro" o "negativo".
El 'summary' debe ser un resumen muy corto (1-2 frases) del contenido del mail.
La 'suggestedAction' es la siguiente acción recomendada para el vendedor. Si es un referido, la acción debe ser 'Crear nuevo contacto: [Nombre], [Email]'.

Aquí está el email a analizar:
\`\`\`
${emailBody}
\`\`\``;
};

const analyzeAndSave = async (email) => {
  if (!email || !email.body) {
    console.log(`[AnalysisService] Email inválido o sin cuerpo para analizar. ID: ${email?._id}`);
    return;
  }

  console.log(`[AnalysisService] Analizando email ID: ${email._id}`);
  const prompt = getClassificationPrompt(email.body);

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2,
      response_format: { type: "json_object" },
    });

    const resultText = response.choices[0].message.content;
    const resultJson = JSON.parse(resultText);

    email.classification = resultJson.classification;
    email.sentiment = resultJson.sentiment;
    email.summary = resultJson.summary;
    email.suggestedAction = resultJson.suggestedAction;
    email.isProcessed = true;

    await email.save();
    console.log(`[AnalysisService] Email ID: ${email._id} clasificado como: ${resultJson.classification}`);

  } catch (error) {
    console.error(`[AnalysisService] Error analizando el email ID: ${email._id}`, error);
  }
};

module.exports = {
  analyzeAndSave,
}; 