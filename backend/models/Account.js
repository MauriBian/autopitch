const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  refreshToken: { type: String },

  isConfigured: { type: Boolean, default: false },

  companyName: { type: String, default: '' },
  companyLogo: { type: String, default: '' },
  companyWebsite: { type: String, default: '' },
  companyDescription: { type: String, default: '' },
  productName: { type: String, default: '' },
  productFeatures: { type: [String], default: [] },
  productBenefits: { type: [String], default: [] },
  productUsp: { type: String, default: '' },
  communicationTone: { type: String, default: 'Amigable y Cercano' },
  targetAudience: { type: String, default: '' },
  brandColor: { type: String, default: '#FDE047' },
  unlockedAchievements: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Achievement' }],

  // SMTP Settings
  senderName: { type: String, default: '' },
  senderEmail: { type: String, default: '' },
  smtpHost: { type: String, default: '' },
  smtpPort: { type: Number, default: 587 },
  smtpUser: { type: String, default: '' },
  smtpPassword: { type: String, default: '', select: false },
  smtpEncryption: { type: String, default: 'tls' },
  imapHost: { type: String, default: '' },
  imapPort: { type: Number, default: 993 },
  imapUser: { type: String, default: '' },
  imapPassword: { type: String, default: '', select: false },
  imapTls: { type: Boolean, default: true },
}, {
  timestamps: true,
});

accountSchema.pre('save', async function(next) {
  // ... existing code ...
});

const Account = mongoose.model('Account', accountSchema);

module.exports = Account; 