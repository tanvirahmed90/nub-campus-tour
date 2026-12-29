import http from 'http'; import fs from 'fs'; import { fileURLToPath } from 'url'; import path from 'path';
const f = path.join(path.dirname(fileURLToPath(import.meta.url)),'NUB-Campus-Tour.html');
http.createServer((q,s)=>{ s.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}); s.end(fs.readFileSync(f)); }).listen(5178,'127.0.0.1',()=>console.log('http://localhost:5178'));
