const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  companyName: { type: String, required: true },
  companyWebsite: { type: String },
  companyIndustry: { type: String },
  contactName: { type: String, default: '' },
  contactEmail: { type: String, default: '' },
  contactRole: { type: String, default: '' },
  contactNotes: { type: String },
  status: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Stage',
  },
  activityHistory: [{
    type: {
      type: String,
      enum: ['Llamada', 'Correo Electrónico', 'Reunión', 'Tarea', 'Otro'],
      required: true,
    },
    details: { type: String, required: true },
    date: { type: Date, default: Date.now },
  }],
  research: { type: Object, default: null },
  emailTemplate: { type: String, default: null },
}, {
  timestamps: true,
});

const Contact = mongoose.model('Contact', contactSchema);

module.exports = Contact; 