const Stage = require('../models/Stage');
const Contact = require('../models/Contact');
const mongoose = require('mongoose');

const getAllStages = async (accountId) => {
  return await Stage.find({ accountId }).sort({ order: 1 });
};

const createStage = async (accountId, stageData) => {
  const highestOrderStage = await Stage.findOne({ accountId }).sort({ order: -1 });
  const newOrder = highestOrderStage ? highestOrderStage.order + 1 : 0;
  
  const newStage = new Stage({
    ...stageData,
    accountId,
    order: newOrder,
  });

  await newStage.save();
  return newStage;
};

const updateStage = async (accountId, stageId, updateData) => {
  const { name, color } = updateData;
  const stage = await Stage.findOneAndUpdate(
    { _id: stageId, accountId },
    { $set: { name, color } },
    { new: true, runValidators: true }
  );

  if (!stage) {
    throw new Error('Etapa no encontrada o no pertenece a la cuenta.');
  }
  return stage;
};

const reorderStages = async (accountId, stageIds) => {
  const transaction = await mongoose.startSession();
  try {
    await transaction.withTransaction(async () => {
      const updates = stageIds.map((stageId, index) => 
        Stage.updateOne(
          { _id: stageId, accountId },
          { $set: { order: index } }
        )
      );
      await Promise.all(updates);
    });
  } finally {
    await transaction.endSession();
  }
};

const deleteStage = async (accountId, stageId) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const stageToDelete = await Stage.findOne({ _id: stageId, accountId }).session(session);
    if (!stageToDelete) {
      throw new Error('Etapa no encontrada o no pertenece a la cuenta.');
    }

    const contactCount = await Contact.countDocuments({ status: stageId, accountId }).session(session);
    if (contactCount > 0) {
      throw new Error('No se puede eliminar la etapa porque tiene contactos asociados.');
    }

    await Stage.deleteOne({ _id: stageId, accountId }).session(session);

    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

module.exports = {
  getAllStages,
  createStage,
  updateStage,
  reorderStages,
  deleteStage,
}; 