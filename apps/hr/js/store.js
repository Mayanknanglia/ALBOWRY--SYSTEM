/* ==========================================================================
   AL BOWRY HR — Data Store, Calculation Engine & Persistence
   All data lives locally in the browser (localStorage) with full JSON backup.
   ========================================================================== */
window.S = (function(){
  'use strict';
  const KEY = 'albowry_hr_db_v1';
  const SNAP_KEY = 'albowry_hr_snapshots_v1';

  /* ---------- Global presets ---------- */
  const COUNTRY_PRESETS = {
    AE:{label:'United Arab Emirates',currency:'AED',weekStart:1,weekend:[0],workingDays:26,dutyHours:8,otMultiplier:1,grace:15,annualLeave:30,sickLeave:15},
    SA:{label:'Saudi Arabia',currency:'SAR',weekStart:0,weekend:[5],workingDays:26,dutyHours:8,otMultiplier:1.5,grace:15,annualLeave:30,sickLeave:15},
    IN:{label:'India',currency:'INR',weekStart:0,weekend:[0],workingDays:26,dutyHours:8,otMultiplier:2,grace:10,annualLeave:12,sickLeave:12},
    GB:{label:'United Kingdom',currency:'GBP',weekStart:1,weekend:[5,6],workingDays:22,dutyHours:8,otMultiplier:1.5,grace:10,annualLeave:28,sickLeave:5},
    US:{label:'United States',currency:'USD',weekStart:0,weekend:[5,6],workingDays:22,dutyHours:8,otMultiplier:1.5,grace:10,annualLeave:15,sickLeave:10},
    EU:{label:'European Union (General)',currency:'EUR',weekStart:1,weekend:[5,6],workingDays:22,dutyHours:8,otMultiplier:1.5,grace:10,annualLeave:25,sickLeave:10},
    SG:{label:'Singapore',currency:'SGD',weekStart:1,weekend:[5,6],workingDays:22,dutyHours:8,otMultiplier:1.5,grace:15,annualLeave:14,sickLeave:14},
    AU:{label:'Australia',currency:'AUD',weekStart:1,weekend:[5,6],workingDays:22,dutyHours:8,otMultiplier:1.5,grace:10,annualLeave:20,sickLeave:10},
    CA:{label:'Canada',currency:'CAD',weekStart:0,weekend:[5,6],workingDays:22,dutyHours:8,otMultiplier:1.5,grace:10,annualLeave:15,sickLeave:10},
    QA:{label:'Qatar',currency:'QAR',weekStart:0,weekend:[5],workingDays:26,dutyHours:8,otMultiplier:1,grace:15,annualLeave:28,sickLeave:15},
    KW:{label:'Kuwait',currency:'KWD',weekStart:0,weekend:[5,6],workingDays:22,dutyHours:8,otMultiplier:1,grace:15,annualLeave:30,sickLeave:15},
    OM:{label:'Oman',currency:'OMR',weekStart:0,weekend:[5],workingDays:26,dutyHours:8,otMultiplier:1,grace:15,annualLeave:30,sickLeave:15},
    BH:{label:'Bahrain',currency:'BHD',weekStart:0,weekend:[5,6],workingDays:22,dutyHours:8,otMultiplier:1,grace:15,annualLeave:30,sickLeave:15},
    TR:{label:'Türkiye',currency:'TRY',weekStart:1,weekend:[5,6],workingDays:22,dutyHours:8,otMultiplier:1.5,grace:10,annualLeave:14,sickLeave:10},
    PH:{label:'Philippines',currency:'PHP',weekStart:0,weekend:[5,6],workingDays:22,dutyHours:8,otMultiplier:1,grace:10,annualLeave:12,sickLeave:10},
    NP:{label:'Nepal',currency:'NPR',weekStart:0,weekend:[6],workingDays:26,dutyHours:8,otMultiplier:1.5,grace:10,annualLeave:12,sickLeave:10},
    PK:{label:'Pakistan',currency:'PKR',weekStart:1,weekend:[5,6],workingDays:22,dutyHours:8,otMultiplier:1.5,grace:10,annualLeave:14,sickLeave:10},
    LK:{label:'Sri Lanka',currency:'LKR',weekStart:1,weekend:[5,6],workingDays:22,dutyHours:8,otMultiplier:1.5,grace:10,annualLeave:14,sickLeave:10},
    EG:{label:'Egypt',currency:'EGP',weekStart:0,weekend:[5],workingDays:26,dutyHours:8,otMultiplier:1.35,grace:15,annualLeave:21,sickLeave:10}
  };

  const CURRENCY_SYMBOLS = {AED:'AED',USD:'$',EUR:'€',GBP:'£',INR:'₹',SAR:'SAR',SGD:'S$',AUD:'A$',CAD:'C$',QAR:'QAR',KWD:'KWD',OMR:'OMR',BHD:'BHD',TRY:'₺',PHP:'₱',NPR:'₨',PKR:'₨',LKR:'Rs',EGP:'E£'};

  const DEFAULT_LEAVE_TYPES = [
    {id:'annual',   name:'Annual / Earned Leave',   code:'AL',  paid:true,  color:'#0b5ed7', balance:30, defaultDays:1, requiresCert:false, category:'Planned'},
    {id:'medical',  name:'Sick / Medical Leave',    code:'ML',  paid:true,  color:'#16a34a', balance:15, defaultDays:1, requiresCert:true,  category:'Health'},
    {id:'hospital', name:'Hospitalization',         code:'HL',  paid:true,  color:'#0d9488', balance:0,  defaultDays:1, requiresCert:true,  category:'Health'},
    {id:'injury',   name:'Work Injury / Accident',  code:'WI',  paid:true,  color:'#e0343c', balance:0,  defaultDays:1, requiresCert:true,  category:'Health'},
    {id:'emergency',name:'Emergency Leave',         code:'EM',  paid:true,  color:'#ea8c00', balance:3,  defaultDays:1, requiresCert:false, category:'Urgent'},
    {id:'unpaid',   name:'Leave Without Pay (LOP)', code:'LOP', paid:false, color:'#64748b', balance:0,  defaultDays:1, requiresCert:false, category:'Unpaid'},
    {id:'maternity',name:'Maternity Leave',         code:'MAT', paid:true,  color:'#e2498a', balance:0,  defaultDays:1, requiresCert:true,  category:'Family'},
    {id:'paternity',name:'Paternity Leave',         code:'PAT', paid:true,  color:'#7c4dff', balance:0,  defaultDays:1, requiresCert:false, category:'Family'},
    {id:'parental', name:'Parental / Childcare',    code:'PAR', paid:false, color:'#a855f7', balance:0,  defaultDays:1, requiresCert:false, category:'Family'},
    {id:'bereavement',name:'Compassionate / Bereavement',code:'CMP',paid:true,color:'#475569',balance:3,defaultDays:1,requiresCert:false,category:'Family'},
    {id:'marriage', name:'Marriage Leave',          code:'MRG', paid:true,  color:'#f97316', balance:0,  defaultDays:1, requiresCert:false, category:'Personal'},
    {id:'hajj',     name:'Hajj / Umrah Leave',      code:'HAJ', paid:false, color:'#059669', balance:0,  defaultDays:1, requiresCert:false, category:'Religious'},
    {id:'religious',name:'Religious / Festival',    code:'REL', paid:false, color:'#14b8a6', balance:0,  defaultDays:1, requiresCert:false, category:'Religious'},
    {id:'study',    name:'Study / Exam Leave',      code:'STD', paid:false, color:'#6366f1', balance:0,  defaultDays:1, requiresCert:true,  category:'Personal'},
    {id:'quarantine',name:'Quarantine / Isolation', code:'QUR', paid:true,  color:'#0891b2', balance:0,  defaultDays:1, requiresCert:true,  category:'Health'},
    {id:'sabbatical',name:'Sabbatical',             code:'SAB', paid:false, color:'#8b5cf6', balance:0,  defaultDays:1, requiresCert:false, category:'Planned'},
    {id:'others',   name:'Other / Custom',          code:'OTH', paid:false, color:'#94a3b8', balance:0,  defaultDays:1, requiresCert:false, category:'Personal'}
  ];

  const DEFAULT_DEDUCTIONS = ['Advance','Loan','Absent / LOP','Late / Penalty','Tax / TDS','Damage / Fine','Other'];
  const STATUSES = ['Present','Absent','Half Day','Leave','Holiday','Off','On Duty','Work From Site'];
  const TRADE_LIST = ['Carpenter','Master Carpenter','Joiner','Exhibition Fabricator','Painter','Polisher','Electrician','Welder','Metal Fabricator','Upholsterer','Helper','Labourer','Supervisor','Site Engineer','Project Manager','Driver','Store Keeper','Designer','Admin','Other'];

  /* ---------- Gratuity / End of Service presets (worldwide) ---------- */
  const GRATUITY_PRESETS={
    uae_new:{label:'UAE — New Labour Law (2023)',divisor:30,minYears:1,capMonths:0,wageModeDefault:'total',
      slabs:[{upto:5,days:21},{upto:Infinity,days:30}],resignSlabs:null},
    uae_old:{label:'UAE — Old Law (pre-2023)',divisor:30,minYears:1,capMonths:24,wageModeDefault:'total',
      slabs:[{upto:5,days:21},{upto:Infinity,days:30}],resignSlabs:[{upto:3,factor:1/3},{upto:5,factor:2/3},{upto:Infinity,factor:1}]},
    saudi:{label:'Saudi Arabia — EOSB',divisor:30,minYears:1,capMonths:0,wageModeDefault:'total',
      slabs:[{upto:5,days:15},{upto:Infinity,days:30}],resignSlabs:[{upto:2,factor:0},{upto:5,factor:1/3},{upto:10,factor:2/3},{upto:Infinity,factor:1}]},
    qatar:{label:'Qatar — EOSB',divisor:30,minYears:1,capMonths:0,wageModeDefault:'total',
      slabs:[{upto:Infinity,days:21}],resignSlabs:null},
    india:{label:'India — Gratuity Act 1972',divisor:26,minYears:5,capMonths:0,wageModeDefault:'basic',
      slabs:[{upto:Infinity,days:15}],resignSlabs:null},
    custom:{label:'Custom Rules',divisor:30,minYears:1,capMonths:0,wageModeDefault:'total',
      slabs:[{upto:5,days:21},{upto:Infinity,days:30}],resignSlabs:null}
  };
  const GRATUITY_TERMINATIONS={
    termination:'Employer Termination',resignation:'Resignation',contract_end:'Contract End / Expiry',
    mutual:'Mutual Agreement',retirement:'Retirement',death:'Death / Disability'
  };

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
      countryPreset:'AE', currency:'AED',
      weekStart:1, weekendDays:[0], workingDaysPerMonth:26,
      defaultDutyHours:8, overtimeMultiplier:1, overtimeRoundMinutes:15,
      lateGraceMinutes:15, lateDeductionPerDay:0,
      halfDayHours:4, payrollCutoffDay:0,
      payslipPrefix:'ABC-PS', showLogoOnPayslip:true, gratuityPreset:'uae_new',
      signatureLabel:'Authorized Signatory',
      leaveTypes:JSON.parse(JSON.stringify(DEFAULT_LEAVE_TYPES)),
      deductionTypes:DEFAULT_DEDUCTIONS.slice(),
      holidays:[
        {date:'2026-01-01',name:"New Year's Day"},
        {date:'2026-03-20',name:'Eid Al Fitr (Tentative)'},
        {date:'2026-05-27',name:'Arafat Day (Tentative)'},
        {date:'2026-05-28',name:'Eid Al Adha (Tentative)'},
        {date:'2026-06-16',name:'Islamic New Year (Tentative)'},
        {date:'2026-08-25',name:'Prophet Muhammad PBUH Birthday (Tentative)'},
        {date:'2026-12-02',name:'UAE Commemoration Day'},
        {date:'2026-12-03',name:'UAE National Day'},
        {date:'2026-12-04',name:'UAE National Day Holiday'}
      ],
      theme:'light', compactTables:false, adminName:'Mayank Naglina', adminRole:'HR Administrator',
      security:{passwordHash:hashPw('albowry123'),passwordChanged:false,passwordUpdatedAt:''}
    };
  }

  /* ---------- Utility functions ---------- */
  const pad = n => String(n).padStart(2,'0');
  function uid(p){return (p||'id')+'_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7);}
  function today(){const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
  function curMonth(){return today().slice(0,7);}
  function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
  function parseISO(s){if(!s)return null;const p=s.split('-').map(Number);return new Date(p[0],p[1]-1,p[2]);}
  function daysInMonth(ym){const p=ym.split('-').map(Number);return new Date(p[0],p[1],0).getDate();}
  function datesInMonth(ym){const n=daysInMonth(ym),a=[];for(let i=1;i<=n;i++)a.push(ym+'-'+pad(i));return a;}
  function monthsBetween(a,b){const [y1,m1]=a.split('-').map(Number),[y2,m2]=b.split('-').map(Number);return (y2-y1)*12+(m2-m1);}
  function shiftMonth(ym,delta){const [y,m]=ym.split('-').map(Number);const d=new Date(y,m-1+delta,1);return d.getFullYear()+'-'+pad(d.getMonth()+1);}
  function round2(v){return Math.round((Number(v)||0)*100)/100;}
  function money(v,cur){const c=cur||DB.settings.currency;const n=round2(v);return (CURRENCY_SYMBOLS[c]||c)+' '+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function shortDate(s){if(!s)return '—';const d=parseISO(s);return d?d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):s;}
  function niceDate(s){if(!s)return '—';const d=parseISO(s);return d?d.toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short',year:'numeric'}):s;}
  function monthLabel(ym){if(!ym)return '';const p=ym.split('-').map(Number);return new Date(p[0],p[1]-1,1).toLocaleDateString('en-US',{month:'long',year:'numeric'});}
  function toMin(t){if(!t||!String(t).includes(':'))return null;const p=String(t).split(':').map(Number);return p[0]*60+p[1];}
  function fromMin(m){if(m==null||isNaN(m))return '';m=Math.round(m);return pad(Math.floor(m/60)%24)+':'+pad(m%60);}
  function hoursStr(h){if(!h)return '0h';const hh=Math.floor(h),mm=Math.round((h-hh)*60);return (hh?hh+'h ':'')+(mm?mm+'m':'');}
  function dow(dateStr){return parseISO(dateStr).getDay();}
  function isWeekend(dateStr){return DB.settings.weekendDays.includes(dow(dateStr));}
  function holidayOn(dateStr){return (DB.settings.holidays||[]).find(h=>h.date===dateStr);}
  function initials(n){return String(n||'?').trim().split(/\s+/).slice(0,2).map(s=>s[0]||'').join('').toUpperCase();}
  function colorFor(seed){const cols=['#0b5ed7','#7c4dff','#16a34a','#ea8c00','#e2498a','#0d9488','#e0343c','#3b82f6','#8b5cf6','#0f766e'];let h=0;for(const c of String(seed||''))h=(h*31+c.charCodeAt(0))>>>0;return cols[h%cols.length];}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function num(v,d){const n=Number(v);return isNaN(n)?(d||0):n;}

  /* ---------- Password (local lock) ---------- */
  function hashPw(s){
    let h1=0xdeadbeef,h2=0x41c6ce57;const str='albowry::'+String(s==null?'':s);
    for(let r=0;r<3;r++){
      for(let j=0;j<str.length;j++){const c=str.charCodeAt(j);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}
      h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
      h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
    }
    return (h2>>>0).toString(16).padStart(8,'0')+(h1>>>0).toString(16).padStart(8,'0');
  }
  function checkPassword(pw){
    const sec=(DB&&DB.settings&&DB.settings.security)||{};
    return !!sec.passwordHash&&hashPw(pw||'')===sec.passwordHash;
  }
  function setPassword(pw){
    if(!DB.settings.security)DB.settings.security={};
    DB.settings.security.passwordHash=hashPw(pw);
    DB.settings.security.passwordChanged=true;
    DB.settings.security.passwordUpdatedAt=new Date().toISOString();
    save(true);
  }
  function isDefaultPassword(){return !(DB.settings.security&&DB.settings.security.passwordChanged);}

  /* ---------- Database ---------- */
  let DB = null;
  function blankDB(){
    return {
      meta:{version:1,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),app:'Al Bowry HR'},
      settings:defaultSettings(),
      workers:[], projects:[], attendance:{}, leaveRequests:[], payroll:{}, activity:[], gratuity:[]
    };
  }

  function load(){
    try{
      const raw=localStorage.getItem(KEY);
      if(raw){DB=JSON.parse(raw);normalize();return DB;}
    }catch(e){console.warn('Could not load DB',e);}
    DB=blankDB();save(true);
    return DB;
  }
  function normalize(){
    const d=defaultSettings();
    DB.settings=Object.assign({},d,DB.settings||{});
    DB.settings.company=Object.assign({},d.company,DB.settings.company||{});
    if(!Array.isArray(DB.settings.leaveTypes)||!DB.settings.leaveTypes.length)DB.settings.leaveTypes=d.leaveTypes;
    if(!Array.isArray(DB.settings.holidays))DB.settings.holidays=d.holidays;
    if(!Array.isArray(DB.settings.weekendDays))DB.settings.weekendDays=d.weekendDays;
    DB.settings.security=Object.assign({},d.security,DB.settings.security||{});
    if(!DB.settings.security.passwordHash){DB.settings.security.passwordHash=hashPw('albowry123');DB.settings.security.passwordChanged=false;}
    // Force OT multiplier to 1x if still on old default 1.25
    if(Number(DB.settings.overtimeMultiplier)===1.25)DB.settings.overtimeMultiplier=1;
    ['workers','projects','leaveRequests','activity','gratuity'].forEach(k=>{if(!Array.isArray(DB[k]))DB[k]=[];});
    ['attendance','payroll'].forEach(k=>{if(!DB[k]||typeof DB[k]!=='object')DB[k]={};});
  }
  /* Fast caches (cleared on every save / entry change) */
  let statsCache={},payrollCache={};
  function clearCaches(){statsCache={};payrollCache={};}
  function writeDB(){
    if(!DB)return;
    DB.meta.updatedAt=new Date().toISOString();
    try{localStorage.setItem(KEY,JSON.stringify(DB));}
    catch(e){console.error('Storage full',e);if(window.UI)UI.toast('Storage limit reached — export a backup and clear old snapshots','err');}
  }
  let saveWriteTimer=null;
  function save(silent){
    if(!DB)return DB;
    clearCaches();
    if(silent){if(saveWriteTimer){clearTimeout(saveWriteTimer);saveWriteTimer=null;}writeDB();return DB;}
    flashSaving();
    if(saveWriteTimer)clearTimeout(saveWriteTimer);
    saveWriteTimer=setTimeout(()=>{saveWriteTimer=null;writeDB();flashSaved();},220);
    return DB;
  }
  function flashSaving(){
    const el=document.getElementById('saveIndicator');if(!el||el.classList.contains('saving'))return;
    el.classList.add('saving');el.innerHTML='<span class="dot"></span> Saving…';
  }
  function flashSaved(){
    const el=document.getElementById('saveIndicator');if(!el)return;
    el.classList.remove('saving');el.innerHTML='<span class="dot"></span> Saved';
  }
  try{
    window.addEventListener('beforeunload',()=>{if(saveWriteTimer){clearTimeout(saveWriteTimer);saveWriteTimer=null;writeDB();}});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&saveWriteTimer){clearTimeout(saveWriteTimer);saveWriteTimer=null;writeDB();flashSaved();}});
  }catch(e){}
  function log(text,type){
    if(!DB)return;
    DB.activity.unshift({id:uid('act'),ts:new Date().toISOString(),type:type||'info',text:text,user:DB.settings.adminName||'Admin'});
    if(DB.activity.length>400)DB.activity.length=400;
  }
  function get(){return DB||load();}

  /* ---------- Worker helpers ---------- */
  function worker(id){return (DB.workers||[]).find(w=>w.id===id);}
  function workerName(id){const w=worker(id);return w?w.name:'—';}
  function workerCode(id){const w=worker(id);return w?w.code:'—';}
  function workerActiveOn(w,date){
    if(!w)return false;
    if(w.status==='Inactive'||w.status==='Completed')return false;
    const start=w.joinDate||w.contractStart;
    if(start&&date<start)return false;
    if(w.contractEnd&&date>w.contractEnd)return false;
    return true;
  }
  function hourlyRateOf(w){
    if(!w)return 0;
    const eh=num(w.dutyHours,DB.settings.defaultDutyHours)||8;
    // Priority: explicit hourlyRate > payBasis calculation
    if(w.hourlyRate && num(w.hourlyRate) > 0) return num(w.hourlyRate);
    if(w.payBasis==='hourly')return num(w.hourlyRate);
    if(w.payBasis==='daily')return num(w.dailyRate)/eh;
    // For monthly salary: calculate hourly rate
    return num(w.monthlySalary)/(num(DB.settings.workingDaysPerMonth,26)*eh);
  }
  
  function otMultiplierOf(w){
    // OT multiplier is ALWAYS 1 (OT rate = hourly rate, no extra multiplier)
    // This ensures: OT Rate = Hourly Rate × 1 = Hourly Rate
    return 1;
  }

  /* ---------- Attendance helpers ---------- */
  function day(date,create){
    if(!DB.attendance[date]&&create){
      DB.attendance[date]={date:date,entries:{},note:'',locked:false,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
    }
    return DB.attendance[date]||null;
  }
  function entry(date,wid,create){
    const d=day(date,create);if(!d)return null;
    if(!d.entries[wid]&&create){
      d.entries[wid]={status:'',leaveType:'',inTime:'',outTime:'',breakMinutes:0,projectId:'',dutyHours:num(worker(wid)?.dutyHours,DB.settings.defaultDutyHours),note:'',manualOverride:true,updatedAt:new Date().toISOString()};
    }
    return d.entries[wid]||null;
  }
  function setEntry(date,wid,patch){
    const e=entry(date,wid,true);if(!e)return null;
    Object.assign(e,patch||{},{updatedAt:new Date().toISOString()});
    day(date,true).updatedAt=new Date().toISOString();
    clearCaches();
    return e;
  }
  function calcEntry(e,w){
    const duty=num(e?.dutyHours,num(w?.dutyHours,DB.settings.defaultDutyHours)||8);
    const st=e?.status||'';
    const out={status:st,dutyHours:duty,workedHours:0,otHours:0,shortfallHours:0,lateMinutes:0,earlyLeaveMinutes:0,otRate:0,otAmount:0,paidHours:0};
    if(!st||['Absent','Leave','Holiday','Off'].includes(st))return out;
    if(st==='Half Day'){
      if(e.inTime&&e.outTime){
        const a=toMin(e.inTime),b=toMin(e.outTime);let diff=(b==null||a==null)?0:b-a;
        if(diff<0)diff+=1440;
        out.workedHours=round2(Math.max(0,(diff-num(e.breakMinutes,0))/60));
      }else out.workedHours=round2(duty/2);
      out.paidHours=round2(Math.min(out.workedHours,duty/2));
      return out;
    }
    // Present, On Duty, Work From Site
    if(e.inTime&&e.outTime){
      const a=toMin(e.inTime),b=toMin(e.outTime);
      if(a!=null&&b!=null){
        let diff=b-a;if(diff<0)diff+=1440; // night shift
        out.workedHours=round2(Math.max(0,(diff-num(e.breakMinutes,0))/60));
        const schedStart=toMin(w?.shiftStart||'08:00'),schedEnd=toMin(w?.shiftEnd);
        const grace=num(DB.settings.lateGraceMinutes,15);
        if(schedStart!=null)out.lateMinutes=Math.max(0,a-schedStart-grace);
        if(schedEnd!=null&&b>=a)out.earlyLeaveMinutes=Math.max(0,schedEnd-b);
      }
    }else if(!e.inTime&&!e.outTime||(e.noTimes)){
      out.workedHours=duty;
    }
    out.otHours=round2(Math.max(0,out.workedHours-duty));
    out.shortfallHours=round2(Math.max(0,duty-out.workedHours));
    out.paidHours=round2(Math.min(out.workedHours,duty));
    
    // OT Rate = Hourly Rate (always, no multiplier)
    const hr=hourlyRateOf(w);
    out.otRate=hr; // OT rate is EXACTLY the hourly rate
    out.otAmount=round2(out.otHours*out.otRate);
    return out;
  }

  /* ---------- Leave helpers ---------- */
  function leaveType(id){return (DB.settings.leaveTypes||[]).find(t=>t.id===id)||DB.settings.leaveTypes[DB.settings.leaveTypes.length-1];}
  function leaveDaysCount(from,to){
    if(!from||!to||to<from)return 0;
    let n=0,d=parseISO(from),end=parseISO(to);
    while(d<=end){if(!isWeekend(iso(d))&&!holidayOn(iso(d)))n++;d.setDate(d.getDate()+1);}
    return n||1;
  }
  function approvedLeavesFor(wid,year){
    return (DB.leaveRequests||[]).filter(l=>l.workerId===wid&&l.status==='Approved'&&l.from.slice(0,4)===String(year));
  }
  function leaveBalance(wid,typeId,year){
    const t=leaveType(typeId),w=worker(wid);if(!t)return 0;
    let allowed=num(t.balance,0);
    if(typeId==='annual'&&w&&w.annualLeaveBalance!=null)allowed=num(w.annualLeaveBalance);
    if(typeId==='medical'&&w&&w.sickLeaveBalance!=null)allowed=num(w.sickLeaveBalance);
    const used=approvedLeavesFor(wid,year||today().slice(0,4)).filter(l=>l.type===typeId).reduce((s,l)=>s+num(l.days),0);
    return round2(allowed-used);
  }

  /* ---------- Payroll calculation ---------- */
  function attendanceStats(wid,ym){
    const ck=wid+'|'+ym;if(statsCache[ck])return statsCache[ck];
    const dates=datesInMonth(ym).filter(d=>workerActiveOn(worker(wid),d)&&!isWeekend(d)&&!holidayOn(d));
    const s={workingDays:dates.length,presentDays:0,halfDays:0,absentDays:0,leaveDays:0,paidLeaveDays:0,unpaidLeaveDays:0,
      holidayDays:0,offDays:0,workedHours:0,otHours:0,lateDays:0,breakdown:{},dates:dates};
    dates.forEach(d=>{
      const e=entry(d,wid),c=calcEntry(e,worker(wid)),st=e?.status||'';
      s.workedHours=round2(s.workedHours+c.workedHours);
      s.otHours=round2(s.otHours+c.otHours);
      if(c.lateMinutes>0)s.lateDays++;
      if(!st){ // unmarked working day => treated as absent in payroll summary
        s.absentDays++;return;
      }
      switch(st){
        case 'Present':case 'On Duty':case 'Work From Site':s.presentDays++;break;
        case 'Half Day':s.halfDays++;break;
        case 'Absent':s.absentDays++;break;
        case 'Leave':{
          s.leaveDays++;
          const t=leaveType(e.leaveType);
          if(t&&t.paid)s.paidLeaveDays++;else s.unpaidLeaveDays++;
          s.breakdown[e.leaveType||'others']=(s.breakdown[e.leaveType||'others']||0)+1;
          break;
        }
        case 'Holiday':s.holidayDays++;break;
        case 'Off':s.offDays++;break;
      }
    });
    statsCache[ck]=s;return s;
  }
  function calcPayrollRow(w,ym,stored){
    const st=attendanceStats(w.id,ym);
    const s=stored||{};
    const wd=st.workingDays||num(DB.settings.workingDaysPerMonth,26);
    const basis=w.payBasis||'monthly';
    const monthly=num(s.monthlySalary!=null?s.monthlySalary:w.monthlySalary);
    const hourly=num(s.hourlyRate!=null?s.hourlyRate:w.hourlyRate);
    const daily=num(s.dailyRate!=null?s.dailyRate:w.dailyRate);
    const duty=num(w.dutyHours,DB.settings.defaultDutyHours)||8;
    const dayRate=monthly/(num(DB.settings.workingDaysPerMonth,26)||26);
    
    // OT Rate = Hourly Rate (always, no multiplier)
    const normalHourly=hourlyRateOf(w);
    const otRate=normalHourly; // OT rate is EXACTLY the hourly rate
    const otHours=round2(s.otHours!=null?s.otHours:st.otHours);
    const otAmount=round2(otHours*otRate); // Always recalculate, don't use stored value

    let basic=0;
    if(basis==='hourly')basic=round2(st.workedHours*hourly);
    else if(basis==='daily')basic=round2((st.presentDays+0.5*st.halfDays)*daily);
    else {
      // Monthly basis - PRO-RATE if worker joined mid-month
      const totalWorkingDaysInMonth = datesInMonth(ym).filter(d=>!isWeekend(d)&&!holidayOn(d)).length;
      if(st.workingDays < totalWorkingDaysInMonth) {
        // Worker was not active for all working days (joined mid-month or left mid-month)
        basic = round2(monthly * (st.workingDays / totalWorkingDaysInMonth));
      } else {
        basic = round2(monthly);
      }
    }
    if(s.basicManual!=null)basic=round2(s.basicManual);

    const allow={
      housing:num(s.allowanceHousing),transport:num(s.allowanceTransport),
      food:num(s.allowanceFood),other:num(s.allowanceOther)
    };
    const bonus=num(s.bonus);
    const absentDeduct=round2(s.absentDeductManual!=null?s.absentDeductManual:
      (basis==='monthly'||basis==='daily'?dayRate*(st.absentDays+st.unpaidLeaveDays+0.5*st.halfDays):0));
    const lateDeduct=round2(num(DB.settings.lateDeductionPerDay)*st.lateDays);
    const ded={
      advance:num(s.advance), loan:num(s.loan), absent:absentDeduct,
      late:lateDeduct, tax:num(s.tax), other:num(s.otherDeduction),
      manual:num(s.manualAdjustment)
    };
    const totalAllow=allow.housing+allow.transport+allow.food+allow.other;
    const gross=round2(basic+totalAllow+bonus+otAmount);
    const totalDed=round2(ded.advance+ded.loan+ded.absent+ded.late+ded.tax+ded.other+Math.max(0,ded.manual));
    const net=round2(gross-totalDed+(ded.manual<0?Math.abs(ded.manual):0));

    return Object.assign({},s,{
      workerId:w.id,month:ym,code:w.code,name:w.name,role:w.role,category:w.category,payBasis:basis,
      monthlySalary:monthly,hourlyRate:hourly,dailyRate:daily,dutyHours:duty,otMultiplier:otMultiplierOf(w),
      workingDays:wd,workedHours:st.workedHours,presentDays:st.presentDays,halfDays:st.halfDays,
      absentDays:st.absentDays,leaveDays:st.leaveDays,paidLeaveDays:st.paidLeaveDays,
      unpaidLeaveDays:st.unpaidLeaveDays,lateDays:st.lateDays,otHours:otHours,otRate:otRate,otAmount:otAmount,
      basic:basic,allowances:allow,allowancesTotal:totalAllow,bonus:bonus,gross:gross,deductions:ded,totalDeductions:totalDed,
      net:net,paidAmount:num(s.paidAmount),paymentDate:s.paymentDate||'',paymentMode:s.paymentMode||'Cash',
      adjustmentReason:s.adjustmentReason||'',note:s.note||''
    });
  }
  function payrollMonth(ym,create){
    if(!DB.payroll[ym]&&create){
      DB.payroll[ym]={month:ym,status:'Draft',rows:{},note:'',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
    }
    return DB.payroll[ym]||null;
  }
  function payrollRows(ym){
    if(payrollCache[ym])return payrollCache[ym];
    const p=payrollMonth(ym,false);
    const rows=DB.workers.filter(w=>w.status!=='Inactive'&&(w.joinDate||w.contractStart||'9999')<=ym+'-'+pad(daysInMonth(ym)))
      .map(w=>calcPayrollRow(w,ym,p?.rows?.[w.id]));
    payrollCache[ym]=rows;return rows;
  }
  function totals(rows){
    return rows.reduce((a,r)=>{
      ['basic','otHours','otAmount','gross','totalDeductions','net','workedHours','presentDays','absentDays','halfDays','leaveDays'].forEach(k=>a[k]=round2((a[k]||0)+(r[k]||0)));
      return a;
    },{});
  }

  /* ---------- Gratuity / End of Service calculation ---------- */
  function gratuityCalc(w,opts){
    opts=opts||{};if(!w)return null;
    const presetKey=opts.preset&&GRATUITY_PRESETS[opts.preset]?opts.preset:(DB.settings.gratuityPreset||'uae_new');
    const base=GRATUITY_PRESETS[presetKey]||GRATUITY_PRESETS.uae_new;
    const pr={
      divisor:num(opts.divisor,base.divisor)||30,minYears:num(opts.minYears,base.minYears),
      capMonths:num(opts.capMonths,base.capMonths),slabs:opts.slabs||base.slabs,
      resignSlabs:opts.resignSlabs!==undefined?opts.resignSlabs:base.resignSlabs,label:base.label};
    const start=w.joinDate||w.contractStart||today();
    const end=opts.endDate||w.contractEnd||today();
    const sd=parseISO(start),ed=parseISO(end);
    let totalDays=0;if(sd&&ed)totalDays=Math.max(0,Math.round((ed-sd)/864e5));
    const yearsExact=totalDays/365,yearsCompleted=Math.floor(yearsExact);
    const tm=Math.round(totalDays/30.44);
    const serviceText=Math.floor(tm/12)+' year(s) '+(tm%12)+' month(s)';
    // Last wage
    const refMonth=opts.refMonth||curMonth();
    let basic=0,allow=0,wageSource='';
    if(num(opts.wageOverride)>0){basic=round2(num(opts.wageOverride));wageSource='Manual entry';}
    else{
      const stored=(DB.payroll[refMonth]&&DB.payroll[refMonth].rows||{})[w.id];
      const cr=stored?calcPayrollRow(w,refMonth,stored):null;
      if(cr&&(num(cr.basic)>0||num(cr.allowancesTotal)>0)){basic=num(cr.basic);allow=num(cr.allowancesTotal);wageSource='Payroll · '+monthLabel(refMonth);}
      else{
        const wd=num(DB.settings.workingDaysPerMonth,26);
        if(w.payBasis==='hourly')basic=round2(num(w.hourlyRate)*num(w.dutyHours,DB.settings.defaultDutyHours)*wd);
        else if(w.payBasis==='daily')basic=round2(num(w.dailyRate)*wd);
        else basic=num(w.monthlySalary);
        allow=round2(num(w.housingAllowance)+num(w.transportAllowance)+num(w.foodAllowance)+num(w.otherAllowance));
        wageSource='Worker pay rates';
      }
    }
    const wageMode=opts.wageMode||base.wageModeDefault||'total';
    const wage=round2(wageMode==='basic'?basic:basic+allow);
    const dailyWage=pr.divisor?round2(wage/pr.divisor):0;
    const term=opts.terminationType||'termination';
    let eligible=true,reason='';
    if(yearsExact<pr.minYears){eligible=false;reason='Minimum '+pr.minYears+' year(s) service required — service completed is '+round2(yearsExact)+' year(s).';}
    if(presetKey==='india'&&term==='death')eligible=true;
    const lines=[];let gratDays=0,remaining=yearsExact,prev=0;
    pr.slabs.forEach((sl,idx)=>{
      const upto=sl.upto;
      const yrs=Math.max(0,Math.min(remaining,upto===Infinity?remaining:upto-prev));
      if(yrs>0.0001){
        const d=round2(yrs*sl.days);gratDays=round2(gratDays+d);
        lines.push({label:pr.slabs.length>1?(idx===0?'First '+sl.upto+' years':'Beyond '+prev+' years'):'Full service period',
          years:round2(yrs),daysPerYear:sl.days,days:d,amount:round2(d*dailyWage)});
      }
      remaining-=yrs;if(upto!==Infinity)prev=upto;
    });
    let factor=1,factorNote='Full gratuity';
    if(eligible&&term==='resignation'){
      if(pr.resignSlabs){
        const rs=pr.resignSlabs.find(x=>yearsExact<=x.upto)||pr.resignSlabs[pr.resignSlabs.length-1];
        factor=rs.factor;factorNote='Resignation factor × '+round2(factor*100)+'%';
      }else if(opts.resignFactor!=null){factor=Math.min(1,Math.max(0,num(opts.resignFactor,1)));factorNote='Resignation factor × '+round2(factor*100)+'%';}
    }
    let gross=eligible?round2(gratDays*dailyWage*factor):0;
    let capped=false;
    if(eligible&&pr.capMonths>0){const cap=round2(wage*pr.capMonths);if(gross>cap){gross=cap;capped=true;}}
    const noticeRecovery=round2(num(opts.noticeRecovery)),otherRecovery=round2(num(opts.otherRecovery));
    const totalRecovery=round2(noticeRecovery+otherRecovery);
    const net=Math.max(0,round2(gross-totalRecovery));
    return {workerId:w.id,code:w.code,name:w.name,role:w.role,category:w.category,preset:presetKey,presetLabel:pr.label,
      startDate:start,endDate:end,totalDays,yearsExact:round2(yearsExact),yearsCompleted,serviceText,
      terminationType:term,terminationLabel:GRATUITY_TERMINATIONS[term]||term,
      basic:round2(basic),allowances:round2(allow),wage,wageMode,wageSource,dailyWage,divisor:pr.divisor,
      gratDays:round2(gratDays),lines,factor:round2(factor),factorNote,gross,capped,capMonths:pr.capMonths,
      noticeRecovery,otherRecovery,totalRecovery,net,eligible,reason,refMonth,calculatedAt:new Date().toISOString()};
  }

  /* ---------- Backup / snapshots ---------- */
  function downloadFile(name,content,type){
    const blob=content instanceof Blob?content:new Blob([content],{type:type||'application/octet-stream'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
    document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);
  }
  function exportBackup(){
    const payload={format:'AlBowryHR-Backup',version:1,exportedAt:new Date().toISOString(),data:DB};
    const fn='AlBowryHR_Backup_'+today()+'_'+pad(new Date().getHours())+pad(new Date().getMinutes())+'.json';
    downloadFile(fn,JSON.stringify(payload,null,2),'application/json');
    DB.meta.lastBackupAt=new Date().toISOString();save(true);
    return fn;
  }
  function importBackup(json,mode){
    const parsed=typeof json==='string'?JSON.parse(json):json;
    const data=parsed.data||parsed;
    if(!data||!data.settings||!Array.isArray(data.workers))throw new Error('Invalid Al Bowry HR backup file');
    if(mode==='replace'){DB=data;}
    else{
      // merge: keep incoming settings? no — keep current settings, merge collections by id/date
      const mergeById=(arrA,arrB)=>{const m={};arrA.forEach(x=>m[x.id]=x);arrB.forEach(x=>m[x.id]=x);return Object.values(m);};
      DB.workers=mergeById(DB.workers,data.workers||[]);
      DB.projects=mergeById(DB.projects,data.projects||[]);
      DB.leaveRequests=mergeById(DB.leaveRequests,data.leaveRequests||[]);
      DB.gratuity=mergeById(DB.gratuity||[],data.gratuity||[]);
      Object.assign(DB.attendance,data.attendance||{});
      Object.keys(data.payroll||{}).forEach(m=>{
        if(!DB.payroll[m])DB.payroll[m]=data.payroll[m];
        else Object.assign(DB.payroll[m].rows,data.payroll[m].rows||{});
      });
      DB.activity=(data.activity||[]).concat(DB.activity).slice(0,400);
    }
    normalize();save(true);
    return mode==='replace'?'Full backup restored':'Backup data merged';
  }
  function snapshots(){
    try{return JSON.parse(localStorage.getItem(SNAP_KEY)||'[]');}catch(e){return [];}
  }
  function createSnapshot(label){
    const list=snapshots();
    list.unshift({id:uid('snap'),ts:new Date().toISOString(),label:label||'Auto snapshot',size:JSON.stringify(DB).length,data:JSON.stringify(DB)});
    while(list.length>6)list.pop();
    try{localStorage.setItem(SNAP_KEY,JSON.stringify(list));return true;}catch(e){return false;}
  }
  function restoreSnapshot(id){
    const s=snapshots().find(x=>x.id===id);if(!s)throw new Error('Snapshot not found');
    DB=JSON.parse(s.data);normalize();save(true);
  }

  /* ---------- Demo seed ---------- */
  function seedDemo(){
    const db=blankDB();DB=db;
    const ym=curMonth(),dnow=parseISO(today()).getDate();
    // Projects
    db.projects=[
      {id:'prj_1',code:'PRJ-2026-01',name:'Exhibition Stand — ADNEC',client:'ADNEC / LG Electronics',location:'Abu Dhabi',startDate:shiftMonth(ym,-1)+'-05',endDate:shiftMonth(ym,1)+'-20',status:'Active',budget:185000,notes:'Custom 2-storey exhibition pavilion, joinery + lighting.',workerIds:[]},
      {id:'prj_2',code:'PRJ-2026-02',name:'Luxury Pergola — Palm Jumeirah',client:'Private Client',location:'Dubai',startDate:ym+'-02',endDate:shiftMonth(ym,1)+'-10',status:'Active',budget:92000,notes:'Teak wood pergola & outdoor seating.',workerIds:[]},
      {id:'prj_3',code:'PRJ-2026-03',name:'Workshop Production — Sharjah',client:'Al Bowry Internal',location:'Sharjah Industrial Area',startDate:shiftMonth(ym,-2)+'-01',endDate:'',status:'Active',budget:0,notes:'In-house fabrication, panels, doors & fit-out units.',workerIds:[]}
    ];
    const workersData=[
      ['EMP-001','Rakesh Kumar Yadav','Master Carpenter','Permanent','monthly',4800,'08:00','16:00','1989-04-12','', 'prj_1'],
      ['EMP-002','Mohammed Arif','Exhibition Fabricator','Permanent','monthly',4200,'08:00','16:00','2015-06-01','', 'prj_1'],
      ['EMP-003','Suresh Thapa','Carpenter','Permanent','monthly',3600,'08:00','16:00','2018-02-15','', 'prj_3'],
      ['EMP-004','Bikash Rai','Joiner','Contract','hourly',0,'08:00','16:00','2026-01-10',shiftMonth(ym,2)+'-31','prj_2'],
      ['EMP-005','Ibrahim Al Mansoori','Painter','Permanent','monthly',3300,'08:00','16:00','2020-09-01','', 'prj_2'],
      ['EMP-006','Deepak Sharma','Polisher','Temporary','daily',0,'08:00','16:00',ym+'-01',shiftMonth(ym,1)+'-15','prj_1'],
      ['EMP-007','Ram Bahadur','Helper','Temporary','daily',0,'08:00','16:00',ym+'-03',shiftMonth(ym,1)+'-10','prj_3'],
      ['EMP-008','Imran Khan','Electrician','Contract','hourly',0,'08:00','16:00',shiftMonth(ym,-1)+'-15',shiftMonth(ym,1)+'-30','prj_2'],
      ['EMP-009','Amit Kumar','Carpenter','Permanent','monthly',3800,'08:00','16:00','2019-11-20','', 'prj_3'],
      ['EMP-010','Sanjay Gurung','Welder','Contract','hourly',0,'08:00','16:00',ym+'-05',shiftMonth(ym,1)+'-20','prj_1'],
      ['EMP-011','Naveen Reddy','Supervisor','Permanent','monthly',6500,'08:00','17:00','2014-03-08','', 'prj_1'],
      ['EMP-012','Yogesh Patel','Helper','Temporary','daily',0,'08:00','16:00',ym+'-10',shiftMonth(ym,1)+'-28','prj_2']
    ];
    db.workers=workersData.map((r,i)=>({
      id:'w_'+(i+1),code:r[0],name:r[1],role:r[2],department:'Production',
      category:r[3]==='Permanent'?'Permanent':(r[3]==='Temporary'?'Temporary / Project':'Contract'),
      employmentType:r[3]==='Permanent'?'permanent':'temporary',
      payBasis:r[4],status:'Active',
      monthlySalary:r[4]==='monthly'?r[5]:0,
      hourlyRate:r[4]==='hourly'?[45,42,38,35,40,50,55,48][i%8]:0,
      dailyRate:r[4]==='daily'?[150,140,130,160,145,125][i%6]:0,
      dutyHours:8,otMultiplier:1,shiftStart:r[6],shiftEnd:r[7],breakMinutes:0,
      joinDate:r[8],contractStart:r[8],contractEnd:r[9],projectId:r[10],
      phone:'+971 5'+pad(20+i*7)+' '+pad(1000+i*113),
      emergencyPhone:'+971 50 445 889'+i,
      nationality:['Indian','Emirati','Nepalese','Indian','Emirati','Indian','Nepalese','Pakistani','Indian','Nepalese','Indian','Indian'][i],
      idNumber:'784-'+pad(1980+i)+'-'+pad(1234567+i*31),
      passportNumber:'P'+(4500000+i*1777),
      bankName:'Emirates NBD',iban:'AE07 '+pad(1000+i)+' 0000 0000 '+pad(123456+i),
      address:'Sharjah, UAE',notes:'',
      annualLeaveBalance:30,sickLeaveBalance:15,advanceBalance:0,createdAt:new Date().toISOString()
    }));
    db.projects.forEach(p=>{p.workerIds=db.workers.filter(w=>w.projectId===p.id).map(w=>w.id);});

    // Seed attendance for current month up to today (and last 5 days of previous month)
    const startD=Math.max(1,dnow-20);
    for(let dayN=startD;dayN<=dnow;dayN++){
      const d=ym+'-'+pad(dayN);
      if(isWeekend(d)||holidayOn(d))continue;
      const rec={date:d,entries:{},note:'',locked:false,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
      db.workers.forEach((w,i)=>{
        if(!workerActiveOn(w,d))return;
        let status='Present',inTime=w.shiftStart,outTime=w.shiftEnd,leaveType='';
        const r=(dayN*7+i*5)%23;
        if(r===2){status='Absent';inTime='';outTime='';}
        else if(r===5){status='Leave';leaveType='medical';inTime='';outTime='';}
        else if(r===11){status='Half Day';outTime='12:00';}
        else if(r===17){status='Leave';leaveType=['annual','emergency','unpaid'][i%3];inTime='';outTime='';}
        else if(r===4||r===13){outTime='18:00';} // OT 2h
        else if(r===19){inTime='08:30';outTime='16:00';}
        rec.entries[w.id]={status,leaveType,inTime,outTime,breakMinutes:0,projectId:w.projectId,dutyHours:8,note:'',manualOverride:true,updatedAt:new Date().toISOString()};
      });
      db.attendance[d]=rec;
    }
    // A few leave requests
    db.leaveRequests=[
      {id:'lv_1',workerId:'w_3',type:'annual',from:shiftMonth(ym,1)+'-10',to:shiftMonth(ym,1)+'-14',days:5,reason:'Family vacation',certificate:false,status:'Pending',appliedOn:today(),decidedOn:'',decidedBy:''},
      {id:'lv_2',workerId:'w_2',type:'medical',from:shiftMonth(ym,-1)+'-18',to:shiftMonth(ym,-1)+'-19',days:2,reason:'Doctor certificate attached',certificate:true,status:'Approved',appliedOn:shiftMonth(ym,-1)+'-17',decidedOn:shiftMonth(ym,-1)+'-17',decidedBy:'Mayank Naglina'},
      {id:'lv_3',workerId:'w_7',type:'emergency',from:ym+'-'+pad(Math.max(1,dnow-4)),to:ym+'-'+pad(Math.max(1,dnow-3)),days:2,reason:'Family emergency',certificate:false,status:'Approved',appliedOn:today(),decidedOn:today(),decidedBy:'Mayank Naglina'}
    ];
    log('Demo workspace initialized with 12 workers, 3 projects & attendance records','system');
    return db;
  }

  return {
    COUNTRY_PRESETS,CURRENCY_SYMBOLS,DEFAULT_LEAVE_TYPES,DEFAULT_DEDUCTIONS,STATUSES,TRADE_LIST,
    load,get,save,log,blankDB,seedDemo,exportBackup,importBackup,snapshots,createSnapshot,restoreSnapshot,downloadFile,
    uid,pad,today,curMonth,iso,parseISO,daysInMonth,datesInMonth,monthsBetween,shiftMonth,round2,money,
    shortDate,niceDate,monthLabel,toMin,fromMin,hoursStr,dow,isWeekend,holidayOn,initials,colorFor,esc,num,
    worker,workerName,workerCode,workerActiveOn,hourlyRateOf,otMultiplierOf,
    day,entry,setEntry,calcEntry,leaveType,leaveDaysCount,approvedLeavesFor,leaveBalance,
    attendanceStats,calcPayrollRow,payrollMonth,payrollRows,totals,defaultSettings,
    hashPw,checkPassword,setPassword,isDefaultPassword,
    GRATUITY_PRESETS,GRATUITY_TERMINATIONS,gratuityCalc
  };
})();
