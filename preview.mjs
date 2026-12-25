import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, relative, resolve, sep } from 'node:path';
import contact from './api/contact.js';
import github from './api/github.js';
import assistant from './api/assistant.js';

const root = resolve('dist');
const routes = new Map([['/api/contact', contact], ['/api/github', github], ['/api/assistant', assistant]]);
const contentTypes = new Map([
  ['.html','text/html; charset=utf-8'], ['.js','text/javascript; charset=utf-8'], ['.css','text/css; charset=utf-8'],
  ['.xml','application/xml'], ['.txt','text/plain; charset=utf-8'], ['.pdf','application/pdf'],
  ['.jpg','image/jpeg'], ['.png','image/png'], ['.webp','image/webp'], ['.svg','image/svg+xml']
]);

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (routes.has(url.pathname)) { await routes.get(url.pathname)(req, res); return; }
    if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405, { Allow: 'GET, HEAD' }).end(); return; }
    const path = decodeURIComponent(url.pathname);
    const requested = path === '/' ? 'index.html' : path.slice(1).replace(/\/$/, '');
    let file = resolve(root, extname(requested) ? requested : requested + '.html');
    const location = relative(root,file);
    if (location === '..' || location.startsWith('..' + sep) || resolve(root, location) !== file) {
      res.writeHead(403).end(); return;
    }
    let found = await stat(file).catch(() => null);
    let code = 200;
    if (!found?.isFile()) {
      code = 404;
      file = resolve(root, '404.html');
      found = await stat(file);
    }
    res.writeHead(code, { 'Content-Type': contentTypes.get(extname(file)) || 'application/octet-stream', 'Content-Length': found.size });
    if (req.method === 'HEAD') res.end();
    else createReadStream(file).pipe(res);
  } catch {
    if (!res.headersSent) res.writeHead(400);
    res.end();
  }
}).listen(Number(process.env.PORT || 58736), '127.0.0.1', () => console.log(`Preview at http://127.0.0.1:${process.env.PORT || 58736}/`));
