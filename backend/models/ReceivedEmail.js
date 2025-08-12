const mongoose = require('mongoose');

const receivedEmailSchema = new mongoose.Schema({
  accountId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Account', 
    required: true,
    index: true 
  },
  contactId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Contact', 
    required: true,
    index: true
  },
  messageId: { 
    type: String, 
    unique: true, 
    required: true 
  },
  subject: String,
  from: String,
  body: String,
  receivedAt: Date,
  isProcessed: { 
    type: Boolean, 
    default: false,
    index: true
  },
  classification: { 
    type: String, 
    enum: ['interesado', 'no_interesado', 'pedir_info', 'referido', 'fuera_de_oficina', 'otro', null],
    default: null
  },
  sentiment: { 
    type: String, 
    enum: ['positivo', 'neutro', 'negativo', null],
    default: null
  },
  summary: String,
  suggestedAction: String,
}, { 
  timestamps: true 
});

const ReceivedEmail = mongoose.model('ReceivedEmail', receivedEmailSchema);

module.exports = ReceivedEmail; 