require('dotenv').config();
const express = require('express');
const cors = require('cors');

const experimentsRoutes = require('./routes/experiments');
const explanationsRoutes = require('./routes/explanations');
const snapshotsRoutes = require('./routes/snapshots');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'papertrail-xai-api',
    demoMode: true
  });
});

app.use('/api/experiments', experimentsRoutes);
app.use('/api/explanations', explanationsRoutes);
app.use('/api/snapshots', snapshotsRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`PaperTrail XAI server running at http://localhost:${PORT}`);
});