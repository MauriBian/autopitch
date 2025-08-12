const stageService = require('../services/stageService');

const getAllStages = async (req, res) => {
  try {
    const stages = await stageService.getAllStages(req.user.id);
    res.json(stages);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener las etapas.', error: error.message });
  }
};

const createStage = async (req, res) => {
  try {
    const newStage = await stageService.createStage(req.user.id, req.body);
    res.status(201).json(newStage);
  } catch (error) {
    res.status(400).json({ message: 'Error al crear la etapa.', error: error.message });
  }
};

const updateStage = async (req, res) => {
  try {
    const updatedStage = await stageService.updateStage(req.user.id, req.params.stageId, req.body);
    res.json(updatedStage);
  } catch (error) {
    res.status(400).json({ message: 'Error al actualizar la etapa.', error: error.message });
  }
};

const reorderStages = async (req, res) => {
  try {
    await stageService.reorderStages(req.user.id, req.body.stageIds);
    res.status(200).json({ message: 'Etapas reordenadas correctamente.' });
  } catch (error) {
    res.status(400).json({ message: 'Error al reordenar las etapas.', error: error.message });
  }
};

const deleteStage = async (req, res) => {
  try {
    await stageService.deleteStage(req.user.id, req.params.stageId);
    res.status(200).json({ message: 'Etapa eliminada correctamente.' });
  } catch (error) {
    res.status(400).json({ message: 'Error al eliminar la etapa.', error: error.message });
  }
};

module.exports = {
  getAllStages,
  createStage,
  updateStage,
  reorderStages,
  deleteStage,
}; 