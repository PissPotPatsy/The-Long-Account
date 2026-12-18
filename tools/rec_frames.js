// sitting 144 (shortfall 12): a recorder of the game in motion. Needs Playwright and Chrome (as the checks do).
// usage: node tools/rec_frames.js <urlpath> <outdir> <setupJS> <perFrameJS> <frames> [w] [h] [dt]
// steps the game's own clock and takes each frame from the canvas as a JPEG (no real-time capture)
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('/opt/npm-tools/node_modules/playwright');
const root=path.resolve(__dirname, '..');const types={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
const srv=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,b)=>{if(e){s.writeHead(404);s.end('nf');}else{s.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});s.end(b);}});});
(async()=>{await new Promise(r=>srv.listen(0,r));const port=srv.address().port;const [,,url,out,setup,per,N,W,H,DT]=process.argv;fs.mkdirSync(out,{recursive:true});
const br=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await br.newPage({viewport:{width:+W||640,height:+H||360}});pg.on('pageerror',e=>console.log('PAGEERROR',e.message));
await pg.goto(`http://localhost:${port}${url}`,{waitUntil:'load'});
await pg.evaluate(()=>new Promise(r=>{const t=setInterval(()=>{if(window.__region&&window.__region.state.ready){clearInterval(t);r(1)}},200)}));
const wxw=(url.match(/[?&]wx=([a-z]+)/)||[])[1];if(wxw)await pg.evaluate((w)=>new Promise(r=>{let n=0;const t=setInterval(()=>{const P=window.__region;if((P.wx&&P.wx.id===w)||n++>100){clearInterval(t);r(1)}},200)}),wxw);      // sitting 147: wait for the asked weather to settle, or a journey begun at once is stopped by "The weather turns"
const sr=await pg.evaluate(setup);console.log('SETUP',sr);const dt=+DT||1/15;
for(let i=0;i<+N;i++){const d=await pg.evaluate(`(()=>{const P=window.__region;const i=${i};${per};P.draw=true;P.step(${dt});const c=document.querySelector('canvas');return c.toDataURL('image/jpeg',0.82)})()`);fs.writeFileSync(path.join(out,String(i).padStart(4,'0')+'.jpg'),Buffer.from(d.split(',')[1],'base64'));}
await br.close();srv.close();})();
