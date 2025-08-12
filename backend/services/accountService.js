const Account = require('../models/Account');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Stage = require('../models/Stage');

const createDefaultStages = async (accountId) => {
  const defaultStages = [
    { name: 'Por Contactar', color: '#60A5FA', order: 0 },
    { name: 'Contactado', color: '#A78BFA', order: 1 },
    { name: 'Interesado', color: '#FBBF24', order: 2 },
    { name: 'No Interesado', color: '#F87171', order: 3 },
    { name: 'Reunión Agendada', color: '#34D399', order: 4 },
  ];

  const stagesToCreate = defaultStages.map(stage => ({ ...stage, accountId }));
  await Stage.insertMany(stagesToCreate);
};

const createAccount = async (accountData) => {
  const { email, password } = accountData;
  const existingAccount = await Account.findOne({ email });
  if (existingAccount) {
    throw new Error('Ya existe una cuenta con este correo electrónico.');
  }

  const account = new Account({ email, password });
  await account.save();

  await createDefaultStages(account._id);

  const token = jwt.sign({ id: account._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  return { token, accountId: account._id };
};

const login = async (data) => {
  const account = await Account.findOne({ email: data.email });
  if (!account) {
    throw new Error('Account not found');
  }

  const isMatch = await bcrypt.compare(data.password, account.password);
  if (!isMatch) {
    throw new Error('Invalid password');
  }

  const accessToken = jwt.sign({ id: account._id }, process.env.JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ id: account._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

  account.refreshToken = refreshToken;
  await account.save();

  return { accessToken, refreshToken };
};

const getAccountById = async (id) => {
  const account = await Account.findById(id).select('-password +smtpPassword +imapPassword');
  if (!account) {
    throw new Error('Account not found');
  }
  return account;
};

const updateAccountConfig = async (id, data) => {
  const account = await Account.findById(id);
  if (!account) {
    throw new Error('Account not found');
  }

  const fieldsToUpdate = [
    'companyName', 'companyLogo', 'companyWebsite', 'companyDescription',
    'productName', 'productFeatures', 'productBenefits',
    'productUsp', 'communicationTone', 'targetAudience', 'brandColor',
    'senderName', 'senderEmail', 'smtpHost', 'smtpPort', 
    'smtpUser', 'smtpPassword', 'smtpEncryption',
    'imapHost', 'imapPort', 'imapUser', 'imapPassword', 'imapTls'
  ];

  fieldsToUpdate.forEach(field => {
    // Especial para contraseñas: no actualizar si vienen vacías
    if ((field === 'smtpPassword' || field === 'imapPassword') && !data[field]) {
      return;
    }
    if (data[field] !== undefined) {
      if (field === 'imapTls') {
        account[field] = data[field] === 'true' || data[field] === true;
      } else {
        account[field] = data[field];
      }
    }
  });

  account.isConfigured = true;
  await account.save();
  return account;
};

const refreshToken = async (token) => {
  const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  
  const account = await Account.findOne({ _id: decoded.id, refreshToken: token });
  if (!account) throw new Error('Forbidden');

  const accessToken = jwt.sign({ id: account._id }, process.env.JWT_SECRET, { expiresIn: '15m' });
  return accessToken;
};

const logout = async (token) => {
  const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  if (decoded) {
    await Account.updateOne({ _id: decoded.id, refreshToken: token }, { $set: { refreshToken: null } });
  }
  return;
};


module.exports = {
  createAccount,
  login,
  getAccountById,
  updateAccountConfig,
  refreshToken,
  logout,
}; 