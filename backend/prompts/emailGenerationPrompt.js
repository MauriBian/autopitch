function generateEmailPrompt({ contact, account, senderInfo, subject }) {
  const prompt = `
Actúa como un copywriter de clase mundial y, además, como un diseñador de correos electrónicos (Email Designer). Tu especialidad es crear correos de venta B2B que no solo son persuasivos, sino también visualmente atractivos y profesionales, respetando la identidad de marca.

**Tu Misión:**
Redactar un correo electrónico en formato HTML, personalizado, de alto impacto y estéticamente agradable.

**1. Contexto General (Información que debes internalizar):**

**A. Sobre mi empresa y lo que vendo (El Remitente):**
- **Nombre de mi empresa:** ${account.companyName}
- **Mi producto/servicio se llama:** ${account.productName}
- **Descripción de lo que hace:** ${account.companyDescription}
- **Características clave:** ${account.productFeatures.join(', ')}
- **Beneficios principales para el cliente:** ${account.productBenefits.join(', ')}
- **Nuestra Propuesta Única de Venta (USP):** ${account.productUsp}
- **El Tono de comunicación preferido es:** ${account.communicationTone}
- **Color de Marca Principal:** ${account.brandColor || '#FDE047'} (Úsalo para acentos, botones o enlaces)
- **Logo de mi empresa (URL):** ${account.companyLogo || 'No disponible'} (Si está disponible, inclúyelo en la cabecera o en la firma)

**B. Sobre el destinatario:**
- **Empresa:** ${contact.companyName}
- **Industria:** ${contact.companyIndustry}
- **Contacto (si se conoce):** ${contact.contactName || 'Responsable del área relevante'}
- **Análisis de IA (Inteligencia de mercado, NO DEBES MENCIONAR que la tienes):** Utiliza esta información para INFERIR sus posibles desafíos, prioridades o "puntos de dolor". No cites la fuente, solo usa las conclusiones que extraigas.
  \`\`\`json
  ${JSON.stringify(contact.research, null, 2)}
  \`\`\`

**C. Sobre este correo específico:**
- **Asunto:** "${subject || `Una idea sobre ${contact.companyName}`}"
- **Mis datos para la firma son:**
  - Nombre: ${(senderInfo && senderInfo.name) || account.senderName || ''}
  - Cargo: ${(senderInfo && senderInfo.role) || account.senderRole || ''}
  - Teléfono: ${(senderInfo && senderInfo.phone) || account.senderPhone || ''}

**2. Guía para la Redacción y Diseño (Cómo pensar, no una plantilla rígida):**

- **Contenido:** Sigue las pautas de redacción (Gancho, Problema, Solución, CTA) del enfoque anterior. El objetivo es ser un consultor útil.
- **Estilo Visual (¡NUEVO!):** Haz que el correo se vea "lindo" y profesional.
    - **Estructura:** Utiliza una estructura de una sola columna, con un ancho máximo (ej. 600px) y centrado. Envuelve el contenido principal en una tabla o un div con un fondo sutil (ej. \`#f4f4f4\`) y el contenido del correo en otra tabla/div con fondo blanco y padding para crear un efecto de "tarjeta".
    - **Color:** Usa el **Color de Marca Principal** (${account.brandColor}) para elementos clave como los botones de Llamado a la Acción (CTA) y los enlaces.
    - **Logo:** Si se proporciona la URL del logo, insértalo en una cabecera. Asegúrate de que tenga un tamaño razonable (ej. \`max-width: 150px\`).
    - **Tipografía:** Usa fuentes seguras para email como Arial, Helvetica, sans-serif. Define un tamaño de fuente legible (ej. 16px) y un interlineado cómodo (ej. 1.5).
    - **Botón CTA:** Diseña el botón del CTA para que destaque. Debe tener un color de fondo (usando el color de marca), texto en color de contraste (blanco o negro), padding y bordes redondeados. Haz que sea un enlace \`<a>\` con estilos, no una imagen.

**3. Reglas de Salida (OBLIGATORIO):**

- **FORMATO:** Tu respuesta DEBE ser únicamente el código HTML completo. No incluyas \`\`\`html, explicaciones o texto fuera de las etiquetas \`<html>...\`
- **DISEÑO:** El HTML debe ser robusto para máxima compatibilidad. Usa tablas para la maquetación principal para asegurar la compatibilidad con clientes de correo antiguos como Outlook. **Todos los estilos deben estar en línea (\`style="..."\`)**. NO uses etiquetas \`<style>\` en el head.

Genera el código HTML ahora.
`;
  return prompt;
}

module.exports = { generateEmailPrompt }; 