const accountService = require('../services/accountService');

const register = async (req, res) => {
  try {
    await accountService.register(req.body);
    res.status(201).json({ message: 'Account created successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { accessToken, refreshToken } = await accountService.login(req.body);
    
    res.cookie('jwt', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 
    });

    res.json({ token: accessToken });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getAccountConfig = async (req, res) => {
  try {
    const account = await accountService.getAccountById(req.user.id);
    const config = {
      companyName: account.companyName,
      companyLogo: account.companyLogo,
      companyWebsite: account.companyWebsite,
      companyDescription: account.companyDescription,
      productName: account.productName,
      productFeatures: account.productFeatures,
      productBenefits: account.productBenefits,
      productUsp: account.productUsp,
      communicationTone: account.communicationTone,
      targetAudience: account.targetAudience,
      brandColor: account.brandColor,
      senderName: account.senderName,
      senderEmail: account.senderEmail,
      smtpHost: account.smtpHost,
      smtpPort: account.smtpPort,
      smtpUser: account.smtpUser,
      smtpEncryption: account.smtpEncryption,
      smtpPassword: account.smtpPassword,
      imapHost: account.imapHost,
      imapPort: account.imapPort,
      imapUser: account.imapUser,
      imapPassword: account.imapPassword,
      imapTls: account.imapTls,
    };
    res.json({ config, isConfigured: account.isConfigured });
  } catch (error) {
    res.status(404).json({ message: 'Account not found' });
  }
};

const updateAccountConfig = async (req, res) => {
  try {
    const configData = { ...req.body };

    if (req.file) {
      configData.companyLogo = req.file.location;
    }

    if (configData.productFeatures && typeof configData.productFeatures === 'string') {
      configData.productFeatures = JSON.parse(configData.productFeatures);
    }
    if (configData.productBenefits && typeof configData.productBenefits === 'string') {
      configData.productBenefits = JSON.parse(configData.productBenefits);
    }

    const updatedAccount = await accountService.updateAccountConfig(req.user.id, configData);
    const config = {
      companyName: updatedAccount.companyName,
      companyLogo: updatedAccount.companyLogo,
      companyWebsite: updatedAccount.companyWebsite,
      companyDescription: updatedAccount.companyDescription,
      productName: updatedAccount.productName,
      productFeatures: updatedAccount.productFeatures,
      productBenefits: updatedAccount.productBenefits,
      productUsp: updatedAccount.productUsp,
      communicationTone: updatedAccount.communicationTone,
      targetAudience: updatedAccount.targetAudience,
      brandColor: updatedAccount.brandColor,
      // SMTP fields
      senderName: updatedAccount.senderName,
      senderEmail: updatedAccount.senderEmail,
      smtpHost: updatedAccount.smtpHost,
      smtpPort: updatedAccount.smtpPort,
      smtpUser: updatedAccount.smtpUser,
      smtpEncryption: updatedAccount.smtpEncryption,
      smtpPassword: updatedAccount.smtpPassword,
      // IMAP fields
      imapHost: updatedAccount.imapHost,
      imapPort: updatedAccount.imapPort,
      imapUser: updatedAccount.imapUser,
      imapPassword: updatedAccount.imapPassword,
      imapTls: updatedAccount.imapTls,
    };
    res.json(config);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const refreshToken = async (req, res) => {
  const cookies = req.cookies;
  if (!cookies?.jwt) return res.status(403).json({ message: 'Refresh token not found in cookies.' });

  const refreshToken = cookies.jwt;

  try {
    const accessToken = await accountService.refreshToken(refreshToken);
    res.json({ token: accessToken });
  } catch (error) {
    res.sendStatus(403);
  }
};

const logout = async (req, res) => {
  const cookies = req.cookies;
  if (!cookies?.jwt) return res.sendStatus(204); // Sin contenido

  const refreshToken = cookies.jwt;
  await accountService.logout(refreshToken);
  
  res.clearCookie('jwt', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'Lax' });
  res.sendStatus(204);
};

module.exports = {
  register,
  login,
  getAccountConfig,
  updateAccountConfig,
  refreshToken,
  logout,
}; 