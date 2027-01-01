/* ==========================================================================
   AL BOWRY HR — App shell: photo-style sidebar, topbar, login lock,
   navigation, command palette & delegated actions
   ========================================================================== */
window.App = (function(){
  'use strict';
  const MODULES=[
    {id:'dashboard',label:'Home',icon:'home',color:'linear-gradient(145deg,#0d6efd,#0842a8)',sub:'Al Bowry Carpentry L.L.C.SP · Sharjah, UAE'},
    {id:'workers',  label:'Employees',icon:'users',color:'linear-gradient(145deg,#2563eb,#1d4ed8)',sub:'Permanent, temporary & contract workforce master'},
    {id:'attendance',label:'Attendance',icon:'calendar',color:'linear-gradient(145deg,#16a34a,#0f7a38)',sub:'Daily forms, manual time, duty hours & automatic overtime'},
    {id:'leaves',   label:'Leave Management',icon:'shield',color:'linear-gradient(145deg,#f59e0b,#c27300)',sub:'Medical, annual, emergency & worldwide leave types'},
    {id:'payroll',  label:'Payroll',icon:'wallet',color:'linear-gradient(145deg,#7c4dff,#5b2fd6)',sub:'Monthly salary, hourly/daily wages, deductions & payslips'},
    {id:'projects', label:'Projects & Sites',icon:'briefcase',color:'linear-gradient(145deg,#0d9488,#0a7269)',sub:'Sites, crew assignments & manpower reports'},
    {id:'reports',  label:'Reports',icon:'chart',color:'linear-gradient(145deg,#e2498a,#b82e68)',sub:'Every report in PDF & Excel + complete analytics'},
    {id:'settings', label:'Settings',icon:'settings',color:'linear-gradient(145deg,#64748b,#334155)',sub:'Company letterhead, country presets, rules, security & theme'},
    {id:'backup',   label:'Backup & Restore',icon:'database',color:'linear-gradient(145deg,#334155,#1e293b)',sub:'Full backup, restore, snapshots & audit trail'}
  ];
  const VIEWS={dashboard:ViewDashboard,workers:ViewWorkers,attendance:ViewAttendance,leaves:ViewLeaves,
    payroll:ViewPayroll,projects:ViewProjects,reports:ViewReports,settings:ViewSettings,backup:ViewBackup};
  let current='dashboard';

  /* ---------------- Session / lock ---------------- */
  const SESSION_KEY='albowry_hr_session_v1';
  let memUnlocked=false,attempts=0,started=false;
  function isUnlocked(){try{return sessionStorage.getItem(SESSION_KEY)==='1';}catch(e){return memUnlocked;}}
  function setUnlocked(v){memUnlocked=v;try{if(v)sessionStorage.setItem(SESSION_KEY,'1');else sessionStorage.removeItem(SESSION_KEY);}catch(e){}}
  const TRUST_KEY='albowry_hr_trust_v1',SALT_KEY='albowry_hr_salt_v1';
  function trustToken(){
    try{
      let salt=localStorage.getItem(SALT_KEY);
      if(!salt){salt=Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem(SALT_KEY,salt);}
      const sec=(S.get().settings&&S.get().settings.security)||{};
      return S.hashPw('trust:'+salt+':'+(sec.passwordHash||''));
    }catch(e){return '';}
  }
  function hasTrust(){try{return !!localStorage.getItem(TRUST_KEY)&&localStorage.getItem(TRUST_KEY)===trustToken();}catch(e){return false;}}
  function setTrust(v){try{if(v)localStorage.setItem(TRUST_KEY,trustToken());else localStorage.removeItem(TRUST_KEY);}catch(e){}}
  function firstName(){return String(S.get().settings.adminName||'Admin').trim().split(/\s+/)[0]||'Admin';}
  function fillUser(){
    const s=S.get().settings,ini=S.initials(s.adminName||'Admin');
    const set=(id,val)=>{const el=document.getElementById(id);if(el)el.textContent=val;};
    set('topAvatar',ini);set('topUserName',s.adminName||'Admin');set('topUserRole',s.adminRole||'HR Administrator');
    set('loginAvatar',ini);set('loginWelcome','Welcome back, '+firstName());set('loginRole',s.adminRole||'HR Administrator');
    const hint=document.getElementById('loginHint');if(hint)hint.hidden=!S.isDefaultPassword();
  }
  function initLogin(){
    const form=document.getElementById('loginForm'),pw=document.getElementById('loginPassword'),
      err=document.getElementById('loginError'),card=document.getElementById('loginCard'),
      tog=document.getElementById('loginToggle');
    if(tog)tog.onclick=()=>{
      const show=pw.type==='password';
      pw.type=show?'text':'password';
      tog.innerHTML=UI.icon(show?'eyeOff':'eye');
      pw.focus();
    };
    const caps=document.getElementById('loginCaps');
    if(pw&&caps){
      const capCheck=e=>{
        let on=false;try{on=e.getModifierState('CapsLock');}catch(_){}
        if(!on&&e.key&&e.key.length===1){const up=e.key>='A'&&e.key<='Z',lo=e.key>='a'&&e.key<='z';if(up&&!e.shiftKey)on=true;else if(lo&&e.shiftKey)on=true;}
        caps.hidden=!on;
      };
      pw.addEventListener('keyup',capCheck);pw.addEventListener('keydown',capCheck);pw.addEventListener('blur',()=>{caps.hidden=true;});
    }
    if(form)form.onsubmit=e=>{
      e.preventDefault();
      if(S.checkPassword(pw.value)){
        attempts=0;if(err)err.hidden=true;
        const btn=document.getElementById('loginBtn'),ov=document.getElementById('loginOverlay'),rem=document.getElementById('loginRemember');
        if(btn){btn.disabled=true;btn.innerHTML='<span class="btn-spin"></span> Checking…';}
        if(pw)pw.disabled=true;
        setTimeout(()=>{
          if(rem&&rem.checked)setTrust(true);
          setUnlocked(true);pw.value='';if(pw)pw.disabled=false;
          if(card)card.classList.add('unlock-ok');
          if(ov)ov.classList.add('leaving');
          setTimeout(()=>{
            if(ov)ov.classList.remove('show','leaving');
            if(card)card.classList.remove('unlock-ok');
            if(btn){btn.disabled=false;btn.innerHTML='<span id="loginBtnTxt">Unlock System</span>';}
            afterUnlock(true);
            UI.toast('Welcome back, '+firstName()+' 👋');
          },480);
        },430);
      }else{
        attempts++;
        if(err){err.hidden=false;err.textContent=attempts>=3
          ? 'Galat password hai ('+attempts+' attempts) — sahi password daalein.'
          : 'Galat password hai — dobara try karein.';}
        if(card){card.classList.remove('shake');void card.offsetWidth;card.classList.add('shake');}
        pw.value='';pw.focus();
      }
    };
  }
  function afterUnlock(announce){
    const ov=document.getElementById('loginOverlay');if(ov)ov.classList.remove('show');
    const now=new Date(),t=now.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});
    const sb=document.getElementById('sbLogin');if(sb)sb.textContent='System Online · Last Login: Today, '+t;
    if(!started){
      started=true;
      const last=S.snapshots()[0];
      if(!last||last.ts.slice(0,10)!==S.today())S.createSnapshot('Automatic daily snapshot · '+S.today());
    }
    nav('dashboard');
  }
  function lockApp(){
    setUnlocked(false);setTrust(false);started=false;
    const ov=document.getElementById('loginOverlay'),pw=document.getElementById('loginPassword'),err=document.getElementById('loginError');
    const host=document.getElementById('cmdHost');if(host)host.innerHTML='';
    if(pw)pw.value='';if(err)err.hidden=true;
    const lb=document.getElementById('loginBtn');if(lb){lb.disabled=false;lb.innerHTML='<span id="loginBtnTxt">Unlock System</span>';}
    if(ov)ov.classList.add('show');
    UI.sheetHostClear&&UI.sheetHostClear();
    setTimeout(()=>{if(pw)pw.focus();},60);
    UI.toast('System locked');
  }

  /* ---------------- Shell ---------------- */
  function init(){
    S.load();
    const s=S.get().settings;
    document.documentElement.dataset.theme=s.theme||'light';
    fillUser();buildNav();updateThemeIcon();updateBadges();
    const themeBtn=document.getElementById('btnTheme');if(themeBtn)themeBtn.onclick=toggleTheme;
    const searchBtn=document.getElementById('topSearch');if(searchBtn)searchBtn.onclick=openCmd;
    const bell=document.getElementById('btnBell');if(bell)bell.onclick=()=>nav('leaves');
    const lockBtn=document.getElementById('btnLock');if(lockBtn)lockBtn.onclick=lockApp;
    const userBtn=document.getElementById('btnUser');if(userBtn)userBtn.onclick=userSheet;
    initLogin();
    window.addEventListener('keydown',keys);
    document.addEventListener('click',delegated);
    setInterval(tick,1000);tick();
    if(isUnlocked()||hasTrust()){afterUnlock(false);}
    else{
      const ov=document.getElementById('loginOverlay');if(ov)ov.classList.add('show');
      const pw=document.getElementById('loginPassword');if(pw)setTimeout(()=>pw.focus(),80);
    }
  }
  function userSheet(){
    const s=S.get().settings;
    UI.sheet({title:S.esc(s.adminName||'Administrator'),sub:S.esc(s.adminRole||'HR Administrator')+' · '+S.esc(s.company.nameEn),size:'narrow',
      body:`<div class="row" style="margin-bottom:14px"><span class="avatar" style="width:44px;height:44px;font-size:15px">${S.esc(S.initials(s.adminName||'Admin'))}</span>
        <div><b>${S.esc(s.adminName||'Admin')}</b><div class="small muted">${S.esc(s.adminRole||'HR Administrator')}</div></div></div>
        <div class="kv-list">${kv('Company',s.company.nameEn)}${kv('Location',s.company.address)}${kv('Currency',s.currency)}${kv('Country Preset',S.COUNTRY_PRESETS[s.countryPreset]?.label||'Custom')}${kv('Password',S.isDefaultPassword()?'Default (change it in Settings)':'Custom password set')}</div>`,
      footer:'<button class="btn" data-close="1">Close</button><button class="btn danger" id="usrLock">'+UI.icon('lock')+' Lock System</button><button class="btn primary" id="usrSettings">System Settings</button>',
      onOpen:(box,close)=>{box.querySelector('#usrSettings').onclick=()=>{close();nav('settings');};
        box.querySelector('#usrLock').onclick=()=>{close();lockApp();};}});
  }
  function kv(k,v){return `<div class="kv"><span class="k">${S.esc(k)}</span><span class="v">${S.esc(v||'—')}</span></div>`;}
  let lastMin='';
  function tick(){
    const d=new Date();const mk=d.getHours()+':'+d.getMinutes();if(mk===lastMin)return;lastMin=mk;
    const dd=document.getElementById('dashDate'),dt=document.getElementById('dashTime');
    if(dd)dd.textContent=d.toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
    if(dt)dt.innerHTML=d.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'})+' '+UI.icon('clock');
  }
  function buildNav(){
    const host=document.getElementById('sideNav');if(!host)return;
    host.innerHTML=MODULES.map(m=>`<button class="nav-item ${current===m.id?'active':''}" data-nav="${m.id}" title="${S.esc(m.sub)}">${UI.icon(m.icon)}<span class="lbl">${m.label}</span>${m.id==='leaves'?'<span class="nav-badge" id="navLeaveBadge" hidden>0</span>':''}</button>`).join('');
    updateBadges();
  }
  function updateNavActive(){
    document.querySelectorAll('.nav-item').forEach(el=>el.classList.toggle('active',el.dataset.nav===current));
  }
  function updateBadges(){
    let n=0;try{n=S.get().leaveRequests.filter(l=>l.status==='Pending').length;}catch(e){}
    const bell=document.getElementById('bellBadge'),navB=document.getElementById('navLeaveBadge');
    if(bell){bell.hidden=n===0;bell.textContent=n;}
    if(navB){navB.hidden=n===0;navB.textContent=n;}
  }
  function updateThemeIcon(){
    const btn=document.getElementById('btnTheme');if(!btn)return;
    const dark=document.documentElement.dataset.theme==='dark';
    btn.innerHTML=UI.icon(dark?'sun':'moon')+'<span class="lbl">'+(dark?'Light':'Dark')+'</span><svg class="chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
  }
  function toggleTheme(){
    const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
    document.documentElement.dataset.theme=next;S.get().settings.theme=next;S.save();updateThemeIcon();
    const sel=document.getElementById('themeSel');if(sel)sel.value=next;
    UI.toast(next==='dark'?'Dark appearance':'Light appearance');
  }
  function nav(id){
    if(!isUnlocked())return;
    if(!VIEWS[id])id='dashboard';
    current=id;
    updateNavActive();updateBadges();
    const vr=document.getElementById('viewRoot');
    if(vr){
      vr.style.scrollBehavior='auto';vr.scrollTop=0;
      requestAnimationFrame(()=>{vr.style.scrollBehavior='';});
      VIEWS[id].render(vr);
      vr.classList.remove('view-enter');void vr.offsetWidth;vr.classList.add('view-enter');
    }
  }
  function refresh(){if(isUnlocked())nav(current);}

  /* ---------------- Delegated clicks & actions ---------------- */
  function delegated(e){
    const navEl=e.target.closest('[data-nav]');
    if(navEl){nav(navEl.dataset.nav);return;}
    const actEl=e.target.closest('[data-action]');
    if(actEl){action(actEl.dataset.action);return;}
    const vw=e.target.closest('[data-view-worker]');
    if(vw){ViewWorkers.profile(vw.dataset.viewWorker);return;}
    const ew=e.target.closest('[data-edit-worker]');
    if(ew){ViewWorkers.form(S.worker(ew.dataset.editWorker),refresh);return;}
    const dw=e.target.closest('[data-del-worker]');
    if(dw){ViewWorkers.del(dw.dataset.delWorker);return;}
    const pw=e.target.closest('[data-payslip-worker]');
    if(pw){ViewPayroll.payslipSheet(pw.dataset.payslipWorker,S.curMonth());return;}
    const gt=e.target.closest('[data-grat]');
    if(gt){ViewPayroll.gratuitySheet(gt.dataset.grat);return;}
    const qa=e.target.closest('[data-quick-approve]');
    if(qa){ViewLeaves.decide(qa.dataset.quickApprove,'Approved');return;}
  }
  function action(a){
    if(!isUnlocked())return;
    const ym=S.curMonth(),td=S.today();
    switch(a){
      case 'new-worker':ViewWorkers.form(null,refresh);break;
      case 'new-project':ViewProjects.form(null);break;
      case 'new-leave':ViewLeaves.applyForm();break;
      case 'open-gratuity':ViewPayroll.gratuitySheet();break;
      case 'xls-gratuity':XLS.gratuityExcel();UI.toast('Gratuity register Excel downloaded');break;
      case 'add-leave-type':nav('leaves');setTimeout(()=>ViewLeaves.render(document.getElementById('viewRoot')),10);break;
      case 'goto-attendance':ViewAttendance.state.tab='daily';ViewAttendance.state.date=td;nav('attendance');break;
      case 'goto-today':ViewAttendance.state.tab='daily';ViewAttendance.state.date=td;nav('attendance');break;
      case 'goto-security':if(ViewSettings.setTab)ViewSettings.setTab('security');nav('settings');break;
      case 'toggle-theme':toggleTheme();break;
      case 'lock':lockApp();break;
      case 'cmd-palette':openCmd();break;
      case 'backup-export':{const fn=S.exportBackup();UI.toast('Backup downloaded: '+fn);if(current==='backup')refresh();break;}
      case 'import-workers':importWorkers();break;
      case 'download-template':XLS.template();UI.toast('Import template downloaded');break;
      case 'xls-workers':XLS.workersExcel();UI.toast('Worker directory Excel downloaded');break;
      case 'pdf-directory':PDF.workerDirectory();UI.toast('Directory PDF downloaded');break;
      case 'pdf-daily':PDF.dailySheet(ViewAttendance.state.date);UI.toast('Daily attendance PDF downloaded');break;
      case 'xls-daily':XLS.dailyExcel(ViewAttendance.state.date);UI.toast('Daily Excel downloaded');break;
      case 'att-month':case 'att-month-pdf':PDF.attendanceMonth(ViewAttendance.state.month||ym);UI.toast('Monthly attendance PDF downloaded');break;
      case 'att-month-xls':XLS.monthAttendance(ViewAttendance.state.month||ym);UI.toast('Monthly attendance Excel downloaded');break;
      case 'pdf-payroll':PDF.payrollRegister(ViewPayroll.state?.month||ym);UI.toast('Payroll register PDF downloaded');break;
      case 'xls-payroll':XLS.monthPayroll(ViewPayroll.state?.month||ym);UI.toast('Payroll Excel downloaded');break;
      case 'pdf-payslips':{
        const m=ViewPayroll.state?.month||ym,rows=S.payrollRows(m);
        if(!rows.length)return UI.toast('No workers for this month','warn');
        PDF.payslipsBatch(m,rows);UI.toast(rows.length+' payslips downloaded as PDF');break;
      }
      case 'pdf-leaves':PDF.leaveReport(ViewReports.state.from,ViewReports.state.to);UI.toast('Leave report PDF downloaded');break;
      case 'xls-leaves':XLS.leaves(ViewReports.state.from,ViewReports.state.to);UI.toast('Leave report Excel downloaded');break;
      case 'xls-full':XLS.fullWorkbook(ViewReports.state.month||ym,ViewReports.state.from,ViewReports.state.to);UI.toast('Complete Excel workbook downloaded');break;
      case 'pdf-project':{
        const p=S.get().projects[0];if(!p)return UI.toast('Add a project first','warn');
        PDF.projectReport(p,ym);UI.toast('Project PDF downloaded');break;
      }
      case 'reset-worker-filters':ViewWorkers.render(document.getElementById('viewRoot'));break;
      case 'reset-leave-filters':ViewLeaves.render(document.getElementById('viewRoot'));break;
      case 'shortcuts':shortcuts();break;
      case 'about':about();break;
    }
    updateBadges();
  }
  function importWorkers(){
    UI.sheet({title:'Import Workers from Excel / CSV',sub:'Use the standard template or any spreadsheet with matching column names',size:'narrow',
      body:`<div class="banner" style="margin-bottom:14px"><div class="banner-icon">${UI.icon('sheet')}</div><div><strong>Supported Columns</strong>
        <p>Code, Name, Trade / Role, Category (Permanent / Temporary / Project / Contract), Pay Basis (monthly / hourly / daily), Monthly Salary, Hourly Rate, Daily Rate, Duty Hours, Shift Start, Shift End, Join Date, Contract End, Phone, Nationality, Bank, IBAN.</p></div></div>
        <input type="file" id="impFile" accept=".xlsx,.xls,.csv" style="width:100%;padding:10px;border:1px dashed var(--line-strong);border-radius:10px">
        <div class="row" style="margin-top:10px"><button class="btn sm" id="impTpl">${UI.icon('download')} Download Template</button></div>`,
      footer:'<button class="btn" data-close="1">Cancel</button><button class="btn primary" id="impGo">Import Workers</button>',
      onOpen:(box,close)=>{
        box.querySelector('#impTpl').onclick=()=>XLS.template();
        box.querySelector('#impGo').onclick=()=>{
          const f=box.querySelector('#impFile').files[0];if(!f)return UI.toast('Choose a file first','warn');
          XLS.parseWorkers(f,(err,list)=>{
            if(err||!list.length)return UI.toast('Could not read workers: '+(err?.message||'empty file'),'err');
            const db=S.get();list.forEach(w=>{if(db.workers.some(x=>x.code.toLowerCase()===w.code.toLowerCase()))w.code=w.code+'-'+S.uid('').slice(-3);db.workers.push(w);});
            S.log('Imported '+list.length+' workers from '+f.name,'worker');S.save();close();UI.toast('Imported '+list.length+' workers');refresh();
          });
        };
      }});
  }
  function openCmd(){
    if(!isUnlocked())return;
    const host=document.getElementById('cmdHost');
    const items=[
      ...MODULES.map(m=>({label:'Go to '+m.label,ico:m.icon,run:()=>nav(m.id),tag:'Navigation'})),
      {label:'Add New Worker',ico:'plus',run:()=>ViewWorkers.form(null,refresh),tag:'Create'},
      {label:'Apply Leave',ico:'shield',run:()=>ViewLeaves.applyForm(),tag:'Create'},
      {label:'New Project / Site',ico:'briefcase',run:()=>ViewProjects.form(null),tag:'Create'},
      {label:'Download Full Backup',ico:'database',run:()=>action('backup-export'),tag:'Backup'},
      {label:'Generate All Payslips PDF',ico:'file',run:()=>action('pdf-payslips'),tag:'Export'},
      {label:'Complete Excel Workbook',ico:'sheet',run:()=>action('xls-full'),tag:'Export'},
      {label:'Daily Attendance Form PDF',ico:'clipboard',run:()=>action('pdf-daily'),tag:'Export'},
      {label:'Change System Password',ico:'key',run:()=>action('goto-security'),tag:'Security'},
      {label:'Lock System',ico:'lock',run:()=>lockApp(),tag:'Security'},
      {label:'Toggle Light / Dark Appearance',ico:'sun',run:toggleTheme,tag:'View'},
      ...S.get().workers.slice(0,25).map(w=>({label:w.code+' · '+w.name,ico:'user',run:()=>ViewWorkers.profile(w.id),tag:'Worker'}))
    ];
    host.innerHTML='<div class="cmd-box" id="cmdBox"><div class="cmd-input-row">'+UI.icon('search')+
      '<input id="cmdInput" placeholder="Search modules, workers, commands…" autocomplete="off"><span class="mb-kbd">ESC</span></div><div class="cmd-list" id="cmdList"></div></div>';
    const box=host.querySelector('#cmdBox'),inp=host.querySelector('#cmdInput'),list=host.querySelector('#cmdList');
    requestAnimationFrame(()=>{box.classList.add('show');inp.focus();});
    let filtered=items,sel=0;
    const draw=()=>{
      list.innerHTML=filtered.slice(0,30).map((it,i)=>`<button class="cmd-item ${i===sel?'sel':''}" data-ci="${i}">
        <span class="cmd-ico">${UI.icon(it.ico)}</span><span>${S.esc(it.label)}</span><small>${S.esc(it.tag)}</small></button>`).join('')||'<div class="empty small">No matches</div>';
      list.querySelectorAll('[data-ci]').forEach(b=>b.onclick=()=>{close();filtered[Number(b.dataset.ci)].run();});
    };
    const close=()=>{box.classList.remove('show');box.classList.add('closing');setTimeout(()=>host.innerHTML='',190);};
    inp.oninput=()=>{const q=inp.value.toLowerCase();filtered=items.filter(i=>i.label.toLowerCase().includes(q)||i.tag.toLowerCase().includes(q));sel=0;draw();};
    inp.onkeydown=e=>{
      if(e.key==='Escape')close();
      if(e.key==='ArrowDown'){sel=Math.min(sel+1,filtered.length-1);draw();}
      if(e.key==='ArrowUp'){sel=Math.max(sel-1,0);draw();}
      if(e.key==='Enter'&&filtered[sel]){close();filtered[sel].run();}
    };
    host.onclick=e=>{if(e.target===host)close();};
    draw();
  }
  function keys(e){
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(isUnlocked())openCmd();}
    if(e.key==='Escape'){const c=document.getElementById('cmdBox');if(c)c.querySelector('input').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));}
  }
  function shortcuts(){
    UI.sheet({title:'Keyboard Shortcuts & Tips',size:'narrow',
      body:`<div class="kv-list">
        ${kv('Ctrl+K / ⌘K','Open Command Palette')}${kv('Esc','Close palette / sheet')}
        ${kv('Lock System','Sidebar → Lock System (password required to reopen)')}
        ${kv('Auto-save','Every attendance cell saves instantly')}${kv('Daily Register','One separate form per calendar day')}
        ${kv('Overtime','Worked Hours − Daily Duty Hours')}${kv('Hourly Contracts','Hours worked × hourly rate + OT')}
        ${kv('Monthly Salary','Editable per worker and per month')}
        ${kv('Payslips','Exact Al Bowry official letterhead')}
        ${kv('Backup','JSON export restores everything')}
      </div>`});
  }
  function about(){
    const c=S.get().settings.company;
    UI.sheet({title:'About Al Bowry HR',size:'narrow',
      body:`<div class="center" style="padding:8px 0 16px"><img src="assets/abc-mark.png" style="width:64px;height:64px;border-radius:15px">
        <h2 style="margin:10px 0 2px">${S.esc(c.nameEn)}</h2><div class="small muted">${S.esc(c.nameAr)}</div>
        <p class="small sub" style="margin-top:8px">${S.esc(c.tagline)}<br>${S.esc(c.address)} · ${S.esc(c.web)}</p></div>
        <div class="banner" style="margin:0"><div class="banner-icon">${UI.icon('shield')}</div><div><strong>Workforce, Attendance & Payroll Suite v2.0</strong>
          <p>Pure HTML · CSS · JavaScript. 100% offline, manual-first, password protected, with full PDF/Excel reporting, worldwide leave types and complete JSON backup.</p></div></div>`});
  }
  return {init,nav,refresh,action,updateThemeIcon,openCmd,lockApp,MODULES};
})();
document.addEventListener('DOMContentLoaded',App.init);
