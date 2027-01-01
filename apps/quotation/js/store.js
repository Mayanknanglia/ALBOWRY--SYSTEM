/* ==========================================================================
   AL BOWRY QUOTATIONS — Data store, calculations, currencies & words
   ========================================================================== */
window.S = (function(){
  'use strict';
  const KEY='albowry_quote_db_v1';
  const CURR={
    AED:{sym:'AED',name:'Dirhams',minor:'Fils'},USD:{sym:'$',name:'Dollars',minor:'Cents'},
    INR:{sym:'₹',name:'Rupees',minor:'Paise'},EUR:{sym:'€',name:'Euros',minor:'Cents'},
    GBP:{sym:'£',name:'Pounds',minor:'Pence'},SAR:{sym:'SAR',name:'Riyals',minor:'Halalas'},
    QAR:{sym:'QAR',name:'Riyals',minor:'Dirhams'},KWD:{sym:'KWD',name:'Dinars',minor:'Fils'}
  };
  const UNITS=['Nos','L.S.','m','m²','m³','l.f.','sq.ft','Set','Day','Hour','Lot','Trip','Month'];
  const QUOTE_STATUSES=['Draft','Sent','Approved','Rejected'];

  function defaultSettings(){
    return {
      company:{
        nameEn:'AL BOWRY CARPENTRY L.L.C.SP',
        nameAr:'منجرة البوري ذ.م.م.ش.و.ش.و',
        tagline:'Designing Experiences. Crafting Exceptional Spaces.',
        address:'Sharjah – United Arab Emirates',
        email1:'albowry1989@gmail.com', email2:'info@albowry.com',
        web:'www.albowry.com', phone:'+971-54-785-7469',
        est:'1989', tradeLicense:'', laborCard:''
      },
      currency:'AED', taxPercent:5, quotePrefix:'ABC-Q', quoteSeq:3, validityDays:30,
      rates:{USD:3.67,INR:0.044,EUR:3.97,GBP:4.65,SAR:0.98,QAR:1.01,KWD:11.9},
      customCurrencies:[],
      templates:[
        {id:'tpl_std',name:'Standard (70/30)',scope:'Supply, fabrication, delivery & installation of the above items as per approved drawings and samples.',payment:'70% advance with order confirmation\n30% on completion of installation & handover\n\nPayment by bank transfer / cheque in favour of AL BOWRY CARPENTRY L.L.C.SP.',terms:''},
        {id:'tpl_50',name:'50% Advance',scope:'Supply & installation as per approved drawings, samples and site conditions.',payment:'50% advance with purchase order\n40% on delivery of materials to site\n10% on completion & handover',terms:''},
        {id:'tpl_exh',name:'Exhibition / Events',scope:'Design, fabrication, transportation, installation & dismantling of the stand as per approved 3D design.',payment:'60% advance with order confirmation\n40% on completion of installation at venue, before show open',terms:''}
      ],
      signatureLabel:'Authorized Signatory',
      defaultPaymentTerms:'70% advance with order confirmation\n30% on completion of installation & handover\n\nPayment by bank transfer / cheque in favour of AL BOWRY CARPENTRY L.L.C.SP.',
      defaultTerms:'1. This quotation is valid for the period stated above from the date of issue.\n2. Prices exclude VAT / taxes unless stated otherwise in the totals above.\n3. Warranty: 1 year for workmanship from the date of handover.\n4. Any additional work beyond the scope mentioned will be quoted separately.\n5. Delivery / installation schedule is subject to site readiness and material availability.',
      theme:'light', adminName:'Mayank Naglina', adminRole:'HR Administrator',
      security:{passwordHash:hashPw('albowry123'),passwordChanged:false,passwordUpdatedAt:''}
    };
  }

  /* ---------- Utilities ---------- */
  const pad=n=>String(n).padStart(2,'0');
  function uid(p){return (p||'id')+'_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7);}
  function today(){const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
  function curMonth(){return today().slice(0,7);}
  function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
  function parseISO(s){if(!s)return null;const p=String(s).split('-').map(Number);return new Date(p[0],p[1]-1,p[2]);}
  function addDays(dateStr,n){const d=parseISO(dateStr)||new Date();d.setDate(d.getDate()+Number(n||0));return iso(d);}
  function round2(v){return Math.round((Number(v)||0)*100)/100;}
  function num(v,d){const n=Number(v);return isNaN(n)?(d||0):n;}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function initials(n){return String(n||'?').trim().split(/\s+/).slice(0,2).map(s=>s[0]||'').join('').toUpperCase();}
  function shortDate(s){if(!s)return '—';const d=parseISO(s);return d?d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):s;}
  function niceDate(s){if(!s)return '—';const d=parseISO(s);return d?d.toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short',year:'numeric'}):s;}
  function moneyFmt(v,cur){const c=CURR[cur]||{sym:cur||''};return c.sym+' '+round2(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function amountInWords(amount,cur){
    const c=CURR[cur]||{name:cur||'',minor:''};
    amount=Math.round((Number(amount)||0)*100)/100;
    const ones=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
    const tens=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
    function under1000(n){let s='';if(n>=100){s+=ones[Math.floor(n/100)]+' Hundred ';n%=100;}if(n>=20){s+=tens[Math.floor(n/10)]+(n%10?' '+ones[n%10]:'');}else if(n>0){s+=ones[n];}return s.trim();}
    function conv(n){if(n<1000)return under1000(n);if(n<1000000)return under1000(Math.floor(n/1000))+' Thousand'+(n%1000?' '+under1000(n%1000):'');if(n<1000000000)return under1000(Math.floor(n/1000000))+' Million'+(n%1000000?' '+conv(n%1000000):'');return under1000(Math.floor(n/1000000000))+' Billion'+(n%1000000000?' '+conv(n%1000000000):'');}
    const whole=Math.floor(amount),minor=Math.round((amount-whole)*100);
    let s=(whole?conv(whole):'Zero')+(c.name?' '+c.name:'')+' Only';
    if(minor)s=conv(whole)+' '+(c.name||'')+' and '+conv(minor)+' '+(c.minor||'')+' Only';
    return s;
  }

  /* ---------- Password (local lock) ---------- */
  function hashPw(s){
    let h1=0xdeadbeef,h2=0x41c6ce57;const str='albowry::'+String(s==null?'':s);
    for(let r=0;r<3;r++){
      for(let j=0;j<str.length;j++){const ch=str.charCodeAt(j);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677);}
      h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
      h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
    }
    return (h2>>>0).toString(16).padStart(8,'0')+(h1>>>0).toString(16).padStart(8,'0');
  }
  function checkPassword(pw){const sec=(DB&&DB.settings&&DB.settings.security)||{};return !!sec.passwordHash&&hashPw(pw||'')===sec.passwordHash;}
  function setPassword(pw){
    if(!DB.settings.security)DB.settings.security={};
    DB.settings.security.passwordHash=hashPw(pw);DB.settings.security.passwordChanged=true;
    DB.settings.security.passwordUpdatedAt=new Date().toISOString();save(true);
  }
  function isDefaultPassword(){return !(DB.settings.security&&DB.settings.security.passwordChanged);}

  /* ---------- Database ---------- */
  let DB=null;
  function blankDB(){
    return {
      meta:{version:1,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),app:'Al Bowry Quotations'},
      settings:defaultSettings(),clients:[],items:[],quotations:[],activity:[]
    };
  }
  function load(){
    try{const raw=localStorage.getItem(KEY);if(raw){DB=JSON.parse(raw);normalize();return DB;}}catch(e){console.warn('Could not load DB',e);}
    DB=blankDB();save(true);return DB;
  }
  function normalize(){
    const d=defaultSettings();
    DB.settings=Object.assign({},d,DB.settings||{});
    DB.settings.company=Object.assign({},d.company,DB.settings.company||{});
    DB.settings.security=Object.assign({},d.security,DB.settings.security||{});
    if(!DB.settings.security.passwordHash){DB.settings.security.passwordHash=hashPw('albowry123');DB.settings.security.passwordChanged=false;}
    ['clients','items','quotations','activity'].forEach(k=>{if(!Array.isArray(DB[k]))DB[k]=[];});
    if(!DB.settings.rates||typeof DB.settings.rates!=='object')DB.settings.rates=Object.assign({},defaultSettings().rates);
    if(!Array.isArray(DB.settings.templates))DB.settings.templates=[];
    if(!Array.isArray(DB.settings.customCurrencies))DB.settings.customCurrencies=[];
    registerCustomCurrencies();
  }
  /* Debounced save — fast edits, flushed on tab close/hide (no data loss) */
  function writeDB(){
    if(!DB)return;
    DB.meta.updatedAt=new Date().toISOString();
    try{localStorage.setItem(KEY,JSON.stringify(DB));}
    catch(e){console.error('Storage full',e);if(window.UI)UI.toast('Storage limit reached — export a backup','err');}
  }
  let saveWriteTimer=null;
  function save(silent){
    if(!DB)return DB;
    if(silent){if(saveWriteTimer){clearTimeout(saveWriteTimer);saveWriteTimer=null;}writeDB();return DB;}
    flashSaving();
    if(saveWriteTimer)clearTimeout(saveWriteTimer);
    saveWriteTimer=setTimeout(()=>{saveWriteTimer=null;writeDB();flashSaved();},220);
    return DB;
  }
  try{
    window.addEventListener('beforeunload',()=>{if(saveWriteTimer){clearTimeout(saveWriteTimer);saveWriteTimer=null;writeDB();}});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&saveWriteTimer){clearTimeout(saveWriteTimer);saveWriteTimer=null;writeDB();flashSaved();}});
  }catch(e){}
  function flashSaving(){const el=document.getElementById('saveIndicator');if(!el||el.classList.contains('saving'))return;el.classList.add('saving');el.innerHTML='<span class="dot"></span> Saving…';}
  function flashSaved(){const el=document.getElementById('saveIndicator');if(!el)return;el.classList.remove('saving');el.innerHTML='<span class="dot"></span> Saved';}
  function get(){return DB||load();}
  function log(text,type){
    if(!DB)return;
    DB.activity.unshift({id:uid('act'),ts:new Date().toISOString(),type:type||'info',text:text,user:DB.settings.adminName||'Admin'});
    if(DB.activity.length>300)DB.activity.length=300;
  }
  function downloadFile(name,content,type){
    const blob=content instanceof Blob?content:new Blob([content],{type:type||'application/octet-stream'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
    document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);
  }

  /* ---------- Multi-currency helpers ---------- */
  function registerCustomCurrencies(){
    try{(DB.settings.customCurrencies||[]).forEach(c=>{
      if(c&&c.code)CURR[String(c.code).toUpperCase()]={sym:c.sym||String(c.code).toUpperCase(),name:c.name||c.code,minor:c.minor||'Cents'};
    });}catch(e){}
  }
  function approxAED(amount,cur){
    if(!cur||cur==='AED'||!DB)return null;
    const r=num(DB.settings.rates&&DB.settings.rates[cur]);
    return r>0?round2(num(amount)*r):null;
  }

  /* ---------- Quotation calculations ---------- */
  function lineAmount(it){return round2(num(it.qty)*num(it.rate)*(1-num(it.disc)/100));}
  const totalsCache=new Map();
  function quoteTotals(q){
    q=q||{};const items=q.items||[];
    let cacheKey='';
    try{cacheKey=JSON.stringify([items,q.discountPercent,q.taxPercent,q.taxMode,q.otherCharges]);}catch(e){}
    if(cacheKey&&totalsCache.has(cacheKey))return totalsCache.get(cacheKey);
    const lines=items.map(it=>(it.type==='heading'||it.type==='note')?0:lineAmount(it));
    const subtotal=round2(lines.reduce((a,b)=>a+b,0));
    const discountAmt=round2(subtotal*num(q.discountPercent)/100);
    const other=round2(num(q.otherCharges));
    const taxable=round2(subtotal-discountAmt+other);
    let tax,grand;
    if(q.taxMode==='inclusive'){
      const r=num(q.taxPercent)/100;
      tax=r>0?round2(taxable-(taxable/(1+r))):0;
      grand=taxable;
    }else{
      tax=round2(taxable*num(q.taxPercent)/100);
      grand=round2(taxable+tax);
    }
    const out={lines,subtotal,discountAmt,otherCharges:other,taxable,tax,grand,taxInclusive:q.taxMode==='inclusive'};
    if(cacheKey){if(totalsCache.size>400)totalsCache.clear();totalsCache.set(cacheKey,out);}
    return out;
  }
  function setQuoteStatus(q,status,user){
    if(!q)return;
    q.status=status;q.updatedAt=new Date().toISOString();
    if(!Array.isArray(q.history))q.history=[];
    q.history.unshift({ts:new Date().toISOString(),status:status,user:user||(DB&&DB.settings.adminName)||'Admin'});
    if(q.history.length>30)q.history.length=30;
  }
  function addHistory(q,text){
    if(!q)return;
    if(!Array.isArray(q.history))q.history=[];
    q.history.unshift({ts:new Date().toISOString(),status:q.status||'Draft',text:text,user:(DB&&DB.settings.adminName)||'Admin'});
    if(q.history.length>30)q.history.length=30;
  }
  function nextQuoteNumber(){
    const s=DB.settings,year=new Date().getFullYear();
    s.quoteSeq=num(s.quoteSeq,0)+1;
    return (s.quotePrefix||'ABC-Q')+'-'+year+'-'+String(s.quoteSeq).padStart(4,'0');
  }
  function clientById(id){return (DB.clients||[]).find(c=>c.id===id);}
  function quoteById(id){return (DB.quotations||[]).find(q=>q.id===id);}

  /* ---------- Backup ---------- */
  function exportBackup(){
    const payload={format:'AlBowryQuote-Backup',version:1,exportedAt:new Date().toISOString(),data:DB};
    const fn='AlBowry_Quotations_Backup_'+today()+'.json';
    downloadFile(fn,JSON.stringify(payload,null,2),'application/json');
    return fn;
  }
  function importBackup(json){
    const parsed=typeof json==='string'?JSON.parse(json):json;
    const data=parsed.data||parsed;
    if(!data||!data.settings||!Array.isArray(data.quotations))throw new Error('Invalid Al Bowry Quotations backup file');
    DB=data;normalize();save(true);
    return 'Backup restored — '+DB.quotations.length+' quotations, '+DB.clients.length+' clients';
  }

  /* ---------- Demo seed ---------- */
  function seedDemo(){
    const db=blankDB();DB=db;
    const s=db.settings,td=today();
    db.clients=[
      {id:'cl_1',name:'ADNEC Exhibitions',company:'ADNEC Group PJSC',contactPerson:'Events Manager',email:'events@adnec.ae',phone:'+971 2 444 6900',address:'Abu Dhabi, United Arab Emirates',trn:'100234567800003',notes:'Exhibition stands & events production.',createdAt:new Date().toISOString()},
      {id:'cl_2',name:'Mr. Khalid Al Mansoori',company:'Private Client',contactPerson:'Mr. Khalid Al Mansoori',email:'khalid.mansoori@example.com',phone:'+971 50 123 4567',address:'Palm Jumeirah, Dubai, UAE',trn:'',notes:'Private villa outdoor works.',createdAt:new Date().toISOString()},
      {id:'cl_3',name:'Retail Concepts LLC',company:'Retail Concepts LLC',contactPerson:'Fit-Out Manager',email:'projects@retailconcepts.ae',phone:'+971 4 555 0123',address:'Business Bay, Dubai, UAE',trn:'100345678900003',notes:'Retail & office fit-outs.',createdAt:new Date().toISOString()},
      {id:'cl_4',name:'Sharjah Expo Centre',company:'Expo Centre Sharjah',contactPerson:'Projects Head',email:'info@expocentre.ae',phone:'+971 6 567 0000',address:'Al Taawun St, Sharjah, UAE',trn:'',notes:'',createdAt:new Date().toISOString()}
    ];
    db.items=[
      ['Exhibition Stand — Custom Fabrication','Custom-built exhibition stand with joinery, graphics & lighting (per m²)','m²',1850,'Exhibition'],
      ['Exhibition Stand — Design & Build (Turnkey)','Complete design + build turnkey stand incl. furniture, AV points & branding','L.S.',85000,'Exhibition'],
      ['Teak Wood Pergola','Teak wood pergola with stainless fixings & oil finish','m²',1450,'Outdoor'],
      ['Outdoor Furniture Set (Custom)','Custom outdoor seating set — teak / marine ply','Set',12500,'Outdoor'],
      ['Wardrobe (MDF + Laminate)','Wardrobe with shutters, drawers & soft-close channels','m',2200,'Furniture'],
      ['Office Workstation / Table','Office table / workstation in laminate & powder-coated steel','Nos',950,'Furniture'],
      ['Wooden Door (Teak Veneer) — Supply + Install','Teak veneer door with frame, lockset & hinges','Nos',1800,'Joinery'],
      ['Wall Paneling — Wood Cladding','Decorative wood wall cladding with concealed fixing','m²',650,'Joinery'],
      ['Reception Counter (Custom)','Custom reception counter with LED strip & stone top','L.S.',15000,'Joinery'],
      ['LED Strip Lighting Installation','LED strip light supply & installation incl. driver','m',85,'Electrical'],
      ['CNC Cutting / Routing','CNC cutting & routing of MDF / plywood sheet','Sheet',220,'Workshop'],
      ['Transportation','Transportation to site within UAE (booking basis)','L.S.',850,'Logistics'],
      ['Installation Labour','Skilled carpenter installation team','Day',350,'Labour']
    ].map((r,i)=>({id:'it_'+(i+1),name:r[0],description:r[1],unit:r[2],rate:r[3],category:r[4],notes:'',createdAt:new Date().toISOString()}));
    function mkQuote(num,client,status,project,location,ref,items,discPct){
      const c=db.clients.find(x=>x.id===client);
      const q={id:uid('q'),number:num,date:td,validTill:addDays(td,s.validityDays),status:status,currency:s.currency,
        taxPercent:s.taxPercent,discountPercent:discPct||0,clientId:client,
        clientName:c.name,clientCompany:c.company,contactPerson:c.contactPerson,clientEmail:c.email,clientPhone:c.phone,clientAddress:c.address,clientTrn:c.trn,
        projectTitle:project,location:location,reference:ref,items:items,
        scope:'Supply, fabrication, delivery & installation of the above items as per approved drawings and samples.',paymentTerms:s.defaultPaymentTerms,
        delivery:'3–4 weeks from advance payment & approved drawings',terms:s.defaultTerms,preparedBy:s.adminName,notes:'',
        createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),history:[{ts:new Date().toISOString(),status:status,user:s.adminName}]};
      return q;
    }
    db.quotations=[
      mkQuote('ABC-Q-2026-0001','cl_1','Approved','Exhibition Stand — LG Electronics Pavilion','ADNEC, Abu Dhabi','LG-EXH-2026-11',[
        {description:'Custom Exhibition Stand Fabrication (per m²) — 2-storey structure with joinery & graphics',unit:'m²',qty:120,rate:1850,disc:0},
        {description:'LED Lighting Strip Installation incl. drivers',unit:'m',qty:240,rate:85,disc:5},
        {description:'Reception Counter (Custom) with stone top',unit:'L.S.',qty:1,rate:15000,disc:0},
        {description:'Transportation to ADNEC site & back',unit:'L.S.',qty:1,rate:2500,disc:0}
      ],5),
      mkQuote('ABC-Q-2026-0002','cl_2','Sent','Luxury Teak Pergola & Outdoor Seating','Palm Jumeirah, Dubai','VILLA-447',[
        {description:'Teak Wood Pergola with SS fixings & oil finish',unit:'m²',qty:42,rate:1450,disc:0},
        {description:'Outdoor Furniture Set (Custom) — 6 seater',unit:'Set',qty:2,rate:12500,disc:0},
        {description:'Installation Labour',unit:'Day',qty:6,rate:350,disc:0}
      ],0),
      mkQuote('ABC-Q-2026-0003','cl_3','Draft','Office Fit-Out — Workstations & Panelling','Business Bay, Dubai','RC-OFF-118',[
        {description:'Office Workstation / Table — 8-seater benching',unit:'Nos',qty:8,rate:950,disc:0},
        {description:'Wall Paneling — Wood Cladding (reception wall)',unit:'m²',qty:26,rate:650,disc:0},
        {description:'Wardrobe (MDF + Laminate) — storage wall',unit:'m',qty:6,rate:2200,disc:0}
      ],0)
    ];
    db.settings.templates.forEach(tp=>{if(!tp.terms)tp.terms=s.defaultTerms;});
    log('Demo workspace initialized with 4 clients, '+db.items.length+' library items & 3 quotations','system');
    return db;
  }

  return {
    CURR,UNITS,QUOTE_STATUSES,
    load,get,save,log,blankDB,seedDemo,exportBackup,importBackup,downloadFile,
    uid,pad,today,curMonth,iso,parseISO,addDays,round2,num,esc,initials,shortDate,niceDate,
    moneyFmt,amountInWords,lineAmount,quoteTotals,nextQuoteNumber,clientById,quoteById,registerCustomCurrencies,approxAED,setQuoteStatus,addHistory,totalsCache,
    hashPw,checkPassword,setPassword,isDefaultPassword,defaultSettings
  };
})();
