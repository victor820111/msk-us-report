// 用法：node build.js → 先跑測試，再把 src 合成單一離線檔 msk-us-report.html
const fs=require('fs'),path=require('path'),p=f=>path.join(__dirname,f);
require('./test/report.test.js');if(process.exitCode)throw Error('測試沒過，不輸出');
let h=fs.readFileSync(p('src/app.html'),'utf8');const put=(k,f)=>{if(h.split(k).length!==2)throw Error(k);h=h.replace(k,()=>fs.readFileSync(p(f),'utf8').replace(/\r/g,''))};
put('/*CONFIG*/','src/config.js');put('/*REPORT*/','src/report.js');put('/*PROCS*/','src/procs.js');const z=n=>String(n).padStart(2,'0'),D=new Date();h=h.replace('/*VER*/',`${D.getFullYear()}/${z(D.getMonth()+1)}/${z(D.getDate())} ${z(D.getHours())}:${z(D.getMinutes())}`);fs.writeFileSync(p('msk-us-report.html'),h);console.log('msk-us-report.html',(h.length/1024).toFixed(0),'KB');
