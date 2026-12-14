const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const expenseRoutes = require('./routes/expenses');
const summaryRoutes = require('./routes/summary');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/expenses', expenseRoutes);
app.use('/api', summaryRoutes);

// Serve the built React app when it exists (production on Render).
// This must come BEFORE notFound.
const dist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
    res.sendFile(path.join(dist, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;