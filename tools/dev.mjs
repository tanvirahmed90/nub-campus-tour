// Local helper used only while preparing assets: serves this folder and stores converted files in assets/
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const D = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), T = { '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.png':'image/png', '.jpg':'image/jpeg' };
http.createServer((q, s) => {
  const host = q.headers.host; if (host !== 'localhost:5179') { s.writeHead(403); return s.end(); }
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (q.method === 'POST') { const n = path.basename(u), b = []; if (q.headers.origin !== 'http://localhost:5179') { s.writeHead(403); return s.end(); } q.on('data', x => b.push(x)); q.on('end', () => { fs.mkdirSync(path.join(D, 'assets/out'), { recursive: true }); fs.writeFileSync(path.join(D, 'assets/out', n), Buffer.concat(b)); s.end('ok'); }); return; }
  const p = path.join(D, u); if (!p.startsWith(D) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(p).pipe(s);
}).listen(5179, '127.0.0.1');
