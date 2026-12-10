// index.js - Sample Express app with OpenTelemetry auto-instrumentation
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3001;

app.get('/', (req, res) => {
  res.send('Hello from sample-app!');
});

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello, World!' });
});

app.get('/api/error', (req, res) => {
  res.status(500).json({ error: 'Intentional error' });
});

app.get('/api/slow', (req, res) => {
  setTimeout(() => {
    res.json({ message: 'Slow response' });
  }, 2000);
});

app.listen(PORT, () => {
  console.log(`Sample app listening on http://localhost:${PORT}`);
});
