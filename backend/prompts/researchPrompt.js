const generateResearchPrompt = ({ companyName, productDescription, webContent, jinaSearchResults }) => {
  return `
    Actúa como un experto analista de ventas B2B. A continuación, te proporciono información sobre la empresa "${companyName}".
    Mi producto es un software de ${productDescription}.

    Contenido de la página de inicio de la empresa:
    ---
    ${webContent}
    ---

    Resultados de una búsqueda en internet sobre la empresa (realizada con Jina AI):
    ---
    ${jinaSearchResults}
    ---


    Tu tarea es analizar TODA la información y generar un objeto JSON.
    Las claves de este objeto deben ser los títulos de los diferentes puntos de análisis que consideres relevantes para una estrategia de ventas (por ejemplo: "Análisis del Negocio", "Posibles Necesidades", "Estatus Legal").
    Los valores deben ser strings de texto que contengan el análisis detallado para cada punto.

    No uses una estructura de claves predefinida, siéntete libre de crear las que consideres necesarias para entregar el mejor análisis posible. El resultado debe ser únicamente el objeto JSON, sin texto introductorio ni final.
  `;
};

module.exports = { generateResearchPrompt }; 