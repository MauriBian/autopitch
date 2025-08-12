const express = require('express');
const router = express.Router();
const stageController = require('../controllers/stageController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', stageController.getAllStages);

router.post('/', stageController.createStage);

router.patch('/:stageId', stageController.updateStage);

router.post('/reorder', stageController.reorderStages);

router.delete('/:stageId', stageController.deleteStage);

module.exports = router; 