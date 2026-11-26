require('dotenv').config();
const express = require('express');
const cors = require('cors');
const routes = require('./src/routes');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// simple request logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
  next();
});

// health check
app.get('/', (req, res) => res.send('OK'));

app.use('/api', routes);

// debug: show PORT environment and .env contents (helpful when system env overrides .env)
try {
  const envFile = fs.readFileSync(__dirname + '/.env', 'utf8');
  console.log('.env contents:\n' + envFile);
} catch (e) {
  // ignore if .env missing
}

console.log('process.env.PORT =', process.env.PORT);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

// JSON parse error handler (handle invalid JSON bodies)
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    console.error('Invalid JSON received');
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }
  next(err);
});

module.exports = app;
