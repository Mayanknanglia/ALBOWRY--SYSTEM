/* ==========================================================================
   Settings — Company letterhead, country presets, rules, holidays, theme
   ========================================================================== */
window.ViewSettings = (function(){
  let tab='company';
  function render(root){
    const s=S.get().settings;
    root.innerHTML=`
      <div class="page-head">
        <div><h1 class="page-title">System Settings</h1>
          <p class="page-desc">Company letterhead, country & labor-law presets, currency, duty hours, overtime rules, holidays and appearance.</p></div>
        <div class="head-actions"><button class="btn primary" id="setSave">${UI.icon('check')} Save Settings</button></div>
      </div>
      <div class="tabs" id="setTabs">
        <button class="tab ${tab==='company'?'active':''}" data-t="company">Company & Letterhead</button>
        <button class="tab ${tab==='rules'?'active':''}" data-t="rules">Country, Pay & OT Rules</button>
        <button class="tab ${tab==='holidays'?'active':''}" data-t="holidays">Holidays & Deductions</button>
        <button class="tab ${tab==='appearance'?'active':''}" data-t="appearance">Appearance & Admin</button>
        <button class="tab ${tab==='security'?'active':''}" data-t="security">${UI.icon('lock')} Security & Password</button>
      </div>
      <div id="setBody"></div>`;
    root.querySelectorAll('#setTabs .tab').forEach(t=>t.onclick=()=>{tab=t.dataset.t;render(root);});
    const b=root.querySelector('#setBody');
    if(tab==='company')company(b);else if(tab==='rules')rules(b);else if(tab==='holidays')holidays(b);else if(tab==='security')security(b);else appearance(b);
    root.querySelector('#setSave').onclick=()=>saveAll(root);
  }
  function company(b){
    const c=S.get().settings.company;
    b.innerHTML=`<div class="grid g2">
      <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('building')} Official Letterhead Details</h3></div><div class="card-body grid g2">
        ${f('Company Name (English) *','coNameEn',c.nameEn)}
        ${f('Company Name (Arabic)','coNameAr',c.nameAr)}
        ${f('Tagline','coTagline',c.tagline)}
        ${f('Address','coAddress',c.address)}
        ${f('Primary Email','coEmail1',c.email1)}
        ${f('Secondary Email','coEmail2',c.email2)}
        ${f('Website','coWeb',c.web)}
        ${f('Phone','coPhone',c.phone)}
        ${f('Trade License No.','coLicense',c.tradeLicense)}
        ${f('Labor / Establishment Card','coLabor',c.laborCard)}
        ${f('Established','coEst',c.est)}
      </div></div>
      <div class="stack">
        <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('eye')} Official Letterhead Preview</h3></div>
          <div class="card-body"><div style="border:1px solid var(--line);border-radius:8px;overflow:hidden;background:#fff">
            <img src="assets/letterhead-header.png" style="width:100%;display:block">
            <div style="padding:20px;text-align:center;color:#0a347a;font-family:Georgia,serif">
              <b>SALARY PAYSLIP / OFFICIAL REPORT</b><p style="font-size:11px;color:#64748b">Every generated PDF & printed document uses this exact letterhead.</p>
            </div>
            <img src="assets/letterhead-footer.png" style="width:100%;display:block">
          </div></div></div>
        <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('file')} Payslip Format</h3></div><div class="card-body grid g2">
          ${f('Payslip Number Prefix','psPrefix',S.get().settings.payslipPrefix)}
          ${f('Signature Label','sigLabel',S.get().settings.signatureLabel)}
        </div></div>
      </div></div>`;
  }
  function rules(b){
    const s=S.get().settings;
    b.innerHTML=`<div class="stack">
      <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('globe')} Country / Labor-Law Preset</h3></div><div class="card-body">
        <p class="small muted" style="margin-top:0">One-click configuration of currency, weekend days, working days/month, default duty hours, overtime multiplier and leave entitlements for companies worldwide.</p>
        <div class="country-pills">${Object.entries(S.COUNTRY_PRESETS).map(([k,v])=>`<button class="pill ${s.countryPreset===k?'active':''}" data-preset="${k}">${S.esc(v.label)} · ${v.currency}</button>`).join('')}</div>
      </div></div>
      <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('settings')} Working Time, Overtime & Payroll Rules</h3></div><div class="card-body grid g4">
        ${f('Currency Code','currency',s.currency)}
        ${f('Working Days / Month','workingDays',s.workingDaysPerMonth,'number')}
        ${f('Default Daily Duty Hours','dutyHours',s.defaultDutyHours,'number','step="0.25"')}
        ${f('Overtime Multiplier (×)','otMult',s.overtimeMultiplier,'number','step="0.05"')}
        ${f('Late Grace Minutes','grace',s.lateGraceMinutes,'number')}
        ${f('Late Deduction / Day','lateDeduct',s.lateDeductionPerDay,'number','step="0.01"')}
        ${f('Week Start','weekStart',s.weekStart,'select',[{value:0,label:'Sunday'},{value:1,label:'Monday'},{value:6,label:'Saturday'}])}
        <div class="field"><label>Weekend / Off Days</label><div class="row" style="gap:8px;padding-top:6px">
          ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>`<label class="check-row small"><input type="checkbox" class="wknd" value="${i}" ${s.weekendDays.includes(i)?'checked':''}> ${d}</label>`).join('')}
        </div></div>
      </div></div>
      <div class="banner" style="margin:0"><div class="banner-icon">${UI.icon('bolt')}</div><div><strong>Automatic Overtime Logic</strong>
        <p>For every worker, worked hours = Out − In − Break, calculated per day. Any minutes beyond that worker's configured <b>Daily Duty Hours</b> become OT hours and are paid at hourly-equivalent rate × OT multiplier. Night shifts crossing midnight are handled automatically.</p></div></div>
    </div>`;
    b.querySelectorAll('[data-preset]').forEach(p=>p.onclick=()=>{
      const pr=S.COUNTRY_PRESETS[p.dataset.preset];if(!pr)return;
      b.querySelectorAll('.pill').forEach(x=>x.classList.remove('active'));p.classList.add('active');
      const set=(id,v)=>{const el=b.querySelector('#'+id);if(el)el.value=v;};
      set('currency',pr.currency);set('workingDays',pr.workingDays);set('dutyHours',pr.dutyHours);
      set('otMult',pr.otMultiplier);set('grace',pr.grace);set('weekStart',pr.weekStart);
      b.querySelectorAll('.wknd').forEach(c=>c.checked=pr.weekend.includes(Number(c.value)));
      S.get().settings.countryPreset=p.dataset.preset;
      UI.toast('Applied '+pr.label+' preset — click Save Settings');
    });
  }
  function holidays(b){
    const s=S.get().settings;
    b.innerHTML=`<div class="grid g2">
      <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('calendar')} Holiday Calendar</h3>
        <button class="btn sm" id="addHol">${UI.icon('plus')} Add Holiday</button></div>
        <div class="card-body" style="padding:0"><div class="table-wrap" style="border:0;border-radius:0"><table class="tbl compact"><thead><tr><th>Date</th><th>Holiday Name</th><th></th></tr></thead><tbody>
        ${s.holidays.map((h,i)=>`<tr><td><input type="date" class="holDate" data-i="${i}" value="${h.date}" style="width:140px"></td>
          <td><input type="text" class="holName" data-i="${i}" value="${S.esc(h.name)}"></td>
          <td><button class="btn xs danger" data-del-hol="${i}">${UI.icon('trash')}</button></td></tr>`).join('')}
        </tbody></table></div></div></div>
      <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('edit')} Deduction Categories</h3></div><div class="card-body">
        <textarea id="dedTypes" style="min-height:150px">${S.esc(s.deductionTypes.join('\n'))}</textarea>
        <p class="hint">One deduction category per line (used as reference in payroll).</p>
      </div></div>
    </div>`;
    b.querySelector('#addHol').onclick=()=>{s.holidays.push({date:S.today(),name:'New Holiday'});holidays(b);};
    b.querySelectorAll('[data-del-hol]').forEach(x=>x.onclick=()=>{s.holidays.splice(Number(x.dataset.delHol),1);holidays(b);});
    b.querySelectorAll('.holDate').forEach(x=>x.onchange=()=>s.holidays[Number(x.dataset.i)].date=x.value);
    b.querySelectorAll('.holName').forEach(x=>x.oninput=()=>s.holidays[Number(x.dataset.i)].name=x.value);
  }
  function appearance(b){
    const s=S.get().settings;
    b.innerHTML=`<div class="grid g2">
      <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('sun')} Appearance</h3></div><div class="card-body">
        <div class="field" style="margin-bottom:14px"><label>macOS Theme</label>
          <select id="themeSel">${UI.selectOptions([{value:'light',label:'Light (macOS Day)'},{value:'dark',label:'Dark (macOS Night)'}],s.theme)}</select></div>
        <div class="field"><label>Compact Tables</label><label class="check-row"><input type="checkbox" id="compactTbl" ${s.compactTables?'checked':''}> Use tighter row spacing</label></div>
      </div></div>
      <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('user')} Administrator & Data</h3></div><div class="card-body">
        ${f('Administrator Name','adminName',s.adminName)}
        ${f('Role / Designation','adminRole',s.adminRole)}
        <div class="divider"></div>
        <div class="row"><button class="btn danger" id="btnResetDemo">${UI.icon('refresh')} Reset to Demo Data</button>
          <button class="btn danger" id="btnClearAll">${UI.icon('trash')} Clear All Workers & Records</button></div>
      </div></div>
    </div>`;
    b.querySelector('#themeSel').onchange=e=>{document.documentElement.dataset.theme=e.target.value;S.get().settings.theme=e.target.value;S.save();};
    b.querySelector('#btnResetDemo').onclick=()=>UI.confirm('Reset Demo Data','Replace the entire workspace with fresh demo data? Export a backup first if needed.',()=>{
      S.seedDemo();S.save();UI.toast('Demo data restored');App.refresh();
    },'Reset');
    b.querySelector('#btnClearAll').onclick=()=>UI.confirm('Clear All Data','Delete all workers, attendance, leaves, projects and payroll? This is permanent unless restored from a backup.',()=>{
      const settings=S.get().settings;S.save();const db=S.blankDB();db.settings=settings;
      // reassign via store internal load path
      localStorage.setItem('albowry_hr_db_v1',JSON.stringify(db));location.reload();
    },'Clear Everything');
  }
  function security(b){
    const sec=S.get().settings.security||{};
    const changed=!!sec.passwordChanged;
    b.innerHTML=`<div class="grid g2">
      <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('lock')} Password Protection</h3></div><div class="card-body">
        <div class="banner" style="margin-bottom:14px"><div class="banner-icon">${UI.icon('shield')}</div><div><strong>${changed?'Custom password is set':'Default password is active'}</strong>
          <p>${changed?'Har naye browser session mein system kholne ke liye password chahiye hoga.':'Abhi default password chal raha hai — security ke liye turant apna password set karein.'}</p></div></div>
        <div style="margin-bottom:12px">${f('Current Password','secCurrent','','password')}</div>
        <div style="margin-bottom:12px">${f('New Password (min. 6 characters)','secNew','','password')}</div>
        <div style="margin-bottom:6px">${f('Confirm New Password','secConfirm','','password')}</div>
        <p class="hint" style="margin-top:10px">Password bhool jaane ki surat mein apni backup file se data restore karke naya password set kiya ja sakta hai.</p>
        <div class="row" style="margin-top:14px">
          <button class="btn primary" id="secChange">${UI.icon('key')} Change Password</button>
          <button class="btn" id="secLockNow">${UI.icon('lock')} Lock System Now</button>
        </div>
      </div></div>
      <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('info')} Lock Kaise Kaam Karta Hai</h3></div><div class="card-body small sub">
        <p style="margin-top:0">Sidebar mein neeche <b>Lock System</b> button hai — click karte hi system turant lock ho jata hai, aur dobara kholne ke liye password lagega.</p>
        <ul style="margin:8px 0;padding-left:18px;line-height:1.85">
          <li>Password ek baar sahi daalne par poora session unlock rehta hai.</li>
          <li>Browser / tab band karke dobara kholne par phir password maangega.</li>
          <li>Galat password par system bilkul unlock nahi hoga.</li>
          <li>Default password change karein — pehli baar login ke baad apna password set karein.</li>
        </ul>
        <div class="banner" style="margin:12px 0 0"><div class="banner-icon">${UI.icon('key')}</div><div><strong>Tip</strong>
          <p>Har worker ka data is browser mein safe save hai. Regular full backup (Backup & Restore page) lete rahein.</p></div></div>
      </div></div>
    </div>`;
    b.querySelector('#secChange').onclick=()=>{
      const cur=b.querySelector('#secCurrent').value,nw=b.querySelector('#secNew').value,cf=b.querySelector('#secConfirm').value;
      if(!S.checkPassword(cur))return UI.toast('Current password galat hai','err');
      if(nw.length<6)return UI.toast('New password kam se kam 6 characters ka hona chahiye','warn');
      if(nw!==cf)return UI.toast('New password aur confirm match nahi kar rahe','err');
      S.setPassword(nw);
      S.log('System password changed','security');
      UI.toast('Password change ho gaya — agle lock se naya password chalega');
      App.refresh();
    };
    b.querySelector('#secLockNow').onclick=()=>App.lockApp();
  }
  function f(label,id,val,type,extra){
    if(type==='select')return `<div class="field"><label>${label}</label><select id="${id}">${UI.selectOptions(extra,val)}</select></div>`;
    return `<div class="field"><label>${label}</label><input type="${type||'text'}" id="${id}" value="${S.esc(val==null?'':val)}" ${extra||''}></div>`;
  }
  function saveAll(root){
    const s=S.get().settings;
    const v=id=>root.querySelector('#'+id)?.value;
    if(v('coNameEn'))s.company.nameEn=v('coNameEn');
    if(v('coNameAr')!=null)s.company.nameAr=v('coNameAr');
    if(v('coTagline')!=null)s.company.tagline=v('coTagline');
    if(v('coAddress')!=null)s.company.address=v('coAddress');
    if(v('coEmail1')!=null)s.company.email1=v('coEmail1');
    if(v('coEmail2')!=null)s.company.email2=v('coEmail2');
    if(v('coWeb')!=null)s.company.web=v('coWeb');
    if(v('coPhone')!=null)s.company.phone=v('coPhone');
    if(v('coLicense')!=null)s.company.tradeLicense=v('coLicense');
    if(v('coLabor')!=null)s.company.laborCard=v('coLabor');
    if(v('coEst')!=null)s.company.est=v('coEst');
    if(v('psPrefix')!=null)s.payslipPrefix=v('psPrefix');
    if(v('sigLabel')!=null)s.signatureLabel=v('sigLabel');
    if(v('currency'))s.currency=v('currency').toUpperCase();
    if(v('workingDays'))s.workingDaysPerMonth=S.num(v('workingDays'),26);
    if(v('dutyHours'))s.defaultDutyHours=S.num(v('dutyHours'),8);
    if(v('otMult'))s.overtimeMultiplier=S.num(v('otMult'),1.25);
    if(v('grace')!=null)s.lateGraceMinutes=S.num(v('grace'),15);
    if(v('lateDeduct')!=null)s.lateDeductionPerDay=S.num(v('lateDeduct'),0);
    if(v('weekStart')!=null)s.weekStart=Number(v('weekStart'));
    const wk=root.querySelectorAll('.wknd:checked');if(wk.length)s.weekendDays=Array.from(wk).map(x=>Number(x.value));
    if(v('dedTypes'))s.deductionTypes=v('dedTypes').split('\n').map(x=>x.trim()).filter(Boolean);
    if(v('themeSel')){s.theme=v('themeSel');document.documentElement.dataset.theme=s.theme;App.updateThemeIcon();}
    if(root.querySelector('#compactTbl'))s.compactTables=root.querySelector('#compactTbl').checked;
    if(v('adminName'))s.adminName=v('adminName');
    if(v('adminRole'))s.adminRole=v('adminRole');
    S.log('Updated system settings','settings');S.save();UI.toast('Settings saved');App.refresh();
  }
  return {render,setTab:t=>{tab=t;}};
})();
