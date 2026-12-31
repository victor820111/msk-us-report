// node test/report.test.js：跑遍每個結構的每種異常，檢查句子；再比對幾份完整報告。加 -v 印出範例。
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'../src/',f),'utf8');
const m={exports:{}};new Function('module',rd('config.js')+'\n'+rd('report.js')+'\n'+rd('procs.js'))(m);
const {REGIONS,FIND,KIND,fieldsOf,findsOf,build,keyOf}=m.exports,bad=[],V=process.argv.includes('-v');let n=0;
const cfg={style:'prose',probe:['high-frequency linear'],planes:true,int:'C'};
const ok=(c,t)=>{n++;if(!c)bad.push(t)};
function lint(t,w){n++;for(const [re,why] of [[/undefined|null|NaN|\[object|\{|\}/,'漏值'],[/ {2,}(?!Chart)/,'連續空格'],[/ [,.;)]/,'標點前空格'],[/\.\.|,,|, \./,'重複標點'],[/[^\x00-\x7F]/,'非 ASCII'],[/\ba ([aeio]|8|11\b|18\b)/i,'冠詞 a'],[/\ban [bcdfgjklmnpqrstvwxyz]/i,'冠詞 an'],[/\bthe (right |left )?the\b/i,'the 重複'],[/\b(\w{3,}) \1\b/i,'重複字'],[/(?:^|[:.] )The (?:(?!of |within |attachment)[\w-]+ ){0,8}(?:(?:tendons|joints|bursae|muscles|nerves|ligaments|pulleys) is|(?:tendon|joint|bursa|muscle|nerve|ligament|pulley) are)\b/m,'單複數'],[/(joints|recess|recesses|bursae|nerves) effusion/,'用語']])if(re.test(t))bad.push(`${why} @${w}: ${t.match(re)[0]} … ${t.slice(Math.max(0,t.search(re)-60),t.search(re)+60).replace(/\n/g,' / ')}`)}
const S1=()=>({pt:{date:'2026/01/02'},ind:[],tech:{},lim:[],rec:{},ex:{}});
const ids=new Set();
for(const R of REGIONS){const seen=new Set(),sub=R.sub?R.sub[1][0]:'',k=keyOf(R.id,'R',sub);
 for(const s of R.all){ok(!seen.has(s.id),`${R.id} 代號重複 ${s.id}`);seen.add(s.id);ok(KIND[s.k],`${R.id}.${s.id} 種類不存在`);
  if(s.k==='dyn')ok(s.how&&s.di&&s.norm&&s.dyn,`${R.id}.${s.id} dyn 設定不全`);if(s.k==='cyst')ok(s.cy,`${s.id} 缺 cy`);
  if(['cyst','dyn','mass','fluid','fb'].includes(s.k)&&s.k!=='cyst')ok(s.norm,`${s.id} 缺正常句`);
  for(const nt of ['n']){const st=S1();st.ex[k]={s:{[s.id]:{v:nt,m:Object.fromEntries((s.m||[]).map(f=>[f.k,'5']))}},site:'posterior forearm'};for(const style of ['prose','list']){const b=build(st,{...cfg,style});lint(b.H+'\n'+b.F+'\n'+b.I,`${R.id}.${s.id} 正常 ${style}`);ok(b.F.length>20,`${s.id} 正常句是空的`)}}
  for(const f of findsOf(s)){ids.add(f);if(!FIND[f]){bad.push(`${s.id} 沒有這個發現 ${f}`);continue}
   const F=fieldsOf(f,s),max=Math.max(1,...F.map(x=>x.o?x.o.length:1));
   for(let i=-1;i<max;i++)for(const mm of [0,1]){const v={};if(i>=0)for(const q of F)v[q.k]=q.o?(q.m?(mm?q.o.map(z=>z.en):[q.o[i%q.o.length].en]):q.o[i%q.o.length].en):String(3+i);
    const st=S1();st.ex[k]={s:{[s.id]:{v:'a',f:{[f]:v},m:mm?Object.fromEntries((s.m||[]).map(q=>[q.k,q.k==='rfc'?'7':'12'])):{}}},site:'posterior forearm'};
    for(const style of ['prose','list']){const b=build(st,{...cfg,style});lint(b.F+'\n'+b.I,`${R.id}.${s.id}.${f}#${i}`);if(f!=='nvar')ok(/right/i.test(b.I),`${R.id}.${s.id}.${f} Impression 沒有側別: ${b.I}`)}}}}
 for(const [z,s,f] of R.q){ok(R.by[s]&&findsOf(R.by[s]).includes(f),`${R.id} 捷徑對不到: ${z}`)}
 for(const [a,b] of R.neg)for(const s of a){ok(R.by[s],`${R.id} neg 對不到 ${s}`);ok(b.some(f=>findsOf(R.by[s]).includes(f)),`${R.id} neg ${s} 沒有對應發現`)}
 const st=S1();st.ex[k]={s:Object.fromEntries(R.all.map(s=>[s.id,{v:'n'}])),site:'forearm'};const b=build(st,cfg);lint(b.H+b.F+b.I,R.id+' 全正常');ok(!/Not evaluated/.test(b.F),R.id);if(R.req.length)ok(/^(1\. )?Unremarkable ultrasound examination of the right/.test(b.I)&&/, complete/.test(b.H),R.id+' 全正常應為完整檢查: '+b.I);if(V)console.log('\n#### '+R.id+'\n'+b.H+'\n'+b.F+'\n'+b.I)}
for(const f in FIND)ok(ids.has(f),'沒有用到的發現 '+f);
// 完整情境
const nm=(R,ids)=>Object.fromEntries(REGIONS.find(r=>r.id===R).all.filter(s=>s.req&&!ids.includes(s.id)).map(s=>[s.id,{v:'n'}]));
const has=(b,k,...t)=>t.forEach(x=>ok(b[k].includes(x),`少了「${x}」\n${b[k]}`)),not=(b,k,...t)=>t.forEach(x=>ok(!b[k].includes(x),`不該有「${x}」\n${b[k]}`));
{const st=S1();st.ind=['shoulder pain'];st.ex[keyOf('shoulder','R')]={s:{...nm('shoulder',['ssp','cmus','sasd']),ssp:{v:'a',f:{ftt:{ext:'focal',loc:['anterior','distal insertional'],sax:'10',lax:'15',ret:'12',bic:'6'},tend:{}}},cmus:{v:'a',f:{atro:{sev:'moderate',bulk:'reduced'}}},sasd:{v:'a',f:{burs:{thk:'3',ct:['simple fluid'],dop:'none'}}}}};
 const b=build(st,cfg);if(V)console.log('\n==== cuff\n'+b.H+'\n\n'+b.F+'\n\n'+b.I,b.A);
 has(b,'H','Ultrasound of the right shoulder, complete','Indication: Shoulder pain.','Doppler imaging was used');has(b,'F','focal full-thickness tear of the anterior, distal insertional supraspinatus tendon, measuring 10 x 15 mm (short axis x long axis), with 12 mm of tendon retraction','6 mm posterior to the intra-articular biceps');
 has(b,'I','1. Focal full-thickness tear of the right supraspinatus tendon (10 x 15 mm, 12 mm retraction) with background tendinosis.','Right subacromial-subdeltoid bursitis.');not(b,'I','No sonographic evidence of rotator cuff tear','Unremarkable','Tendinosis of');ok(!b.A.length,'不該有提醒 '+b.A)}
{const st=S1();st.ex[keyOf('wrist','L')]={s:{...nm('wrist',['medn']),medn:{v:'a',m:{csa:'15',rfc:'7'},f:{enl:{fx:['hypoechoic','loss of the fascicular pattern'],loc:['at the carpal tunnel inlet']}}}}};const b=build(st,cfg);
 has(b,'F','difference 8 mm2, ratio 2.1');has(b,'I','Enlargement of the left median nerve at the carpal tunnel inlet (cross-sectional area 15 mm2), supportive of carpal tunnel syndrome.');ok(b.recs.includes('ncs'),'應建議電學檢查');if(V)console.log('\n==== cts\n'+b.F+'\n'+b.I)}
{const st=S1();st.ex[keyOf('hip','R')]={s:{...nm('hip',['gmed','gmin']),gmed:{v:'a',f:{tend:{sev:'mild'}}},gmin:{v:'a',f:{tend:{sev:'mild'}}}}};has(build(st,cfg),'I','Mild tendinosis of the right gluteus medius and gluteus minimus tendons.','No sonographic evidence of gluteal tendon tear.')}
{const st=S1();st.ex[keyOf('knee','R')]={s:{kj:{v:'a',f:{eff:{amt:'small'}}},bk:{v:'n'}}};st.ex[keyOf('knee','L')]={s:nm('knee',[])};const b=build(st,cfg);if(V)console.log('\n==== both knees\n'+b.H+'\n\n'+b.F+'\n\n'+b.I,b.A);
 has(b,'H','right knee, limited; Ultrasound of the left knee, complete');has(b,'F','RIGHT KNEE\n','LEFT KNEE\n','Not evaluated: quadriceps tendon;');has(b,'I','1. Small right knee joint effusion.\n2. Right knee: No popliteal cyst.\n3. Unremarkable ultrasound examination of the left knee. No sonographic evidence of extensor mechanism tear. No popliteal cyst.')}
{const st=S1();st.ex[keyOf('knee','R')]={int:'L',s:{pt:{v:'n'}}};const b=build(st,cfg);not(b,'F','Not evaluated');has(b,'I','No sonographic abnormality of the evaluated structures of the right knee.')}
{const st=S1();st.indT='左膝痛';st.ex[keyOf('knee','R')]={int:'L',s:{pt:{v:'a',f:{}},ret:{v:'n'}}};const b=build(st,cfg);ok(b.A.some(x=>/左側，但檢查的是右側/.test(x)),'側別不符要提醒');ok(b.A.some(x=>/還沒選異常內容/.test(x)),'空白異常要提醒')}
{const st=S1();st.ex[keyOf('wrist','R')]={int:'L',s:{medn:{v:'n',m:{csa:'14'}}}};ok(build(st,cfg).A.some(x=>/超過參考值/.test(x)),'CSA 超標標正常要提醒')}
{const st=S1();st.ex[keyOf('finger','R','thumb')]={int:'L',s:{a1:{v:'a',f:{pthk:{thk:'1.2',trg:'triggering'}}}}};has(build(st,cfg),'I','Thickening of the right thumb A1 pulley, compatible with stenosing flexor tenosynovitis (trigger thumb).')}
{const st=S1();st.ex[keyOf('foot','R')]={int:'L',s:{mtp:{v:'a',f:{eff:{loc:['first'],amt:'small'},crys:{loc:['first'],fx:['double contour sign']}}}}};const b=build(st,cfg);has(b,'F','small first metatarsophalangeal joint effusion');has(b,'I','gout','right first metatarsophalangeal joint')}
{const st=S1();st.ex[keyOf('mass','M')]={site:'posterior neck',s:{lump:{v:'a',f:{mass:{sax:'12',lax:'20',lay:'subcutaneous',sus:'a lipoma'}}}}};has(build(st,cfg),'I','Posterior neck subcutaneous soft tissue mass (12 x 20 mm), most compatible with a lipoma.')}
{const st=S1();ok(build(st,cfg).F==='','空白要是空的')}
// ---------- 介入
{const {PREG,TY,TECH,DRUG,DEPTH,CONF,HOME,RISK,SKIN,STER,WHY,COMP,ASPC,SENT,DIRS,pkey,newProc}=m.exports;
 const PC=()=>({cw:1,cv:1,risk:['bleeding','infection','soft tissue injury'],to:1,skin:'chlorhexidine-alcohol',ster:['a sterile transducer cover','sterile gel'],tol:'well',none:1,home:{}});
 const full=p=>Object.assign(p,{ga:'22',len:'1.5',cf:CONF.map(c=>c[0]),la:{on:1,pc:'1',ml:'2'}});
 const dose=d=>({...(d.u?{dose:'40'}:{}),ml:'1',...(d.pc?{pc:d.pc[0]}:{}),...(d.kind?{kind:d.kind[0][0]}:{}),...(d.tx?{tx:'Brand'}:{})});
 for(const R of PREG){const seen=new Set();ok(R.ind&&R.ind.length||R.id==='mass',`${R.id} 缺適應症`);
  for(const T of R.t){const w=`介入 ${R.id}.${T.id}`;ok(!seen.has(T.id),w+' 代號重複');seen.add(T.id);ok(TY[T.ty],w+' 種類');ok(T.ap.length,w+' 沒有路徑');ok(!/\{(?!s\}|lv\})/.test(T.en),w);
   ok(T.en.includes('{lv}')===!!(T.lv||T.lvT),w+' lv 設定不一致');for(const a of T.ap)ok(a.z&&a.v&&/^[io]$/.test(a.p)&&!/[^\x00-\x7F]/.test(a.v+a.d),w+' 路徑格式 '+a.z);
   const KS=T.k||TY[T.ty].k;for(const k of KS)ok(TECH[k],w+' 術式 '+k);
   const run=(p,tag)=>{for(const style of ['prose','list'])for(const side of T.mid?['']:['R','L']){const st=S1();st.pc=PC();st.px={[pkey(R.id,side,R.subs?'middle finger':'',T.id)]:p};const b=build(st,{...cfg,style});lint([b.H,b.F,b.P,b.I,b.R].join('\n'),w+' '+tag);
     if(!T.mid){ok((side==='R'?/right/i:/left/i).test(b.I),`${w} ${tag} Impression 沒側別：${b.I}`);ok(!(side==='R'?/\bleft\b/i:/\bright\b/i).test(b.H+b.P+b.I),`${w} 側別錯`)}
     ok(!/Not evaluated/.test(b.F),w);ok(b.P.split('needle').length>1,w+' 沒有針')}};
   const LV=T.lv?[[T.lv[0][0]],...(T.lvm?[[T.lv[0][0],T.lv[1][0]]]:T.lv.slice(1).map(l=>[l[0]]))]:[[]];
   for(const lv of LV)for(const k of [...KS.map(k=>[k]),KS])for(const a of T.ap){const p=full(Object.assign(newProc(T),{k,lv,vw:a.v,pl:a.p,dir:a.d,site:'dorsal forearm',asp:{ml:'5',c:'clear yellow',to:['cell count','crystal analysis']},fen:'25',lav:{n:'single',r:'yes'},cores:'3',ptx:1,dr:{tri:dose(DRUG[0]),lid:dose(DRUG[4])}}));run(p,k.join('+'))}
   for(const d of DRUG)run(Object.assign(newProc(T),{k:[KS[KS.length-1]],lv:LV[0],site:'dorsal forearm',dr:{[d.id]:dose(d)},cf:['tip','spr']}),d.id);
   for(const dep of DEPTH)run(Object.assign(newProc(T),{k:['inj'],lv:LV[0],site:'dorsal forearm',dep:dep[0],cf:['tip','spr'],dr:{prp:dose(DRUG[10])}}),dep[0]);
   for(const f of TY[T.ty].pre)run(Object.assign(newProc(T),{k:[KS[0]],lv:LV[0],site:'dorsal forearm',pre:[f.split('|')[0]]}),f);
   run(Object.assign(newProc(T),{lv:LV[0],site:'dorsal forearm'}),'空白')}}
 const mk=(r,side,id,o,pc,sub='')=>{const st=S1();st.pc={...PC(),...pc};st.px={[pkey(r,side,sub,id)]:Object.assign(newProc(PREG.find(x=>x.id===r).by[id]),o)};return st};
 {const st=mk('shoulder','R','lhb',{k:['inj'],vw:'S',pl:'i',dir:'lateral to medial',ga:'22',len:'1.5',la:{on:1,pc:'1',ml:'2'},pre:['tendon sheath fluid','no tendon tear'],cf:['tip','spr','img'],dr:{tri:{dose:'20',ml:'0.5'},lid:{pc:'1',ml:'1'}}},{p0:'8',p1:'2',home:{inf:1}});st.ind=['shoulder pain'];const b=build(st,cfg);
  if(V)console.log('\n==== 介入 LHB\n'+[b.H,b.F,b.P,b.I,b.R].join('\n\n'),b.A);
  has(b,'H','Examination: Ultrasound-guided corticosteroid injection of the right biceps brachii long head tendon sheath','Technique: Ultrasound guidance was performed');has(b,'F','showed tendon sheath fluid and no tendon tear.');
  has(b,'P','The benefits and potential risks of the procedure (bleeding, infection, and soft tissue injury) were discussed, and written and verbal informed consent was obtained.','With the transducer in short axis to the tendon, a 22-gauge, 1.5-inch needle was advanced in-plane from lateral to medial into the right biceps brachii long head tendon sheath','Triamcinolone acetonide 20 mg (0.5 mL) and 1 mL of 1% lidocaine (total volume 1.5 mL) were injected.','without intratendinous injection');
  has(b,'I','2. Successful ultrasound-guided corticosteroid injection of the right biceps brachii long head tendon sheath, without immediate complication. Pain score 8/10 before and 2/10 after the procedure.');ok(!b.A.length,'完整紀錄不該有提醒：'+b.A)}
 {const st=mk('knee','L','kj',{k:['asp','inj'],ga:'18',pl:'i',cf:['tip','img'],asp:{ml:'35',c:'cloudy yellow',to:['cell count','Gram stain and culture']},dr:{tri:{dose:'40'},bup:{pc:'0.25',ml:'3'}}});const b=build(st,cfg);if(V)console.log('\n==== 介入 膝\n'+b.P+'\n\n'+b.I,b.A);
  has(b,'I','Successful ultrasound-guided aspiration and corticosteroid injection of the left knee joint');has(b,'P','A total of 35 mL of cloudy yellow fluid was aspirated and sent for cell count, and Gram stain and culture.');ok(b.A.some(a=>a.includes('懷疑感染'))&&b.A.some(a=>a.includes('軟骨毒性')),'缺膝關節提醒'+b.A)}
 {const st=mk('elbow','R','cet',{k:['fen','inj'],ga:'18',pl:'i',cf:['tip','spr','img'],fen:'25',dr:{prp:{kind:'leukocyte-rich',ml:'3'}}},{home:{nsaid:1}});const b=build(st,cfg);if(V)console.log('\n==== 介入 CET\n'+b.P+'\n\n'+b.I+'\n\n'+b.R,b.A);
  has(b,'I','percutaneous needle tenotomy and platelet-rich plasma injection of the right common extensor tendon');has(b,'P','into the abnormal portion of the right common extensor tendon','Approximately 25 needle passes','An injection of 3 mL of leukocyte-rich platelet-rich plasma was then performed.');has(b,'R','Avoid NSAIDs and ice for 2 weeks.');
  st.px[Object.keys(st.px)[0]].dr={tri:{dose:'10'}};ok(build(st,cfg).A.some(a=>a.includes('類固醇不打進')),'肌腱內類固醇要提醒')}
 {const st=mk('shoulder','L','calc',{k:['lav','inj'],lv:['supraspinatus'],ga:'18',pl:'i',cf:['tip','spr','img'],lav:{n:'single',r:'yes'},dr:{mpa:{dose:'40',ml:'1'},lid:{pc:'1',ml:'4'}}});const b=build(st,cfg);if(V)console.log('\n==== 介入 鈣化\n'+b.P+'\n\n'+b.I,b.A);has(b,'I','lavage and aspiration (barbotage) of the calcific deposit in the left supraspinatus tendon, with subacromial-subdeltoid bursal corticosteroid injection')}
 {const st=mk('spine','R','cfac',{k:['inj'],lv:['C4-C5','C5-C6'],ga:'25',pl:'i',cf:['tip','img'],dr:{tri:{dose:'10'}}});const b=build(st,cfg);has(b,'I','right C4-C5 and C5-C6 facet joints');ok(b.A.some(a=>a.includes('non-particulate')),'頸部類固醇提醒');st.px[Object.keys(st.px)[0]].dr={dex:{dose:'4'}};ok(!build(st,cfg).A.some(a=>a.includes('non-particulate')),'dexamethasone 不該提醒')}
 {const st=mk('elbow','R','olb',{k:['inj'],ga:'25',pl:'i',cf:['tip','img'],dr:{tri:{dose:'10'}}});ok(build(st,cfg).A.some(a=>a.includes('先排除感染')),'鷹嘴滑囊提醒')}
 {const st=mk('spine','','cau',{k:['inj'],ga:'22',pl:'i',cf:['tip','spr','img'],dr:{dex:{dose:'5',ml:'1'},ns:{ml:'9'}}});const b=build(st,cfg);ok(!b.A.some(a=>a.includes('左右側')),'尾骶不分側');has(b,'P','through the sacrococcygeal ligament into the caudal epidural space','(total volume 10 mL)')}
 {const st=mk('shoulder','R','sasd',{k:['inj'],cf:['tip'],dr:{tri:{dose:'20'}}});st.px[pkey('shoulder','R','','ghj')]=Object.assign(newProc(PREG[0].by.ghj),{k:['inj'],n:2,dr:{tri:{dose:'20'}}});st.ex[keyOf('shoulder','R')]={s:{ssp:{v:'a',f:{tend:{}}}}};const b=build(st,cfg);if(V)console.log('\n==== 診斷＋兩個介入\n'+[b.H,b.F,b.P,b.I].join('\n\n'),b.A);
  has(b,'H','Ultrasound of the right shoulder, limited; Ultrasound-guided');has(b,'P','RIGHT SUBACROMIAL-SUBDELTOID BURSA\n','RIGHT GLENOHUMERAL JOINT\n');ok(!/Not evaluated/.test(b.F),'同部位有介入時不列未評估');has(b,'I','1. Tendinosis');
  st.ex[keyOf('shoulder','R')].int='C';ok(/Not evaluated/.test(build(st,cfg).F),'明選完整檢查仍要列未評估')}
 {const st=mk('hip','R','hipj',{k:['inj']},{cw:0,cv:0,to:0,skin:'',none:0,ster:[],tol:''});const b=build(st,cfg);ok(!/consent|time-out|chlorhexidine|complication|confirmed|archived|Successful|tolerated/i.test(b.P.replace(/time guidance/,'')+b.I)||0,'沒點的事不能寫：'+b.P+b.I);ok(b.A.some(a=>a.includes('同意、time-out')),'要列缺項')}
}
{const h=rd('app.html');for(const [f,g] of [['pre','preP'],['post','postP']])ok(h.includes(`function ${f}(){if(PM())return ${g}();`),`介入模式的 ${f}() 要畫介入內容`)}
console.log(n,'checks,',bad.length,'failed');if(bad.length){console.log([...new Set(bad)].slice(0,40).join('\n'));process.exitCode=1}
