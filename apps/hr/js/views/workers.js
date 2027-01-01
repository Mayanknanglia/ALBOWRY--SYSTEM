/* ==========================================================================
   Workers — Permanent / Temporary / Contract master & full profile
   ========================================================================== */
window.ViewWorkers = (function(){
  let state={q:'',category:'',status:'',project:'',basis:'',sort:'name',mode:'table'};

  function render(root){
    const db=S.get();
    let list=db.workers.slice();
    if(state.q){const q=state.q.toLowerCase();list=list.filter(w=>[w.name,w.code,w.role,w.nationality,w.phone,w.idNumber,w.projectId].some(x=>String(x||'').toLowerCase().includes(q)));}
    if(state.category)list=list.filter(w=>w.category===state.category);
    if(state.status)list=list.filter(w=>w.status===state.status);
    if(state.project)list=list.filter(w=>w.projectId===state.project);
    if(state.basis)list=list.filter(w=>w.payBasis===state.basis);
    list.sort((a,b)=>String(a[state.sort]||'').localeCompare(String(b[state.sort]||''),undefined,{numeric:true}));

    root.innerHTML=`
      <div class="page-head">
        <div><h1 class="page-title">Worker Directory</h1>
          <p class="page-desc">Manage permanent staff, project/temporary workers & hourly contracts — duty hours, shifts, rates, contract dates and sites.</p></div>
        <div class="head-actions">
          <button class="btn" data-action="import-workers">${UI.icon('upload')} Import Excel</button>
          <button class="btn" data-action="download-template">${UI.icon('sheet')} Template</button>
          <button class="btn" data-action="xls-workers">${UI.icon('download')} Export</button>
          <button class="btn" data-action="pdf-directory">${UI.icon('file')} PDF</button>
          <button class="btn primary" data-action="new-worker">${UI.icon('plus')} Add Worker</button>
        </div>
      </div>
      <div class="grid g4" style="margin-bottom:16px">
        ${miniStat('Total Workers',db.workers.length,'#0b5ed7','users')}
        ${miniStat('Permanent',db.workers.filter(w=>w.category==='Permanent').length,'#16a34a','shield')}
        ${miniStat('Temporary / Contract',db.workers.filter(w=>w.category!=='Permanent').length,'#ea8c00','briefcase')}
        ${miniStat('Hourly / Daily Contracts',db.workers.filter(w=>w.payBasis!=='monthly').length,'#7c4dff','clock')}
      </div>
      <div class="card">
        <div class="card-head" style="flex-wrap:wrap">
          <div class="row" style="gap:8px">
            <div class="search-box">${UI.icon('search')}<input type="text" id="wSearch" placeholder="Search name, code, trade, phone…" value="${S.esc(state.q)}"></div>
            <select id="wCat" style="width:auto">${UI.selectOptions(['Permanent','Temporary / Project','Contract'],state.category,'All employment types')}</select>
            <select id="wStat" style="width:auto">${UI.selectOptions(['Active','Inactive','Completed'],state.status,'All statuses')}</select>
            <select id="wBasis" style="width:auto">${UI.selectOptions([{value:'monthly',label:'Monthly Salary'},{value:'hourly',label:'Hourly'},{value:'daily',label:'Daily Wage'}],state.basis,'All pay bases')}</select>
            <select id="wProj" style="width:auto">${UI.selectOptions(db.projects.map(p=>({value:p.id,label:p.name})),state.project,'All sites')}</select>
            <button class="btn sm ghost" data-action="reset-worker-filters">Reset</button>
          </div>
          <div class="row" style="gap:6px"><span class="small muted">${list.length} shown</span>
            <div class="seg"><button data-mode="table" class="${state.mode==='table'?'active':''}">Table</button><button data-mode="cards" class="${state.mode==='cards'?'active':''}">Cards</button></div>
          </div>
        </div>
        <div class="card-body" style="padding:0">
          ${list.length===0?UI.empty('users','No workers found','Adjust filters or add a new worker','<button class="btn primary" data-action="new-worker">Add Worker</button>'):
            state.mode==='table'?table(list):cards(list)}
        </div>
      </div>
    `;
    bind(root);
  }
  function miniStat(l,v,c,ico){return `<div class="kpi" style="--kpi-bg:${c}1c;--kpi-fg:${c}"><div><div class="kpi-label">${l}</div><div class="kpi-val">${v}</div></div><div class="kpi-icon">${UI.icon(ico)}</div></div>`;}
  function rate(w){
    if(w.payBasis==='hourly')return S.money(w.hourlyRate)+'/hr';
    if(w.payBasis==='daily')return S.money(w.dailyRate)+'/day';
    return S.money(w.monthlySalary)+'/mo';
  }
  function table(list){
    return `<div class="table-wrap" style="border:0;border-radius:0"><table class="tbl">
      <thead><tr>
        <th>Worker</th><th>Trade / Role</th><th>Employment</th><th>Pay Basis & Rate</th>
        <th>Duty & Shift</th><th>Contract Period</th><th>Site / Project</th><th>Status</th><th class="right">Actions</th>
      </tr></thead><tbody>
      ${list.map(w=>{
        const prj=S.get().projects.find(p=>p.id===w.projectId);
        return `<tr>
          <td><div class="cell-name">${UI.avatar(w)}<div><div>${S.esc(w.name)}</div><div class="tiny muted">${S.esc(w.code)} · ${S.esc(w.nationality||'')}</div></div></div></td>
          <td>${S.esc(w.role||'—')}</td>
          <td>${UI.categoryBadge(w)}</td>
          <td>${UI.payBasisBadge(w)}<div class="money small" style="margin-top:2px">${rate(w)}</div></td>
          <td class="nowrap"><b>${w.dutyHours||8}h</b>/day<div class="tiny muted">${S.esc(w.shiftStart||'08:00')}–${S.esc(w.shiftEnd||'16:00')} · OT ${S.get().settings.overtimeMultiplier||w.otMultiplier||1}×</div></td>
          <td class="nowrap small">${S.shortDate(w.contractStart||w.joinDate)}<br><span class="muted">to ${w.contractEnd?S.shortDate(w.contractEnd):'Open / Permanent'}</span></td>
          <td class="small">${prj?S.esc(prj.name):'<span class="muted">Unassigned</span>'}</td>
          <td><span class="badge ${w.status==='Active'?'green':w.status==='Completed'?'blue':''}">${S.esc(w.status)}</span></td>
          <td class="right nowrap">
            <button class="btn xs" data-view-worker="${w.id}" title="Full profile">${UI.icon('eye')}</button>
            <button class="btn xs" data-edit-worker="${w.id}" title="Edit">${UI.icon('edit')}</button>
            <button class="btn xs" data-payslip-worker="${w.id}" title="Generate payslip">${UI.icon('file')}</button>
            <button class="btn xs danger" data-del-worker="${w.id}" title="Delete">${UI.icon('trash')}</button>
          </td>
        </tr>`;
      }).join('')}
      </tbody></table></div>`;
  }
  function cards(list){
    return `<div class="grid g3" style="padding:16px">${list.map(w=>`
      <div class="card" style="cursor:pointer" data-view-worker="${w.id}">
        <div class="card-body">
          <div class="row" style="margin-bottom:10px">${UI.avatar(w,40)}<div style="flex:1"><div class="b" style="font-size:14px">${S.esc(w.name)}</div><div class="small muted">${S.esc(w.code)} · ${S.esc(w.role)}</div></div>${UI.categoryBadge(w)}</div>
          <div class="kv-list" style="grid-template-columns:1fr 1fr">
            <div class="kv"><span class="k">Pay</span><span class="v money">${rate(w)}</span></div>
            <div class="kv"><span class="k">Duty / Shift</span><span class="v">${w.dutyHours||8}h · ${S.esc(w.shiftStart||'08:00')}–${S.esc(w.shiftEnd||'16:00')}</span></div>
            <div class="kv"><span class="k">Contract</span><span class="v small">${S.shortDate(w.contractStart||w.joinDate)} → ${w.contractEnd?S.shortDate(w.contractEnd):'Open'}</span></div>
            <div class="kv"><span class="k">Site</span><span class="v small">${S.esc(S.get().projects.find(p=>p.id===w.projectId)?.name||'Unassigned')}</span></div>
          </div>
        </div></div>`).join('')}</div>`;
  }
  function bind(root){
    const s=root.querySelector('#wSearch');if(s)s.oninput=e=>{state.q=e.target.value;const pos=e.target.selectionStart;clearTimeout(s._t);s._t=setTimeout(()=>{render(root);const el=document.getElementById('wSearch');if(el){el.focus();try{el.setSelectionRange(pos,pos);}catch(_){}}},140);};
    [['#wCat','category'],['#wStat','status'],['#wBasis','basis'],['#wProj','project']].forEach(([sel,k])=>{
      const el=root.querySelector(sel);if(el)el.onchange=e=>{state[k]=e.target.value;render(root);};
    });
    root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{state.mode=b.dataset.mode;render(root);});
  }

  /* ---------------- Worker Form Sheet ---------------- */
  function form(existing,onSaved){
    const db=S.get(),w=existing?JSON.parse(JSON.stringify(existing)):{
      id:S.uid('w'),code:'EMP-'+String(db.workers.length+1).padStart(3,'0'),name:'',role:'Carpenter',department:'Production',
      category:'Permanent',employmentType:'permanent',payBasis:'monthly',status:'Active',
      monthlySalary:0,hourlyRate:0,dailyRate:0,dutyHours:db.settings.defaultDutyHours,
      otMultiplier:db.settings.overtimeMultiplier||1,shiftStart:'08:00',shiftEnd:'16:00',breakMinutes:0,
      joinDate:S.today(),contractStart:S.today(),contractEnd:'',projectId:'',
      phone:'',emergencyPhone:'',nationality:'',idNumber:'',passportNumber:'',bankName:'',iban:'',address:'',notes:'',
      annualLeaveBalance:db.settings.leaveTypes.find(t=>t.id==='annual')?.balance||30,
      sickLeaveBalance:db.settings.leaveTypes.find(t=>t.id==='medical')?.balance||15
    };
    const body=`
      <div class="tabs" id="wTabs">
        <button class="tab active" data-t="basic">Basic & Employment</button>
        <button class="tab" data-t="contract">Contract, Duty & Shift</button>
        <button class="tab" data-t="pay">Pay Rates & OT</button>
        <button class="tab" data-t="contact">Identity, Bank & Contact</button>
      </div>
      <form id="workerForm">
      <div data-pane="basic" class="grid g2">
        ${fld('Employee Code *','text','code',w.code,1)}
        ${fld('Full Name *','text','name',w.name,1)}
        ${fld('Trade / Designation','select','role',w.role,0,S.TRADE_LIST)}
        ${fld('Department','text','department',w.department)}
        ${fld('Employment Category','select','category',w.category,0,['Permanent','Temporary / Project','Contract'])}
        ${fld('Worker Status','select','status',w.status,0,['Active','Inactive','Completed'])}
        <div class="field span2"><label>Notes / Skills</label><textarea name="notes" placeholder="Special skills, trade certifications, remarks…">${S.esc(w.notes||'')}</textarea></div>
      </div>
      <div data-pane="contract" class="grid g2" style="display:none">
        ${fld('Join Date','date','joinDate',w.joinDate)}
        ${fld('Contract / Work Start Date','date','contractStart',w.contractStart)}
        ${fld('Contract / Work End Date','date','contractEnd',w.contractEnd)}
        ${fld('Assigned Project / Site','select','projectId',w.projectId,0,db.projects.map(p=>({value:p.id,label:p.name})),'Unassigned')}
        ${fld('Daily Duty Hours *','number','dutyHours',w.dutyHours,1,'','step="0.25" min="0.5" max="24"')}
        ${fld('Break Minutes (unpaid)','number','breakMinutes',w.breakMinutes,0,'','min="0"')}
        ${fld('Shift Start Time','time','shiftStart',w.shiftStart)}
        ${fld('Shift End Time','time','shiftEnd',w.shiftEnd)}
        <div class="field span2"><div class="check-row"><input type="checkbox" name="permanentFlag" ${w.category==='Permanent'?'checked':''}> <span>Mark as <b>Permanent Employee</b> (uncheck for worker brought for a specific work / project)</span></div>
          <div class="hint">Workers outside their contract start/end dates are automatically excluded from attendance & payroll.</div></div>
      </div>
      <div data-pane="pay" class="grid g2" style="display:none">
        ${fld('Pay Basis *','select','payBasis',w.payBasis,1,[{value:'monthly',label:'Monthly Salary (Permanent / Contract)'},{value:'hourly',label:'Hourly Contract (paid by hour + OT)'},{value:'daily',label:'Daily Wage (paid per day worked + OT)'},{value:'monthly',label:'Monthly Salary'}])}
        ${fld('Overtime Multiplier (×)','number','otMultiplier',w.otMultiplier||db.settings.overtimeMultiplier,1,'','step="0.05" min="1"')}
        ${fld('Monthly Salary ('+db.settings.currency+')','number','monthlySalary',w.monthlySalary,0,'','step="0.01" min="0"')}
        ${fld('Hourly Rate ('+db.settings.currency+'/hr)','number','hourlyRate',w.hourlyRate,0,'','step="0.01" min="0"')}
        ${fld('Daily Rate ('+db.settings.currency+'/day)','number','dailyRate',w.dailyRate,0,'','step="0.01" min="0"')}
        <div class="field"><label>Annual Leave Entitlement (days)</label><input type="number" name="annualLeaveBalance" value="${S.esc(w.annualLeaveBalance)}" step="0.5"></div>
        <div class="field"><label>Sick / Medical Leave Entitlement (days)</label><input type="number" name="sickLeaveBalance" value="${S.esc(w.sickLeaveBalance)}" step="0.5"></div>
        <div class="field span2"><div class="banner" style="margin:0"><div class="banner-icon">${UI.icon('info')}</div><div><strong>Automatic Overtime Calculation</strong>
          <p>Any worked time beyond <b>Daily Duty Hours</b> is automatically calculated as OT and paid at <b>Hourly Equivalent × OT Multiplier</b> in monthly payroll. Hourly contracts are paid by actual hours worked per day; daily wages by days worked.</p></div></div></div>
      </div>
      <div data-pane="contact" class="grid g2" style="display:none">
        ${fld('Nationality','text','nationality',w.nationality)}
        ${fld('Phone / Mobile','tel','phone',w.phone)}
        ${fld('Emergency Contact','tel','emergencyPhone',w.emergencyPhone)}
        ${fld('ID / Visa / Labor Card No.','text','idNumber',w.idNumber)}
        ${fld('Passport Number','text','passportNumber',w.passportNumber)}
        ${fld('Bank Name','text','bankName',w.bankName)}
        ${fld('IBAN / Account Number','text','iban',w.iban)}
        ${fld('Address','text','address',w.address)}
      </div>
      </form>`;
    UI.sheet({
      title:existing?'Edit Worker · '+w.name:'Add New Worker',
      sub:'Al Bowry Carpentry L.L.C.SP · Workforce Master',size:'wide',body:body,
      footer:'<button class="btn" data-close="1">Cancel</button><button class="btn primary" id="saveWorker">'+UI.icon('check')+' '+(existing?'Save Changes':'Add Worker')+'</button>',
      onOpen:(box,close)=>{
        box.querySelectorAll('#wTabs .tab').forEach(t=>t.onclick=()=>{
          box.querySelectorAll('#wTabs .tab').forEach(x=>x.classList.remove('active'));
          t.classList.add('active');
          box.querySelectorAll('[data-pane]').forEach(p=>p.style.display=p.dataset.pane===t.dataset.t?'grid':'none');
        });
        const f=box.querySelector('#workerForm');
        const basis=f.querySelector('[name=payBasis]');
        box.querySelector('#saveWorker').onclick=()=>{
          const fd=new FormData(f),v=k=>String(fd.get(k)||'').trim();
          if(!v('code')||!v('name')){UI.toast('Employee Code and Full Name are required','err');return;}
          if(db.workers.some(x=>x.code.toLowerCase()===v('code').toLowerCase()&&x.id!==w.id)){UI.toast('Employee Code already exists','err');return;}
          const cat=v('category');
          Object.assign(w,{
            code:v('code'),name:v('name'),role:v('role'),department:v('department'),category:cat,
            employmentType:cat==='Permanent'?'permanent':'temporary',status:v('status'),
            payBasis:v('payBasis'), // CRITICAL FIX: Save payBasis
            monthlySalary:S.num(v('monthlySalary')),hourlyRate:S.num(v('hourlyRate')),dailyRate:S.num(v('dailyRate')),
            dutyHours:S.num(v('dutyHours'),8),breakMinutes:S.num(v('breakMinutes')),
            otMultiplier:S.num(v('otMultiplier'),db.settings.overtimeMultiplier),
            shiftStart:v('shiftStart')||'08:00',shiftEnd:v('shiftEnd')||'16:00',
            joinDate:v('joinDate'),contractStart:v('contractStart'),contractEnd:v('contractEnd'),projectId:v('projectId'),
            nationality:v('nationality'),phone:v('phone'),emergencyPhone:v('emergencyPhone'),idNumber:v('idNumber'),
            passportNumber:v('passportNumber'),bankName:v('bankName'),iban:v('iban'),address:v('address'),notes:v('notes'),
            annualLeaveBalance:S.num(v('annualLeaveBalance')),sickLeaveBalance:S.num(v('sickLeaveBalance')),
            updatedAt:new Date().toISOString()
          });
          if(!existing){w.createdAt=new Date().toISOString();db.workers.push(w);}
          else{
            // CRITICAL FIX: Copy changes back to the ORIGINAL worker in the array
            const idx=db.workers.findIndex(x=>x.id===w.id);
            if(idx>=0)Object.assign(db.workers[idx],w);
          }
          if(w.projectId){const p=db.projects.find(x=>x.id===w.projectId);if(p&&!p.workerIds.includes(w.id))p.workerIds.push(w.id);}
          S.log((existing?'Updated':'Added')+' worker '+w.name+' ('+w.code+') · '+w.category+' · '+w.payBasis,'worker');
          S.save();close();UI.toast((existing?'Worker updated':'Worker added successfully'));
          onSaved&&onSaved(w);
        };
      }
    });
  }
  function fld(label,type,name,val,req,options,extra){
    let inp;
    if(type==='select')inp='<select name="'+name+'">'+UI.selectOptions(options||[],val)+'</select>';
    else inp='<input type="'+type+'" name="'+name+'" value="'+S.esc(val==null?'':val)+'" '+(extra||'')+'>';
    return `<div class="field"><label>${S.esc(label)}${req?' <span class="req">*</span>':''}</label>${inp}</div>`;
  }

  /* ---------------- Worker Full Profile ---------------- */
  function profile(id){
    const w=S.worker(id);if(!w){UI.toast('Worker not found','err');return;}
    const db=S.get(),ym=S.curMonth(),to=S.today(),from=ym+'-01';
    const st=S.attendanceStats(w.id,ym),row=S.calcPayrollRow(w,ym,db.payroll[ym]?.rows?.[w.id]);
    const leaves=db.leaveRequests.filter(l=>l.workerId===w.id).sort((a,b)=>b.from.localeCompare(a.from)).slice(0,8);
    const months=[];
    for(let i=0;i<4;i++){const m=S.shiftMonth(ym,-i);months.push({m,r:S.calcPayrollRow(w,m,db.payroll[m]?.rows?.[w.id])});}
    UI.sheet({
      title:w.name,sub:w.code+' · '+(w.role||'')+' · '+w.category,size:'wide',
      body:`
        <div class="row" style="margin-bottom:16px">
          ${UI.avatar(w,52)}
          <div style="flex:1">${UI.categoryBadge(w)} ${UI.payBasisBadge(w)} <span class="badge ${w.status==='Active'?'green':''}">${S.esc(w.status)}</span></div>
          <button class="btn sm" data-p="${w.id}" data-act="edit">${UI.icon('edit')} Edit</button>
          <button class="btn sm" data-p="${w.id}" data-act="pdf">${UI.icon('file')} History PDF</button>
          <button class="btn sm" data-p="${w.id}" data-act="xls">${UI.icon('sheet')} History Excel</button>
          <button class="btn sm primary" data-p="${w.id}" data-act="payslip">${UI.icon('wallet')} Payslip</button>
          <button class="btn sm" data-p="${w.id}" data-act="gratuity">${UI.icon('award')} Gratuity</button>
        </div>
        <div class="tabs" id="pTabs"><button class="tab active" data-t="overview">Overview</button><button class="tab" data-t="att">${S.monthLabel(ym)} Breakdown</button><button class="tab" data-t="leave">Leave History</button><button class="tab" data-t="pay">Pay History</button></div>
        <div data-pp="overview">
          <div class="grid g2">
            <div class="card"><div class="card-head"><h3 class="card-title">Employment & Contract</h3></div><div class="card-body kv-list">
              ${kv('Employee Code',w.code)}${kv('Trade / Role',w.role)}${kv('Category',w.category)}${kv('Status',w.status)}
              ${kv('Join Date',S.shortDate(w.joinDate))}${kv('Contract Start',S.shortDate(w.contractStart||w.joinDate))}
              ${kv('Contract End',w.contractEnd?S.shortDate(w.contractEnd):'Open / Permanent')}
              ${kv('Assigned Site',db.projects.find(p=>p.id===w.projectId)?.name||'Unassigned')}
              ${kv('Daily Duty Hours',w.dutyHours+' hours')}${kv('Shift',(w.shiftStart||'08:00')+' – '+(w.shiftEnd||'16:00'))}
              ${kv('Break',(w.breakMinutes||0)+' min')}${kv('OT Multiplier',(w.otMultiplier||db.settings.overtimeMultiplier)+'×')}
            </div></div>
            <div class="card"><div class="card-head"><h3 class="card-title">Pay & Identity</h3></div><div class="card-body kv-list">
              ${kv('Pay Basis',w.payBasis)}${kv('Monthly Salary',S.money(w.monthlySalary))}
              ${kv('Hourly Rate',S.money(w.hourlyRate))}${kv('Daily Rate',S.money(w.dailyRate))}
              ${kv('Nationality',w.nationality)}${kv('Phone',w.phone)}${kv('Emergency',w.emergencyPhone)}
              ${kv('ID / Visa',w.idNumber)}${kv('Passport',w.passportNumber)}
              ${kv('Bank',w.bankName)}${kv('IBAN / Account',w.iban)}
              ${kv('Annual Leave Balance',S.leaveBalance(w.id,'annual')+' days')}${kv('Medical Leave Balance',S.leaveBalance(w.id,'medical')+' days')}
            </div></div>
          </div>
        </div>
        <div data-pp="att" style="display:none">
          <div class="grid g5" style="margin-bottom:14px">
            ${statMini('Present',st.presentDays,'green')}${statMini('Half Days',st.halfDays,'amber')}
            ${statMini('Absent',st.absentDays,'red')}${statMini('Leave',st.leaveDays,'purple')}
            ${statMini('OT Hours',S.round2(st.otHours)+' h','blue')}
          </div>
          <div class="table-wrap"><table class="tbl compact"><thead><tr><th>Date</th><th>Status</th><th>In</th><th>Out</th><th>Worked</th><th>OT</th><th>Late</th><th>Site</th></tr></thead><tbody>
            ${S.datesInMonth(ym).filter(d=>d<=to&&S.workerActiveOn(w,d)).map(d=>{
              const e=S.entry(d,w.id),c=S.calcEntry(e,w);
              return `<tr><td>${S.shortDate(d)}</td><td>${UI.statusBadge(e?.status,e?.leaveType)}</td>
                <td>${e?.inTime||'—'}</td><td>${e?.outTime||'—'}</td><td class="num">${S.round2(c.workedHours)}h</td>
                <td class="num ${c.otHours?'pos':''}">${S.round2(c.otHours)}h</td><td>${c.lateMinutes?c.lateMinutes+'m':'—'}</td>
                <td>${S.esc(db.projects.find(p=>p.id===(e?.projectId||w.projectId))?.code||'—')}</td></tr>`;
            }).join('')}
          </tbody></table></div>
        </div>
        <div data-pp="leave" style="display:none">${leaves.length?`<div class="table-wrap"><table class="tbl"><thead><tr><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Status</th><th>Reason</th></tr></thead><tbody>
          ${leaves.map(l=>{const t=S.leaveType(l.type);return `<tr><td><span class="badge" style="color:${t?.color||''}">${S.esc(t?.name||l.type)}</span></td><td>${S.shortDate(l.from)}</td><td>${S.shortDate(l.to)}</td><td>${l.days}</td><td><span class="badge ${l.status==='Approved'?'green':l.status==='Rejected'?'red':'amber'}">${l.status}</span></td><td>${S.esc(l.reason||'—')}</td></tr>`;}).join('')}
        </tbody></table></div>`:UI.empty('shield','No leave records')}</div>
        <div data-pp="pay" style="display:none"><div class="table-wrap"><table class="tbl"><thead><tr><th>Month</th><th>Basis</th><th>Present</th><th>Worked</th><th>OT Hrs</th><th>OT Pay</th><th>Gross</th><th>Deductions</th><th>Net Pay</th></tr></thead><tbody>
          ${months.map(x=>`<tr><td class="b">${S.monthLabel(x.m)}</td><td>${x.r.payBasis}</td><td>${x.r.presentDays}</td><td>${S.round2(x.r.workedHours)}h</td><td>${S.round2(x.r.otHours)}h</td><td class="money">${S.money(x.r.otAmount)}</td><td class="money">${S.money(x.r.gross)}</td><td class="money neg">-${S.money(x.r.totalDeductions)}</td><td class="money pos">${S.money(x.r.net)}</td></tr>`).join('')}
        </tbody></table></div></div>`,
      footer:'<button class="btn" data-close="1">Close</button>',
      onOpen:(box,close)=>{
        box.querySelectorAll('#pTabs .tab').forEach(t=>t.onclick=()=>{
          box.querySelectorAll('#pTabs .tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');
          box.querySelectorAll('[data-pp]').forEach(p=>p.style.display=p.dataset.pp===t.dataset.t?'block':'none');
        });
        box.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{
          const act=b.dataset.act,wid=b.dataset.p;
          if(act==='edit'){close();setTimeout(()=>form(S.worker(wid),()=>App.refresh()),280);}
          if(act==='payslip'){close();setTimeout(()=>ViewPayroll.payslipSheet(wid,S.curMonth()),280);}
          if(act==='gratuity'){close();setTimeout(()=>ViewPayroll.gratuitySheet(wid),280);}
          if(act==='pdf')PDF.workerHistory(S.worker(wid),ym+'-01',S.today());
          if(act==='xls')XLS.workerExcel(S.worker(wid),ym+'-01',S.today());
        });
      }
    });
  }
  function kv(k,v){return `<div class="kv"><span class="k">${S.esc(k)}</span><span class="v">${S.esc(v==null||v===''?'—':v)}</span></div>`;}
  function statMini(l,v,c){return `<div class="kpi" style="--kpi-bg:var(--${c}-soft);--kpi-fg:var(--${c})"><div><div class="kpi-label">${l}</div><div class="kpi-val">${v}</div></div></div>`;}

  function del(id){
    const w=S.worker(id);if(!w)return;
    UI.confirm('Delete Worker','Permanently delete '+w.name+' ('+w.code+') and all their attendance entries? This cannot be undone unless you restore a backup.',()=>{
      const db=S.get();db.workers=db.workers.filter(x=>x.id!==id);
      Object.keys(db.attendance).forEach(d=>{delete db.attendance[d].entries[id];});
      db.projects.forEach(p=>p.workerIds=(p.workerIds||[]).filter(x=>x!==id));
      db.leaveRequests=db.leaveRequests.filter(l=>l.workerId!==id);
      S.log('Deleted worker '+w.name,'worker');S.save();UI.toast('Worker deleted');App.refresh();
    },'Delete Worker');
  }
  return {render,form,profile,del};
})();
