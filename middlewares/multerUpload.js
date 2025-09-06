const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');

const uploadsDir = path.join(__dirname, '../storage/uploads');
fs.ensureDirSync(uploadsDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^\w.\-]/g, '_');
    cb(null, `${Date.now()}_${safeName}`);
  }
});

const allowed = new Set(['.txt', '.pdf', '.jpg', '.jpeg', '.png']);

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowed.has(ext)) return cb(new Error('Format non supporté'), false);
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 3 * 1024 * 1024 } // 3 Mo
});

module.exports = upload;