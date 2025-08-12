const cron = require('node-cron');
const imapSyncService = require('../services/imapSyncService');

const scheduledTask = cron.schedule('*/2 * * * *', async () => {
  console.log('[EmailSyncWorker] Ejecutando la tarea programada de sincronización de correos.');
  
  try {
    await imapSyncService.startSyncCycle();
    console.log('[EmailSyncWorker] Ciclo de sincronización completado.');
  } catch (error) {
    console.error('[EmailSyncWorker] Ocurrió un error durante el ciclo de sincronización:', error);
  }
}, {
  scheduled: false
});

const start = () => {
  console.log('[EmailSyncWorker] Iniciando el worker de sincronización de correos.');
  scheduledTask.start();
};

module.exports = { start }; 