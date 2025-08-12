const SentEmail = require('../models/SentEmail');

// Un píxel GIF transparente de 1x1 en formato base64.
const gifBuffer = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  'base64'
);

exports.trackOpen = async (req, res) => {
  try {
    const { emailId } = req.params;

    const email = await SentEmail.findById(emailId);

    if (email) {
      email.isOpened = true;
      email.openCount = (email.openCount || 0) + 1;
      if (!email.openedAt) {
        email.openedAt = new Date();
      }
      await email.save();
    }
  } catch (error) {
    // Si hay un error, no hacemos nada.
    // Es crucial que la petición del píxel no falle nunca para no mostrar una imagen rota.
    // Simplemente registramos el error en el servidor para depuración.
    console.error('Error al trackear apertura de email:', error);
  }

  // Siempre devolvemos el píxel GIF, incluso si hubo un error.
  res.set('Content-Type', 'image/gif');
  res.send(gifBuffer);
}; 