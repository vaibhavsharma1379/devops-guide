/**
 * Minimal HTTP API - used only to demonstrate the pipeline.
 * Returns JSON with app version and hostname (useful in K8s to see which pod answered).
 */
const http = require('http');
const os = require('os');

const PORT = process.env.PORT || 3000;
const VERSION = process.env.APP_VERSION || '1.0.0';

const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', version: VERSION }));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    message: 'Hello from CI/CD pipeline example',
    version: VERSION,
    hostname: os.hostname(),
    time: new Date().toISOString()
  }));
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}, version ${VERSION}`);
});
