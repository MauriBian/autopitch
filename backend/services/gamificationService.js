const Account = require('../models/Account');
const Achievement = require('../models/Achievement');
const SentEmail = require('../models/SentEmail');
const Contact = require('../models/Contact');

const checkAndAwardAchievements = async (accountId, stats) => {
  const account = await Account.findById(accountId).populate('unlockedAchievements');
  if (!account) return;

  const allAchievements = await Achievement.find();
  const newlyUnlocked = [];

  for (const achievement of allAchievements) {
    const isAlreadyUnlocked = account.unlockedAchievements.some(unlocked => unlocked.key === achievement.key);
    if (isAlreadyUnlocked) continue;

    let conditionMet = false;
    switch (achievement.key) {
      case 'first_email':
        conditionMet = stats.sentEmailCount > 0;
        break;
      case 'ten_emails':
        conditionMet = stats.sentEmailCount >= 10;
        break;
      case 'fifty_emails':
        conditionMet = stats.sentEmailCount >= 50;
        break;
      case 'hundred_emails':
        conditionMet = stats.sentEmailCount >= 100;
        break;
      case 'first_open':
        conditionMet = stats.openedEmailCount > 0;
        break;
      case 'ten_opens':
        conditionMet = stats.openedEmailCount >= 10;
        break;
      case 'fifty_opens':
        conditionMet = stats.openedEmailCount >= 50;
        break;
      case 'high_open_rate':
        conditionMet = stats.openRate >= 50;
        break;
      case 'first_contact':
        conditionMet = stats.contactCount > 0;
        break;
      case 'ten_contacts':
        conditionMet = stats.contactCount >= 10;
        break;
      case 'fifty_contacts':
        conditionMet = stats.contactCount >= 50;
        break;
    }

    if (conditionMet) {
      account.unlockedAchievements.push(achievement);
      newlyUnlocked.push(achievement);
    }
  }

  if (newlyUnlocked.length > 0) {
    await account.save();
  }

  return { newlyUnlocked, unlockedAchievements: account.unlockedAchievements };
};

module.exports = {
  checkAndAwardAchievements,
}; 