/*!
 * server.js — Servidor de Bitácora Friki: sirve la web y la base de datos compartida.
 * Sin dependencias (solo Node 18+). Uso:  node server.js
 * Variables opcionales:  PORT (3000)  ·  DATA_DIR (./data)  ·  HOST (0.0.0.0)
 */
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = __dirname;
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT, 'data'));
const DATA_FILE = path.join(DATA_DIR, 'db.json');

const SECTIONS = new Set(['libroteca', 'disquera', 'blockbuster']);
const MAX_BODY = 64 * 1024;
const MAX_DATA_BYTES = 8000;

/* ------------------------------------------------------------------ */
/* Almacenamiento: JSON en memoria + escritura atómica a disco         */
/* ------------------------------------------------------------------ */

let db = { entries: [], links: [] };

const loadDb = () => {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    return;
  }
  const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  db = {
    entries: Array.isArray(parsed.entries) ? parsed.entries : [],
    links: Array.isArray(parsed.links) ? parsed.links : []
  };
};

let writing = Promise.resolve();
const persist = () => {
  // Las escrituras se encolan: nunca hay dos a la vez y el archivo nunca queda a medias.
  writing = writing.then(async () => {
    const tmp = `${DATA_FILE}.tmp`;
    await fs.promises.writeFile(tmp, JSON.stringify(db));
    await fs.promises.rename(tmp, DATA_FILE);
  });
  return writing;
};

const backupDaily = () => {
  try {
    const stamp = new Date().toISOString().slice(0, 10);
    const target = path.join(DATA_DIR, `db-${stamp}.json.bak`);
    if (fs.existsSync(DATA_FILE) && !fs.existsSync(target)) {
      fs.copyFileSync(DATA_FILE, target);
    }
  } catch (error) {
    console.warn('No se pudo crear la copia diaria:', error.message);
  }
};

/* ------------------------------------------------------------------ */
/* Utilidades HTTP                                                     */
/* ------------------------------------------------------------------ */

const send = (res, status, body, headers = {}) => {
  const payload = body === undefined ? '' : JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
    ...headers
  });
  res.end(payload);
};

const readBody = (req) => new Promise((resolve, reject) => {
  let size = 0;
  const chunks = [];
  req.on('data', (chunk) => {
    size += chunk.length;
    if (size > MAX_BODY) {
      reject(Object.assign(new Error('too-large'), { status: 413 }));
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });
  req.on('end', () => {
    try {
      resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {});
    } catch (error) {
      reject(Object.assign(new Error('bad-json'), { status: 400 }));
    }
  });
  req.on('error', reject);
});

const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const isHttps = (v) => typeof v === 'string' && v.length <= 500 && /^https:\/\//i.test(v);

const validEntryData = (data) => isObject(data)
  && typeof data.title === 'string'
  && data.title.trim().length >= 1 && data.title.length <= 200
  && Buffer.byteLength(JSON.stringify(data)) < MAX_DATA_BYTES;

const sectionState = (section) => ({
  customTapes: db.entries
    .filter((e) => e.section === section)
    .sort((a, b) => a.seq - b.seq)
    .map((e) => ({ ...e.data, id: `custom-${e.seq}` })),
  links: Object.fromEntries(db.links.filter((l) => l.section === section).map((l) => [l.key, l.url]))
});

const nextSeq = (section) => db.entries
  .filter((e) => e.section === section)
  .reduce((max, e) => Math.max(max, e.seq), 0) + 1;

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

const handleApi = async (req, res, parts) => {
  // parts: ['api', ...]
  if (parts[1] === 'all' && req.method === 'GET') {
    return send(res, 200, {
      sections: Object.fromEntries([...SECTIONS].map((s) => [s, sectionState(s)]))
    });
  }

  const section = parts[1];
  if (!SECTIONS.has(section)) {
    return send(res, 404, { error: 'sección desconocida' });
  }

  if (parts.length === 2 && req.method === 'GET') {
    return send(res, 200, sectionState(section));
  }

  if (parts[2] === 'next' && req.method === 'GET') {
    return send(res, 200, { next: nextSeq(section) });
  }

  if (parts[2] === 'entries') {
    if (parts.length === 3 && req.method === 'POST') {
      const body = await readBody(req);
      const seq = Number(body.seq);
      if (!Number.isInteger(seq) || seq < 1 || !validEntryData(body.data)) {
        return send(res, 400, { error: 'datos no válidos' });
      }
      if (db.entries.some((e) => e.section === section && e.seq === seq)) {
        return send(res, 409, { error: 'conflict', next: nextSeq(section) });
      }
      db.entries.push({ section, seq, data: body.data, createdAt: new Date().toISOString() });
      await persist();
      return send(res, 201, { seq });
    }

    if (parts.length === 4 && req.method === 'PATCH') {
      const seq = Number(parts[3]);
      const body = await readBody(req);
      const entry = db.entries.find((e) => e.section === section && e.seq === seq);
      if (!entry) {
        return send(res, 404, { error: 'no existe' });
      }
      if (!validEntryData(body.data)) {
        return send(res, 400, { error: 'datos no válidos' });
      }
      entry.data = body.data;
      await persist();
      return send(res, 200, { seq });
    }
  }

  if (parts[2] === 'links') {
    if (parts.length === 3 && req.method === 'PUT') {
      const { key, url } = await readBody(req);
      if (typeof key !== 'string' || key.length < 1 || key.length > 200) {
        return send(res, 400, { error: 'clave no válida' });
      }
      if (url === '') {
        db.links = db.links.filter((l) => !(l.section === section && l.key === key));
      } else if (isHttps(url)) {
        const existing = db.links.find((l) => l.section === section && l.key === key);
        if (existing) {
          existing.url = url;
        } else {
          db.links.push({ section, key, url });
        }
      } else {
        return send(res, 400, { error: 'url no válida' });
      }
      await persist();
      return send(res, 200, { ok: true });
    }

    if (parts[3] === 'bulk' && req.method === 'POST') {
      const body = await readBody(req);
      const rows = Array.isArray(body.links) ? body.links : [];
      let added = 0;
      rows.slice(0, 500).forEach(({ key, url }) => {
        if (typeof key === 'string' && key.length >= 1 && key.length <= 200 && isHttps(url)
          && !db.links.some((l) => l.section === section && l.key === key)) {
          db.links.push({ section, key, url });
          added += 1;
        }
      });
      if (added > 0) {
        await persist();
      }
      return send(res, 200, { added });
    }
  }

  return send(res, 404, { error: 'ruta desconocida' });
};

/* ------------------------------------------------------------------ */
/* Archivos estáticos (tu web)                                         */
/* ------------------------------------------------------------------ */

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.txt': 'text/plain; charset=utf-8'
};

const BLOCKED = /(^|\/)(\.|data(\/|$)|node_modules(\/|$)|server\.js$|package(-lock)?\.json$)/;

const serveStatic = (req, res, pathname) => {
  let rel;
  try {
    rel = decodeURIComponent(pathname).replace(/^\/+/, '');
  } catch (error) {
    res.writeHead(400);
    return res.end();
  }

  if (rel === '' || rel.endsWith('/')) {
    rel += 'index.html';
  }

  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT + path.sep) || BLOCKED.test(rel)) {
    res.writeHead(404);
    return res.end('No encontrado');
  }

  fs.stat(full, (error, stat) => {
    if (error || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('No encontrado');
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream',
      'Content-Length': stat.size
    });
    fs.createReadStream(full).pipe(res);
  });
};

/* ------------------------------------------------------------------ */

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');

  if (req.method === 'OPTIONS') {
    return send(res, 204);
  }

  if (pathname.startsWith('/api/')) {
    try {
      return await handleApi(req, res, pathname.split('/').filter(Boolean));
    } catch (error) {
      console.error('Error en la API:', error);
      return send(res, error.status || 500, { error: error.message || 'error interno' });
    }
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405);
    return res.end();
  }

  return serveStatic(req, res, pathname);
});

if (require.main === module) {
  loadDb();
  backupDaily();
  setInterval(backupDaily, 6 * 60 * 60 * 1000).unref();
  server.listen(PORT, HOST, () => {
    console.log(`Bitácora Friki en http://localhost:${PORT}  (datos en ${DATA_FILE})`);
  });
}

module.exports = { server, loadDb };
