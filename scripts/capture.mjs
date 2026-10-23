import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = process.argv[2] || 'C:\\Users\\cc\\Desktop\\CC\\水利智能巡检';
const SHOT_DIR = path.join(OUT, 'docs', 'images', 'mvp');
fs.mkdirSync(SHOT_DIR, { recursive: true });
const PAGES = (process.argv[3] || 'dashboard').split(',');
const PORT = 9333;
const profile = path.join(OUT, 'scripts', '.capture-profile');

const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-first-run',
  '--remote-debugging-port=' + PORT,
  '--user-data-dir=' + profile,
  '--window-size=1920,1080', '--hide-scrollbars', 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitJson(url, tries = 50) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(url); if (r.ok) return await r.json(); } catch (e) {}
    await sleep(200);
  }
  throw new Error('CDP not ready: ' + url);
}
await waitJson('http://127.0.0.1:' + PORT + '/json/version');

const target = await (await fetch('http://127.0.0.1:' + PORT + '/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
let seq = 0;
const pending = new Map();
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
  }
};
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
await send('Page.enable');
await send('Runtime.enable');

const ROUTE_MAP = {
  'dashboard-cesium': 'dashboard',
  'dashboard-vr': 'dashboard',
  'dashboard-detail': 'dashboard',
  'inspection-dark': 'inspection',
  'inspection-detail': 'inspection',
  'inspection-settings': 'inspection',
  'inspection-settings-dark': 'inspection',
  'inspection-profile': 'inspection',
  'ai-service-demo': 'ai-service',
  'dji-bridge-demo': 'dji-bridge',
};

function routeFor(page) {
  return ROUTE_MAP[page] || page;
}

async function clickByText(text) {
  const expr = "(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes(" + JSON.stringify(text) + ")); if(!b) return 'no-btn'; b.click(); return 'clicked'; })()";
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
  return r.result.value;
}

for (const page of PAGES) {
  const route = routeFor(page);
  await send('Page.navigate', { url: 'http://127.0.0.1:5173/' + route });
  await sleep(page === 'dashboard-cesium' ? 11000 : page === 'dashboard-vr' ? 8000 : 6000);

  if (page !== 'inspection-dark' && page !== 'inspection-settings-dark') {
    await send('Runtime.evaluate', {
      expression: "localStorage.setItem('hydro-theme','light'); document.documentElement.classList.remove('dark');",
      returnByValue: true,
    });
  }

  if (page === 'dashboard-detail') {
    await sleep(1200);
    const r = await send('Runtime.evaluate', { expression: "(() => { const f=document.querySelector('iframe'); const d=f&&f.contentWindow&&f.contentWindow.document; const el=d&&d.querySelector('.twin-defect-label'); if(!el) return 'no-label'; el.click(); return 'clicked'; })()", returnByValue: true });
    console.log('detail click:', r.result.value);
    await sleep(1800);
  }
  if (page === 'dashboard-cesium' || page === 'dashboard-vr') {
    const label = page === 'dashboard-cesium' ? 'Cesium 实景' : '720° 全景';
    console.log('stage click:', await clickByText(label));
    await sleep(page === 'dashboard-cesium' ? 10000 : 6500);
  }

  if (page === 'inspection-dark' || page === 'inspection-settings-dark') {
    await send('Runtime.evaluate', {
      expression: "localStorage.setItem('hydro-theme','dark'); document.documentElement.classList.add('dark'); location.reload();",
      returnByValue: true,
    });
    await sleep(4500);
  }

  if (page === 'inspection-settings' || page === 'inspection-settings-dark' || page === 'inspection-profile') {
    const selector = page.startsWith('inspection-settings') ? 'button[title="系统设置"]' : '.admin-avatar-btn';
    const r = await send('Runtime.evaluate', {
      expression: "(() => { const b=document.querySelector(" + JSON.stringify(selector) + "); if(!b) return 'no-btn'; b.click(); return 'clicked'; })()",
      returnByValue: true,
    });
    console.log('header click:', r.result.value);
    await sleep(500);
    if (page === 'inspection-profile') {
      const p = await send('Runtime.evaluate', {
        expression: "(() => { const it=document.querySelector('.el-dropdown-menu__item'); if(!it) return 'no-item'; it.click(); return 'clicked'; })()",
        returnByValue: true,
      });
      console.log('profile click:', p.result.value);
    }
    await sleep(900);
  }

  if (page === 'inspection-detail') {
    const expr = "(() => { const rows=[...document.querySelectorAll('.el-table__row')]; const row=rows.find(r=>r.textContent.includes('TK-2026-003')) || rows[0]; if(!row) return 'no-row'; const b=[...row.querySelectorAll('button')].find(x=>x.textContent.includes('详情')); if(!b) return 'no-btn'; b.click(); return 'clicked'; })()";
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
    console.log('detail click:', r.result.value);
    await sleep(1600);
  }

  if (page === 'ai-service-demo') {
    console.log('ai test click:', await clickByText('开始识别'));
    await sleep(3500);
  }

  if (page === 'dji-bridge-demo') {
    console.log('dji media click:', await clickByText('模拟媒体上传并识别'));
    await sleep(12000);
  }

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  const file = path.join(SHOT_DIR, 'preview-mvp-' + page + '.png');
  fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
  const title = await send('Runtime.evaluate', { expression: 'document.title', returnByValue: true });
  console.log(page, '->', file, 'title=', title.result.value);
}

ws.close();
chrome.kill();
process.exit(0);
