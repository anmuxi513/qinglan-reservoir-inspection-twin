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
  '--window-size=1920,1080', '--hide-scrollbars', 'about:blank'
], { stdio: 'ignore' });

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function waitJson(url, tries = 50) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(url); if (r.ok) return await r.json(); } catch (e) {}
    await sleep(200);
  }
  throw new Error('CDP not ready: ' + url);
}
const ver = await waitJson('http://127.0.0.1:' + PORT + '/json/version');
const USER = process.env.CAPTURE_USER || 'admin';
const PASS = process.env.CAPTURE_PASS || (USER === 'admin' ? 'admin123' : 'demo123');
const loginRes = await fetch('http://127.0.0.1:8080/api/v1/auth/login', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username: USER, password: PASS })
});
const login = await loginRes.json();
if (!login || login.code !== 0) throw new Error('login failed: ' + JSON.stringify(login));
const token = login.data.token;
const user = login.data.user;

const target = await (await fetch('http://127.0.0.1:' + PORT + '/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
let seq = 0; const pending = new Map();
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { const { resolve, reject } = pending.get(msg.id); pending.delete(msg.id); msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result); }
};
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
function send(method, params = {}) {
  return new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
}
await send('Page.enable');
await send('Runtime.enable');
await send('Page.navigate', { url: 'http://127.0.0.1:5173/login' });
await sleep(2500);
const expr = "localStorage.setItem('hc_token', " + JSON.stringify(token) + "); localStorage.setItem('hc_user', " + JSON.stringify(JSON.stringify(user)) + "); 'ok'";
await send('Runtime.evaluate', { expression: expr, returnByValue: true });
await send('Runtime.evaluate', { expression: "localStorage.setItem('hydro-theme','light'); document.documentElement.classList.remove('dark');", returnByValue: true });
for (const page of PAGES) {
  let route = page === 'inspection-detail' ? 'inspection' : page === 'cesium-globe' ? 'cesium' : page === 'ai-service-demo' ? 'ai-service' : page === 'dji-bridge-demo' ? 'dji-bridge' : page === 'dashboard-cesium' || page === 'dashboard-vr' || page === 'dashboard-admin' || page === 'dashboard-layers' || page === 'dashboard-scan' || page === 'dashboard-date' || page === 'dashboard-range' || page === 'dashboard-tip' || page === 'dashboard-probe' || page === 'dashboard-hover' || page === 'dashboard-click' || page === 'dashboard-twin-debug' || page === 'dashboard-twin-direct' || page === 'dashboard-twin-click' || page === 'dashboard-cesium-debug' || page === 'dashboard-twin-label-probe' || page === 'dashboard-twin-label-click' || page === 'dashboard-vr-pick-probe' ? 'dashboard' : page === 'inspection-dark' || page === 'inspection-settings' || page === 'inspection-profile' || page === 'inspection-collapsed' || page === 'inspection-create' || page === 'inspection-settings-dark' ? 'inspection' : page;
  route = route.replace(/-expert$/, '');
  const url = 'http://127.0.0.1:5173/' + route;
  await send('Page.navigate', { url });
  await sleep(page === 'twin' ? 5000 : page.startsWith('cesium') ? 9000 : page === 'vr' ? 5000 : 3500);
  if (page !== 'inspection-dark') {
    await send('Runtime.evaluate', { expression: "localStorage.setItem('hydro-theme','light'); document.documentElement.classList.remove('dark');", returnByValue: true });
  }
  if (page === 'dashboard-range') {
    let cr = await send('Runtime.evaluate', { expression: "(() => { const b=document.querySelector('.cp-time .el-date-editor'); if(!b) return 'no-btn'; b.click(); return 'opened'; })()", returnByValue: true });
    await sleep(500);
    cr = await send('Runtime.evaluate', { expression: "(() => { const cells=[...document.querySelectorAll('.cp-date-popper .el-date-table td.available')].filter(td=>!td.classList.contains('prev-month')&&!td.classList.contains('next-month')); const a=cells.find(td=>td.textContent.trim()==='18'); if(!a) return 'no-start'; a.click(); return 'start'; })()", returnByValue: true });
    console.log('range start:', cr.result.value);
    await sleep(700);
    cr = await send('Runtime.evaluate', { expression: "(() => { const cells=[...document.querySelectorAll('.cp-date-popper .el-date-table td.available')].filter(td=>!td.classList.contains('prev-month')&&!td.classList.contains('next-month')); const b=cells.find(td=>td.textContent.trim()==='20'); if(!b) return 'no-end'; b.click(); return 'end'; })()", returnByValue: true });
    console.log('range end:', cr.result.value);
    await sleep(500);
    cr = await send('Runtime.evaluate', { expression: "(() => { const b=document.querySelector('.cp-time-btn'); if(!b) return 'no-query'; b.click(); return 'queried'; })()", returnByValue: true });
    console.log('range query:', cr.result.value);
    await sleep(300);
    const vr = await send('Runtime.evaluate', { expression: "(() => { const xs=[...document.querySelectorAll('.cp-time .el-range-input')].map(i=>i.value); return JSON.stringify(xs); })()", returnByValue: true });
    console.log('range values:', vr.result.value);
    await sleep(1500);
  }
  if (page === 'dashboard-hover' || page === 'dashboard-click') {
    const marker = { id: 9008, code: 'QLSK-DF-2026-9008', category: 'DF', categoryName: '变形位移', level: 'Ⅱ', part: '坝顶', station: 'K0+060', status: '待复核', confidence: 0.8, imageUrl: '' };
    const payload = page === 'dashboard-click'
      ? { type: 'scene-marker-click', id: 9008, marker }
      : { type: 'scene-marker-hover', marker, x: 940, y: 380 };
    const expr = "(() => { const f=document.querySelector('iframe'); if(!f||!f.contentWindow) return 'no-frame'; f.contentWindow.eval(" + JSON.stringify("window.parent.postMessage(" + JSON.stringify(payload) + ", '*')") + "); return 'sent'; })()";
    const cr = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
    console.log('marker msg:', cr.result.value);
    await sleep(1200);
  }
  if (page === 'dashboard-twin-label-click') {
    await sleep(1200);
    const cr = await send('Runtime.evaluate', { expression: "(() => { const f=document.querySelector('iframe'); const d=f&&f.contentWindow&&f.contentWindow.document; const el=d&&d.querySelector('.twin-defect-label'); if(!el) return 'no-label'; const r=el.getBoundingClientRect(); el.click(); return JSON.stringify(r); })()", returnByValue: true });
    console.log('label click:', cr.result.value);
    await sleep(1400);
  }
  if (page === 'dashboard-vr-pick-probe') {
    let cr = await send('Runtime.evaluate', { expression: "(() => { const b=[...document.querySelectorAll('.cp-mode button')].find(x=>x.textContent.includes('720')); b&&b.click(); return 'mode'; })()", returnByValue: true });
    await sleep(3500);
    cr = await send('Runtime.evaluate', { expression: "(() => { const f=document.querySelector('iframe'); const w=f&&f.contentWindow; const s=w&&w.__vrScene; if(!s) return 'no-scene'; const item=s._pickItem({clientX:1257,clientY:533}); if(item&&s.cb.onHotspotHover) s.cb.onHotspotHover(item,{x:1257,y:533}); return item ? item.code : 'no-item'; })()", returnByValue: true });
    console.log('vr pick:', JSON.stringify(cr));
    await sleep(800);
  }
  if (page === 'dashboard-twin-label-probe') {
    await sleep(1200);
    const cr = await send('Runtime.evaluate', { expression: "(() => { const f=document.querySelector('iframe'); const w=f&&f.contentWindow; const s=w&&w.__twinScene; if(!s) return 'no-scene'; return JSON.stringify({labels:(s.defectLabels||[]).length, els:[...(w.document.querySelectorAll('.twin-defect-label')||[])].slice(0,2).map(e=>({text:e.textContent,rect:e.getBoundingClientRect().toJSON(),display:w.getComputedStyle(e).display,pe:w.getComputedStyle(e).pointerEvents}))}); })()", returnByValue: true });
    console.log('twin labels:', cr.result.value);
  }
  if (page === 'dashboard-twin-direct') {
    await sleep(1200);
    const cr = await send('Runtime.evaluate', { expression: "(() => { const f=document.querySelector('iframe'); const w=f && f.contentWindow; const s=w && w.__twinScene; if(!s) return 'no-scene'; const d=s._defectAt({clientX:1095,clientY:553}); if(d&&s.cb.onHoverDefect) s.cb.onHoverDefect(d,{x:1095,y:553}); return d ? d.code : 'no-hit'; })()", returnByValue: true });
    console.log('twin direct:', JSON.stringify(cr));
    await sleep(800);
  }
  if (page === 'dashboard-cesium-debug') {
    let cr = await send('Runtime.evaluate', { expression: "(() => { const b=[...document.querySelectorAll('.cp-mode button')].find(x=>x.textContent.includes('Cesium')); if(!b) return 'no-mode'; b.click(); return 'mode'; })()", returnByValue: true });
    console.log('cesium mode:', cr.result.value);
    await sleep(6000);
    cr = await send('Runtime.evaluate', { expression: "(() => { const f=document.querySelector('iframe'); const w=f && f.contentWindow; const v=w && w.__cesiumViewer; if(!v) return 'no-viewer'; const t=v.clock.currentTime; return JSON.stringify(v.entities.values.filter(e=>String(e.id).startsWith('defect-')).map(e=>{const p=e.position.getValue(t); const c=v.scene.cartesianToCanvasCoordinates(p); return c ? {x:Math.round(c.x),y:Math.round(c.y),id:e.id} : null;}).filter(Boolean)); })()", returnByValue: true });
    console.log('cesium points:', cr.result.value);
    let pts=[]; try{pts=JSON.parse(cr.result.value)}catch(e){}
    const target=(pts||[]).find(pt=>pt.x>380&&pt.x<1450&&pt.y>120&&pt.y<820);
    console.log('cesium target:', JSON.stringify(target));
    if(target){ await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:target.x,y:target.y}); await sleep(800); }
  }
  if (page === 'dashboard-twin-click') {
    await sleep(1200);
    const cr = await send('Runtime.evaluate', { expression: "(() => { const f=document.querySelector('iframe'); const w=f && f.contentWindow; const s=w && w.__twinScene; if(!s) return 'no-scene'; s.camera.updateMatrixWorld(); const W=w.innerWidth,H=w.innerHeight; const list=s.defectList.map(d=>{const v=d.world.clone().project(s.camera); return {x:Math.round((v.x*.5+.5)*W),y:Math.round((-v.y*.5+.5)*H),z:v.z};}); return JSON.stringify(list); })()", returnByValue: true });
    let pts=[]; try{pts=JSON.parse(cr.result.value)}catch(e){}
    const target=(pts||[]).find(pt=>pt.z>0&&pt.z<1&&pt.x>380&&pt.x<1450&&pt.y>120&&pt.y<820);
    console.log('twin click target:', JSON.stringify(target));
    if(target){ await send('Input.dispatchMouseEvent',{type:'mousePressed',x:target.x,y:target.y,button:'left',clickCount:1}); await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:target.x,y:target.y,button:'left',clickCount:1}); await sleep(1500); }
  }
  if (page === 'dashboard-twin-debug') {
    await sleep(1500);
    const cr = await send('Runtime.evaluate', { expression: "(() => { const f=document.querySelector('iframe'); const w=f && f.contentWindow; const s=w && w.__twinScene; if(!s||!s.camera) return 'no-scene'; s.camera.updateMatrixWorld(); const W=w.innerWidth,H=w.innerHeight; return JSON.stringify(s.defectList.map(d=>{const v=d.world.clone().project(s.camera); return {x:Math.round((v.x*.5+.5)*W),y:Math.round((-v.y*.5+.5)*H),z:Math.round(v.z*1000)/1000,code:d.code};})); })()", returnByValue: true });
    console.log('twin points:', cr.result.value);
    let pts=[]; try{pts=JSON.parse(cr.result.value)}catch(e){}
    const target=(pts||[]).find(pt=>pt.z>0&&pt.z<1&&pt.x>380&&pt.x<1450&&pt.y>120&&pt.y<820);
    console.log('twin target:', JSON.stringify(target));
    if(target){ await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:target.x,y:target.y}); await sleep(800); }
  }
  if (page === 'dashboard-debug') {
    let cr = await send('Runtime.evaluate', { expression: "(() => { const b=[...document.querySelectorAll('.cp-mode button')].find(x=>x.textContent.includes('720')); if(!b) return 'no-mode'; b.click(); return 'mode'; })()", returnByValue: true });
    console.log('debug mode:', cr.result.value);
    await sleep(4500);
    cr = await send('Runtime.evaluate', { expression: "(() => { const f=document.querySelector('iframe'); const w=f && f.contentWindow; const s=w && w.__vrScene; if(!s) return 'no-scene'; const cam=s.camera; cam.updateMatrixWorld(); const W=w.innerWidth,H=w.innerHeight; return JSON.stringify(s.sprites.map(sp=>{const v=sp.position.clone().project(cam); return {x:Math.round((v.x*.5+.5)*W), y:Math.round((-v.y*.5+.5)*H), z:Math.round(v.z*1000)/1000, code:sp.userData.item&&sp.userData.item.code};})); })()", returnByValue: true });
    console.log('debug points:', cr.result.value);
    let pts=[]; try{pts=JSON.parse(cr.result.value)}catch(e){}
    const target=(pts||[]).find(pt=>pt.z>0 && pt.z<1 && pt.x>380 && pt.x<1450 && pt.y>120 && pt.y<820) || (pts||[])[0];
    if(target){ await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:target.x,y:target.y}); await sleep(700); }
    console.log('debug target:', JSON.stringify(target));
    await sleep(300);
  }
  if (page === 'dashboard-probe') {
    const pr = await send('Runtime.evaluate', { expression: "(() => [55,60,62,64,66,68,70,72,75,80,85].map(y => { const els=document.elementsFromPoint(952,y).slice(0,3).map(e => e.tagName + '.' + (e.className||'')); return y + ': ' + els.join(' | '); }))()", returnByValue: true });
    console.log('probe:', JSON.stringify(pr.result.value));
    await sleep(200);
  }
  if (page === 'dashboard-tip') {
    const rc = await send('Runtime.evaluate', { expression: "(() => { const b=document.querySelector('.cp-control'); if(!b) return null; const r=b.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()", returnByValue: true });
    if (rc.result.value) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rc.result.value.x, y: rc.result.value.y });
      await sleep(400);
    }
    console.log('tip hover:', JSON.stringify(rc.result.value));
  }
  if (page === 'dashboard-date') {
    const cr = await send('Runtime.evaluate', { expression: "(() => { const b=document.querySelector('.cp-time .el-date-editor'); if(!b) return 'no-btn'; b.click(); return 'clicked'; })()", returnByValue: true });
    console.log('date open:', cr.result.value);
    await sleep(800);
  }
  if (page === 'dashboard-scan') {
    const cr = await send('Runtime.evaluate', { expression: "(() => { const b=[...document.querySelectorAll('.cp-scene-actions button')].find(x=>x.textContent.includes('扫描巡检')); if(!b) return 'no-btn'; b.click(); return 'clicked'; })()", returnByValue: true });
    console.log('scan click:', cr.result.value);
    await sleep(1800);
  }
  if (page === 'inspection-dark' || page === 'inspection-settings-dark') {
    await send('Runtime.evaluate', { expression: "localStorage.setItem('hydro-theme','dark'); document.documentElement.classList.add('dark'); location.reload();", returnByValue: true });
    await sleep(4500);
  }
  if (page === 'inspection-create') {
    const cr = await send('Runtime.evaluate', { expression: "(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('新建任务')); if(!b) return 'no-btn'; b.click(); return 'clicked'; })()", returnByValue: true });
    console.log('create click:', cr.result.value);
    await sleep(800);
  }
  if (page === 'inspection-collapsed') {
    const cr = await send('Runtime.evaluate', { expression: "(() => { const b=document.querySelector('.admin-hamburger'); if(!b) return 'no-btn'; b.click(); return 'clicked'; })()", returnByValue: true });
    console.log('collapse click:', cr.result.value);
    await sleep(700);
  }
  if (page === 'inspection-settings' || page === 'inspection-settings-dark' || page === 'inspection-profile') {
    const selector = page.startsWith('inspection-settings') ? 'button[title="系统设置"]' : '.admin-avatar-btn';
    const cr = await send('Runtime.evaluate', { expression: "(() => { const b=document.querySelector('" + selector + "'); if(!b) return 'no-btn'; b.click(); return 'clicked'; })()", returnByValue: true });
    console.log('header click:', cr.result.value);
    await sleep(500);
    if (page === 'inspection-profile') {
      const pr = await send('Runtime.evaluate', { expression: "(() => { const it=document.querySelector('.el-dropdown-menu__item'); if(!it) return 'no-item'; it.click(); return 'clicked'; })()", returnByValue: true });
      console.log('profile click:', pr.result.value);
    }
    await sleep(900);
  }
  if (page === 'dashboard-layers') {
    const cr = await send('Runtime.evaluate', { expression: "(() => { const b=document.querySelector('button[title=\"图层控制\"]'); if(!b) return 'no-btn'; b.click(); return 'clicked'; })()", returnByValue: true });
    console.log('layer click:', cr.result.value);
    await sleep(1000);
  }
  if (page === 'dashboard-cesium' || page === 'dashboard-vr') {
    const label = page === 'dashboard-cesium' ? 'Cesium 实景' : '720° 全景';
    const clickExpr = "(() => { const btn=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('" + label + "')); if(!btn) return 'no-btn'; btn.click(); return 'clicked'; })()";
    const cr = await send('Runtime.evaluate', { expression: clickExpr, returnByValue: true });
    console.log('stage click:', cr.result.value);
    await sleep(page === 'dashboard-cesium' ? 10000 : 6500);
  }
  if (page === 'dashboard-admin') {
    const clickExpr = "(() => { const btn=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('管理后台')||b.textContent.includes('后台管理')); if(!btn) return 'no-btn'; btn.click(); return 'clicked'; })()";
    const cr = await send('Runtime.evaluate', { expression: clickExpr, returnByValue: true });
    console.log('admin click:', cr.result.value);
    await sleep(3000);
  }
  if (page === 'ai-service-demo') {
    const clickExpr = "(() => { const btn=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('开始识别')); if(!btn) return 'no-btn'; btn.click(); return 'clicked'; })()";
    const cr = await send('Runtime.evaluate', { expression: clickExpr, returnByValue: true });
    console.log('ai test click:', cr.result.value);
    await sleep(3500);
  }
  if (page === 'dji-bridge-demo') {
    const clickExpr = "(() => { const btn=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('模拟媒体上传并识别')); if(!btn) return 'no-btn'; btn.click(); return 'clicked'; })()";
    const cr = await send('Runtime.evaluate', { expression: clickExpr, returnByValue: true });
    console.log('dji media click:', cr.result.value);
    await sleep(12000);
  }
  if (page === 'cesium-globe') {
    const clickExpr = "(() => { const btn=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('全球视角')); if(!btn) return 'no-btn'; btn.click(); return 'clicked'; })()";
    const clickRes = await send('Runtime.evaluate', { expression: clickExpr, returnByValue: true });
    console.log('globe click:', clickRes.result.value);
    await sleep(3500);
  }
  if (page === 'inspection-detail') {
    const clickExpr = "(() => { const rows=[...document.querySelectorAll('.el-table__row')]; const row=rows.find(r=>r.textContent.includes('TK-2026-003')) || rows[0]; if(!row) return 'no-row'; const btn=[...row.querySelectorAll('button')].find(b=>b.textContent.includes('详情')); if(!btn) return 'no-btn'; btn.click(); return 'clicked'; })()";
    const clickRes = await send('Runtime.evaluate', { expression: clickExpr, returnByValue: true });
    console.log('detail click:', clickRes.result.value);
    await sleep(1600);
  }
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  const suffix = USER === 'admin' ? '' : '-' + USER;
  const file = path.join(SHOT_DIR, 'preview-mvp-' + page + suffix + '.png');
  fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
  const title = await send('Runtime.evaluate', { expression: 'document.title', returnByValue: true });
  console.log(page, '->', file, 'title=', title.result.value);
}
ws.close();
chrome.kill();
process.exit(0);
