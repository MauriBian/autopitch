const mongoose = require('mongoose');
const { Schema } = mongoose;

const achievementSchema = new Schema({
  key: { 
    type: String, 
    required: true, 
    unique: true 
  },
  name: { 
    type: String, 
    required: true 
  },
  description: { 
    type: String, 
    required: true 
  },
  icon: { 
    type: String, 
    required: true 
  },
});

// Seed de logros iniciales
achievementSchema.statics.seedAchievements = async function() {
  const count = await this.countDocuments();
  if (count === 0) {
    const achievements = [
      { key: 'first_email', name: 'Rompiendo el Hielo', description: 'Enviaste tu primer correo.', icon: 'send' },
      { key: 'ten_emails', name: 'Comunicador Serial', description: 'Enviaste 10 correos.', icon: 'mail-plus' },
      { key: 'fifty_emails', name: 'Lluvia de Correos', description: 'Enviaste 50 correos.', icon: 'mails' },
      { key: 'hundred_emails', name: 'Cartero incansable', description: 'Enviaste 100 correos.', icon: 'mail-bulk' },
      { key: 'first_open', name: '¡Te han leído!', description: 'Lograste tu primera apertura.', icon: 'mail-open' },
      { key: 'ten_opens', name: 'Curiosidad Despertada', description: 'Lograste 10 aperturas.', icon: 'eye' },
      { key: 'fifty_opens', name: 'Maestro del Asunto', description: 'Lograste 50 aperturas.', icon: 'flare' },
      { key: 'high_open_rate', name: 'Maestro de la Persuasión', description: 'Alcanzaste una tasa de apertura del 50%.', icon: 'trending-up' },
      { key: 'first_contact', name: 'Primer Paso', description: 'Agregaste tu primer contacto.', icon: 'user-plus' },
      { key: 'ten_contacts', name: 'Ampliando Horizontes', description: 'Agregaste 10 contactos.', icon: 'users' },
      { key: 'fifty_contacts', name: 'Conector de Personas', description: 'Agregaste 50 contactos.', icon: 'address-book' },
    ];
    await this.insertMany(achievements);
    console.log('Logros iniciales creados.');
  }
};


const Achievement = mongoose.model('Achievement', achievementSchema);

module.exports = Achievement; 