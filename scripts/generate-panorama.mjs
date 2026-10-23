import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = process.argv[2] || 'C:\\Users\\cc\\Desktop\\CC\\水利智能巡检';
const PORT = 9335;
const profile = path.join(OUT, 'scripts', '.pano-profile');
const shotDir = path.join(OUT, 'web', 'public', 'panorama');
fs.mkdirSync(shotDir, { recursive: true });
const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-first-run',
  '--remote-debugging-port=' + PORT, '--user-data-dir=' + profile,
  '--window-size=1600,1000', '--hide-scrollbars', 'about:blank',
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitJson(url, tries = 60) {
  for (let i = 0; i < tries; i += 1) {
    try { const r = await fetch(url); if (r.ok) return await r.json(); } catch (e) { /* retry */ }
    await sleep(200);
  }
  throw new Error('CDP not ready');
}
await waitJson('http://127.0.0.1:' + PORT + '/json/version');
const login = await (await fetch('http://127.0.0.1:8080/api/v1/auth/login', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username: 'admin', password: 'admin123' }),
})).json();
const token = login.data.token;
const user = login.data.user;
const target = await (await fetch('http://127.0.0.1:' + PORT + '/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
let seq = 0; const pending = new Map();
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const p = pending.get(msg.id); pending.delete(msg.id);
    msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result);
  }
};
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
function send(method, params = {}) {
  return new Promise((res, rej) => { const id = ++seq; pending.set(id, { resolve: res, reject: rej }); ws.send(JSON.stringify({ id, method, params })); });
}
await send('Page.enable');
await send('Runtime.enable');
await send('Page.navigate', { url: 'http://127.0.0.1:5173/login' });
await sleep(2000);
await send('Runtime.evaluate', { expression: "localStorage.setItem('hc_token'," + JSON.stringify(token) + ");localStorage.setItem('hc_user'," + JSON.stringify(JSON.stringify(user)) + ")" });
await send('Page.navigate', { url: 'http://127.0.0.1:5173/embed/twin?embed=1' });
await sleep(7000);
const check = await send('Runtime.evaluate', { expression: 'typeof window.__capturePanorama', returnByValue: true });
console.log('capture hook:', check.result.value);
const result = await send('Runtime.evaluate', { expression: 'window.__capturePanorama()', awaitPromise: true, returnByValue: true });
if (!result.result || !result.result.value) throw new Error('capture returned empty');
const faces = result.result.value;
for (const [name, dataUrl] of Object.entries(faces)) {
  const b64 = String(dataUrl).split(',')[1];
  const buf = Buffer.from(b64, 'base64');
  fs.writeFileSync(path.join(shotDir, name + '.jpg'), buf);
  console.log(name, buf.length);
}
ws.close(); chrome.kill();
setTimeout(() => process.exit(0), 300);
