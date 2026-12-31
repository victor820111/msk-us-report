// 介入（超音波導引注射、抽吸等）：項目資料 + 紀錄引擎。接在 config.js、report.js 後面。
// 格式依 Jacobson 4e Box 9.1、9.2；進針路徑、器材與注意事項來自作者的注射筆記
// （M=Malanga 2014、R=Resteghini 2017、J=Jacobson 4e）與脊椎超音波介入課程筆記。
const AXIS={S:'in short axis',L:'in long axis',T:'in the transverse plane',G:'in the sagittal plane',C:'in the coronal plane',O:'in an oblique plane'};
// 路徑：'中文說明|切面|i 平面內 o 平面外|進針方向'
const Ap=s=>{const [z,v,p,d]=s.split('|');return {z,v,p,d:d||''}};
const Lv=a=>a.map(s=>{const [en,z]=s.split('|');return [en,z||en]});
const TG=(id,zh,en,ty,o={})=>({id,zh,en,ty,...o,ap:(o.ap||[]).map(Ap),cau:o.cau||[],lv:o.lv?Lv(o.lv):null});
const TECH={inj:'注射',asp:'抽吸',fen:'肌腱切開／fenestration',lav:'鈣化沖洗抽吸',hyd:'水解剝離 hydrodissection',dis:'關節囊擴張',hvi:'高容量注射',blk:'神經阻斷',rel:'A1 pulley 鬆解',bx:'切片'};
const TY={ // into：針到哪；tip：針尖確認；spr：藥液分布；k：可選術式；pre：術前所見
 joint:{g:'關節',w:'joint',into:n=>`into the ${n}`,tip:'within the joint',spr:'Injectate flowed freely into the joint, without focal collection at the needle tip.',k:['inj','asp'],pre:['no joint effusion|無積液','a small joint effusion|少量積液','a moderate joint effusion|中量積液','a large joint effusion|大量積液','synovial hypertrophy|滑膜增生']},
 bursa:{g:'滑囊',w:'bursa',into:n=>`into the ${n}`,tip:'within the bursa',spr:'Injectate was seen distending the bursa.',k:['inj','asp'],pre:['no bursal distension|滑囊未撐大','bursal distension|滑囊撐大','bursal wall thickening|滑囊壁增厚']},
 sheath:{g:'腱鞘',w:'tendon',into:n=>`into the ${n}`,tip:'within the tendon sheath',spr:'Injectate spread within the sheath around the tendon, without intratendinous injection.',k:['inj'],pre:['no tendon sheath fluid|腱鞘無積液','tendon sheath fluid|腱鞘積液','tenosynovitis|腱鞘炎','no tendon tear|肌腱無撕裂']},
 tendon:{g:'肌腱與韌帶',w:'tendon',into:n=>`to the ${n}`,tip:'at the target',spr:'',k:['inj','fen'],pre:['tendinosis|肌腱病變','a partial-thickness tear|部分撕裂','no tendon tear|無撕裂','calcification|鈣化']},
 lig:{g:'肌腱與韌帶',w:'ligament',into:n=>`to the ${n}`,tip:'at the target',spr:'',k:['inj','fen'],pre:['ligament thickening|韌帶增厚','a partial ligament tear|部分撕裂']},
 nerve:{g:'神經',w:'nerve',into:n=>`to the ${n}`,tip:'adjacent to the nerve',spr:'Injectate spread around the nerve, without intraneural injection.',k:['inj','hyd','blk'],pre:['an enlarged hypoechoic nerve|神經腫大','a normal-appearing nerve|神經外觀正常','a compressing lesion|有壓迫病灶']},
 cyst:{g:'囊腫與其他',w:'cyst',into:n=>`into the ${n}`,tip:'within the lesion',spr:'Injectate was seen within the lesion.',k:['asp','inj','fen'],pre:['a unilocular cyst|單房','a multilocular cyst|多房','no internal vascularity|內部無血流']},
 calc:{g:'肌腱與韌帶',w:'tendon',into:n=>`into the calcific deposit in the ${n}`,tip:'within the calcific deposit',spr:'Injectate was seen distending the subacromial-subdeltoid bursa.',k:['lav','fen','inj'],pre:['calcification with acoustic shadowing|鈣化有聲影','calcification without acoustic shadowing|鈣化無聲影']},
 muscle:{g:'囊腫與其他',w:'muscle',into:n=>`into the ${n}`,tip:'within the target muscle',spr:'Injectate was seen within the target muscle.',k:['inj'],pre:[]},
 plane:{g:'神經',w:'plane',into:n=>`to the ${n}`,tip:'in the target fascial plane',spr:'Injectate was seen separating the fascial plane.',k:['blk'],pre:[]},
 epi:{g:'神經',w:'space',into:n=>`through the sacrococcygeal ligament into the ${n}`,tip:'within the sacral canal',spr:'Cephalad flow of the injectate was seen on Doppler imaging.',k:['inj'],pre:[]},
 soft:{g:'囊腫與其他',w:'tissue',into:n=>`into the ${n}`,tip:'at the target',spr:'Injectate was seen spreading at the target.',k:['inj'],pre:[]},
 mass:{g:'囊腫與其他',w:'mass',into:n=>`into the ${n}`,tip:'within the mass',spr:'',k:['bx'],pre:['no internal vascularity|內部無血流','internal vascularity|內部有血流']},
};
const DEPTH=Lv(['superficial to the|腱周淺層','deep to the|腱深面','within the abnormal portion of the|腱內病灶']);
const DIG5=['first|第 1','second|第 2','third|第 3','fourth|第 4','fifth|第 5'];
const NB='阻斷約局麻 2 mL；hydrodissection 5–10 mL（M）';
const PREG=[
{id:'shoulder',zh:'肩',t:[
 TG('ghj','盂肱關節','glenohumeral joint','joint',{k:['inj','dis','asp'],ap:['後側，後外→前內（M、R）|in long axis to the infraspinatus tendon|i|posterolateral to anteromedial','後側，外→內（J）|in long axis to the infraspinatus tendon|i|lateral to medial'],ref:'M：22–25G、2–3.5 吋，局麻 4–9 mL＋類固醇 1 mL。R：methylprednisolone 40 mg＋1% lidocaine 10 mL，冰凍肩可再加生理食鹽水至多 40 mL',cau:['不要經二頭肌腱鞘打關節，兩者不一定相通（J p.445）']}),
 TG('sasd','肩峰下滑囊','subacromial-subdeltoid bursa','bursa',{ap:['冠狀斜切，外→內（M）|in an oblique coronal plane|i|lateral to medial','矢狀切，後→前（J）|G|i|posterior to anterior','橫切，後外→前內（R）|T|i|posterolateral to anteromedial'],ref:'M：25G、1.5 吋，局麻 1 mL＋類固醇 0.5–1 mL。R：methylprednisolone 20 mg＋1% lidocaine 5 mL 以內，慢性 10 mL 以內'}),
 TG('acj','肩鎖關節','acromioclavicular joint','joint',{ap:['矢狀斜切，前→後（M）|in an oblique sagittal plane|i|anterior to posterior','冠狀切，外→內（J）|C|i|lateral to medial'],ref:'M：25G、1.5 吋，局麻 0.5–1 mL＋類固醇 0.5–1 mL。R：methylprednisolone 20 mg＋1% lidocaine 1 mL 以內'}),
 TG('lhb','二頭長頭腱鞘','biceps brachii long head tendon sheath','sheath',{ap:['短軸，外→內（三書一致）|S|i|lateral to medial'],ref:'M：23–25G、1.5–2 吋，局麻 0.5–1 mL＋類固醇 1 mL。R：methylprednisolone 20 mg＋1% lidocaine 5 mL 以內',cau:['推藥有阻力時針尖可能在肌腱內，稍微退針（M p.42、R p.30）','5 mL 以上會流進盂肱關節（J p.464）']}),
 TG('calc','旋轉肌鈣化','{lv} tendon','calc',{lv:['supraspinatus|棘上肌','infraspinatus|棘下肌','subscapularis|肩胛下肌'],ap:['鈣化最長切面，單一穿刺，外→內|L|i|lateral to medial'],ref:'M：16–18G；J：20G trocar。最後在 SASD 滑囊打類固醇＋局麻（M p.422–423、J p.466–468）',cau:['滑囊內絕對不要打入空氣，會遮住鈣化']}),
 TG('rct','旋轉肌腱','{lv} tendon','tendon',{lv:['supraspinatus|棘上肌','infraspinatus|棘下肌','subscapularis|肩胛下肌'],ap:['長軸，外→內|L|i|lateral to medial']}),
 TG('subc','喙突下滑囊','subcoracoid bursa','bursa',{ap:['肩胛下肌長軸，外→內（M）|in long axis to the subscapularis tendon|i|lateral to medial'],ref:'M：25G、1.5–2 吋，局麻 1 mL＋類固醇 1 mL'}),
 TG('scj','胸鎖關節','sternoclavicular joint','joint',{ap:['矢狀斜切，前→後（M）|in an oblique sagittal plane|i|anterior to posterior','外→內（J）|T|i|lateral to medial'],ref:'M：25G、1.5 吋，局麻 0.5–1 mL＋類固醇 0.5–1 mL',cau:['關節正後方是鎖骨下血管、氣管與食道，針不可越過關節（M p.33–35）']}),
 TG('ssn','肩胛上神經','suprascapular nerve','nerve',{ap:['平行肩胛棘，內→外（M、J）|in a plane parallel to the scapular spine|i|medial to lateral'],ref:'M：22G、2.5–3.5 吋，局麻 4 mL＋類固醇 1 mL。R：總量 5 mL 以內'})]},
{id:'elbow',zh:'肘',t:[
 TG('elbj','肘關節','elbow joint','joint',{ap:['後側 olecranon recess，外→內（J）|T|i|lateral to medial','外側，後→前 walk-down（M）|in short axis to the radiocapitellar joint|o|posterior to anterior','後外側長軸，遠→近（R）|in long axis to the radiocapitellar joint|i|distal to proximal'],ref:'M：25G、1.5 吋，局麻 1 mL＋類固醇 1 mL。R：methylprednisolone 20–40 mg＋1% lidocaine 5 mL 以內'}),
 TG('cet','總伸肌腱（網球肘）','common extensor tendon','tendon',{ap:['長軸，遠→近（M、R）|L|i|distal to proximal'],ref:'注射 M：22–25G、1.5 吋，局麻 1 mL＋類固醇 0.5–1 mL。切開 M：18–20G',cau:['深度兩書不同：M 留在肌腱淺層，R 打在肌腱深層貼骨處（M p.59、R p.46）']}),
 TG('cft','總屈肌腱（高爾夫球肘）','common flexor tendon','tendon',{ap:['長軸，遠→近（M、R）|L|i|distal to proximal'],ref:'注射 M：22–25G、1.5 吋，局麻 1 mL＋類固醇 0.5–1 mL。切開 M：18–20G',cau:['注意後緣的尺神經；太深會打到 UCL']}),
 TG('olb','鷹嘴滑囊','olecranon bursa','bursa',{inf:1,ap:['長軸，近→遠（M 圖示）|L|i|proximal to distal','長軸，遠→近（R）|L|i|distal to proximal'],ref:'M：抽吸 18G、1.5 吋；抽完可考慮局麻 0.5–1 mL＋類固醇 0.5–1 mL',cau:['一定先抽；有任何感染可能就不打類固醇，送 Gram stain 與培養（M p.90–91、R p.49–50）']}),
 TG('dbt','遠端二頭肌腱','distal biceps brachii tendon','tendon',{ap:['後側入路，前臂極度旋前，橈→尺（M）|S|i|radial to ulnar'],ref:'M：25G、2 吋，局麻 2 mL＋類固醇 0.5–1 mL。切開 18–20G',cau:['前側有血管神經，後側入路較安全；不要打進肌腱（M p.73）']}),
 TG('brb','Bicipitoradial 滑囊','bicipitoradial bursa','bursa',{ap:['後側入路，前臂極度旋前，橈→尺（M）|T|i|radial to ulnar'],ref:'M：抽吸 18G、2 吋；注射 25G、2 吋'}),
 TG('tri','遠端三頭肌腱','distal triceps brachii tendon','tendon',{ap:['短軸，腱周（M）|S|i|','長軸，近→遠，切開（M）|L|i|proximal to distal'],ref:'M：22–25G、1.5–2 吋，局麻 1 mL＋類固醇 1 mL',cau:['先找橈神經；類固醇絕不打進肌腱；撕裂不是注射適應症（M p.82–85）']}),
 TG('ucl','尺側副韌帶','ulnar collateral ligament','lig',{nost:1,ap:['長軸，遠→近（M）|L|i|distal to proximal'],ref:'M：20–22G、1.5 吋，不用類固醇（M p.86–88）',cau:['先找尺神經']}),
 TG('uln','尺神經','ulnar nerve at the elbow','nerve',{ap:['短軸，內→外|S|i|medial to lateral','短軸，外→內|S|i|lateral to medial'],ref:'M：25G、1.5 吋。'+NB}),
 TG('dbrn','橈神經深支','deep branch of the {s}radial nerve','nerve',{ap:['先短軸 OOP 再轉長軸，遠→近（M）|S|o|distal to proximal'],ref:'M：22–25G、2–3.5 吋，hydrodissection 可到 15 mL'}),
 TG('mpt','正中神經（旋前圓肌）','median nerve at the pronator teres','nerve',{ap:['長軸，遠→近，水解剝離（M）|L|i|distal to proximal','短軸，外→內，阻斷（M）|S|i|lateral to medial'],ref:'M：25–27G、1.5–2 吋。'+NB,cau:['用彩色 Doppler 確認不在血管內']})]},
{id:'wrist',zh:'腕',t:[
 TG('ctr','腕隧道（正中神經）','median nerve at the carpal tunnel','nerve',{ap:['短軸，尺→橈（M、J）|S|i|ulnar to radial'],ref:'M：22–25G、1–1.5 吋，局麻 1 mL＋類固醇 0.5–1 mL。R：只打 methylprednisolone 20 mg，不加局麻（R p.76）',cau:['全程看到針尖，不要刺進神經']}),
 TG('dq','第一背腔（媽媽手）','first extensor compartment tendon sheath','sheath',{sup:1,ap:['短軸，尺→橈，針在 EPB 深面（J）|S|i|ulnar to radial','短軸，外→內（M）|S|i|radial to ulnar','長軸，遠→近（R）|L|i|distal to proximal'],ref:'M：25G、1.5 吋，局麻 1 mL＋類固醇 0.5 mL。R：methylprednisolone 10 mg＋1% lidocaine 2 mL',cau:['EPB 常有分隔，兩個子腔都要打到；避開橈動脈（M p.133）','拔針前沖針可減少皮膚萎縮與脫色（J p.464、466）']}),
 TG('rcj','橈腕關節','radiocarpal joint','joint',{ap:['背側長軸，遠→近（M、R）|G|i|distal to proximal','背側橫切，橈→尺（J）|T|i|radial to ulnar','背側橫切，尺→橈（J）|T|i|ulnar to radial'],ref:'M：25–27G、1–1.5 吋，局麻 1 mL＋類固醇 0.5–1 mL。R：methylprednisolone 20 mg＋1% lidocaine 2 mL',cau:['避開 scapholunate ligament（M p.109）']}),
 TG('cmc','拇指腕掌關節','first carpometacarpal joint','joint',{ap:['長軸 stand-off，平面內（M）|L|i|','近→遠（R）|L|i|proximal to distal','平面外（J）|L|o|'],ref:'M：25G、1.5 吋，局麻 0.5–1 mL＋類固醇 0.5–1 mL。R：methylprednisolone 10 mg＋1% lidocaine 1 mL',cau:['避開橈動脈與橈神經淺支']}),
 TG('gcy','腱鞘囊腫','{lv} ganglion cyst','cyst',{lv:['dorsal wrist|背側','volar wrist|掌側'],ap:['平面內|S|i|'],ref:'M：抽吸 18–22G，抽完局麻 0.5 mL＋類固醇 0.5 mL。R：黏稠時常需 16G。J 質疑囊腫打類固醇的意義（p.472）',cau:['先用 Doppler 排除血管；處理與關節囊的連接處可降低復發（J p.472）']}),
 TG('druj','遠端橈尺關節','distal radioulnar joint','joint',{ap:['背側短軸，尺→橈（M）|T|i|ulnar to radial'],ref:'M：25–27G、1–1.5 吋，局麻 0.5 mL＋類固醇 0.5 mL',cau:['太遠端會打進 TFCC']}),
 TG('ext','第 2–6 背腔','{lv} extensor compartment tendon sheath','sheath',{sup:1,lv:['second|第 2（ECRL、ECRB）','third|第 3（EPL）','fourth|第 4（EDC、EIP）','fifth|第 5（EDM）','sixth|第 6（ECU）'],ap:['短軸，平面內（M、J）|S|i|'],ref:'M：23–30G、1–1.5 吋，局麻 0.5–1 mL＋類固醇 0.5–1 mL',cau:['第 3 腔 EPL 打類固醇後有斷裂報告（M p.142–143）']}),
 TG('ints','交叉症候群','{lv} of the {s}wrist','soft',{lv:['intersection of the first and second extensor compartments|近端（第 1、2 腔）','intersection of the second and third extensor compartments|遠端（第 2、3 腔）'],ap:['短軸，平面外（M）|S|o|'],ref:'近端 M：25G、1.5 吋，局麻 1 mL＋類固醇 1 mL。遠端 M：22–30G，局麻 0.5–1 mL＋類固醇 0.5–1 mL'}),
 TG('fcr','FCR 腱鞘','flexor carpi radialis tendon sheath','sheath',{ap:['長軸，近→遠（M）|L|i|proximal to distal'],ref:'M：25G、1.5 吋，局麻 0.5 mL＋類固醇 0.5 mL',cau:['用 Doppler 避開橈動脈']}),
 TG('fds','屈指共同腱鞘','common flexor tendon sheath at the wrist','sheath',{ap:['短軸，尺→橈（M）|S|i|ulnar to radial'],ref:'M：25–27G，局麻 0.5–1 mL＋類固醇 0.25–0.5 mL',cau:['避開尺動脈與正中神經']}),
 TG('stt','STT 關節','scaphotrapeziotrapezoidal joint','joint',{ap:['掌側沿拇指掌骨，平面外，橈→尺（M）|in long axis to the first metacarpal from the volar side|o|radial to ulnar'],ref:'M：25G、1.5 吋，局麻 0.5–1 mL＋類固醇 0.5–1 mL'}),
 TG('slj','舟月關節','scapholunate joint','joint',{ap:['短軸，平面外，遠→近（M）|T|o|distal to proximal'],ref:'M：25G、1.5 吋，局麻 0.5–1 mL＋類固醇 0.5–1 mL'}),
 TG('srn','橈神經淺支','superficial branch of the {s}radial nerve','nerve',{ap:['短軸，平面外，遠→近（M）|S|o|distal to proximal'],ref:'M：25G、1.5 吋。'+NB,cau:['探頭輕壓，否則神經會看不見']})]},
{id:'finger',zh:'手指',sub:1,t:[
 TG('a1','A1 pulley（板機指）','flexor tendon sheath at the A1 pulley','sheath',{k:['inj','rel'],ap:['長軸，遠→近（J）|L|i|distal to proximal','長軸，近→遠（R）|L|i|proximal to distal'],ref:'M：25–30G、1–1.5 吋，局麻 0.5 mL＋類固醇 0.5 mL。R：methylprednisolone 10 mg＋1% lidocaine 0.5 mL',cau:['先掃短軸，找出兩側指神經與血管並避開（M p.160）']}),
 TG('mcp','掌指關節','metacarpophalangeal joint','joint',{ap:['背側沿指骨，平面外（M）|G|o|','背側矢狀旁，平面內（J）|G|i|'],ref:'M：25–30G、0.5–1 吋，局麻 0.5–1 mL＋類固醇 0.5 mL'}),
 TG('ip','指間關節','{lv} joint','joint',{lv:['proximal interphalangeal|PIP','distal interphalangeal|DIP','interphalangeal|拇指 IP'],ap:['背側沿指骨，平面外（M）|G|o|','背側矢狀旁，平面內（J）|G|i|'],ref:'M：25–30G、0.5–1 吋，局麻 0.5–1 mL＋類固醇 0.5 mL',cau:['避開背側伸肌腱與兩側神經血管（J p.450）']}),
 TG('fgc','手指囊腫','ganglion cyst','cyst',{ap:['平面內|S|i|']})]},
{id:'hip',zh:'髖',t:[
 TG('hipj','髖關節','hip joint','joint',{ap:['沿股骨頸長軸，下外→上內（M、R、J）|in long axis to the femoral neck|i|inferolateral to superomedial'],ref:'M：22–25G、3.5 吋，局麻 3–4 mL＋類固醇 1–2 mL。R：methylprednisolone 40 mg＋1% lidocaine 5 mL',cau:['目標是股骨頸上方的前 recess，不要打在股骨頭上（J p.450）；先找旋股外側動脈']}),
 TG('gtb','大轉子滑囊','greater trochanteric bursa','bursa',{ap:['橫切，後→前（J）|T|i|posterior to anterior','冠狀切，上→下（R）|C|i|superior to inferior'],ref:'M：22–25G、2–3.5 吋，局麻 1–2 mL＋類固醇 0.5–1 mL。R：methylprednisolone 20 mg＋1% lidocaine 4 mL',cau:['多數是臀中、小肌腱病變；類固醇不要打進臀肌腱（M p.217）']}),
 TG('glt','臀中／小肌腱','{lv} tendon','tendon',{lv:['gluteus medius|臀中肌','gluteus minimus|臀小肌'],ap:['長軸，下→上（M）|L|i|inferior to superior'],ref:'切開：20G、3.5 吋，15–30 次（M、J）'}),
 TG('ilio','髂腰肌滑囊','iliopsoas bursa','bursa',{ap:['平行腹股溝韌帶，股骨頭上方，外→內（M、J）|in a plane parallel to the inguinal ligament|i|lateral to medial','長軸，下外→上內（R）|L|i|inferolateral to superomedial'],ref:'M：20–22G、3.5 吋，局麻 3 mL＋類固醇 1 mL。R：methylprednisolone 20 mg＋1% lidocaine 2 mL'}),
 TG('isch','坐骨滑囊','ischial bursa','bursa',{ap:['長軸，遠→近（M）|L|i|distal to proximal'],ref:'M：22G、3 吋，局麻 2–5 mL＋類固醇 1 mL。R：methylprednisolone 20 mg＋1% lidocaine 2 mL',cau:['坐骨神經就在肌腱外側，先找出來（M p.207、211）']}),
 TG('ham','近端腿後肌腱','proximal hamstring tendon','tendon',{ap:['長軸，遠→近（M）|L|i|distal to proximal','短軸，外→內（J）|S|i|lateral to medial'],ref:'M：22G、3 吋；肌腱內只用自體血、PRP 或 dextrose（M p.210–211）',cau:['坐骨神經就在肌腱外側，先找出來（M p.207、211）']}),
 TG('sij','薦髂關節','sacroiliac joint','joint',{ap:['軸切尾端，內→外（M、J）|T|i|medial to lateral'],ref:'M：23–25G、3.5 吋，局麻 1 mL＋類固醇 1 mL',cau:['不要把 S1、S2 薦孔誤認為關節']}),
 TG('pir','梨狀肌','piriformis muscle','muscle',{ap:['長軸，內→外|L|i|medial to lateral','長軸，外→內|L|i|lateral to medial'],ref:'M：22G、3.5 吋，總量 3–4 mL',cau:['先找坐骨神經的位置']}),
 TG('obi','閉孔內肌','obturator internus muscle','muscle',{ap:['長軸，平面內|L|i|'],ref:'M：22G、3.5 吋，總量 3–4 mL'}),
 TG('add','內收長肌腱','proximal adductor longus tendon','tendon',{ap:['長軸，遠→近（M）|L|i|distal to proximal'],ref:'M：22–25G、1.5–2 吋，局麻 1 mL＋類固醇 1 mL；切開 18–20G'}),
 TG('pub','恥骨聯合','pubic symphysis','joint',{mid:1,ap:['橫切，平面外，前上→後下（M）|T|o|anterosuperior to posteroinferior','橫切，外→內（J）|T|i|lateral to medial'],ref:'M：22G、1.5 吋，局麻 1 mL＋類固醇 0.5–1 mL',cau:['關節後方是膀胱，不要穿過去']}),
 TG('plc','盂唇旁囊腫','paralabral cyst of the {s}hip','cyst',{ap:['平面內|O|i|'],ref:'M：抽吸 18–22G、2.5–3.5 吋'}),
 TG('lfcn','股外側皮神經','lateral femoral cutaneous nerve','nerve',{ap:['短軸，外→內（M）|S|i|lateral to medial'],ref:'M：25G、1.5–2 吋。'+NB}),
 TG('fem','股神經','femoral nerve','nerve',{ap:['短軸，外→內（M）|S|i|lateral to medial'],ref:'M：22G、1.5–3 吋。'+NB}),
 TG('obt','閉孔神經','obturator nerve','nerve',{ap:['短軸，外→內（M）|S|i|lateral to medial'],ref:'M：22G、3.5 吋。'+NB}),
 TG('sci','坐骨神經（臀下）','sciatic nerve at the infragluteal region','nerve',{ap:['短軸，外→內（M）|S|i|lateral to medial'],ref:'M：22–25G、2–3 吋，局麻 2 mL，可加類固醇 1 mL'})]},
{id:'knee',zh:'膝',t:[
 TG('kj','膝關節','knee joint','joint',{ap:['髕上外側，外→內（三書一致）|T|i|lateral to medial','髕下內側，無積液時（M）|T|i|medial to lateral'],ref:'M：小積液 22G、大積液 18–21G；局麻 2–3 mL＋類固醇 1–2 mL，或 HA 2–6 mL。R：methylprednisolone 40 mg＋1% lidocaine 5 mL'}),
 TG('bak',"Baker's cyst",'popliteal (Baker) cyst','cyst',{ap:['長軸，遠→近（三書）|L|i|distal to proximal'],ref:'M：18–21G，局麻 1–2 mL＋類固醇 1 mL',cau:['膝關節有積液時先抽關節，否則囊腫立刻回積（J p.461）']}),
 TG('pes','鵝足滑囊','pes anserine bursa','bursa',{ap:['冠狀切，下→上（M）|C|i|inferior to superior'],ref:'M：25G、1.5 吋，1% lidocaine 1–2 mL＋類固醇 1 mL。R：methylprednisolone 20 mg＋1% lidocaine 2 mL'}),
 TG('pt','髕腱','patellar tendon','tendon',{k:['inj','fen','hvi'],ap:['長軸，遠→近（M）|L|i|distal to proximal','短軸，內→外，高容量（R）|S|i|medial to lateral'],ref:'切開 M：18–22G。高容量 R：腱與 Hoffa 脂肪墊之間，生理食鹽水至多 40 mL',cau:['病變多在近端後側（M p.272）；類固醇不打進肌腱']}),
 TG('gen','膝神經','{lv}','nerve',{lv:['superomedial genicular nerve|上內','superolateral genicular nerve|上外','inferomedial genicular nerve|下內','superomedial, superolateral, and inferomedial genicular nerves|三條都打'],ap:['冠狀切，平面內|C|i|'],ref:'在骨幹骺交界凹陷處找伴行動脈（J p.475）；三條都可打'}),
 TG('ppb','髕前滑囊','prepatellar bursa','bursa',{inf:1,sup:1,ap:['短軸，平面內（M）|T|i|'],ref:'M：抽吸 18G；局麻 0.5 mL＋類固醇 0.5 mL',cau:['外傷先排除骨折，並想到感染（M p.277–278）']}),
 TG('ipb','髕下滑囊','{lv} infrapatellar bursa','bursa',{inf:1,lv:['deep|深層','superficial|淺層'],ap:['短軸，外→內（M）|T|i|lateral to medial'],ref:'M：25G，局麻 1 mL＋類固醇 1 mL。R：methylprednisolone 20 mg＋1% lidocaine 2 mL',cau:['推藥有阻力代表針在髕腱內，退針（M p.284）']}),
 TG('qt','遠端股四頭肌腱','distal quadriceps tendon','tendon',{ap:['長軸，近→遠（M）|L|i|proximal to distal'],ref:'M：20G',cau:['不打類固醇']}),
 TG('itb','髂脛束深面','soft tissues deep to the {s}distal iliotibial band','soft',{k:['inj','hvi'],ap:['長軸，平面外，後→前（M）|L|o|posterior to anterior','冠狀切，上→下（R）|C|i|superior to inferior'],ref:'M：25G，局麻 1 mL＋類固醇 1 mL。R：methylprednisolone 20 mg＋1% lidocaine 2 mL，高容量至多 10 mL',cau:['避開共同腓神經與 LCL（M p.289）']}),
 TG('pmc','半月板旁囊腫','{lv} parameniscal cyst','cyst',{lv:['medial|內側','lateral|外側'],ap:['平面內|O|i|'],ref:'M：抽吸 18–20G',cau:['背後的半月板撕裂沒處理容易復發']}),
 TG('mcl','內側副韌帶','medial collateral ligament','lig',{ap:['長軸，下→上，韌帶深面（R）|L|i|inferior to superior'],ref:'R：25G、1 吋，methylprednisolone 20 mg＋1% lidocaine 2 mL',cau:['不要太深打進內側半月板（R p.116）']}),
 TG('tcl','TCL 滑囊','tibial collateral ligament bursa','bursa',{ap:['斜冠狀切，前→後（M）|in an oblique coronal plane|i|anterior to posterior'],ref:'M：25G、1.5–2 吋'}),
 TG('pop','膕肌腱鞘','popliteus tendon sheath','sheath',{ap:['短軸，平面內（M）|S|i|'],ref:'M：22–25G，局麻 1 mL＋類固醇 1 mL',cau:['針保持在共同腓神經頭側']}),
 TG('bfd','遠端股二頭肌腱','distal biceps femoris tendon','tendon',{ap:['長軸，近→遠（M）|L|i|proximal to distal'],ref:'M：PRP 2–3 mL，或腱周類固醇',cau:['先找腓神經；局麻限約 2 mL，避免垂足（M p.298–299）']}),
 TG('smd','遠端半膜肌腱','distal semimembranosus tendon','tendon',{ap:['短軸，內→外，腱周（M）|S|i|medial to lateral','長軸，近→遠，切開（M）|L|i|proximal to distal'],ref:'M：22–25G、1.5–2 吋，局麻 1 mL＋類固醇 1 mL'}),
 TG('ptf','近端脛腓關節','proximal tibiofibular joint','joint',{ap:['橫斜切，平面外，下→上（M、R）|O|o|inferior to superior'],ref:'容量只有 1.5–2 mL（M p.267）',cau:['腓神經在後方，走前側']}),
 TG('tibk','脛神經（膕窩）','tibial nerve at the popliteal fossa','nerve',{ap:['短軸，內→外（M）|S|i|medial to lateral'],ref:'M：22G、2 吋，局麻 5–10 mL',cau:['從外側進針會穿過共同腓神經']}),
 TG('cpn','共同腓神經','common peroneal nerve','nerve',{ap:['短軸，平面內（M）|S|i|'],ref:'M：25G、2 吋，局麻 5–10 mL'}),
 TG('sapk','隱神經（內收肌管）','saphenous nerve at the adductor canal','nerve',{ap:['短軸，後→前（M）|S|i|posterior to anterior'],ref:'M：25G、2–3 吋，局麻 2–3 mL＋類固醇 1 mL'})]},
{id:'ankle',zh:'踝',t:[
 TG('ankj','踝關節','tibiotalar joint','joint',{ap:['矢狀切，遠→近（M、R、J）|G|i|distal to proximal'],ref:'M：22G、1.5 吋，局麻 2–4 mL，可加類固醇 1 mL。R：methylprednisolone 20 mg＋1% lidocaine 2 mL',cau:['先找足背動脈與深腓神經']}),
 TG('pf','足底筋膜','plantar fascia','tendon',{w:'fascia',sup:1,ap:['短軸，內→外（M、R）|S|i|medial to lateral'],ref:'M：22G，局麻＋類固醇 1 mL。R：methylprednisolone 20 mg＋1% lidocaine 4 mL，淺面 1 mL、其餘打深面',cau:['病變在內側就不要從外側打；藥打在筋膜深面可減少脂肪墊萎縮（M p.395）']}),
 TG('ach','阿基里斯腱','Achilles tendon','tendon',{k:['inj','fen','hvi'],ap:['腱周：短軸，外→內（M）|S|i|lateral to medial','中段腱內：短軸，內→外（M）|S|i|medial to lateral','止點：長軸，近→遠（M）|L|i|proximal to distal'],ref:'高容量 R：腱前緣，生理食鹽水至多 40 mL。切開 M：18–21G',cau:['類固醇不打進肌腱；腓腸神經在外側']}),
 TG('rcb','跟骨後滑囊','retrocalcaneal bursa','bursa',{inf:1,ap:['短軸，外→內（M、R）|T|i|lateral to medial'],ref:'M：25G、1.5 吋，局麻 0.5 mL＋類固醇 0.5 mL。R：methylprednisolone 20 mg＋1% lidocaine 1 mL',cau:['懷疑感染不打類固醇；避開阿基里斯腱與腓腸神經（M p.378–381）']}),
 TG('rab','阿基里斯後滑囊','superficial retro-Achilles bursa','bursa',{inf:1,sup:1,ap:['短軸，外→內（M）|T|i|lateral to medial'],ref:'M：25G、1.5 吋，局麻 0.5 mL＋類固醇 0.5 mL'}),
 TG('per','腓骨肌腱鞘','peroneal tendon sheath','sheath',{ap:['短軸，後→前（M）|S|i|posterior to anterior','長軸，前下→後上（R）|L|i|anteroinferior to posterosuperior'],ref:'M：25G、1.5 吋，局麻 0.5 mL＋類固醇 0.5 mL。R：methylprednisolone 20 mg＋1% lidocaine 2 mL'}),
 TG('tp','脛後肌腱鞘','tibialis posterior tendon sheath','sheath',{ap:['短軸，前→後（M）|S|i|anterior to posterior','長軸，下→上（R）|L|i|inferior to superior'],ref:'M：25–27G、1.5 吋，局麻 2 mL＋類固醇 1 mL',cau:['多為退化，類固醇後有斷裂風險；R 建議注射後可穿靴子固定 2–4 週（R p.162）']}),
 TG('ta','脛前肌腱鞘','tibialis anterior tendon sheath','sheath',{ap:['短軸，內→外（M）|S|i|medial to lateral'],ref:'M：25G、1.5 吋，局麻 0.5 mL＋類固醇 0.5 mL',cau:['有撕裂是類固醇的相對禁忌（M p.362）']}),
 TG('fhl','FHL 腱鞘','flexor hallucis longus tendon sheath','sheath',{ap:['短軸，阿基里斯腱外側進，外→內（M、R）|S|i|lateral to medial'],ref:'M：25G、1.5 吋，局麻 1 mL＋類固醇 1 mL',cau:['針走阿基里斯腱深面，避開腓腸神經（M p.389）']}),
 TG('stj','距下關節','subtalar joint','joint',{ap:['後外側長軸（M）|in a parasagittal plane|i|','前外側，平面外（J）|O|o|'],ref:'M：22–25G、1.5 吋，局麻 3–5 mL，可加類固醇'}),
 TG('sit','跗骨竇','sinus tarsi','soft',{ap:['斜切，平面外（M）|O|o|','矢斜切，前外→後內（R）|in an oblique sagittal plane|i|anterolateral to posteromedial'],ref:'M：25G、1.5 吋，局麻 1 mL＋類固醇 1 mL'}),
 TG('mid','中足關節','{lv} joint','joint',{lv:['talonavicular|距舟','naviculocuneiform|舟楔','tarsometatarsal|跗蹠','calcaneocuboid|跟骰'],ap:['矢狀切，平面外（M）|G|o|','矢狀切，遠→近（R）|G|i|distal to proximal'],ref:'M：25G、1.5 吋，局麻 1 mL＋類固醇 1 mL',cau:['跗蹠關節由內往外，避開足背動脈']}),
 TG('aitfl','前下脛腓韌帶','anterior inferior tibiofibular ligament','lig',{ap:['橫切，平面外，上→下（M）|T|o|superior to inferior'],ref:'M：25G、1.5 吋，局麻 1 mL，可接著打 PRP（M p.327）'}),
 TG('tibn','脛神經（跗管）','tibial nerve at the tarsal tunnel','nerve',{ap:['短軸，後→前（M、J）|S|i|posterior to anterior'],ref:'M：22G、1.5–2 吋。'+NB,cau:['神經緊鄰脛後動脈，用 Doppler 確認']}),
 TG('sur','腓腸神經','sural nerve','nerve',{ap:['短軸，平面內（M）|S|i|'],ref:'M：25G、1.5 吋，局麻 3–4 mL＋類固醇 1 mL',cau:['與小隱靜脈同行']}),
 TG('sapa','隱神經（踝）','saphenous nerve at the ankle','nerve',{ap:['短軸，前→後（M）|S|i|anterior to posterior'],ref:'M：22G、1.5–2 吋。'+NB})]},
{id:'foot',zh:'前足',t:[
 TG('mor','Morton 神經瘤','Morton neuroma in the {s}{lv} intermetatarsal space','nerve',{w:'neuroma',lv:['second|第 2 趾間','third|第 3 趾間'],k:['inj'],ap:['背側長軸，遠→近（R、J）|L|i|distal to proximal','蹠側長軸，遠→近（M）|in long axis from the plantar side|i|distal to proximal'],ref:'M：25–27G、1.25–1.5 吋，局麻 0.5 mL＋類固醇 0.5 mL。R：methylprednisolone 20 mg＋1% lidocaine 1 mL'}),
 TG('mtp','蹠趾關節','{lv} metatarsophalangeal joint','joint',{lv:DIG5,ap:['背側矢狀切，平面外，內→外（M）|G|o|medial to lateral','背側矢狀切，遠→近（R、J）|G|i|distal to proximal'],ref:'M：25G、1.5 吋，局麻 1 mL＋類固醇 1 mL。R（第 1）：methylprednisolone 10 mg＋1% lidocaine 1 mL',cau:['停在背側，避開趾神經（M p.352）']}),
 TG('tip','趾間關節','interphalangeal joint of the {s}{lv} toe','joint',{lv:['great|大腳趾','second|第 2','third|第 3','fourth|第 4','fifth|第 5'],ap:['背側矢狀切，平面外（M）|G|o|'],ref:'M：25G、1 吋，局麻 1 mL＋類固醇 1 mL'}),
 TG('ses','蹠骨籽骨關節','metatarsosesamoid joint','joint',{ap:['蹠側短軸，內→外（M）|T|i|medial to lateral'],ref:'M：27G、1.25 吋，局麻 0.5 mL＋類固醇 0.5 mL'})]},
{id:'leg',zh:'大小腿',ind:['muscle spasticity|痙攣','myofascial pain|肌筋膜疼痛','thigh hematoma|大腿血腫','calf pain|小腿痛','thigh pain|大腿痛'],t:[
 TG('mus','肌肉注射','{lv} muscle','muscle',{lvT:'肌肉英文名，例：soleus',lvm:1,lv:['medial gastrocnemius|腓腸肌內側頭','lateral gastrocnemius|腓腸肌外側頭','soleus|比目魚肌','tibialis posterior|脛後肌','rectus femoris|股直肌'],ap:['短軸，平面內|S|i|','短軸，平面外|S|o|']}),
 TG('qh','股四頭肌血腫','quadriceps hematoma','cyst',{k:['asp'],ap:['長軸，遠→近（M）|L|i|distal to proximal'],ref:'M：22G（越慢性越粗）、2.5–6 吋；抽不出可用生理食鹽水沖洗（M p.234–235）'})]},
{id:'mass',zh:'軟組織腫塊',site:1,t:[
 TG('cys','囊腫或積液','{lv}','cyst',{lv:['cyst|囊腫','fluid collection|積液','hematoma|血腫'],ap:['平面內|L|i|'],cau:['先用 Doppler 排除血管']}),
 TG('mbx','腫塊切片','soft tissue mass','mass',{ap:['平面內|L|i|'],cau:['疑似惡性時，在將來治療該腫瘤的醫院切片，針道先與外科討論（J p.476）']})]},
{id:'spine',zh:'脊椎',en:'spine',ind:['low back pain|下背痛','neck pain|頸痛','lumbar radicular pain|腰椎神經根痛','cervical radicular pain|頸椎神經根痛','facet-mediated pain|小面關節痛','occipital neuralgia|枕神經痛','thoracic back pain|上背痛','postherpetic neuralgia|帶狀疱疹後神經痛'],t:[
 TG('lfac','腰椎小面關節','{lv} facet joint','joint',{lvm:1,noeff:1,lv:['L1-L2','L2-L3','L3-L4','L4-L5','L5-S1'],ap:['橫切，外→內|T|i|lateral to medial']}),
 TG('lmbb','腰椎內側支','{lv} medial branch','nerve',{lvm:1,noeff:1,lv:['L1','L2','L3','L4'],k:['blk'],ap:['橫切，外→內，再轉 90 度確認|T|i|lateral to medial'],cau:['針尖要在橫突頭側緣；L4-5 facet 由 L3 與 L4 內側支支配']}),
 TG('l5dr','L5 背支','L5 dorsal ramus','nerve',{noeff:1,k:['blk','hyd'],ap:['橫切，平面內|T|i|'],cau:['在 S1 上關節突與 sacral ala 之間的溝槽，容易誤認成 S1']}),
 TG('lnr','腰椎神經根','{lv} nerve root','nerve',{lvm:1,noeff:1,lv:['L2','L3','L4','L5','S1'],ap:['W 視窗，外→內|T|i|lateral to medial'],cau:['先回抽並用 power Doppler 監看，避免血管內與神經內注射']}),
 TG('cau','尾骶硬膜外','caudal epidural space','epi',{mid:1,ap:['長軸，尾→頭|L|i|caudal to cephalad'],cau:['針一過薦尾韌帶就推藥，不要再往前；抗凝藥物依 ASRA 為中風險處置']}),
 TG('sij','薦髂關節','sacroiliac joint','joint',{noeff:1,ap:['橫切，內→外|T|i|medial to lateral'],ref:'M：23–25G、3.5 吋',cau:['不要把 S1、S2 薦孔誤認為關節']}),
 TG('mul','多裂肌','{lv} multifidus muscle','muscle',{lvm:1,lv:['L3','L4','L5'],ap:['短軸，外→內|S|i|lateral to medial'],cau:['避免誤穿 interlaminar space']}),
 TG('esp','豎脊肌平面','{lv} erector spinae plane','plane',{lvT:'節段，例：T7',lv:['T5','T7','T10','L3'],ap:['旁矢狀切，頭→尾|in a parasagittal plane|i|cephalad to caudal','旁矢狀切，尾→頭|in a parasagittal plane|i|caudal to cephalad'],cau:['藥要在豎脊肌與橫突之間散開；大容量要算局麻總劑量']}),
 TG('qlb','腰方肌平面','quadratus lumborum plane','plane',{ap:['側躺 shamrock view，後→前|T|i|posterior to anterior'],cau:['注意局麻總劑量、腎臟與下肢無力']}),
 TG('cfac','頸椎小面關節','{lv} facet joint','joint',{np:1,lvm:1,noeff:1,lv:['C2-C3','C3-C4','C4-C5','C5-C6','C6-C7'],ap:['旁矢狀切，尾→頭|in a parasagittal plane|i|caudal to cephalad','側躺橫切，後→前|T|i|posterior to anterior']}),
 TG('cmbb','頸椎內側支','{lv} medial branch','nerve',{np:1,lvm:1,noeff:1,lv:['C3','C4','C5','C6','C7'],k:['blk'],ap:['側躺橫切，後→前|T|i|posterior to anterior','側躺，平面外，前→後|T|o|anterior to posterior']}),
 TG('csnr','頸椎神經根','{lv} nerve root','nerve',{np:1,lvm:1,noeff:1,lv:['C4','C5','C6','C7','C8'],ap:['側躺短軸，後→前|T|i|posterior to anterior'],cau:['進針前先用 Doppler 找椎動脈、ascending 與 deep cervical artery']}),
 TG('gon','枕大神經','greater occipital nerve','nerve',{np:1,ap:['頭下斜肌長軸，平面內|in long axis to the obliquus capitis inferior muscle|i|'],cau:['避開枕動脈與椎動脈']}),
 TG('sgb','頸交感鏈（星狀神經節）','stellate ganglion','nerve',{w:'ganglion',np:1,noeff:1,k:['blk','hyd'],ap:['橫切，外→內|T|i|lateral to medial']}),
 TG('icn','肋間神經','{lv} intercostal nerve','nerve',{ptx:1,noeff:1,lvm:1,lvT:'節段，例：T6',lv:['T4','T5','T6','T7','T8'],k:['blk','inj'],ap:['旁矢狀切，平面內|in a parasagittal plane|i|'],cau:['術後用 M-mode 排除氣胸']}),
 TG('ctj','肋橫突關節','{lv} costotransverse joint','joint',{ptx:1,noeff:1,lvT:'節段，例：T5',lv:['T4','T5','T6','T7','T8'],ap:['橫切，外→內|T|i|lateral to medial']}),
 TG('tpv','胸椎旁間隙','{lv} thoracic paravertebral space','plane',{ptx:1,lvT:'節段，例：T5',lv:['T3','T4','T5','T6','T7'],ap:['旁矢狀斜切，尾→頭|in an oblique parasagittal plane|i|caudal to cephalad','橫切，外→內|T|i|lateral to medial'],cau:['要越過肋橫突關節才算到；術後排除氣胸']})]},
];
const PR=Object.fromEntries(PREG.map(r=>[r.id,r]));
for(const r of PREG){const R=RG[r.id];if(R){r.en=R.en;r.subs=r.sub?R.sub:null;r.ind=r.ind||R.ind}r.by=Object.fromEntries(r.t.map(t=>[t.id,t]))}
// ---------- 藥物：[id, 中文, 英文, 欄位]
const DRUG=[
 {id:'tri',zh:'Triamcinolone',en:'triamcinolone acetonide',c:'st',u:'mg'},{id:'mpa',zh:'Methylprednisolone',en:'methylprednisolone acetate',c:'st',u:'mg'},
 {id:'bet',zh:'Betamethasone',en:'betamethasone',c:'st',u:'mg'},{id:'dex',zh:'Dexamethasone',en:'dexamethasone',c:'st',u:'mg',np:1},
 {id:'lid',zh:'Lidocaine',en:'lidocaine',c:'la',pc:['0.5','1','2']},{id:'bup',zh:'Bupivacaine',en:'bupivacaine',c:'la',pc:['0.125','0.25','0.5']},{id:'rop',zh:'Ropivacaine',en:'ropivacaine',c:'la',pc:['0.2','0.5','0.75']},
 {id:'d5',zh:'Dextrose',en:'dextrose',c:'dx',pc:['5','10','12.5','15','20','25']},{id:'ns',zh:'生理食鹽水',en:'normal saline',c:'ns'},
 {id:'ha',zh:'玻尿酸',en:'hyaluronic acid',c:'ha',tx:'品名'},{id:'prp',zh:'PRP',en:'platelet-rich plasma',c:'prp',kind:[['leukocyte-poor','LP'],['leukocyte-rich','LR']]},{id:'wb',zh:'自體血',en:'autologous whole blood',c:'wb'},
 {id:'btx',zh:'肉毒桿菌素',en:'botulinum toxin',c:'btx',u:'units',kind:[['onabotulinumtoxinA','onabotulinumtoxinA'],['abobotulinumtoxinA','abobotulinumtoxinA'],['incobotulinumtoxinA','incobotulinumtoxinA']]},
];
const DBY=Object.fromEntries(DRUG.map(d=>[d.id,d]));
const NEEDLE={ga:['16','18','20','21','22','23','25','27','30'],len:['1','1.25','1.5','2','2.5','3.5']};
const POSN=Lv(['supine|仰躺','prone|俯臥','in the lateral decubitus position|側躺','seated|坐姿']);
const DIRS=Lv(['lateral to medial|外→內','medial to lateral|內→外','distal to proximal|遠→近','proximal to distal|近→遠','anterior to posterior|前→後','posterior to anterior|後→前','radial to ulnar|橈→尺','ulnar to radial|尺→橈','superior to inferior|上→下','inferior to superior|下→上']);
const CONF=Lv(['tip|針尖到位','orth|轉 90 度再確認','neg|回抽無血','spr|藥液分布正確','dop|Doppler 確認針道避開血管','img|影像已存']);
const ASPC=Lv(['clear yellow|清澈黃色','cloudy yellow|混濁黃色','serosanguineous|血水樣','bloody|血性','purulent|膿樣','gelatinous|膠狀','chalky white|白堊狀']);
const SENT=Lv(['cell count|細胞計數','crystal analysis|結晶','Gram stain and culture|革蘭氏染色與培養','cytology|細胞學','biochemistry|生化']);
const RISK=Lv(['bleeding|出血','infection|感染','soft tissue injury|軟組織傷害','nerve injury|神經傷害','post-injection pain flare|注射後疼痛加劇','transient hyperglycemia|血糖上升','skin depigmentation and fat atrophy|皮膚脫色與脂肪萎縮','tendon rupture|肌腱斷裂','pneumothorax|氣胸','allergic reaction|過敏']);
const SKIN=Lv(['chlorhexidine-alcohol|Chlorhexidine 酒精','povidone-iodine|優碘','70% alcohol|酒精']);
const STER=Lv(['a sterile transducer cover|無菌探頭套','sterile gel|無菌膠','sterile gloves|無菌手套','sterile drapes|無菌鋪單']);
const WHY=Lv(['accurate needle placement at a small or deep target|目標小或深','avoidance of adjacent neurovascular structures|避開神經血管','avoidance of intratendinous injection|避免打進肌腱','previous unguided injection without benefit|先前盲打無效','body habitus limiting palpation|體型難以觸診']);
const COMP=Lv(['vasovagal reaction|血管迷走反應','minor bleeding|少量出血','hematoma|血腫','increased pain|疼痛加劇','transient numbness or weakness|暫時麻木或無力']);
const HOME=[['rest','休息 1–2 天','Avoid strenuous use of the treated area for 24 to 48 hours.'],['inf','感染警訊','Return promptly for fever, spreading redness, swelling, or worsening pain.'],['dm','糖尿病監測血糖','Monitor blood glucose for up to 2 weeks after corticosteroid injection.'],['nsaid','2 週不用 NSAID、不冰敷','Avoid NSAIDs and ice for 2 weeks.'],['numb','麻木期間注意安全','Avoid driving and weight-bearing on a numb limb until sensation and strength return.'],['reh','接續復健運動','Begin a guided exercise program after the procedure.'],['fup','回診評估效果','Follow up to assess the response to the procedure.']];
// ---------- 引擎
const pkey=(r,side,sub,id)=>`${keyOf(r,side,sub)}~${id}`;
const pparse=k=>{const [r,side,sub,id]=k.split('~');return {k,r,side,sub,id,R:PR[r],T:PR[r].by[id]}};
const newProc=T=>({k:(T.k||TY[T.ty].k).length===1?[...(T.k||TY[T.ty].k)]:[],lv:[],lvT:'',site:'',pos:'',vw:'',pl:'',dir:'',ga:'',len:'',la:{},cf:[],dr:{},drT:'',asp:{},fen:'',lav:{},dep:'',pre:[],preT:'',cores:'',note:''});
const procs=st=>{const o='RLM';return Object.keys(st.px||{}).map(pparse).filter(x=>x.T).sort((a,b)=>PREG.indexOf(a.R)-PREG.indexOf(b.R)||(st.px[a.k].n||0)-(st.px[b.k].n||0)||o.indexOf(a.side)-o.indexOf(b.side))};
const lvOf=(T,p)=>[...(p.lv||[]),...((p.lvT||'').trim()?[p.lvT.trim()]:[])];
function pplace(x,p){const T=x.T,s=T.mid?'':[SIDEW[x.side],x.sub].filter(Boolean).map(t=>t+' ').join(''),L=lvOf(T,p);
 let n=T.en;if(n.includes('{lv}')){n=n.replace('{lv}',and(L)).replace(/ {2,}/g,' ').trim();if(L.length>1)n=n.replace(/(branch)$/,'$1es').replace(/(joint|root|nerve|muscle)$/,'$1s')}
 n=n.includes('{s}')?n.replace('{s}',s):s+n;
 if(x.R.site&&(p.site||'').trim())n=(x.side&&x.side!=='M'?SIDEW[x.side]+' ':'')+p.site.trim()+' '+n.replace(/^(right|left|midline) /,'');
 return n.replace(/ {2,}/g,' ').trim()}
const amount=(d,v)=>{const ml=v.ml?`${v.ml} mL`:'';
 if(d.c==='st')return d.en+(v.dose?` ${v.dose} mg`:'')+(ml?v.dose?` (${ml})`:` ${ml}`:'');
 if(d.c==='btx')return (v.dose?`${v.dose} units of `:'')+(v.kind||d.en)+(ml?` (${ml})`:'');
 const n=(v.pc?v.pc+'% ':'')+(v.kind?v.kind+' ':'')+d.en+((v.tx||'').trim()?` (${v.tx.trim()})`:'');return ml?`${ml} of ${n}`:n};
const drugsOf=p=>DRUG.filter(d=>(p.dr||{})[d.id]);
const CLS={st:'corticosteroid',ha:'hyaluronic acid',prp:'platelet-rich plasma',wb:'autologous blood',btx:'botulinum toxin'};
const intra=p=>p.dep===DEPTH[2][0]||(!p.dep&&p.k.includes('fen'));
function pname(x,p){const T=x.T,ty=T.ty,D=drugsOf(p),pl=pplace(x,p),c=[...new Set(D.map(d=>CLS[d.c]).filter(Boolean))],dx=D.some(d=>d.id==='d5'&&+p.dr.d5.pc>=10);
 if(dx)c.push('hypertonic dextrose');if(!c.length&&D.length&&D.every(d=>d.c==='la'))c.push('local anesthetic');
 const adj=ty==='nerve'?'perineural ':(ty==='tendon'||ty==='lig')&&T.w!=='fascia'&&!intra(p)&&c.includes('corticosteroid')?ty==='lig'?'periligamentous ':'peritendinous ':'',inj=`${adj}${c.length?and(c)+' ':''}injection`;
 if(ty==='calc'){const a=[];if(p.k.includes('lav'))a.push('lavage and aspiration (barbotage)');if(p.k.includes('fen'))a.push('needle fenestration');const s=a.length?`${and(a)} of the calcific deposit in the ${pl}`:'';const b=p.k.includes('inj')?`${s||!x.side?'':SIDEW[x.side]+' '}subacromial-subdeltoid bursal ${c.length?and(c)+' ':''}injection`:'';return s?s+(b?`, with ${b}`:''):b||`procedure of the ${pl}`}
 if(p.k.includes('rel')&&p.k.length===1)return `percutaneous A1 pulley release of the ${pl.replace(/ flexor tendon sheath.*/,'')}`;
 const W={asp:'aspiration',fen:ty==='tendon'&&T.w!=='fascia'?'percutaneous needle tenotomy':'needle fenestration',hyd:'hydrodissection',dis:'hydrodilatation',hvi:'high-volume injection',blk:'block',rel:'percutaneous A1 pulley release',bx:'core needle biopsy',inj};
 const a=['asp','fen','hyd','dis','hvi','blk','rel','bx','inj'].filter(k=>p.k.includes(k)).map(k=>W[k]);return `${a.length?and(a):'procedure'} of the ${pl}`}
const axis=(T,v)=>{const s=AXIS[v]||v;return /^in (short|long) axis$/.test(s)?`${s} to the ${T.w||TY[T.ty].w}`:s};
function steps(x,p){ // [標籤, 句子]
 const T=x.T,Y=TY[T.ty],pl=pplace(x,p),w=T.w||Y.w,S=[],has=k=>p.k.includes(k),cf=k=>p.cf.includes(k),D=drugsOf(p),oth=(p.drT||'').trim(),ds=[...D.map(d=>amount(d,p.dr[d.id])),...(oth?[oth.replace(/[.。]$/,'')]:[])];
 if(p.pos)S.push(['Position',`The patient was positioned ${p.pos}.`]);
 if(cf('dop'))S.push(['Planning','Doppler imaging was used to plan a needle path that avoided vessels.']);
 if(p.la.on)S.push(['Local anesthesia',`The skin and subcutaneous tissue were anesthetized with ${amount(DBY.lid,p.la)}.`]);
 const nd=[p.ga&&p.ga+'-gauge',p.len&&p.len+'-inch'].filter(Boolean).join(', '),to=has('rel')&&p.k.length===1?`to the A1 pulley of the ${pl.replace(/ flexor tendon sheath.*/,'')}`:(T.ty==='tendon'||T.ty==='lig')?intra(p)?`into the abnormal portion of the ${pl}`:p.dep?`to a position ${p.dep} ${pl}`:`to the ${pl}`:T.ty==='calc'&&!has('lav')&&!has('fen')?'into the subacromial-subdeltoid bursa':Y.into(pl);
 S.push(['Needle placement',`${p.vw?`With the transducer ${axis(T,p.vw)}, ${an(nd?nd+' needle':'needle')}`:cap(an(nd?nd+' needle':'needle'))} was advanced${p.pl==='i'?' in-plane':p.pl==='o'?' out-of-plane':''}${p.dir?` from ${p.dir}`:''} ${to} under real-time ultrasound guidance.`]);
 const tip=(T.ty==='tendon'||T.ty==='lig')?intra(p)?`within the abnormal portion of the ${w}`:p.dep?`${p.dep} ${w}`:`at the ${w}`:T.ty==='nerve'&&T.w?`adjacent to the ${T.w}`:T.ty==='calc'&&!has('lav')&&!has('fen')?'within the bursa':Y.tip;
 if(cf('tip'))S.push(['Confirmation',`Needle tip position ${tip} was confirmed with ultrasound${cf('orth')?' in two orthogonal planes':''}.`]);
 if(cf('neg'))S.push(['Confirmation','There was no blood return on aspiration before injection.']);
 if(has('asp')){const a=p.asp;S.push(['Aspiration',a.dry?'No fluid could be aspirated.':`${a.ml?`A total of ${a.ml} mL of ${sp(a.c)}fluid was`:`${cap(sp(a.c)+'fluid')} was`} aspirated${(a.to||[]).length?` and sent for ${and(a.to)}`:''}.`])}
 if(has('lav'))S.push(['Lavage',`The calcific deposit was lavaged and aspirated${p.lav.n?` using a ${p.lav.n}-needle technique`:''}${p.lav.r==='yes'?', with return of calcific material':p.lav.r==='no'?', without return of calcific material':''}.`]);
 if(has('fen'))S.push(['Fenestration',`${p.fen?`Approximately ${p.fen} needle passes were`:'Repeated needle passes were'} made through the ${T.ty==='cyst'?'cyst wall':T.ty==='calc'?'calcific deposit':`abnormal portion of the ${w}`}.`]);
 if(has('rel'))S.push(['Release','The A1 pulley was released percutaneously under ultrasound guidance.']);
 if(has('bx'))S.push(['Biopsy',`${p.cores?`${cap(NUMW[p.cores]||p.cores)} core sample${p.cores==='1'?' was':'s were'}`:'Core samples were'} obtained and sent for histopathology.`]);
 if(ds.length){const vols=D.map(d=>+p.dr[d.id].ml),tot=!oth&&D.length>1&&vols.every(v=>v>0)?` (total volume ${Math.round(vols.reduce((a,b)=>a+b,0)*100)/100} mL)`:'',L=and(ds),v=ds.length>1?'were':'was',wh=T.ty==='calc'?' into the subacromial-subdeltoid bursa':'';
  S.push(['Injection',has('hyd')?`Hydrodissection was performed with ${L}${tot}.`:has('dis')?`Hydrodilatation was performed with ${L}${tot}.`:has('hvi')?`High-volume injection was performed with ${L}${tot}.`:has('blk')?`The block was performed with ${L}${tot}.`:(th=>/^\d/.test(L)?`An injection of ${L}${tot}${wh} was ${th}performed.`:`${cap(L)}${tot} ${v} ${th}injected${wh}.`)(has('asp')||has('lav')||has('fen')||has('rel')?'then ':'')])}
 if(cf('spr')&&ds.length){const s=(T.ty==='tendon'||T.ty==='lig')?intra(p)?`Injectate was seen within the abnormal portion of the ${w}.`:`Injectate spread around the ${w}, without ${w==='tendon'?'intratendinous':w==='ligament'?'intraligamentous':'intrafascial'} injection.`:T.ty==='nerve'&&T.w?`Injectate spread around the ${T.w}.`:Y.spr;if(s)S.push(['Injectate',s])}
 if((p.note||'').trim())S.push(['Comment',dot(cap(p.note.trim()))]);
 if(p.ptx&&T.ptx)S.push(['Post-procedure scan','Lung sliding was present after the procedure, without sonographic evidence of pneumothorax.']);
 if(cf('img'))S.push(['Images','Representative images, including the needle at the target, were archived.']);
 return S}
const NUMW={1:'one',2:'two',3:'three',4:'four',5:'five',6:'six',7:'seven',8:'eight',9:'nine'};
function before(c){const S=[],w=[c.cw&&'written',c.cv&&'verbal'].filter(Boolean);
 if(w.length)S.push(['Consent',(c.risk||[]).length?`The benefits and potential risks of the procedure (${and(c.risk)}) were discussed, and ${and(w)} informed consent was obtained.`:`${cap(and(w))} informed consent was obtained.`]);
 const k=[c.alg&&'allergies',c.ac&&'anticoagulant and antiplatelet use'].filter(Boolean);if(k.length)S.push(['Safety review',`${cap(and(k))} ${c.alg?'were':'was'} reviewed.`]);
 if(c.to)S.push(['Time-out','A time-out was performed to verify the patient, procedure, and site.']);
 if(c.skin||(c.ster||[]).length)S.push(['Preparation',[c.skin&&`The skin was prepared with ${c.skin}.`,(c.ster||[]).length&&`Sterile technique was used, with ${and(c.ster)}.`].filter(Boolean).join(' ')]);
 return S}
function after(c){const S=[],T=[];
 if(c.tol==='well')T.push('The patient tolerated the procedure well.');if(c.tol==='poor')T.push('The patient tolerated the procedure poorly.');
 const cp=[...(c.comp||[]),...((c.compT||'').trim()?[c.compT.trim().replace(/[.。]$/,'')]:[])];
 if(c.none)T.push('There were no immediate complications.');else if(cp.length)T.push(`Immediate complication: ${and(cp)}.`);
 if(T.length)S.push(['Outcome',T.join(' ')]);
 const P=pain(c);if(P)S.push(['Pain score',`The pain score was ${P}.`]);if(c.obs)S.push(['Observation',`The patient was observed for ${c.obs} minutes after the procedure.`]);return S}
const okN=v=>v!==''&&v!=null&&+v>=0&&+v<=10;
const pain=c=>okN(c.p0)&&okN(c.p1)?`${c.p0}/10 before and ${c.p1}/10 after the procedure`:okN(c.p0)?`${c.p0}/10 before the procedure`:okN(c.p1)?`${c.p1}/10 after the procedure`:'';
function procOut(st,cfg){const Q=procs(st),c=st.pc||{},o={n:Q.length,titles:[],F:[],P:'',I:[],home:[],A:[],sides:[]};if(!Q.length)return o;
 const list=cfg.style==='list',fmt=S=>list?S.map(([l,t])=>`- ${l}: ${t}`).join('\n'):S.map(s=>s[1]).join(' '),pre=before(c),post=after(c),B=[];
 const cp=[...(c.comp||[]),...((c.compT||'').trim()?[c.compT.trim().replace(/[.。]$/,'')]:[])],tail=c.none?', without immediate complication':cp.length?`, with ${and(cp)}`:'';
 const mk=Q.map(x=>{const p=st.px[x.k];return {x,p,n:pname(x,p),pl:pplace(x,p),S:steps(x,p)}});
 for(const {x,p,n,pl} of mk){o.titles.push('Ultrasound-guided '+n);o.sides.push(x.side);
  const f=[...(p.pre||[]),...((p.preT||'').trim()?[p.preT.trim().replace(/[.。]$/,'')]:[])];if(f.length){const t=`Limited pre-procedure ultrasound of the ${pl} showed ${and(f)}.`;o.F.push(t);o.I.push(t)}}
 mk.forEach(({p,n},i)=>{const ok=p.cf.includes('tip')&&c.none;o.I.push(`${ok?'Successful ultrasound':'Ultrasound'}-guided ${n}${tail}.${i===mk.length-1&&pain(c)?` Pain score ${pain(c)}.`:''}`)});
 if(mk.length===1)o.P=fmt([...pre,...mk[0].S,...post]);else{if(pre.length)B.push(fmt(pre));for(const m of mk)B.push(m.pl.toUpperCase()+'\n'+fmt(m.S));if(post.length)B.push(fmt(post));o.P=B.join('\n\n')}
 o.home=HOME.filter(h=>(c.home||{})[h[0]]).map(h=>h[2]);
 // 提醒
 const miss=[!(c.cw||c.cv)&&'同意',!c.to&&'time-out',!c.skin&&'皮膚消毒',!(c.none||cp.length)&&'併發症'].filter(Boolean);if(miss.length)o.A.push(`介入紀錄還缺：${miss.join('、')}`);
 for(const {x,p} of mk){const T=x.T,D=drugsOf(p),z=({R:'右',L:'左'}[x.side]||'')+(x.sub&&x.R.subs?(x.R.subs.find(s=>s[0]===x.sub)||[])[1]+' ':'')+T.zh,A=m=>o.A.push(`${z}：${m}`),st0=D.filter(d=>d.c==='st');
  if(!x.side&&!T.mid)A('還沒選左右側');if(x.R.sub&&!x.sub)A('還沒選哪一指');if((T.lv||T.lvT)&&!lvOf(T,p).length)A('還沒選節段或位置');if(x.R.site&&!(p.site||'').trim())A('還沒填病灶位置');
  if(!p.k.length)A('還沒選術式');
  const m=[!p.ga&&'針號',!p.pl&&'進針方式',!p.cf.includes('tip')&&'針尖到位',!p.cf.includes('img')&&'影像已存'].filter(Boolean);if(m.length)A(`還沒記錄${m.join('、')}`);
  if(['inj','hyd','dis','hvi','blk'].some(k=>p.k.includes(k))&&!D.length&&!(p.drT||'').trim())A('還沒選藥物');
  if(p.k.length&&D.length&&!['inj','hyd','dis','hvi','blk'].some(k=>p.k.includes(k)))A('有選藥物，但術式沒有選注射');
  for(const d of D){const v=p.dr[d.id];if(d.u&&!v.dose||!d.u&&!v.ml)A(`${d.zh} 還沒填${d.u?'劑量':'容量'}`);if(d.pc&&!v.pc)A(`${d.zh} 還沒選濃度`)}
  if(p.la.on&&!(p.la.ml&&p.la.pc))A(`皮膚局麻還沒填${[!p.la.pc&&'濃度',!p.la.ml&&'容量'].filter(Boolean).join('與')}`);
  if(p.k.includes('asp')&&!p.asp.dry&&!p.asp.ml)A('抽吸量還沒填');
  if(st0.length){if(T.nost)A('筆記建議這個目標不用類固醇');if((T.ty==='tendon'||T.ty==='lig')&&intra(p))A('類固醇不打進肌腱或韌帶實質（M p.19–20）');
   if(['cloudy yellow','purulent'].includes(p.asp.c))A('抽出液混濁或膿樣，懷疑感染時不打類固醇');else if(T.inf&&!p.k.includes('asp'))A('這個滑囊先排除感染，筆記建議先抽再決定打不打類固醇');
   if(T.np&&st0.some(d=>!d.np))A('頸部只用 non-particulate 類固醇');if(T.sup&&!(c.risk||[]).includes(RISK[6][0]))A('淺層注射，同意內容可加上皮膚脫色與脂肪萎縮')}
  if(T.ty==='joint'&&D.some(d=>d.id==='bup'))A('bupivacaine 對軟骨毒性較高（R p.xiii）');
  if(T.ptx&&!p.ptx)A('術後還沒記錄排除氣胸')}
 for(const k of ['p0','p1'])if(c[k]!==''&&c[k]!=null&&!okN(c[k]))o.A.push('疼痛分數應為 0 到 10');
 return o}
if(typeof module!=='undefined')Object.assign(module.exports,{PREG,TY,TECH,DRUG,DBY,DEPTH,CONF,HOME,RISK,SKIN,STER,WHY,COMP,ASPC,SENT,POSN,DIRS,pkey,newProc,pplace,procOut});
