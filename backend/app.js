const express = require('express');
const cors = require('cors');
const expenseRoutes = require('./routes/expenses');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const summaryRoutes = require('./routes/summary');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/expenses', expenseRoutes);

app.use('/api', summaryRoutes);
const path = require('path');

app.use(notFound);
app.use(errorHandler);

const dist = path.join(__dirname, '..', 'frontend', 'dist');
if (require('fs').existsSync(dist)) {
  app.use(express.static(dist));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
    res.sendFile(path.join(dist, 'index.html'));
  });
}

module.exports = app;