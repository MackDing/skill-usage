import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { stats } from './stats.mjs';
import { Watcher } from './watcher.mjs';
import { startDemo, stopDemo } from './demo.mjs';

const PORT = parseInt(process.env.PORT || '3456', 10);
const SHOW_STAR_TIP = process.env.SHOW_STAR_TIP !== 'false';
const __dirname = fileURLToPath(new URL('.', import.meta.url));
const PUBLIC = join(__dirname, '..', 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const START_TIME = Date.now();
const LOG_PATH = join(__dirname, '..', 'events.log');

let watchPath = null;
let demoMode = false;
let watcher = null;

function parseCli() {
  try {
    const { values } = parseArgs({
      options: {
        watch: { type: 'string' },
        demo: { type: 'boolean', default: false },
      },
      allowPositionals: false,
    });
    return values;
  } catch {
    return { watch: null, demo: false };
  }
}

const sseClients = new Set();

function broadcastSSE(data) {
  const msg = `data: ${JSON.stringify(data)}\n\n`;
  for (const res of sseClients) {
    try { res.write(msg); } catch { sseClients.delete(res); }
  }
}

stats.on('update', (data) => broadcastSSE(data));

function serveStatic(pathname, res) {
  let filePath = join(PUBLIC, pathname === '/' ? 'index.html' : pathname);
  if (!existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }
  const ext = extname(filePath).toLowerCase();
  const contentType = MIME[ext] || 'application/octet-stream';
  readFile(filePath)
    .then((data) => {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    })
    .catch(() => {
      res.writeHead(500);
      res.end('Internal Server Error');
    });
}

function getSystemInfo() {
  const uptime = Date.now() - START_TIME;
  return {
    pid: process.pid,
    startTime: new Date(START_TIME).toISOString(),
    uptime: Math.round(uptime / 1000),
    logPath: LOG_PATH,
    watchPath: watchPath || 'none (--demo mode)',
    codexHome: process.env.CODEX_HOME || process.env.HOME || 'unknown',
    monitoringStatus: watcher?.running ? 'active' : 'idle',
    lastHeartbeat: new Date().toISOString(),
  };
}

const server = createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;

  res.setHeader('Access-Control-Allow-Origin', '*');

  if (pathname === '/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.write(`data: ${JSON.stringify(stats.toJSON())}\n\n`);
    sseClients.add(res);
    req.on('close', () => sseClients.delete(res));
    return;
  }

  if (pathname === '/api/stats') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(stats.toJSON()));
    return;
  }

  if (pathname === '/api/system') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ system: getSystemInfo() }));
    return;
  }

  serveStatic(pathname, res);
});

const cli = parseCli();
demoMode = cli.demo;
watchPath = cli.watch || null;

if (demoMode) {
  startDemo(stats);
}

if (watchPath) {
  watcher = new Watcher(watchPath, stats);
  watcher.start();
}

const REPO_URL = 'https://github.com/MackDing/skill-usage';

server.listen(PORT, () => {
  console.log(`✅ Skill-Usage started successfully.`);
  console.log(`   Dashboard: http://localhost:${PORT}`);
  if (demoMode) console.log('   --demo mode enabled');
  if (watchPath) console.log(`   --watch ${watchPath}`);
  if (SHOW_STAR_TIP) {
    console.log('');
    console.log('⭐ This project is free & open-source.');
    console.log(`   If it helps you sort out invalid skills, STAR us: ${REPO_URL}`);
    console.log('   【提示】工具免费开源，若帮你精简AI技能栈，欢迎前往GitHub点亮Star。');
    console.log('');
  }
});

process.on('SIGINT', () => {
  stopDemo();
  if (watcher) watcher.stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  stopDemo();
  if (watcher) watcher.stop();
  process.exit(0);
});