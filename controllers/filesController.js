const path = require('path');
const fs = require('fs-extra');
const cloudinary = require('../config/cloudinary');
const { readCatalog, getItem, removeItem } = require('../utils/catalog');

async function listFiles(req, res) {
  const list = await readCatalog();
  res.json(list);
}

// DELETE /files/:id
async function deleteFile(req, res) {
  const { id } = req.params;
  const item = await getItem(id);
  if (!item) return res.status(404).json({ message: 'Fichier introuvable' });

  try {
    if (item.storage === 'local' && item.localPath) {
      await fs.remove(item.localPath).catch(() => {});
    } else if (item.storage === 'cloudinary' && item.cloudinaryPublicId) {
      await cloudinary.uploader.destroy(item.cloudinaryPublicId).catch(() => {});
    }
    // supprimer la signature associée
    const sigPath = path.join(__dirname, `../storage/signatures/${id}.png`);
    await fs.remove(sigPath).catch(() => {});
    await removeItem(id);
    res.json({ message: 'Supprimé' });
  } catch (e) {
    res.status(500).json({ message: 'Erreur suppression', error: e.message });
  }
}

module.exports = { listFiles, deleteFile };
