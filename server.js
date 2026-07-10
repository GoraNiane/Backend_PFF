const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const authenticate = require('./src/middleware/authenticate');
const { errorHandler, notFound } = require('./src/middleware/errorHandler');

const authRoutes = require('./src/routes/authRoutes');
const userRoutes = require('./src/routes/userRoutes');
const tenderRoutes = require('./src/routes/tenderRoutes');
const bidRoutes = require('./src/routes/bidRoutes');
const evaluationRoutes = require('./src/routes/evaluationRoutes');
const fraudRoutes = require('./src/routes/fraudRoutes');
const contractRoutes = require('./src/routes/contractRoutes');
const auditRoutes = require('./src/routes/auditRoutes');
const dashboardRoutes = require('./src/routes/dashboardRoutes');

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tenders', tenderRoutes);
app.use('/api/bids', bidRoutes);
app.use('/api', evaluationRoutes);
app.use('/api', fraudRoutes);
app.use('/api/contracts', contractRoutes);
app.use('/api', auditRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Telechargement securise des documents (authentifie)
app.get('/api/files', authenticate, (req, res) => {
  const rel = req.query.path;
  if (!rel) return res.status(400).json({ error: 'Chemin manquant' });
  const filePath = path.resolve(process.cwd(), rel);
  const base = path.resolve(process.cwd(), UPLOAD_DIR);
  if (!filePath.startsWith(base) || !fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Fichier introuvable' });
  }
  res.download(filePath);
});

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`[SERVER] Plateforme marches publics demarree sur le port ${PORT}`);
});

module.exports = app;
