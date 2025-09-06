const fs = require('fs-extra');
const path = require('path');
const cron = require('node-cron');
const { readCatalog, writeCatalog } = require('./catalog');

const uploadsDir = path.join(__dirname, '../storage/uploads');

function isOlderThanDays(date, days = 1) {
  const d = new Date(date);
  return (Date.now() - d.getTime()) > days * 24 * 60 * 60 * 1000;
}

async function cleanupLocalFiles() {
  try {
    const catalog = await readCatalog();
    const keep = [];
    for (const item of catalog) {
      if (item.storage === 'local' && isOlderThanDays(item.createdAt, 1)) {
        // delete file if exists
        if (item.localPath) {
          await fs.remove(item.localPath).catch(() => {});
        }
        // do not push to keep (i.e. remove from catalog)
      } else {
        keep.push(item);
      }
    }
    if (keep.length !== catalog.length) {
      await writeCatalog(keep);
      console.log('[cleanup] catalog cleaned');
    }
  } catch (e) {
    console.error('[cleanup] error:', e.message);
  }
}

function scheduleDailyCleanup() {
  // Tous les jours à 03:00
  cron.schedule('0 3 * * *', cleanupLocalFiles);
}

module.exports = { cleanupLocalFiles, scheduleDailyCleanup };