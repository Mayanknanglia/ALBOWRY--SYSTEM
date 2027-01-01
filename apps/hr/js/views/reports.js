/* ==========================================================================
   Reports & Analytics — Every report in PDF & Excel + per-worker full data
   ========================================================================== */
window.ViewReports = (function(){
  let state={from:S.curMonth()+'-01',to:S.today(),month:S.curMonth(),q:''};

  function render(root){
    const db=S.get(),ym=state.month;
    const rows=db.workers.map(w=>{
      const st=S.attendanceStats(w.id,ym),r=S.calcPayrollRow(w,ym,db.payroll[ym]?.rows?.[w.id]);
      return {w,st,r};
    }).filter(x=>!state.q||[x.w.name,x.w.code,x.w.role].some(v=>String(v||'').toLowerCase().includes(state.q.toLowerCase())));
    const tot=S.totals(rows.map(x=>x.r));

    root.innerHTML=`
      <div class="page-head">
        <div><h1 class="page-title">Reports & Analytics</h1>
          <p class="page-desc">Download every attendance, leave, payroll, overtime and worker-history report as professional PDF (with company letterhead) or Excel workbook.</p></div>
        <div class="head-actions">
          <button class="btn primary" data-action="xls-full">${UI.icon('sheet')} Complete Excel Workbook</button>
          <button class="btn" data-action="backup-export">${UI.icon('database')} Full Data Backup</button>
        </div>
      </div>

      <div class="grid g3" style="margin-bottom:16px">
        ${reportCard('Monthly Attendance Register','Complete day-by-day matrix with P / A / HD / Leave codes & totals','calendar','#0b5ed7',
          '<button class="btn xs" data-action="att-month-pdf">PDF</button><button class="btn xs" data-action="att-month-xls">Excel</button>')}
        ${reportCard('Daily Attendance Form','Official per-day signable form with in/out, duty, OT & signatures','clipboard','#16a34a',
          '<button class="btn xs" data-action="pdf-daily">PDF</button><button class="btn xs" data-action="xls-daily">Excel</button>')}
        ${reportCard('Monthly Payroll Register','Earnings, overtime, allowances, deductions & net pay','wallet','#7c4dff',
          '<button class="btn xs" data-action="pdf-payroll">PDF</button><button class="btn xs" data-action="xls-payroll">Excel</button>')}
        ${reportCard('All Payslips (Batch)','One professional letterhead payslip per worker in a single PDF','file','#0d9488',
          '<button class="btn xs" data-action="pdf-payslips">Download PDF</button>')}
        ${reportCard('Leave & Medical Report','All leave applications, paid/unpaid status, certificates & days','shield','#ea8c00',
          '<button class="btn xs" data-action="pdf-leaves">PDF</button><button class="btn xs" data-action="xls-leaves">Excel</button>')}
        ${reportCard('Worker Master Directory','Permanent / temporary / contract master & pay rates','users','#e2498a',
          '<button class="btn xs" data-action="pdf-directory">PDF</button><button class="btn xs" data-action="xls-workers">Excel</button>')}
        ${reportCard('Gratuity / End of Service','EOSB calculator (UAE New/Old, Saudi, Qatar, India, Custom) — letterhead statement PDF & register Excel','award','#b8860b',
          '<button class="btn xs primary" data-action="open-gratuity">Calculator</button><button class="btn xs" data-action="xls-gratuity">Register Excel</button>')}
      </div>

      <div class="card" style="margin-bottom:16px">
        <div class="card-head"><h3 class="card-title">${UI.icon('chart')} Per-Worker Worked / Absent / Overtime & Salary Summary · ${S.monthLabel(ym)}</h3>
          <div class="row"><input type="month" id="rMonth" value="${ym}" style="width:155px">
            <div class="search-box" style="min-width:170px">${UI.icon('search')}<input id="rQ" placeholder="Filter worker…" value="${S.esc(state.q)}"></div>
            <button class="btn sm" id="rXls">${UI.icon('sheet')} Excel</button>
            <button class="btn sm" id="rPdf">${UI.icon('file')} PDF</button></div></div>
        <div class="card-body" style="padding:0"><div class="table-wrap" style="border:0;border-radius:0"><table class="tbl compact"><thead><tr>
          <th>Worker</th><th>Category</th><th class="center">Worked Days</th><th class="center">Half</th><th class="center">Absent / LOP</th>
          <th class="center">Leave</th><th class="center">Worked Hours</th><th class="center">OT Hours</th>
          <th class="right">Gross</th><th class="right">Deductions</th><th class="right">Net Salary</th><th class="right">Individual Reports</th>
        </tr></thead><tbody>
        ${rows.map(x=>`<tr>
          <td><div class="cell-name">${UI.avatar(x.w,24)}<div>${S.esc(x.w.name)}<div class="tiny muted">${S.esc(x.w.code)} · ${S.esc(x.w.role)}</div></div></div></td>
          <td>${UI.categoryBadge(x.w)}</td>
          <td class="center b pos">${x.st.presentDays}</td><td class="center">${x.st.halfDays}</td>
          <td class="center b neg">${x.st.absentDays+x.st.unpaidLeaveDays}</td><td class="center" style="color:var(--purple)">${x.st.leaveDays}</td>
          <td class="center num">${S.round2(x.st.workedHours)}h</td><td class="center num pos">${S.round2(x.st.otHours)}h</td>
          <td class="right money">${S.money(x.r.gross)}</td><td class="right money neg">${x.r.totalDeductions?'-'+S.money(x.r.totalDeductions):'—'}</td>
          <td class="right money pos b">${S.money(x.r.net)}</td>
          <td class="right nowrap"><button class="btn xs" data-hist="${x.w.id}" title="Full day-by-day history PDF + Excel">${UI.icon('clipboard')} History</button>
            <button class="btn xs primary" data-slip="${x.w.id}">${UI.icon('file')} Payslip</button><button class="btn xs" data-grat="${x.w.id}" title="Gratuity / EOSB statement">${UI.icon('award')} Gratuity</button></td>
        </tr>`).join('')}
        </tbody><tfoot><tr><td colspan="5">TOTAL · ${rows.length} workers</td>
          <td class="center">${S.round2(rows.reduce((a,x)=>a+x.st.leaveDays,0))}</td>
          <td class="center num">${S.round2(tot.workedHours)}h</td><td class="center num pos">${S.round2(tot.otHours)}h</td>
          <td class="right money">${S.money(tot.gross)}</td><td class="right money neg">-${S.money(tot.totalDeductions)}</td>
          <td class="right money pos">${S.money(tot.net)}</td><td></td></tr></tfoot></table></div></div></div>

      <div class="grid g2">
        <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('bolt')} Daily Manpower Trend · ${S.monthLabel(ym)}</h3></div><div class="card-body">${barChart(ym)}</div></div>
        <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('file')} Custom Date-Range Worker History</h3></div><div class="card-body">
          <div class="grid g2" style="margin-bottom:12px">
            <div class="field"><label>From Date</label><input type="date" id="hFrom" value="${state.from}"></div>
            <div class="field"><label>To Date</label><input type="date" id="hTo" value="${state.to}"></div>
            <div class="field span2"><label>Select Worker</label><select id="hWorker">${UI.selectOptions(db.workers.map(w=>({value:w.id,label:w.code+' · '+w.name})),'','Choose a worker…')}</select></div>
          </div>
          <div class="row"><button class="btn primary" id="hPdf">${UI.icon('file')} Worker History PDF</button>
            <button class="btn" id="hXls">${UI.icon('sheet')} Worker History Excel</button>
            <button class="btn" id="rangeXls">${UI.icon('download')} Range Attendance Excel</button></div>
          <p class="hint" style="margin-top:10px">Worker History PDF includes full identity, contract details, day-by-day attendance table, worked/absent/leave/OT totals and signature lines on company letterhead.</p>
        </div></div>
      </div>`;
    root.querySelector('#rMonth').onchange=e=>{state.month=e.target.value;render(root);};
    const q=root.querySelector('#rQ');q.oninput=e=>{state.q=e.target.value;const pos=e.target.selectionStart;clearTimeout(q._t);q._t=setTimeout(()=>{render(root);const n=document.getElementById('rQ');if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch(_){}}},140);};
    root.querySelector('#rXls').onclick=()=>XLS.monthPayroll(ym);
    root.querySelector('#rPdf').onclick=()=>PDF.payrollRegister(ym);
    root.querySelectorAll('[data-hist]').forEach(b=>b.onclick=()=>{
      const w=S.worker(b.dataset.hist);PDF.workerHistory(w,ym+'-01',ym+'-'+S.pad(S.daysInMonth(ym)));
    });
    root.querySelectorAll('[data-slip]').forEach(b=>b.onclick=()=>ViewPayroll.payslipSheet(b.dataset.slip,ym));
    root.querySelector('#hFrom').onchange=e=>state.from=e.target.value;
    root.querySelector('#hTo').onchange=e=>state.to=e.target.value;
    root.querySelector('#hPdf').onclick=()=>{const w=S.worker(root.querySelector('#hWorker').value);if(!w)return UI.toast('Select a worker','warn');PDF.workerHistory(w,state.from,state.to);};
    root.querySelector('#hXls').onclick=()=>{const w=S.worker(root.querySelector('#hWorker').value);if(!w)return UI.toast('Select a worker','warn');XLS.workerExcel(w,state.from,state.to);};
    root.querySelector('#rangeXls').onclick=()=>{
      const wb=XLSX.utils.book_new(),rows=XLS.attendanceRows(state.from,state.to);
      XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),'Attendance');XLSX.writeFile(wb,'Attendance_'+state.from+'_to_'+state.to+'.xlsx');
    };
  }
  function reportCard(title,desc,ico,color,actions){
    return `<div class="card"><div class="card-body">
      <div class="row" style="margin-bottom:8px"><span class="mini-ico" style="background:${color};width:34px;height:34px">${UI.icon(ico)}</span>
        <b style="font-size:13px">${title}</b></div>
      <p class="small muted" style="min-height:34px;margin:0 0 12px">${desc}</p>
      <div class="row">${actions}</div></div></div>`;
  }
  function barChart(ym){
    const days=S.daysInMonth(ym),vals=[];
    for(let i=1;i<=days;i++){
      const dt=ym+'-'+S.pad(i),rec=S.day(dt,false);
      let p=0,a=0,l=0,ot=0;
      if(rec)Object.keys(rec.entries).forEach(wid=>{
        const e=rec.entries[wid],c=S.calcEntry(e,S.worker(wid));
        if(e.status==='Present'||e.status==='On Duty'||e.status==='Work From Site')p++;
        else if(e.status==='Absent')a++;else if(e.status==='Leave')l++;
        ot+=c.otHours;
      });
      vals.push({d:i,p,a,l,ot});
    }
    const max=Math.max(1,...vals.map(v=>v.p+v.a+v.l));
    return `<div style="display:flex;align-items:flex-end;gap:3px;height:150px;padding-top:10px">
      ${vals.map(v=>{
        const h=(v.p+v.a+v.l)/max*120,ph=v.p/(v.p+v.a+v.l||1)*h,ah=v.a/(v.p+v.a+v.l||1)*h,lh=h-ph-ah;
        return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px" title="Day ${v.d}: ${v.p} present, ${v.a} absent, ${v.l} leave, ${S.round2(v.ot)}h OT">
          <div style="width:100%;max-width:14px;height:120px;display:flex;flex-direction:column;justify-content:flex-end;border-radius:3px;overflow:hidden">
            ${lh?`<div style="height:${lh}px;background:#7c4dff"></div>`:''}
            ${ah?`<div style="height:${ah}px;background:#e0343c"></div>`:''}
            ${ph?`<div style="height:${ph}px;background:#16a34a"></div>`:''}
          </div><span style="font-size:8px;color:var(--text-3)">${v.d}</span></div>`;
      }).join('')}
    </div><div class="row small muted" style="gap:14px;margin-top:8px"><span><i class="dot-sm" style="background:#16a34a"></i> Present</span>
      <span><i class="dot-sm" style="background:#e0343c"></i> Absent</span><span><i class="dot-sm" style="background:#7c4dff"></i> Leave</span></div>`;
  }
  return {render,state};
})();
