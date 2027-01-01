const http = require('http');
const https = require('https');
const startedAt = new Date().toISOString();
function getJson(url) {
  return new Promise((resolve) => {
    const req = https.get(url, { timeout: 8000, headers: { 'User-Agent': 'unbroker-ip-test' } }, (res) => {
      let data = '';
      res.on('data', (c) => { data += c; });
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch { resolve({ raw: data.slice(0, 500) }); } });
    });
    req.on('timeout', () => { req.destroy(); resolve({ error: 'timeout' }); });
    req.on('error', (e) => resolve({ error: String(e && e.message || e) }));
  });
}
const server = http.createServer(async (req, res) => {
  const t0 = Date.now();
  const egress = await getJson('https://ipapi.co/json/');
  const body = JSON.stringify({
    ok: true,
    app: 'unbroker-ip-test',
    now: new Date().toISOString(),
    processStartedAt: startedAt,
    uptimeSeconds: Math.round(process.uptime()),
    node: process.version,
    egress,
    egressLookupMs: Date.now() - t0
  }, null, 2);
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
});
const port = process.env.PORT || 3000;
server.listen(port, '0.0.0.0', () => console.log('listening on ' + port));
