const express = require('express');
const router = express.Router();
const trackingController = require('../controllers/trackingController');

router.get('/open/:emailId', trackingController.trackOpen);

module.exports = router; 