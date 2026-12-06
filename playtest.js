// Play-test driver for Lentera Pelabuhan Tua (Node 22+, no dependencies).
// Launches the Playwright Chromium with remote debugging, drives the game
// through Chrome DevTools Protocol over the built-in WebSocket client, and
// asserts the full puzzle path with REAL mouse clicks:
//   chest -> take key -> boat (no key? covered separately) -> boat with key
//   -> select oil -> lantern -> win.
// Also records console errors and every network request (must be none
// external). Usage: node playtest.js [base-url]
import { execFile } from 'node:child_process';

const BASE = process.argv[2] || 'http://localhost:8901/index.html';
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`;
const PORT = 9222;

let chromeProc = null;
function launch() {
  return new Promise((resolve, reject) => {
    chromeProc = execFile(CHROME, [
      '--headless=new', '--disable-gpu', '--no-sandbox',
      `--remote-debugging-port=${PORT}`, '--window-size=1280,720', 'about:blank',
    ], () => {});
    chromeProc.on('error', reject);
    setTimeout(resolve, 2500);
  });
}

async function getWsUrl() {
  for (let i = 0; i < 20; i++) {
    try {
      const r = await fetch(`http://localhost:${PORT}/json/list`);
      const targets = await r.json();
      const page = targets.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error('no debuggable page');
}

let msgId = 0;
const pending = new Map();
let ws;
const events = { consoleErrors: [], requests: [] };

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++msgId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evalJs(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error('eval failed: ' + JSON.stringify(r.exceptionDetails));
  return r.result.value;
}

function check(name, cond, extra = '') {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
  if (!cond) process.exitCode = 1;
}

async function main() {
  await launch();
  const url = await getWsUrl();
  ws = new WebSocket(url);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) {
      const { resolve, reject } = pending.get(d.id);
      pending.delete(d.id);
      if (d.error) reject(new Error(d.error.message));
      else resolve(d.result);
    }
    if (d.method === 'Runtime.exceptionThrown') {
      events.consoleErrors.push(JSON.stringify(d.params.exceptionDetails).slice(0, 300));
    }
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') {
      events.consoleErrors.push(d.params.args.map((a) => a.value || a.description || '').join(' '));
    }
    if (d.method === 'Network.requestWillBeSent') {
      events.requests.push(d.params.request.url);
    }
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  // Headless reserves ~200px of the window, so force a true 1280x720
  // viewport: otherwise scene coordinates and click points disagree.
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: BASE });
  await new Promise((r) => setTimeout(r, 1500));

  const st = async () => await evalJs('LENTERA.state()');
  const click = async (x, y) => {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none' });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
    await new Promise((r) => setTimeout(r, 250));
  };

  let s = await st();
  check('game boots, intro dialogue shown', s.dialogue.speaker === 'Nara' && !s.won);
  check('inventory starts empty', !s.hasKey && !s.hasOil);

  // 1. Lantern with nothing: hint, no win.
  await click(250, 140);
  s = await st();
  check('lantern without oil gives hint, no win', !s.won && /minyak/i.test(s.dialogue.text));

  // 2. Boat before key: fisherman asks for the key, no oil yet.
  await click(1000, 440);
  s = await st();
  check('fisherman remembers: no oil without key', s.metFisherman && !s.hasOil && /kunci/i.test(s.dialogue.text));

  // 3. Chest: open, then take the key.
  await click(640, 572);
  s = await st();
  check('chest opens', s.chestOpen && !s.hasKey);
  await click(640, 572);
  s = await st();
  check('key taken and auto-selected', s.hasKey && s.selectedItem === 'key');

  // 4. Lantern with key selected: refused in-story.
  await click(250, 140);
  s = await st();
  check('lantern with key selected refuses, no win', !s.won && /tidak bisa/i.test(s.dialogue.text));

  // 5. Boat with key: fisherman hands over the oil.
  await click(1000, 440);
  s = await st();
  check('fisherman gives oil after seeing key', s.hasOil && s.selectedItem === 'oil');

  // 6. Inventory click toggles selection off and on.
  await click(620, 686); // oil slot
  s = await st();
  check('clicking oil slot deselects it', s.selectedItem === null);
  await click(620, 686);
  s = await st();
  check('clicking oil slot selects it again', s.selectedItem === 'oil');

  // 7. Lantern with oil selected: WIN.
  await click(250, 140);
  s = await st();
  check('lantern lights, win banner state', s.won && s.lanternLit && s.steps === 4, `steps=${s.steps}`);

  // 8. Keyboard restart.
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'r', code: 'KeyR', text: 'r' });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'r', code: 'KeyR' });
  await new Promise((r) => setTimeout(r, 250));
  s = await st();
  check('R restarts the game', !s.won && !s.hasKey && s.steps === 0);

  // 9. No console errors, no external requests.
  const external = events.requests.filter((u) => !u.startsWith('http://localhost') && !u.startsWith('data:') && u !== 'about:blank');
  check('zero console errors', events.consoleErrors.length === 0, events.consoleErrors.join(' | '));
  check('zero external network requests', external.length === 0, external.join(', '));
  console.log(`requests seen (${events.requests.length}): ${[...new Set(events.requests)].join(', ')}`);

  ws.close();
  if (chromeProc) chromeProc.kill();
  process.exit();
}

main().catch((e) => { console.error('PLAYTEST ERROR', e); process.exitCode = 1; process.exit(); });
