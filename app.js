require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const upload = require('./middlewares/multerUpload');
const { handleUpload } = require('./controllers/uploadController');
const { listFiles, deleteFile } = require('./controllers/filesController');
const { saveSignature, getSignature } = require('./controllers/signatureController');
const { scheduleDailyCleanup } = require('./utils/cleanup');

const app = express();

app.use(helmet({
  contentSecurityPolicy: false // simplifier la démo (iframe/pdf/img)
}));
app.use(cors());
app.use(express.json({ limit: '5mb' })); // pour dataURL signature
app.use(express.urlencoded({ extended: true }));

// Static serving (uploads + signatures + frontend)
app.use('/uploads', express.static(path.join(__dirname, 'storage/uploads')));
app.use('/signatures', express.static(path.join(__dirname, 'storage/signatures')));
app.use('/', express.static(path.join(__dirname, 'public')));

// Endpoints
app.post('/upload', upload.array('files', 10), handleUpload);
app.get('/files', listFiles);
app.delete('/files/:id', deleteFile);

app.post('/files/:id/signature', saveSignature);
app.get('/files/:id/signature', getSignature);

// Health
app.get('/health', (_, res) => res.json({ ok: true }));

// Cleanup auto quotidien
scheduleDailyCleanup();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log('🔗 Frontend: open / (index.html)');
});