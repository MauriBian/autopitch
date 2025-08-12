const Imap = require('node-imap');
const { simpleParser } = require('mailparser');
const { ObjectId } = require('mongoose').Types;
const Account = require('../models/Account');
const Contact = require('../models/Contact');
const ReceivedEmail = require('../models/ReceivedEmail');
const responseAnalysisService = require('./responseAnalysisService');

/**
 * Extrae solo el texto de la respuesta de un cuerpo de email, eliminando el texto citado.
 * @param {string} textBody - El cuerpo del email en texto plano.
 * @returns {string} El texto de la respuesta limpio.
 */
function extractReply(textBody) {
  if (!textBody) return '';

  const replyHeaderRegex = /((On|El)\s+.*\s+(wrote|escribió):)/i;
  const separatorMatch = textBody.match(replyHeaderRegex);

  let cleanBody = textBody;

  if (separatorMatch) {
    cleanBody = textBody.substring(0, separatorMatch.index);
  }

  const lines = cleanBody.split('\n');
  const nonQuotedLines = lines.filter(line => !line.trim().startsWith('>'));

  return nonQuotedLines.join('\n').replace(/(\r\n|\n){3,}/g, '\n\n').trim();
}


/**
 * Inicia el proceso de sincronización para una cuenta específica.
 * @param {string} accountId - El ID de la cuenta a sincronizar.
 */
const syncAccountMailbox = async (accountId) => {
  const account = await Account.findById(accountId).select('+imapPassword');
  
  if (!account || !account.imapHost || !account.imapPassword) {
    const userEmail = account ? account.email : `ID ${accountId}`;
    console.log(`[ImapSyncService] La cuenta ${userEmail} no tiene configuración IMAP completa. Saltando.`);
    return;
  }

  console.log(`[ImapSyncService] Iniciando sincronización para la cuenta: ${account.email} (ID: ${accountId})`);

  return new Promise((resolve, reject) => {
    const imapConfig = {
      user: account.imapUser,
      password: account.imapPassword,
      host: account.imapHost,
      port: account.imapPort,
      tls: account.imapTls,
      authTimeout: 10000,
      tlsOptions: { rejectUnauthorized: false }
    };

    const imap = new Imap(imapConfig);

    imap.once('ready', () => {
      console.log(`[ImapSyncService] Conexión IMAP exitosa para ${account.email}`);
      openInbox(imap);
    });

    imap.once('error', (err) => {
      console.error(`[ImapSyncService] Error de IMAP para ${account.email}:`, err);
      reject(err);
    });

    imap.once('end', () => {
      console.log(`[ImapSyncService] Conexión IMAP finalizada para ${account.email}`);
      resolve();
    });

    const openInbox = (imapInstance) => {
      imapInstance.openBox('INBOX', false, (err, box) => {
        if (err) {
          console.error('[ImapSyncService] Error al abrir INBOX:', err);
          imap.end();
          return;
        }
        
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const searchCriteria = [
          'UNSEEN',
          ['SINCE', sevenDaysAgo.toISOString().split('T')[0]]
        ];

        imapInstance.search(searchCriteria, (err, results) => {
          if (err || !results || results.length === 0) {
            if (err) console.error('[ImapSyncService] Error en búsqueda:', err);
            else console.log('[ImapSyncService] No hay correos nuevos para procesar.');
            imap.end();
            return;
          }

          const f = imapInstance.fetch(results, { bodies: '' });
          
          f.on('message', (msg, seqno) => {
            let buffer = '';
            msg.on('body', (stream) => {
              stream.on('data', (chunk) => {
                buffer += chunk.toString('utf8');
              });
            });
            msg.once('end', async () => {
              try {
                const parsedEmail = await simpleParser(buffer);
                const fromEmail = parsedEmail.from.value[0].address;

                console.log(`[ImapSyncService] Buscando contacto con email: ${fromEmail} para la cuenta: ${ account._id }`);
                const contact = await Contact.findOne({ 
                  accountId: new ObjectId(account._id), 
                  contactEmail: fromEmail
                });
                
                if (contact) {
                  // Evita duplicados por messageId
                  const existingEmail = await ReceivedEmail.findOne({ messageId: parsedEmail.messageId });
                  if (!existingEmail) {
                    const newEmail = await ReceivedEmail.create({
                      accountId: account._id,
                      contactId: contact._id,
                      messageId: parsedEmail.messageId,
                      subject: parsedEmail.subject,
                      from: fromEmail,
                      body: extractReply(parsedEmail.text),
                      receivedAt: parsedEmail.date,
                    });
                    console.log(`[ImapSyncService] Correo de ${fromEmail} guardado. ID: ${newEmail._id}`);
                    
                    // Inicia el análisis sin bloquear el resto del proceso.
                    responseAnalysisService.analyzeAndSave(newEmail);

                    // Marcar como leído
                    imap.addFlags(seqno, ['\\Seen'], (err) => {
                      if (err) console.error('[ImapSyncService] Error al marcar como leído:', err);
                    });
                  }
                } else {
                  console.log(`[ImapSyncService] Correo recibido de ${fromEmail}, pero no se encontró un contacto que coincida. Asunto: "${parsedEmail.subject}"`);
                }
              } catch (parseErr) {
                console.error('[ImapSyncService] Error al parsear o guardar el correo:', parseErr);
              }
            });
          });

          f.once('error', (err) => {
            console.error('[ImapSyncService] Error en fetch:', err);
            imap.end();
          });

          f.once('end', () => {
            console.log('[ImapSyncService] Fin de la descarga de correos.');
            imap.end();
          });
        });
      });
    };

    imap.connect();
  });
};

/**
 * Inicia el ciclo de sincronización para todas las cuentas activas.
 */
const startSyncCycle = async () => {
  console.log('[ImapSyncService] Iniciando ciclo de sincronización de correos...');
  const accounts = await Account.find({ imapHost: { $ne: null, $ne: '' } }).select('_id');
  
  for (const account of accounts) {
    try {
      await syncAccountMailbox(account._id);
    } catch (error) {
      console.error(`[ImapSyncService] Error al sincronizar la cuenta ${account._id}:`, error);
    }
  }
};

module.exports = {
  syncAccountMailbox,
  startSyncCycle,
}; 