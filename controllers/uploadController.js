const path = require('path');
const fs = require('fs-extra');
const { v4: uuidv4 } = require('uuid');
const cloudinary = require('../config/cloudinary');
const { addItem } = require('../utils/catalog');

function isImage(mimetype) {
  return mimetype.startsWith('image/');
}

async function uploadToCloudinary(localPath) {
  return cloudinary.uploader.upload(localPath, {
    folder: 'collab-docs',
    transformation: [{ width: 800, crop: "limit" }]
  });
}

// POST /upload  (multipart/form-data)  field: files (multiple)
async function handleUpload(req, res) {
  try {
    const files = req.files || [];
    if (!files.length) return res.status(400).json({ message: 'Aucun fichier reçu' });

    const results = [];
    for (const f of files) {
      const id = uuidv4();
      const baseMeta = {
        id,
        originalName: f.originalname,
        mimetype: f.mimetype,
        size: f.size,
        createdAt: new Date().toISOString()
      };

      if (isImage(f.mimetype)) {
        // Cloudinary
        try {
          const up = await uploadToCloudinary(f.path);
          // supprimer le tmp local après upload cloud
          await fs.remove(f.path).catch(() => {});

          const item = await addItem({
            ...baseMeta,
            storage: 'cloudinary',
            url: up.secure_url,
            cloudinaryPublicId: up.public_id
          });

          results.push({ id, status: 'ok', storage: 'cloudinary', url: item.url });
        } catch (err) {
          // en cas d’erreur Cloudinary, garder le fichier local pour débug
          results.push({ id, status: 'error', message: 'Cloudinary: ' + err.message });
        }
      } else {
        // Local storage pour txt/pdf
        const url = `/uploads/${path.basename(f.path)}`;
        const item = await addItem({
          ...baseMeta,
          storage: 'local',
          url,
          localPath: f.path
        });
        results.push({ id, status: 'ok', storage: 'local', url });
      }
    }

    res.json({ message: 'Traitement terminé', results });
  } catch (e) {
    res.status(500).json({ message: 'Erreur upload', error: e.message });
  }
}

module.exports = { handleUpload };