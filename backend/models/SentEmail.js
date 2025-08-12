const mongoose = require('mongoose');
const { Schema } = mongoose;

const sentEmailSchema = new Schema({
  accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  contactId: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
  to: { type: String, required: true },
  from: { type: String, required: true },
  subject: { type: String, required: true },
  body: { type: String, required: true },
  sentAt: { type: Date, default: Date.now },
  isOpened: { type: Boolean, default: false },
  openedAt: { type: Date },
  openCount: { type: Number, default: 0 },

  messageId: {
    type: String,
  },
  campaignId: {
    type: String,
    default: null
  },
  stageId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Stage',
    default: null
  }
}, {
  timestamps: true,
});

const SentEmail = mongoose.model('SentEmail', sentEmailSchema);

module.exports = SentEmail; 