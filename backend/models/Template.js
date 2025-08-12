const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'El nombre de la plantilla es obligatorio.'],
    trim: true,
  },
  subject: {
    type: String,
    required: [true, 'El asunto de la plantilla es obligatorio.'],
    trim: true,
  },
  body: {
    type: String,
    required: [true, 'El cuerpo de la plantilla es obligatorio.'],
  },
  style: {
    type: String,
    default: 'General',
  },
  accountId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: true,
    index: true,
  },
  isArchived: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

const Template = mongoose.model('Template', templateSchema);

module.exports = Template; 