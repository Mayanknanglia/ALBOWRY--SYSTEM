/* ==========================================================================
   Attendance — Per-day manual register, month matrix, calendar & OT register
   ========================================================================== */
window.ViewAttendance = (function(){
  let state={tab:'daily',date:S.today(),month:S.curMonth(),project:'',category:'',q:'',otFrom:S.curMonth()+'-01',otTo:S.today()};

  function render(root){
    root.innerHTML=`
      <div class="page-head">
        <div><h1 class="page-title">Attendance & Time Tracking</h1>
          <p class="page-desc">A separate, proper daily form for every day · manual entry, in/out times, automatic duty-hours & overtime computation.</p></div>
        <div class="head-actions">
          <button class="btn" data-action="pdf-daily">${UI.icon('file')} Daily Form PDF</button>
          <button class="btn" data-action="xls-daily">${UI.icon('sheet')} Daily Excel</button>
          <button class="btn" data-action="att-month-pdf">${UI.icon('download')} Month PDF</button>
          <button class="btn primary" data-action="goto-today">${UI.icon('calendar')} Today's Register</button>
        </div>
      </div>
      <div class="tabs" id="attTabs">
        <button class="tab ${state.tab==='daily'?'active':''}" data-t="daily">Daily Register (Per-Day Form)</button>
        <button class="tab ${state.tab==='matrix'?'active':''}" data-t="matrix">Monthly Matrix</button>
        <button class="tab ${state.tab==='calendar'?'active':''}" data-t="calendar">Calendar View</button>
        <button class="tab ${state.tab==='ot'?'active':''}" data-t="ot">Overtime Register</button>
      </div>
      <div id="attBody"></div>`;
    root.querySelectorAll('#attTabs .tab').forEach(t=>t.onclick=()=>{state.tab=t.dataset.t;render(root);});
    const body=root.querySelector('#attBody');
    if(state.tab==='daily')daily(body);
    else if(state.tab==='matrix')matrix(body);
    else if(state.tab==='calendar')calendar(body);
    else otRegister(body);
  }

  /* ---------------- DAILY REGISTER ---------------- */
  function daily(root){
    const db=S.get(),d=state.date;
    const rec=S.day(d,false)||{entries:{},note:'',locked:false};
    let workers=db.workers.filter(w=>S.workerActiveOn(w,d));
    if(state.project)workers=workers.filter(w=>w.projectId===state.project||rec.entries[w.id]?.projectId===state.project);
    if(state.category)workers=workers.filter(w=>w.category===state.category);
    if(state.q){const q=state.q.toLowerCase();workers=workers.filter(w=>[w.name,w.code,w.role].some(x=>String(x||'').toLowerCase().includes(q)));}

    let counts={Present:0,Absent:0,'Half Day':0,Leave:0,Holiday:0,Off:0,Unmarked:0};
    let totWorked=0,totOT=0,totLate=0,otAmount=0;
    db.workers.forEach(w=>{
      if(!S.workerActiveOn(w,d))return;
      const e=rec.entries[w.id],c=S.calcEntry(e,w);
      counts[e?.status||'Unmarked']=(counts[e?.status||'Unmarked']||0)+1;
      totWorked+=c.workedHours;totOT+=c.otHours;totLate+=c.lateMinutes;otAmount+=c.otAmount;
    });
    const hol=S.holidayOn(d),wknd=S.isWeekend(d);

    root.innerHTML=`
      <div class="card" style="margin-bottom:14px">
        <div class="card-head" style="flex-wrap:wrap;gap:10px">
          <div class="row" style="gap:6px">
            <button class="btn sm icon" id="dPrev" title="Previous day">${UI.icon('chevronLeft')}</button>
            <input type="date" id="dDate" value="${d}" style="width:155px;font-weight:700">
            <button class="btn sm icon" id="dNext" title="Next day">${UI.icon('chevronRight')}</button>
            <div><div style="font-weight:800;font-size:14px">${S.niceDate(d)}</div>
              <div class="tiny muted">${hol?'🎉 '+S.esc(hol.name):wknd?'Weekend / Off Day':'Working Day'} · ${Object.keys(rec.entries).length} entries saved</div></div>
            <button class="btn sm" id="dToday">Today</button>
          </div>
          <div class="row" style="gap:6px">
            <span class="badge green">P ${counts.Present||0}</span>
            <span class="badge red">A ${counts.Absent||0}</span>
            <span class="badge amber">HD ${counts['Half Day']||0}</span>
            <span class="badge purple">L ${counts.Leave||0}</span>
            <span class="badge">Unmarked ${counts.Unmarked||0}</span>
            <span class="badge blue">OT ${S.round2(totOT)}h</span>
            <button class="btn sm" id="dLock">${rec.locked?UI.icon('lock')+' Unlock Day':UI.icon('eye')+' Lock Day'}</button>
          </div>
        </div>
        <div class="card-body" style="padding:10px 16px">
          <div class="row" style="gap:8px">
            <b class="small">Bulk Actions:</b>
            <button class="btn sm" data-bulk="present">${UI.icon('check')} Mark All Present</button>
            <button class="btn sm" data-bulk="dutytimes">Fill Shift Times</button>
            <button class="btn sm" data-bulk="copyPrev">Copy Previous Day</button>
            <button class="btn sm" data-bulk="absent">Mark All Absent</button>
            <button class="btn sm danger" data-bulk="clear">Clear Day</button>
            <span class="spacer"></span>
            <div class="search-box" style="min-width:160px">${UI.icon('search')}<input type="text" id="atQ" placeholder="Find worker…" value="${S.esc(state.q)}"></div>
            <select id="atProj" style="width:auto">${UI.selectOptions(db.projects.map(p=>({value:p.id,label:p.name})),state.project,'All sites')}</select>
            <select id="atCat" style="width:auto">${UI.selectOptions(['Permanent','Temporary / Project','Contract'],state.category,'All types')}</select>
          </div>
          <div class="field" style="margin-top:10px"><label>Daily Form Remarks / Site Notes</label>
            <input type="text" id="dayNote" value="${S.esc(rec.note||'')}" placeholder="e.g. ADNEC installation day, overtime approved by site supervisor…"></div>
        </div>
      </div>

      <div class="table-wrap">
        <table class="tbl compact" id="attTbl">
          <thead><tr>
            <th>Worker</th><th>Type</th><th>Site / Project</th><th>Status</th>
            <th>In Time</th><th>Out Time</th><th>Break</th><th>Duty Hrs</th>
            <th>Worked</th><th>OT Hrs</th><th>OT Amt</th><th>Late</th><th>Remarks</th>
          </tr></thead>
          <tbody>
          ${workers.map(w=>{
            const e=rec.entries[w.id]||{status:'',inTime:'',outTime:'',breakMinutes:0,dutyHours:w.dutyHours||8,projectId:w.projectId,note:''};
            const c=S.calcEntry(e,w);
            return `<tr data-wid="${w.id}">
              <td><div class="cell-name">${UI.avatar(w,24)}<div><div>${S.esc(w.name)}</div><div class="tiny muted">${S.esc(w.code)} · ${S.esc(w.role)}</div></div></div></td>
              <td>${w.category==='Permanent'?'<span class="badge blue">Perm</span>':w.category==='Contract'?'<span class="badge purple">Cont</span>':'<span class="badge amber">Temp</span>'}</td>
              <td><select class="cell-in" data-k="projectId" style="min-width:110px">${UI.selectOptions(db.projects.map(p=>({value:p.id,label:p.code+' · '+p.name.slice(0,18)})),e.projectId||w.projectId||'','' )}</select></td>
              <td><select class="cell-in" data-k="status" style="min-width:115px;font-weight:650">${UI.selectOptions(S.STATUSES,e.status||'','— Not marked —')}</select>
                  ${e.status==='Leave'?'<select class="cell-in" data-k="leaveType" style="margin-top:3px;min-width:115px">'+UI.selectOptions(db.settings.leaveTypes.map(t=>({value:t.id,label:t.name})),e.leaveType||'annual')+'</select>':''}</td>
              <td><input type="time" class="cell-in" data-k="inTime" value="${S.esc(e.inTime||'')}" style="width:88px"></td>
              <td><input type="time" class="cell-in" data-k="outTime" value="${S.esc(e.outTime||'')}" style="width:88px"></td>
              <td><input type="number" class="cell-in" data-k="breakMinutes" value="${S.esc(e.breakMinutes||0)}" min="0" style="width:52px"></td>
              <td><input type="number" class="cell-in" data-k="dutyHours" value="${S.esc(e.dutyHours||w.dutyHours||8)}" step="0.25" min="0" style="width:58px"></td>
              <td class="num calc-worked" style="font-weight:700">${S.round2(c.workedHours)}h</td>
              <td class="num calc-ot ${c.otHours>0?'pos b':''}">${S.round2(c.otHours)}h</td>
              <td class="num calc-otamt ${c.otAmount>0?'pos':''}">${c.otAmount?S.money(c.otAmount):'—'}</td>
              <td class="small ${c.lateMinutes>0?'neg':''} calc-late">${c.lateMinutes?c.lateMinutes+'m':'—'}</td>
              <td><input type="text" class="cell-in" data-k="note" value="${S.esc(e.note||'')}" placeholder="Note…" style="min-width:110px"></td>
            </tr>`;
          }).join('')}
          </tbody>
          <tfoot><tr>
            <td colspan="8">DAILY SUMMARY · ${workers.length} workers</td>
            <td class="num" id="sumWorked">${S.round2(totWorked)}h</td>
            <td class="num pos" id="sumOT">${S.round2(totOT)}h</td>
            <td class="num pos" id="sumOTAmt">${S.money(otAmount)}</td>
            <td colspan="2">${totLate} min late</td>
          </tr></tfoot>
        </table>
        ${workers.length===0?UI.empty('calendar','No active workers on this date','Workers are included based on their join and contract dates'):''}
      </div>
      <div class="row" style="margin-top:14px;justify-content:space-between">
        <span class="small muted">All entries auto-save locally · OT = Worked Hours − Duty Hours · Auto-calculated from In / Out / Break</span>
        <div class="row"><button class="btn sm" id="dPrint">${UI.icon('print')} Print Daily Form</button>
          <button class="btn sm" id="dPdf">${UI.icon('file')} Download Daily PDF</button></div>
      </div>`;

    const saveCell=(tr)=>{
      const wid=tr.dataset.wid,w=S.worker(wid);if(!w)return;
      const patch={};
      tr.querySelectorAll('.cell-in').forEach(inp=>{patch[inp.dataset.k]=inp.value;});
      patch.breakMinutes=S.num(patch.breakMinutes);patch.dutyHours=S.num(patch.dutyHours,S.get().settings.defaultDutyHours);
      if(patch.status==='Leave'&&!patch.leaveType)patch.leaveType='annual';
      S.setEntry(d,wid,patch);
      const e=S.entry(d,wid),c=S.calcEntry(e,w);
      tr.querySelector('.calc-worked').textContent=S.round2(c.workedHours)+'h';
      const ot=tr.querySelector('.calc-ot');ot.textContent=S.round2(c.otHours)+'h';ot.className='num calc-ot '+(c.otHours>0?'pos b':'');
      const ota=tr.querySelector('.calc-otamt');ota.textContent=c.otAmount?S.money(c.otAmount):'—';
      const lt=tr.querySelector('.calc-late');lt.textContent=c.lateMinutes?c.lateMinutes+'m':'—';
      recalcFooter(root);
      S.save();
    };
    root.querySelectorAll('#attTbl tbody tr').forEach(tr=>{
      tr.querySelectorAll('.cell-in').forEach(inp=>{inp.onchange=()=>saveCell(tr);});
    });
    const recalcFooter=(r)=>{
      let tw=0,to=0,ta=0;
      r.querySelectorAll('#attTbl tbody tr').forEach(tr=>{
        const w=S.worker(tr.dataset.wid),c=S.calcEntry(S.entry(d,tr.dataset.wid),w);
        tw+=c.workedHours;to+=c.otHours;ta+=c.otAmount;
      });
      r.querySelector('#sumWorked').textContent=S.round2(tw)+'h';
      r.querySelector('#sumOT').textContent=S.round2(to)+'h';
      r.querySelector('#sumOTAmt').textContent=S.money(ta);
    };

    root.querySelector('#dPrev').onclick=()=>{state.date=addDays(d,-1);render(document.getElementById('viewRoot'));};
    root.querySelector('#dNext').onclick=()=>{state.date=addDays(d,1);render(document.getElementById('viewRoot'));};
    root.querySelector('#dDate').onchange=e=>{if(e.target.value){state.date=e.target.value;render(document.getElementById('viewRoot'));}};
    root.querySelector('#dToday').onclick=()=>{state.date=S.today();render(document.getElementById('viewRoot'));};
    root.querySelector('#dayNote').onchange=e=>{S.day(d,true).note=e.target.value;S.log('Updated daily remarks for '+d,'attendance');S.save();};
    root.querySelector('#dLock').onclick=()=>{const r=S.day(d,true);r.locked=!r.locked;S.save();UI.toast(r.locked?'Day locked':'Day unlocked');render(document.getElementById('viewRoot'));};
    const q=root.querySelector('#atQ');q.oninput=e=>{state.q=e.target.value;const pos=e.target.selectionStart;clearTimeout(q._t);q._t=setTimeout(()=>{daily(root);const n=document.getElementById('atQ');if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch(_){}}},140);};
    root.querySelector('#atProj').onchange=e=>{state.project=e.target.value;daily(root);};
    root.querySelector('#atCat').onchange=e=>{state.category=e.target.value;daily(root);};
    root.querySelectorAll('[data-bulk]').forEach(b=>b.onclick=()=>bulk(b.dataset.bulk,d));
    root.querySelector('#dPdf').onclick=()=>PDF.dailySheet(d);
    root.querySelector('#dPrint').onclick=()=>printDailyForm(d);
  }
  function addDays(ds,n){const dt=S.parseISO(ds);dt.setDate(dt.getDate()+n);return S.iso(dt);}
  function bulk(action,d){
    const db=S.get(),r=S.day(d,true),ws=db.workers.filter(w=>S.workerActiveOn(w,d));
    if(r.locked){UI.toast('Day is locked — unlock first','warn');return;}
    if(action==='present')ws.forEach(w=>S.setEntry(d,w.id,{status:'Present',leaveType:'',inTime:w.shiftStart||'08:00',outTime:w.shiftEnd||'16:00'}));
    if(action==='absent')ws.forEach(w=>S.setEntry(d,w.id,{status:'Absent',leaveType:'',inTime:'',outTime:''}));
    if(action==='dutytimes')ws.forEach(w=>{const e=S.entry(d,w.id);if(e.status==='Present'||!e.status)S.setEntry(d,w.id,{status:'Present',inTime:w.shiftStart||'08:00',outTime:w.shiftEnd||'16:00',dutyHours:w.dutyHours||8});});
    if(action==='copyPrev'){
      const prev=S.day(addDays(d,-1),false);if(!prev){UI.toast('No entries on previous day','warn');return;}
      ws.forEach(w=>{const pe=prev.entries[w.id];if(pe)S.setEntry(d,w.id,{status:pe.status,leaveType:pe.leaveType,inTime:pe.inTime,outTime:pe.outTime,breakMinutes:pe.breakMinutes,dutyHours:pe.dutyHours,projectId:pe.projectId,note:pe.note});});
    }
    if(action==='clear'){
      UI.confirm('Clear Daily Register','Remove all attendance entries for '+S.niceDate(d)+'?',()=>{r.entries={};r.note='';S.log('Cleared attendance for '+d,'attendance');S.save();UI.toast('Day cleared');render(document.getElementById('viewRoot'));},'Clear Day');return;
    }
    S.log('Bulk action "'+action+'" on '+d,'attendance');S.save();UI.toast('Applied to '+ws.length+' workers');render(document.getElementById('viewRoot'));
  }

  /* ---------------- MONTH MATRIX ---------------- */
  function matrix(root){
    const ym=state.month,days=S.daysInMonth(ym),db=S.get();
    const ws=db.workers.filter(w=>w.status!=='Inactive');
    const codeOf=e=>{
      if(!e||!e.status)return '';
      return {'Present':'P','Absent':'A','Half Day':'HD','Holiday':'H','Off':'O','On Duty':'OD','Work From Site':'WFS'}[e.status]||(e.status==='Leave'?(S.leaveType(e.leaveType)?.code||'L').slice(0,3):'');
    };
    const cellClass=e=>{
      if(!e||!e.status)return '';
      return {'Present':'cb-green','Absent':'cb-red','Half Day':'cb-amber','Leave':'cb-purple','Holiday':'cb-blue','Off':'cb-gray','On Duty':'cb-teal','Work From Site':'cb-blue'}[e.status]||'';
    };
    root.innerHTML=`
      <div class="card">
        <div class="card-head" style="flex-wrap:wrap">
          <div class="row"><button class="btn sm icon" id="mPrev">${UI.icon('chevronLeft')}</button>
            <input type="month" id="mSel" value="${ym}" style="width:160px;font-weight:700">
            <button class="btn sm icon" id="mNext">${UI.icon('chevronRight')}</button>
            <b>${S.monthLabel(ym)}</b></div>
          <div class="row"><span class="tiny muted">P Present · A Absent · HD Half Day · L Leave · H Holiday · O Off · OT Overtime</span>
            <button class="btn sm" data-action="att-month-pdf">${UI.icon('file')} PDF</button>
            <button class="btn sm" data-action="att-month-xls">${UI.icon('sheet')} Excel</button></div>
        </div>
        <div class="table-wrap" style="border:0;border-radius:0">
          <table class="tbl compact"><thead><tr>
            <th style="min-width:155px;position:sticky;left:0;z-index:3;background:var(--surface-2)">Worker</th>
            ${Array.from({length:days},(_,i)=>`<th class="center" style="min-width:26px;padding:6px 2px">${i+1}</th>`).join('')}
            <th class="center">P</th><th class="center">HD</th><th class="center">A</th><th class="center">L</th><th class="center">Hrs</th><th class="center">OT</th>
          </tr></thead><tbody>
          ${ws.map(w=>{
            const st=S.attendanceStats(w.id,ym);
            return `<tr><td style="position:sticky;left:0;background:var(--surface);z-index:1"><div class="cell-name">${UI.avatar(w,22)}<div><div>${S.esc(w.name)}</div><div class="tiny muted">${S.esc(w.code)} · ${w.category==='Permanent'?'Perm':'Temp/Cont'}</div></div></div></td>
              ${Array.from({length:days},(_,i)=>{
                const dt=ym+'-'+S.pad(i+1),e=S.entry(dt,w.id);
                return `<td class="center" style="padding:2px;cursor:pointer" data-goto="${dt}" title="${S.shortDate(dt)}: ${e?.status||'Not marked'}">
                  <span class="cb ${cellClass(e)}">${codeOf(e)||'·'}</span>${e&&S.calcEntry(e,w).otHours>0?'<i class="ot-dot"></i>':''}</td>`;
              }).join('')}
              <td class="center b pos">${st.presentDays}</td><td class="center">${st.halfDays}</td>
              <td class="center neg">${st.absentDays}</td><td class="center" style="color:var(--purple)">${st.leaveDays}</td>
              <td class="center num">${S.round2(st.workedHours)}h</td><td class="center num pos b">${S.round2(st.otHours)}h</td>
            </tr>`;
          }).join('')}
          </tbody></table>
        </div>
      </div>
      <style>
        .cb{display:inline-block;min-width:21px;padding:1px 2px;border-radius:4px;font-size:9.5px;font-weight:750;text-align:center}
        .cb-green{background:var(--green-soft);color:var(--green)}
        .cb-red{background:var(--red-soft);color:var(--red)}
        .cb-amber{background:var(--amber-soft);color:var(--amber)}
        .cb-purple{background:var(--purple-soft);color:var(--purple)}
        .cb-blue{background:var(--accent-soft);color:var(--accent)}
        .cb-teal{background:var(--teal-soft);color:var(--teal)}
        .cb-gray{background:var(--surface-3);color:var(--text-3)}
        .ot-dot{display:inline-block;width:4px;height:4px;border-radius:50%;background:var(--amber);vertical-align:top;margin-left:1px}
      </style>`;
    root.querySelector('#mPrev').onclick=()=>{state.month=S.shiftMonth(ym,-1);render(document.getElementById('viewRoot'));};
    root.querySelector('#mNext').onclick=()=>{state.month=S.shiftMonth(ym,1);render(document.getElementById('viewRoot'));};
    root.querySelector('#mSel').onchange=e=>{state.month=e.target.value;render(document.getElementById('viewRoot'));};
    root.querySelectorAll('[data-goto]').forEach(td=>td.onclick=()=>{state.date=td.dataset.goto;state.tab='daily';render(document.getElementById('viewRoot'));});
  }

  /* ---------------- CALENDAR VIEW ---------------- */
  function calendar(root){
    const ym=state.month,[y,m]=ym.split('-').map(Number);
    const first=new Date(y,m-1,1),startDow=(first.getDay()-S.get().settings.weekStart+7)%7;
    const start=new Date(y,m-1,1-startDow),total=42;
    const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    let html='<div class="grid g2" style="align-items:start"><div class="card"><div class="card-head"><div class="row">'+
      `<button class="btn sm icon" id="cPrev">${UI.icon('chevronLeft')}</button><b>${S.monthLabel(ym)}</b><button class="btn sm icon" id="cNext">${UI.icon('chevronRight')}</button></div>`+
      '<span class="small muted">Click a day to open its register</span></div><div class="card-body"><div class="cal-grid">'+
      days.map(d=>'<div class="cal-dow">'+d+'</div>').join('');
    for(let i=0;i<total;i++){
      const dt=new Date(start);dt.setDate(start.getDate()+i);const ds=S.iso(dt),inM=dt.getMonth()===m-1;
      const rec=S.day(ds,false),cnt={p:0,a:0,l:0,ot:0};
      if(rec)Object.keys(rec.entries).forEach(wid=>{
        const e=rec.entries[wid],c=S.calcEntry(e,S.worker(wid));
        if(e.status==='Present'||e.status==='On Duty')cnt.p++;
        else if(e.status==='Absent')cnt.a++;
        else if(e.status==='Leave')cnt.l++;
        if(c.otHours>0)cnt.ot++;
      });
      html+=`<div class="cal-cell ${inM?'':'other'} ${ds===S.today()?'today':''}" data-cal="${ds}">
        <div class="cd-num">${dt.getDate()}</div>
        <div class="cd-count">${inM&&rec?Object.keys(rec.entries).length+' marked':'—'}</div>
        <div class="cal-dots">${cnt.p?'<span class="cal-dot" style="background:var(--green)"></span>':''}
          ${cnt.a?'<span class="cal-dot" style="background:var(--red)"></span>':''}
          ${cnt.l?'<span class="cal-dot" style="background:var(--purple)"></span>':''}
          ${cnt.ot?'<span class="cal-dot" style="background:var(--amber)"></span>':''}</div></div>`;
    }
    html+='</div><div class="row small muted" style="margin-top:12px;gap:12px"><span><i class="dot-sm" style="background:var(--green)"></i> Present</span>'+
      '<span><i class="dot-sm" style="background:var(--red)"></i> Absent</span><span><i class="dot-sm" style="background:var(--purple)"></i> Leave</span>'+
      '<span><i class="dot-sm" style="background:var(--amber)"></i> Overtime</span></div></div></div>';
    // Month summary side
    const rows=S.get().workers.filter(w=>w.status!=='Inactive').map(w=>({w,st:S.attendanceStats(w.id,ym)}));
    html+=`<div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('chart')} ${S.monthLabel(ym)} Totals</h3></div><div class="card-body">
      <div class="grid g2" style="margin-bottom:14px">
        ${mini('Total Worked',S.round2(rows.reduce((a,r)=>a+r.st.workedHours,0))+' h','var(--accent)')}
        ${mini('Total Overtime',S.round2(rows.reduce((a,r)=>a+r.st.otHours,0))+' h','var(--amber)')}
        ${mini('Present Days',rows.reduce((a,r)=>a+r.st.presentDays,0),'var(--green)')}
        ${mini('Absent Days',rows.reduce((a,r)=>a+r.st.absentDays,0),'var(--red)')}
      </div>
      <div class="table-wrap"><table class="tbl compact"><thead><tr><th>Worker</th><th>P</th><th>HD</th><th>A</th><th>L</th><th>OT</th></tr></thead><tbody>
      ${rows.map(r=>`<tr><td class="b">${S.esc(r.w.name)}</td><td class="pos">${r.st.presentDays}</td><td>${r.st.halfDays}</td><td class="neg">${r.st.absentDays}</td><td style="color:var(--purple)">${r.st.leaveDays}</td><td class="num">${S.round2(r.st.otHours)}h</td></tr>`).join('')}
      </tbody></table></div></div></div></div>`;
    root.innerHTML=html;
    root.querySelector('#cPrev').onclick=()=>{state.month=S.shiftMonth(ym,-1);calendar(root);};
    root.querySelector('#cNext').onclick=()=>{state.month=S.shiftMonth(ym,1);calendar(root);};
    root.querySelectorAll('[data-cal]').forEach(c=>c.onclick=()=>{state.date=c.dataset.cal;state.tab='daily';render(document.getElementById('viewRoot'));});
  }
  function mini(l,v,c){return `<div class="kpi" style="--kpi-bg:color-mix(in srgb,${c} 14%,transparent);--kpi-fg:${c}"><div><div class="kpi-label">${l}</div><div class="kpi-val" style="font-size:19px">${v}</div></div></div>`;}

  /* ---------------- OT REGISTER ---------------- */
  function otRegister(root){
    const from=state.otFrom,to=state.otTo,rows=[];
    let cur=S.parseISO(from),end=S.parseISO(to);
    while(cur<=end&&rows.length<20000){
      const dt=S.iso(cur),rec=S.day(dt,false);
      if(rec)Object.keys(rec.entries).forEach(wid=>{
        const w=S.worker(wid),e=rec.entries[wid],c=S.calcEntry(e,w);
        if(c.otHours>0)rows.push({date:dt,worker:w,status:e.status,inTime:e.inTime,outTime:e.outTime,
          duty:c.dutyHours,worked:c.workedHours,ot:c.otHours,rate:c.otRate,amount:c.otAmount,note:e.note||'',project:e.projectId||w.projectId});
      });
      cur.setDate(cur.getDate()+1);
    }
    const totH=rows.reduce((a,r)=>a+r.ot,0),totA=rows.reduce((a,r)=>a+r.amount,0);
    root.innerHTML=`
      <div class="card"><div class="card-head" style="flex-wrap:wrap"><div class="row">
        <b>Overtime Register</b><span class="badge amber">${rows.length} entries</span></div>
        <div class="row"><label class="small muted">From</label><input type="date" id="otFrom" value="${from}" style="width:140px">
          <label class="small muted">To</label><input type="date" id="otTo" value="${to}" style="width:140px">
          <button class="btn sm" id="otXls">${UI.icon('sheet')} Excel</button></div></div>
        <div class="card-body" style="padding:0">
          <div class="table-wrap" style="border:0;border-radius:0"><table class="tbl compact"><thead><tr>
            <th>Date</th><th>Worker</th><th>Site</th><th>In</th><th>Out</th><th>Duty</th><th>Worked</th><th>OT Hours</th><th>OT Rate</th><th>OT Amount</th><th>Remarks</th>
          </tr></thead><tbody>
          ${rows.map(r=>`<tr><td class="nowrap">${S.shortDate(r.date)}</td>
            <td><div class="cell-name">${UI.avatar(r.worker,22)}<div>${S.esc(r.worker.name)}<div class="tiny muted">${S.esc(r.worker.code)}</div></div></div></td>
            <td>${S.esc(S.get().projects.find(p=>p.id===r.project)?.code||'—')}</td>
            <td>${r.inTime||'—'}</td><td>${r.outTime||'—'}</td><td>${S.round2(r.duty)}h</td><td>${S.round2(r.worked)}h</td>
            <td class="b pos">${S.round2(r.ot)}h</td><td class="money">${S.money(r.rate)}/h</td><td class="money pos b">${S.money(r.amount)}</td><td>${S.esc(r.note)}</td></tr>`).join('')}
          </tbody><tfoot><tr><td colspan="7">TOTAL OVERTIME · ${rows.length} entries</td><td>${S.round2(totH)}h</td><td></td><td class="money pos">${S.money(totA)}</td><td></td></tr></tfoot></table></div>
          ${rows.length===0?UI.empty('clock','No overtime recorded','Overtime appears automatically when worked hours exceed a worker\'s daily duty hours'):''}
        </div></div>`;
    root.querySelector('#otFrom').onchange=e=>{state.otFrom=e.target.value;otRegister(root);};
    root.querySelector('#otTo').onchange=e=>{state.otTo=e.target.value;otRegister(root);};
    root.querySelector('#otXls').onclick=()=>{
      const wb=XLSX.utils.book_new();
      const ws=XLSX.utils.json_to_sheet(rows.map(r=>({'Date':r.date,'Code':r.worker.code,'Worker':r.worker.name,'Site':S.get().projects.find(p=>p.id===r.project)?.name||'',
        'In':r.inTime,'Out':r.outTime,'Duty Hrs':r.duty,'Worked Hrs':r.worked,'OT Hours':r.ot,'OT Rate':r.rate,'OT Amount':r.amount,'Remarks':r.note})));
      XLSX.utils.book_append_sheet(wb,ws,'OT Register');XLSX.writeFile(wb,'OT_Register_'+from+'_to_'+to+'.xlsx');
    };
  }

  /* ---------------- Printable daily form (HTML) ---------------- */
  function printDailyForm(date){
    const rec=S.day(date)||{entries:{},note:''},ws=S.get().workers.filter(w=>S.workerActiveOn(w,date));
    let present=0,absent=0,leave=0,half=0,totOt=0,totHrs=0;
    const rows=ws.map((w,i)=>{
      const e=rec.entries[w.id],c=S.calcEntry(e,w),st=e?.status||'';
      if(st==='Present'||st==='On Duty')present++;else if(st==='Absent'||!st)absent++;else if(st==='Leave')leave++;else if(st==='Half Day')half++;
      totOt+=c.otHours;totHrs+=c.workedHours;
      return `<tr><td>${i+1}</td><td>${S.esc(w.code)}</td><td>${S.esc(w.name)}</td><td>${S.esc(w.role)}</td>
        <td>${st}</td><td>${e?.inTime||'—'}</td><td>${e?.outTime||'—'}</td><td>${S.round2(c.dutyHours)}h</td><td>${S.round2(c.workedHours)}h</td><td>${S.round2(c.otHours)}h</td><td>${c.lateMinutes?c.lateMinutes+'m':'—'}</td><td></td></tr>`;
    }).join('');
    UI.sheet({title:'Print Daily Attendance Form · '+S.niceDate(date),size:'wide',
      body:`<div class="payslip-preview" style="padding:0">
        <div class="ps-head"><img src="assets/letterhead-header.png"></div>
        <div class="ps-title"><h2>Daily Attendance Sheet</h2><p>${S.niceDate(date)} · Al Bowry Carpentry L.L.C.SP</p></div>
        <table class="ps-table" style="width:calc(100% - 52px)"><thead><tr><th>#</th><th>Code</th><th>Worker Name</th><th>Trade</th><th>Status</th><th>In</th><th>Out</th><th>Duty</th><th>Worked</th><th>OT</th><th>Late</th><th>Sign</th></tr></thead><tbody>${rows}</tbody></table>
        <div class="ps-words"><b>Summary:</b> Present ${present} · Absent ${absent} · Leave ${leave} · Half Day ${half} · Total Worked ${S.round2(totHrs)}h · Total OT ${S.round2(totOt)}h<br><b>Remarks:</b> ${S.esc(rec.note||'')}</div>
        <div class="ps-sign"><div>Supervisor Signature</div><div>HR / Admin</div><div>Authorized Signatory</div></div>
        <div class="ps-foot"><img src="assets/letterhead-footer.png"></div>
      </div>`,
      footer:'<button class="btn" data-close="1">Close</button><button class="btn primary" id="doPrint">'+UI.icon('print')+' Print / Save as PDF</button>',
      onOpen:(box)=>{box.querySelector('#doPrint').onclick=()=>window.print();}
    });
  }
  return {render,state,printDailyForm};
})();
