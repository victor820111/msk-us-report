// 報告引擎：輸入狀態，輸出 header / findings / impression / 提醒。不碰畫面，test/ 直接測這個檔。
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const and=(a,w='and')=>{a=a.filter(Boolean);const h=a.some(x=>/ and /.test(x));return a.length<2?a.join(''):a.length===2?a.join(`${h?',':''} ${w} `):a.slice(0,-1).join(', ')+`, ${w} `+a[a.length-1]};
const an=s=>(/^(an?|the) /.test(s)?'':/^([aeiou]|8|11[ -]|18[ -])/i.test(s)&&!/^(uni|ulnar-|one)/i.test(s)?'an ':'a ')+s;
const sp=s=>s?s+' ':'';
const r1=x=>Math.round(x*10)/10;
const DIMS=[['sax','short axis'],['lax','long axis'],['dep','depth']];
const sz=v=>{const a=DIMS.filter(d=>v[d[0]]);return a.length?a.map(d=>v[d[0]]).join(' x ')+' mm':''};
const ms=v=>{const a=DIMS.filter(d=>v[d[0]]);return a.length?`, measuring ${sz(v)} (${a.map(d=>d[1]).join(' x ')})`:''};
const par=(...a)=>{a=a.filter(Boolean);return a.length?` (${a.join(', ')})`:''};
const dop=v=>!v.dop?'':v.dop==='none'?', without hyperemia on Doppler imaging':`, with ${v.dop} hyperemia on Doppler imaging`;
const PREP=/^(at|in|of|between|deep to|adjacent to|proximal to|superficial to) /;
const NOUN=/ (tendon|ligament|nerve|joint|bursa|muscle|pulley)(s|e)?$/,PLUR={bursa:'bursae'};
function joinN(names,w0){const m=names.map(n=>NOUN.exec(n)),w=m.map(x=>x&&x[1]);
 if(names.length>1&&w.every(x=>x&&x===w[0]))return and(names.map((n,i)=>n.slice(0,m[i].index)),w0)+' '+(PLUR[w[0]]||w[0]+'s');
 return names.length>1?and(names.map((n,i)=>i?'the '+n:n),w0):names[0]}

const SIDEW={R:'right',L:'left',M:'midline'};
const RG=Object.fromEntries(REGIONS.map(r=>[r.id,r]));
for(const R of REGIONS){R.all=R.g.flatMap(g=>g[2]);R.by=Object.fromEntries(R.all.map(s=>[s.id,s]));R.req=R.all.filter(s=>s.req)}
const findsOf=s=>s.f||KIND[s.k].f;
const locOf=s=>s.loc?O('loc','位置',s.loc,1):null;
const fieldsOf=(fid,s)=>[...(FIND[fid].loc&&s.loc?[locOf(s)]:[]),...FIND[fid].f(s)];
const keyOf=(r,side,sub)=>[r,side||'',sub||''].join('~');
const parse=k=>{const [r,side,sub]=k.split('~');return {k,r,side,sub,R:RG[r]}};
const newExam=()=>({int:'',s:{},foc:'',focT:'',site:''});
const touched=e=>e&&Object.values(e.s).some(o=>o.v);
const given=o=>o.v==='a'&&(Object.keys(o.f||{}).length||(o.note||'').trim());

// 部位在句子裡的名稱：right shoulder / right middle finger / right posterior forearm
function place(x,e){const s=SIDEW[x.side]||'';if(x.R.site)return [s==='midline'?'':s,(e.site||'').trim()||'area of concern'].filter(Boolean).join(' ');return [s,x.sub||x.R.en].filter(Boolean).join(' ')}
function measure(s,o){ // 量測句、Impression 用的短寫
 const m=o.m||{},out={M:'',mm:'',csa:''};
 for(const f of s.m||[]){const v=m[f.k];if(!v)continue;
  if(f.k==='csa'){const r=m.rfc,rf=(s.m||[]).find(x=>x.k==='rfc');out.csa=`cross-sectional area ${v} mm2`;
   out.M+=`, with a cross-sectional area of ${v} mm2 ${f.at}`+(r?`, compared with ${r} mm2 ${rf.at} (difference ${r1(v-r)} mm2, ratio ${r1(v/r).toFixed(1)})`:'')}
  else if(f.k==='thk'){out.mm=v+' mm';out.M+=`, measuring ${v} mm in thickness`}
  else if(f.k!=='rfc')out.M+=`, with an ${f.lab} of ${v} mm ${f.at}`}
 return out}
function ctx(x,s,o,fid,e){const v=o.f[fid],loc=v.loc||[],adj=loc.filter(l=>!PREP.test(l)),pre=loc.filter(l=>PREP.test(l)),one=s.sg&&loc.length===1,n=one?s.sg:s.n,pl=s.pl&&!one;
 const ln=[s.sg?and(adj):adj.join(', '),n,and(pre)].filter(Boolean).join(' '),P=ctxP(x,e),q=measure(s,o),used={M:false};
 return {s,n:s.n,ln,lp:pre.length?' '+and(pre):'',base:s.n.replace(/ (tendons?|bursae?)$/,''),be:pl?'are':'is',sh:w=>pl?w.replace(/s$/,''):w,f:o.f,P,In:s.jn?P+s.jn:(s.sg||s.k==='nerve')&&loc.length?P+ln:'{n}',dx:s.dx?` (${s.dx})`:'',thumb:x.sub==='thumb',csa:q.csa,mm:q.mm,used,get M(){used.M=true;return q.M},q}}
const dot=s=>{s=s.trim();return s&&!/[.!?。]$/.test(s)?s+'.':s};
const byW=s=>[...findsOf(s)].sort((a,b)=>FIND[b].w-FIND[a].w);
function abnormal(x,s,o,e){ // 一個異常結構的所有句子
 const T=[];let used=false;for(const fid of byW(s)){if(!o.f||!o.f[fid])continue;const c=ctx(x,s,o,fid,e);T.push(FIND[fid].t(o.f[fid],c));used=used||c.used.M}
 const q=measure(s,o);if(q.M&&!used)T.push(`Measurement of the ${s.n}: ${q.M.replace(/^, (with an? |measuring )?/,'')}.`);
 if((o.note||'').trim())T.push(dot(cap(o.note.trim())));return T.join(' ')}
function normal(s,o){const q=measure(s,o).M;if(s.norm)return s.norm.replace(/\.$/,q+'.');if(s.k==='cyst')return `No ${s.cy} is identified.`;return KIND[s.k].n(s.n,s.pl?'are':'is').replace(/\.$/,q+'.')}
function prose(x,e){const L=[];
 for(const [en,,ss] of x.R.g){const T=[],N={};
  for(const s of ss){const o=e.s[s.id];if(o&&given(o))T.push(abnormal(x,s,o,e))}
  const solo=[];for(const s of ss){const o=e.s[s.id];if(!o||o.v!=='n')continue;const nt=(o.note||'').trim();
   if(s.norm||s.k==='cyst'||measure(s,o).M||nt)solo.push(normal(s,o)+(nt?' '+dot(cap(nt)):''));else (N[s.k]=N[s.k]||[]).push(s)}
  for(const k in N)T.push(KIND[k].n(joinN(N[k].map(s=>s.n),/joint|bursa/.test(k)?'or':'and'),N[k].length>1||N[k][0].pl?'are':'is'));
  T.push(...solo);if(T.length)L.push(`${en}: ${T.join(' ')}`)}
 return L}
function items(x,e){const L=[];
 for(const s of x.R.all){const o=e.s[s.id];if(!o)continue;const t=given(o)?abnormal(x,s,o,e):o.v==='n'?(s.norm?normal(s,o):KIND[s.k].s.replace(/\.$/,measure(s,o).M+'.')+((o.note||'').trim()?' '+dot(cap(o.note.trim())):'')):'';if(t)L.push(`- ${cap(s.n)}: ${t}`)}
 return L}
const missing=(x,e)=>x.R.req.filter(s=>{const o=e.s[s.id];return !(o&&(o.v==='n'||given(o)))});
function scope(x,e,cfg){const want=(e.int||cfg.int||'C')==='C'&&x.R.req.length>0,miss=missing(x,e);return {want,miss,full:x.R.req.length>0&&!miss.length,done:x.R.req.length-miss.length,total:x.R.req.length}}
function impression(x,e,sc,multi){const I=[],pl=place(x,e);
 for(const s of x.R.all){const o=e.s[s.id];if(!o||!given(o))continue;let any=false;
  for(const fid of findsOf(s)){if(!o.f||!o.f[fid])continue;any=true;const t=FIND[fid].i(o.f[fid],ctx(x,s,o,fid,e));if(t){const h=I.find(i=>i.t===t);if(h)h.n.push(s.n);else I.push({w:FIND[fid].w,t,n:[s.n]})}}
  if(!any)I.push({w:30,t:o.note.trim().replace(/[.。]$/,''),n:[]})}
 const P=ctxP(x,e);I.sort((a,b)=>b.w-a.w);
 const out=I.map(i=>dot(cap(i.t.replace('{n}',P+joinN(i.n.length?i.n:[''])).replace(/(joint|nerve)s effusion/,'$1 effusion')))),big=I.some(i=>i.w>=20);
 if(!big)out.unshift(sc.full?`Unremarkable ultrasound examination of the ${pl}.`:`No sonographic abnormality of the evaluated structures of the ${pl}.`);
 const neg=[];for(const [ids,bad,t] of x.R.neg)if(ids.every(id=>e.s[id]&&(e.s[id].v==='n'||given(e.s[id])))&&!ids.some(id=>e.s[id].v==='a'&&bad.some(b=>(e.s[id].f||{})[b])))neg.push(t);
 if(neg.length){if(!big)out[0]+=' '+neg.join(' ');else out.push((multi?cap(pl)+': ':'')+neg.join(' '))}
 return out}
const ctxP=(x,e)=>[SIDEW[x.side]==='midline'?'':SIDEW[x.side],x.sub,x.R.site&&(e.site||'').trim()].filter(Boolean).map(t=>t+' ').join('');
const exams=st=>{const o='RLM';return Object.keys(st.ex).filter(k=>touched(st.ex[k])).map(parse).sort((a,b)=>REGIONS.indexOf(a.R)-REGIONS.indexOf(b.R)||(a.R.sub||[]).findIndex(s=>s[0]===a.sub)-(b.R.sub||[]).findIndex(s=>s[0]===b.sub)||o.indexOf(a.side)-o.indexOf(b.side))};
const DYNF=['sub','lax','prup'];
function usesOf(st){let d=false,y=false;for(const x of exams(st))for(const s of x.R.all){const o=st.ex[x.k].s[s.id];if(!o||!o.v)continue;if(s.k==='dyn')y=true;if(o.v==='a')for(const f in o.f||{}){const v=o.f[f];if(v.dop)d=true;if(DYNF.includes(f)||v.trg||v.mul)y=true}}return {d,y}}
const TODAY=()=>{const d=new Date();return `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`};
function technique(st,cfg){const u=usesOf(st),t=st.tech||{},pr=(cfg.probe||[]),L=[];
 L.push(`Real-time grayscale ultrasound was performed${pr.length?` with ${and(pr.map(an))} transducer${pr.length>1?'s':''}`:''}${cfg.mhz?` (${cfg.mhz} MHz)`:''}${cfg.planes?', with structures imaged in long and short axis':''}.`);
 if(t.dop||u.d)L.push(`${t.dop?cap(t.dop):'Doppler'}${t.dop?' Doppler':''} imaging was used to assess vascularity.`);
 if(t.dyn||u.y)L.push('Dynamic maneuvers were performed.');if(t.con)L.push('The contralateral side was imaged for comparison.');return L.join(' ')}
const guidance=cfg=>{const p=cfg.probe||[];return `Ultrasound guidance was performed${p.length?` with ${and(p.map(an))} transducer${p.length>1?'s':''}`:''}${cfg.mhz?` (${cfg.mhz} MHz)`:''}.`};
function build(st,cfg){
 const X=exams(st),H=[],F=[],I=[],A=[],pt=st.pt||{};
 const Q=typeof procOut==='function'?procOut(st,cfg):{n:0,titles:[],F:[],P:'',I:[],home:[],A:[],sides:[]},pc=st.pc||{};
 if(!X.length&&!Q.n)return {H:'',F:'',P:'',I:'',R:'',A:[],recs:[]};
 const sc=new Map(X.map(x=>[x.k,scope(x,st.ex[x.k],cfg)]));
 H.push('Examination: '+[...X.map(x=>{const c=sc.get(x.k);return `Ultrasound of the ${place(x,st.ex[x.k])}, ${c.full&&c.want?'complete':'limited'}`}),...Q.titles].join('; '));
 H.push('Date of examination: '+(pt.date||TODAY()));
 if(pt.name||pt.no)H.push([pt.name&&'Patient: '+pt.name,pt.no&&'Chart number: '+pt.no].filter(Boolean).join('    '));
 if(pt.ref)H.push('Ordering provider: '+pt.ref);
 const ind=[...(st.ind||[]),(st.indT||'').trim()].filter(Boolean);if(ind.length)H.push('Indication: '+dot(cap(ind.join('; '))));
 if(Q.n&&(pc.why||[]).length)H.push('Indication for ultrasound guidance: '+dot(cap(and(pc.why))));
 if(st.cmp==='none')H.push('Comparison: None available.');else if(st.cmp==='prior')H.push('Comparison: '+dot((st.cmpT||'').trim()||'Prior study'));
 if(cfg.tec!==false)H.push('Technique: '+(X.length?technique(st,cfg):guidance(cfg)));
 if((st.lim||[]).length)H.push('Limitations: '+dot(cap(and(st.lim))));
 for(const x of X){const e=st.ex[x.k],c=sc.get(x.k),L=(cfg.style==='list'?items:prose)(x,e),nm=place(x,e);
  if(e.foc==='no')L.push('Focused evaluation at the site of maximal symptoms revealed no additional abnormality.');
  if(e.foc==='yes')L.push(`Focused evaluation at the site of maximal symptoms corresponded to ${(e.focT||'').trim()?(e.focT.trim().replace(/[.。]$/,'')):'the abnormality described above'}.`);
  if(c.want&&c.miss.length&&!(Q.n&&!e.int))L.push('Not evaluated: '+c.miss.map(s=>s.n).join('; ')+'.');
  if(L.length)F.push((X.length>1?nm.toUpperCase()+'\n':'')+L.join('\n'));
  I.push(...impression(x,e,c,X.length>1))}
 if(Q.F.length)F.push(Q.F.join('\n'));I.push(...Q.I);A.push(...Q.A);
 const recs=new Set();
 for(const x of X){const e=st.ex[x.k],Z=({R:'右',L:'左'}[x.side]||'')+((x.sub&&(x.R.sub.find(s=>s[0]===x.sub)||[])[1])||x.R.zh);
  if(!x.side)A.push(`「${x.R.zh}」還沒選左右側，報告上不會有側別`);
  if(x.R.sub&&!x.sub)A.push('還沒選哪一指');if(x.R.site&&!(e.site||'').trim())A.push('還沒填病灶位置');
  for(const s of x.R.all){const o=e.s[s.id];if(!o)continue;
   if(o.v==='a'&&!given(o))A.push(`${Z}：${s.zh}標為異常，但還沒選異常內容，不會寫進報告`);
   for(const f of s.m||[])if(f.hi&&o.v==='n'&&+((o.m||{})[f.k])>f.hi)A.push(`${Z}：${s.zh}${f.zh} ${o.m[f.k]} ${f.u} 超過參考值，但標為正常`);
   if(o.v==='a')for(const f in o.f||{}){const v=o.f[f];if(FIND[f].rec)recs.add(FIND[f].rec);
    if(f==='ptt'&&o.f.ftt)A.push(`${Z}：${s.zh}同時選了部分與全層撕裂`);
    if(['ptt','ftt','mass','cyst','strn'].includes(f)&&!(f==='strn'&&v.gr==='1')&&!(v.sax&&v.lax))A.push(`${Z}：${s.zh}的${FIND[f].zh}建議量短軸與長軸兩個平面`);
    if(['ptt','ftt'].includes(f)&&s.k==='cuff'&&!(e.s.cmus&&e.s.cmus.v))A.push(`${Z}：有旋轉肌撕裂，建議補看肌腹有無脂肪浸潤`);
    if(['syn','teno'].includes(f)&&!v.dop)A.push(`${Z}：${s.zh}的${FIND[f].zh}還沒記錄 Doppler`)}}}
 const tx=ind.join(' ')+' ',r=/右|\bright\b|\bRt\.?\b/i.test(tx),l=/左|\bleft\b|\bLt\.?\b/i.test(tx),sd=new Set([...X.map(x=>x.side),...Q.sides]);
 if(r&&!l&&sd.has('L')&&!sd.has('R'))A.push('適應症寫右側，但檢查的是左側');if(l&&!r&&sd.has('R')&&!sd.has('L'))A.push('適應症寫左側，但檢查的是右側');
 const rec=RECS.filter(q=>(st.rec||{})[q[0]]).map(q=>q[2]);rec.push(...Q.home);if((st.recT||'').trim())rec.push(dot(st.recT.trim()));
 return {H:H.join('\n'),F:F.join('\n\n'),P:Q.P,I:I.length>1?I.map((t,i)=>`${i+1}. ${t}`).join('\n'):I.join(''),R:rec.join('\n'),A:[...new Set(A)],recs:[...recs]}}
if(typeof module!=='undefined')module.exports={REGIONS,FIND,KIND,RECS,fieldsOf,findsOf,build,keyOf,newExam,joinN,an,scope,parse};
