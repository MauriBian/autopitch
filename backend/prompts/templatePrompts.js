const getAIGenerationPrompt = (account, style) => {
  return `
    Basado en la siguiente información de la empresa y el estilo de email solicitado, generá un asunto (subject) y un cuerpo (body) en HTML para una plantilla de email.
    
    **Estilo de Email Solicitado:** ${style || 'General'}

    **Información de la Empresa:**
    - Nombre de la empresa: ${account.companyName || 'No especificado'}
    - Producto/servicio: ${account.productName || 'No especificado'}
    - Tono de comunicación: ${account.communicationTone || 'Amigable y Cercano'}
    - Color de Marca Principal: ${account.brandColor || '#4f46e5'}
    - URL del Logo de la Empresa: ${account.companyLogo || 'No especificado'}

    **Instrucciones de Diseño y Contenido:**
    1.  **Asunto (subject):** Creá un asunto atractivo y profesional que se alinee con el estilo "${style || 'General'}".
    2.  **Cuerpo (body):**
        - Generá un HTML completo, incluyendo \`<!DOCTYPE html>\`, \`<html>\`, \`<head>\`, y \`<body>\`.
        - **Estructura General:** Utilizá un contenedor principal con un ancho máximo de 600px y centrado, para asegurar la compatibilidad en la mayoría de los clientes de correo.
        - **Estilos (CSS):** ¡MUY IMPORTANTE! Usá **estilos en línea (inline CSS)** para todo. No uses etiquetas \`<style>\` en el \`<head>\`.
        - **Diseño Visual y Espaciado:** Creá un diseño limpio y moderno con buen uso del espacio en blanco. Usá \`padding\` y \`margin\` para separar los elementos y mejorar la legibilidad.
        - **Branding:**
            - Si se proporciona una URL del logo, incluílo en la cabecera del email, centrado y con un tamaño razonable (ej: \`max-width: 150px\`).
            - Incorporá el color de marca ("${account.brandColor || '#4f46e5'}") en el botón de call-to-action y en los enlaces (\`<a>\`).
        - **Tipografía:** Usá fuentes web-safe como Arial, Helvetica, sans-serif. Definí tamaños de fuente claros (ej: \`16px\` para párrafos, \`24px\` para el encabezado principal).
        - **Botón Call-to-Action (CTA):** El botón principal debe ser visualmente destacable. Estilizalo como un enlace (\`<a>\`) con \`padding\`, un \`background-color\` sólido (usando el color de marca), \`color\` de texto blanco, \`text-decoration: none;\`, y \`border-radius\`.
        - **Contenido y Tono:** El texto debe coincidir con el tono de la empresa y el propósito del estilo "${style || 'General'}". Utilizá las variables {{contact.name}}, {{contact.companyName}}, y {{sender.name}} donde sea apropiado.

    **Formato de Salida:**
    Respondé únicamente con un objeto JSON que contenga las claves "subject" y "body".
  `;
};

const getAIIterationPrompt = (account, { currentSubject, currentBody, userPrompt }) => {
  return `
    Un usuario quiere modificar una plantilla de email existente.
    
    **Información de la Empresa (para contexto):**
    - Tono de comunicación deseado: ${account.communicationTone || 'Amigable y Cercano'}
    - Color de Marca Principal: ${account.brandColor || '#4f46e5'}

    **Plantilla Actual:**
    - Asunto (Subject): "${currentSubject}"
    - Cuerpo (Body en HTML):
    \`\`\`html
    ${currentBody}
    \`\`\`

    **Instrucción del Usuario:**
    "${userPrompt}"

    **Tu Tarea:**
    Modificá el asunto y/o el cuerpo de la plantilla basándote en la instrucción del usuario. Mantené el formato HTML, las variables de personalización (como {{contact.name}}), y los principios de buen diseño para email:
    - **Estilos en línea (inline CSS)** para todo.
    - Buen uso del espacio en blanco (padding/margin).
    - El color de marca ("${account.brandColor || '#4f46e5'}") en elementos clave.

    **Formato de Salida:**
    Respondé únicamente con un objeto JSON que contenga las claves "subject" y "body" con el contenido actualizado. Si solo modificás uno, devolvé el otro sin cambios.
  `;
};

module.exports = {
  getAIGenerationPrompt,
  getAIIterationPrompt,
}; 