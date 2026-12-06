import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400);
    return res.end('Bad Request');
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end('Method Not Allowed');
  }

  if (pathname === '/health' || pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('ok');
  }

  if (pathname === '/') pathname = '/index.html';

  const filePath = path.resolve(root, `.${pathname}`);
  if (filePath !== root && !filePath.startsWith(root + path.sep)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  // Do not expose server-side source or installed dependencies as static files.
  const relative = path.relative(root, filePath).split(path.sep);
  if (relative[0] === 'server' || relative[0] === 'node_modules' || relative[0] === '.git') {
    res.writeHead(404);
    return res.end('Not Found');
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(error.code === 'ENOENT' ? 404 : 500, {
        'Content-Type': 'text/plain; charset=utf-8',
      });
      return res.end(error.code === 'ENOENT' ? 'Not Found' : 'Internal Server Error');
    }

    res.writeHead(200, {
      'Content-Type': mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': path.extname(filePath) === '.html' ? 'no-cache' : 'public, max-age=3600',
    });
    if (req.method === 'HEAD') return res.end();
    res.end(data);
  });
});

const io = new Server(server, {
  // The game normally uses the same origin. CORS also permits an explicitly
  // configured separate frontend during testing/development.
  cors: { origin: true, methods: ['GET', 'POST'] },
  transports: ['websocket', 'polling'],
});

const players = new Map();
const MAX_PLAYERS = 64;

function publicPlayers() {
  return [...players.values()].map(({ id, nick, car, color, wheel }) => ({
    id, nick, car, color, wheel,
  }));
}

io.on('connection', (socket) => {
  socket.on('join', (data = {}) => {
    if (players.size >= MAX_PLAYERS && !players.has(socket.id)) {
      socket.emit('server-full');
      socket.disconnect(true);
      return;
    }

    const safeNumber = (value, fallback = 0) => {
      const n = Number(value);
      return Number.isFinite(n) ? n : fallback;
    };

    players.set(socket.id, {
      id: socket.id,
      nick: String(data.nick || 'Piloto').replace(/[<>]/g, '').slice(0, 16) || 'Piloto',
      car: Math.max(0, Math.min(100, Math.trunc(safeNumber(data.car)))),
      color: Math.max(0, Math.min(0xffffff, Math.trunc(safeNumber(data.color)))),
      wheel: Math.max(0, Math.min(20, Math.trunc(safeNumber(data.wheel)))),
      x: 0, z: 0, v: 0, ry: 0,
    });

    socket.emit('welcome', socket.id);
    io.emit('players', publicPlayers());
  });

  socket.on('s', (data) => {
    const player = players.get(socket.id);
    if (!player || !data || typeof data !== 'object') return;

    const bounded = (value, min, max) => {
      const n = Number(value);
      return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : 0;
    };

    player.x = bounded(data.x, -100, 100);
    player.z = bounded(data.z, -1e7, 1e7);
    player.v = bounded(data.v, 0, 250);
    player.ry = bounded(data.ry, -Math.PI * 2, Math.PI * 2);
  });

  socket.on('disconnect', () => {
    if (players.delete(socket.id)) io.emit('players', publicPlayers());
  });
});

const port = Number(process.env.PORT) || 8080;
server.listen(port, '0.0.0.0', () => {
  console.log(`Desert Highway listening on port ${port}`);
});
