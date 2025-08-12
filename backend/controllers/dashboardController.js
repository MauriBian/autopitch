const Contact = require('../models/Contact');
const SentEmail = require('../models/SentEmail');
const mongoose = require('mongoose');
const gamificationService = require('../services/gamificationService');
const Achievement = require('../models/Achievement');

exports.getDashboardStats = async (req, res) => {
  try {
    const accountId = req.user.id;

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const contactCount = await Contact.countDocuments({ accountId });
    const newContacts = await Contact.countDocuments({
      accountId,
      createdAt: { $gte: sevenDaysAgo },
    });

    const sentEmailCount = await SentEmail.countDocuments({ accountId });
    
    const openedEmailCount = await SentEmail.countDocuments({ accountId, isOpened: true });
    const openRate = sentEmailCount > 0 ? (openedEmailCount / sentEmailCount) * 100 : 0;

    const contactedContactsResult = await SentEmail.distinct('contactId', { accountId });
    const uniqueContactsContacted = contactedContactsResult.length;

    const conversionRate = contactCount > 0 ? (uniqueContactsContacted / contactCount) * 100 : 0;

    const mostContactedAggregation = await SentEmail.aggregate([
      { $match: { accountId: new mongoose.Types.ObjectId(accountId) } },
      { $group: { _id: '$contactId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 }
    ]);

    let mostContactedContact = null;
    if (mostContactedAggregation.length > 0) {
      const contactId = mostContactedAggregation[0]._id;
      if (contactId) {
        const contact = await Contact.findById(contactId).select('name');
        mostContactedContact = {
          name: contact ? contact.name : 'Contacto Eliminado',
          count: mostContactedAggregation[0].count
        };
      }
    }

    // Define the date range explicitly in UTC for the last 7 days
    const endDate = new Date();
    endDate.setUTCHours(23, 59, 59, 999);

    const startDate = new Date();
    startDate.setUTCDate(startDate.getUTCDate() - 6);
    startDate.setUTCHours(0, 0, 0, 0);

    const emailActivityAggregation = await SentEmail.aggregate([
      { $match: { accountId: new mongoose.Types.ObjectId(accountId), sentAt: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: { 
            $dateToString: { 
              format: "%Y-%m-%d", 
              date: "$sentAt"
            } 
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Create a map for efficient lookups
    const emailActivityMap = emailActivityAggregation.reduce((map, item) => {
      map[item._id] = item.count;
      return map;
    }, {});

    // Build the final array, filling in days with 0 activity
    const emailActivity = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(startDate);
      day.setUTCDate(startDate.getUTCDate() + i);
      const dateStr = day.toISOString().split('T')[0];
      
      emailActivity.push({
        date: dateStr,
        count: emailActivityMap[dateStr] || 0
      });
    }

    const stats = {
      contactCount,
      newContacts,
      sentEmailCount,
      openedEmailCount,
      openRate,
      uniqueContactsContacted,
      conversionRate,
      mostContactedContact,
      emailActivity
    };

    // Gamification Check
    const gamificationData = await gamificationService.checkAndAwardAchievements(accountId, stats);

    const allAchievements = await Achievement.find().lean();

    res.json({
      stats,
      gamification: {
        ...gamificationData,
        allAchievements,
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Error del servidor al obtener las estadísticas' });
  }
}; 