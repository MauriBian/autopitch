const mongoose = require('mongoose');

const stageSchema = new mongoose.Schema({
  accountId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  color: {
    type: String,
    default: '#cccccc', // Un color gris por defecto
  },
  order: {
    type: Number,
    required: true,
  },
}, {
  timestamps: true,
});

// Índice para asegurar que el orden sea único por cuenta
stageSchema.index({ accountId: 1, order: 1 }, { unique: true });
// Índice para asegurar que el nombre sea único por cuenta
stageSchema.index({ accountId: 1, name: 1 }, { unique: true });

const Stage = mongoose.model('Stage', stageSchema);

module.exports = Stage; 