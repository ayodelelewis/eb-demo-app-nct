const express = require('express');
const os = require('os');

const app = express();

// Beanstalk sets PORT via environment variable (default 8080 on Node platform)
const PORT = process.env.PORT || 8080;
const APP_VERSION = process.env.APP_VERSION || 'v1';
const startTime = Date.now();

app.use(express.json());

// ---------- Landing page with live instance info ----------
app.get('/', (req, res) => {
  const uptimeSec = Math.floor((Date.now() - startTime) / 1000);
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>EB Demo App</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0f1b2d; color: #e8edf4;
           display: flex; justify-content: center; padding: 48px 16px; }
    .card { background: #16263d; border: 1px solid #2a3f5f; border-radius: 12px;
            padding: 32px; max-width: 560px; width: 100%; }
    h1 { margin-top: 0; font-size: 1.6rem; }
    .badge { display: inline-block; background: #1f8a4c; color: white;
             border-radius: 999px; padding: 2px 12px; font-size: 0.8rem; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    td { padding: 8px 4px; border-bottom: 1px solid #2a3f5f; font-size: 0.95rem; }
    td:first-child { color: #9db2cc; width: 40%; }
    code { background: #0f1b2d; padding: 2px 6px; border-radius: 4px; }
    a { color: #6db3f2; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Elastic Beanstalk Demo <span class="badge">${APP_VERSION}</span></h1>
    <p>This page is served live from an EC2 instance managed by Elastic Beanstalk.</p>
    <table>
      <tr><td>Hostname</td><td>${os.hostname()}</td></tr>
      <tr><td>Platform</td><td>${os.platform()} (${os.arch()})</td></tr>
      <tr><td>Node version</td><td>${process.version}</td></tr>
      <tr><td>Uptime</td><td>${uptimeSec} seconds</td></tr>
      <tr><td>Server time</td><td>${new Date().toISOString()}</td></tr>
    </table>
    <p>Try the API endpoints:
      <a href="/health">/health</a> ·
      <a href="/api/info">/api/info</a> ·
      <a href="/api/env">/api/env</a>
    </p>
  </div>
</body>
</html>`);
});

// ---------- Health check endpoint (used by the load balancer / EB) ----------
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

// ---------- Instance info as JSON ----------
app.get('/api/info', (req, res) => {
  res.json({
    hostname: os.hostname(),
    platform: os.platform(),
    arch: os.arch(),
    nodeVersion: process.version,
    memoryFreeMB: Math.round(os.freemem() / 1024 / 1024),
    memoryTotalMB: Math.round(os.totalmem() / 1024 / 1024),
    uptimeSeconds: process.uptime(),
  });
});

// ---------- Demonstrates environment variables ----------
app.get('/api/env', (req, res) => {
  res.json({
    appVersion: APP_VERSION,
    nodeEnv: process.env.NODE_ENV || 'not set',
    port: PORT,
    customMessage: process.env.CUSTOM_MESSAGE || 'Set CUSTOM_MESSAGE in EB configuration to change me!',
  });
});

app.listen(PORT, () => {
  console.log(`EB demo app listening on port ${PORT}`);
});
