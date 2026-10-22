import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = process.argv[2] || 'C:\\Users\\cc\\Desktop\\CC\\水利智能巡检';
const PAGES = (process.argv[3] || 'dashboard,inspection,defects,monitor,users,ai-service,dji-bridge').split(',');
const PORT = 9334;
const profile = path.join(OUT, 'scripts', '.audit-profile');
const chrome = spawn(CHROME, ['--headless=new','--disable-gpu','--no-first-run','--remote-debugging-port='+PORT,'--user-data-dir='+profile,'--window-size=1920,1080','--hide-scrollbars','about:blank'], { stdio:'ignore' });
const sleep = ms => new Promise(r=>setTimeout(r,ms));
async function waitJson(url,tries=60){for(let i=0;i<tries;i++){try{const r=await fetch(url);if(r.ok)return await r.json()}catch(e){}await sleep(200)}throw new Error('cdp')}
await waitJson('http://127.0.0.1:'+PORT+'/json/version');
const login=await (await fetch('http://127.0.0.1:8080/api/v1/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'admin',password:'admin123'})})).json();
const token=login.data.token, user=login.data.user;
const target=await (await fetch('http://127.0.0.1:'+PORT+'/json/new?about:blank',{method:'PUT'})).json();
const ws=new WebSocket(target.webSocketDebuggerUrl);
let seq=0; const pending=new Map(); const events=[];
ws.onmessage=ev=>{const m=JSON.parse(ev.data); if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result);return;} if(m.method==='Network.responseReceived'&&m.params.response.status>=400) events.push({type:'http',status:m.params.response.status,url:m.params.response.url.slice(0,160)}); if(m.method==='Network.loadingFailed'&&!m.params.canceled) events.push({type:'fail',url:(m.params.requestId||'').slice(0,20),err:m.params.errorText}); if(m.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(m.params.type)) events.push({type:'console',level:m.params.type,text:(m.params.args||[]).map(a=>a.value||a.description||'').join(' ').slice(0,200)}); };
await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
function send(method,params={}){return new Promise((res,rej)=>{const id=++seq;pending.set(id,{resolve:res,reject:rej});ws.send(JSON.stringify({id,method,params}))})}
await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
await send('Page.navigate',{url:'http://127.0.0.1:5173/login'}); await sleep(2000);
await send('Runtime.evaluate',{expression:"localStorage.setItem('hc_token',"+JSON.stringify(token)+");localStorage.setItem('hc_user',"+JSON.stringify(JSON.stringify(user))+")"});
for(const page of PAGES){
  events.length=0;
  await send('Page.navigate',{url:'http://127.0.0.1:5173/'+page});
  await sleep(page==='twin'?5500:page==='cesium'?10000:page==='vr'?5000:4000);
  const title=(await send('Runtime.evaluate',{expression:'document.title',returnByValue:true})).result.value;
  const uniq=[...new Map(events.map(e=>[e.type+e.status+e.url+e.text,e])).values()];
  console.log('PAGE',page,'title=',title,'issues=',uniq.length);
  uniq.slice(0,12).forEach(e=>console.log('  ',JSON.stringify(e)));
}
ws.close(); chrome.kill(); process.exit(0);
