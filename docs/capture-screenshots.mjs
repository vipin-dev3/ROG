/**
 * Reproducible UI Screenshot Generator for ROG Gaming Vault
 *
 * Launches a local `vite preview` server from `dist/` and drives headless
 * Chromium/Edge over Chrome DevTools Protocol (zero extra npm dependencies)
 * to regenerate every screenshot in `docs/screenshots/`.
 *
 * Usage:
 *   npm run build
 *   node docs/capture-screenshots.mjs
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = process.cwd();
const SCREENSHOT_DIR = path.join(ROOT, 'docs', 'screenshots');
const PREVIEW_PORT = 4173;
const CDP_PORT = 9229;
const BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}/`;

function findBrowserExecutable() {
  if (process.env.BROWSER_PATH && fs.existsSync(process.env.BROWSER_PATH)) {
    return process.env.BROWSER_PATH;
  }

  const playwrightRoots =
    process.platform === 'win32'
      ? [path.join(process.env.LOCALAPPDATA || '', 'ms-playwright')]
      : process.platform === 'darwin'
        ? [path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright')]
        : [path.join(os.homedir(), '.cache', 'ms-playwright')];

  const playwrightCandidates = [];
  for (const pwRoot of playwrightRoots) {
    if (fs.existsSync(pwRoot)) {
      for (const entry of fs.readdirSync(pwRoot)) {
        if (entry.startsWith('chromium')) {
          const bin =
            process.platform === 'win32'
              ? path.join(pwRoot, entry, 'chrome-win64', 'chrome.exe')
              : process.platform === 'darwin'
                ? path.join(pwRoot, entry, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium')
                : path.join(pwRoot, entry, 'chrome-linux', 'chrome');
          playwrightCandidates.push(bin);
        }
      }
    }
  }

  const candidates =
    process.platform === 'win32'
      ? [
          'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
          path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
          ...playwrightCandidates
        ]
      : process.platform === 'darwin'
        ? [
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
            ...playwrightCandidates
          ]
        : [
            '/usr/bin/google-chrome',
            '/usr/bin/chromium',
            '/usr/bin/chromium-browser',
            '/usr/bin/microsoft-edge',
            ...playwrightCandidates
          ];

  return candidates.find((p) => p && fs.existsSync(p)) || null;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForHttp(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Server not ready yet
    }
    await sleep(250);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function waitForCdpTarget(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const targets = await res.json();
        const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {
      // Browser not ready yet
    }
    await sleep(250);
  }
  throw new Error('Timed out waiting for CDP WebSocket target');
}

function createCdpClient(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map();

    ws.addEventListener('open', () => {
      const send = (method, params = {}) =>
        new Promise((res, rej) => {
          const id = nextId++;
          pending.set(id, { res, rej });
          ws.send(JSON.stringify({ id, method, params }));
        });
      resolve({ send, close: () => ws.close() });
    });

    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      }
    });

    ws.addEventListener('error', (err) => reject(err));
  });
}

async function main() {
  if (!fs.existsSync(path.join(ROOT, 'dist', 'index.html'))) {
    throw new Error('dist/index.html not found. Run `npm run build` first.');
  }

  const browserPath = findBrowserExecutable();
  if (!browserPath) {
    throw new Error('No Chrome/Edge executable found. Set BROWSER_PATH env var.');
  }

  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const tempUserDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rog-cdp-'));

  const viteBin = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  const server = spawn(
    process.execPath,
    [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PREVIEW_PORT), '--strictPort'],
    { cwd: ROOT, stdio: 'ignore' }
  );

  let browser = null;
  let cdp = null;

  try {
    await waitForHttp(BASE_URL);

    browser = spawn(
      browserPath,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        `--remote-debugging-port=${CDP_PORT}`,
        `--user-data-dir=${tempUserDataDir}`,
        '--window-size=1440,900',
        'about:blank'
      ],
      { stdio: 'ignore' }
    );

    const wsUrl = await waitForCdpTarget(CDP_PORT);
    cdp = await createCdpClient(wsUrl);

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });

    const evalJs = async (expression) => {
      const res = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      return res?.result?.value;
    };

    const snap = async (filename) => {
      await sleep(700);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const outPath = path.join(SCREENSHOT_DIR, filename);
      fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
      console.log(`Captured ${filename}`);
    };

    // 1. Login Gateway (unauthenticated)
    await cdp.send('Page.navigate', { url: BASE_URL });
    await sleep(1200);
    await evalJs(`localStorage.clear(); sessionStorage.clear();`);
    await cdp.send('Page.reload', { ignoreCache: true });
    await sleep(1000);
    await snap('01-login-gateway.png');

    // Authenticate session for main views
    await evalJs(`
      localStorage.setItem('rog_auth_token', 'dracula_authorized');
      localStorage.setItem('rog_theme', 'dark');
    `);
    await cdp.send('Page.reload', { ignoreCache: true });
    await sleep(1200);

    // 2. Home Dashboard (Cyber Dark)
    await snap('02-home-dashboard-dark.png');

    // 3. Home Dashboard (Moonlight White)
    await evalJs(`document.querySelector('button[title*="Moonlight White"]')?.click();`);
    await snap('03-home-dashboard-light.png');

    // Switch back to Cyber Dark for remaining shots
    await evalJs(`document.querySelector('button[title*="Cyber Dark"]')?.click();`);
    await sleep(400);

    // 4. Game Vault Library
    await evalJs(`document.querySelector('button[title="Game Vault"]')?.click();`);
    await snap('04-game-vault.png');

    // 5. System Usage & Hardware Telemetry
    await evalJs(`document.querySelector('button[title="System Telemetry"]')?.click();`);
    await sleep(900);
    await snap('05-system-telemetry.png');

    // 6. Dracula Profile - Digital Twin Matrix
    await evalJs(`document.querySelector('button[title="Dracula Profile"]')?.click();`);
    await sleep(1000);
    await snap('06-digital-twin-matrix.png');
  } finally {
    if (cdp) cdp.close();
    if (browser) browser.kill();
    if (server) server.kill();
    await sleep(400);
    try {
      fs.rmSync(tempUserDataDir, { recursive: true, force: true });
    } catch {
      // Best-effort temp profile cleanup on Windows
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
