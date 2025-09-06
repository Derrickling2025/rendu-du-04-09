const fs = require('fs-extra');
const path = require('path');
const { getItem } = require('../utils/catalog');

// POST /files/:id/signature   body: { dataUrl: "data:image/png;base64,..." }
async function saveSignature(req, res) {
  const { id } = req.params;
  const { dataUrl } = req.body;

  const item = await getItem(id);
  if (!item) return res.status(404).json({ message: 'Document introuvable' });

  if (!dataUrl || !dataUrl.startsWith('data:image/png;base64,')) {
    return res.status(400).json({ message: 'Signature invalide' });
  }

  const b64 = dataUrl.replace(/^data:image\/png;base64,/, '');
  const sigDir = path.join(__dirname, '../storage/signatures');
  await fs.ensureDir(sigDir);
  const sigPath = path.join(sigDir, `${id}.png`);
  await fs.writeFile(sigPath, Buffer.from(b64, 'base64'));
  res.json({ message: 'Signature enregistrée', url: `/signatures/${id}.png` });
}

// GET /files/:id/signature
async function getSignature(req, res) {
  const { id } = req.params;
  const sigPath = path.join(__dirname, `../storage/signatures/${id}.png`);
  const exists = await fs.pathExists(sigPath);
  if (!exists) return res.status(404).json({ message: 'Pas de signature' });
  res.sendFile(sigPath);
}

module.exports = { saveSignature, getSignature };