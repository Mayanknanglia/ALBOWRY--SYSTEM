/* ==========================================================================
   Payroll & Payslips — Monthly salary, hourly/daily wage, OT, deductions
   ========================================================================== */
window.ViewPayroll = (function(){
  let state={month:S.curMonth(),q:'',category:'',status:''};

  function render(root){
    const ym=state.month,p=S.payrollMonth(ym,false);
    const rows=S.payrollRows(ym).filter(r=>{
      if(state.q){const q=state.q.toLowerCase();if(![r.name,r.code,r.role].some(x=>String(x||'').toLowerCase().includes(q)))return false;}
      if(state.category&&r.category!==state.category)return false;
      return true;
    });
    const all=S.payrollRows(ym),t=S.totals(all);
    root.innerHTML=`
      <div class="page-head">
        <div><h1 class="page-title">Payroll & Payslips</h1>
          <p class="page-desc">Monthly salary entry, hourly/daily contracts, automatic overtime pay, absence & unpaid-leave deductions, professional letterhead payslips.</p></div>
        <div class="head-actions">
          <button class="btn" data-action="xls-payroll">${UI.icon('sheet')} Payroll Excel</button>
          <button class="btn" data-action="pdf-payroll">${UI.icon('file')} Register PDF</button>
          <button class="btn" data-action="open-gratuity">${UI.icon('award')} Gratuity / EOSB</button>
          <button class="btn" data-action="pdf-payslips">${UI.icon('download')} All Payslips PDF</button>
          <button class="btn primary" id="payApprove">${UI.icon('check')} Approve Month</button>
        </div>
      </div>
      <div class="card" style="margin-bottom:14px"><div class="card-head" style="flex-wrap:wrap">
        <div class="row"><button class="btn sm icon" id="pPrev">${UI.icon('chevronLeft')}</button>
          <input type="month" id="pMonth" value="${ym}" style="width:160px;font-weight:700">
          <button class="btn sm icon" id="pNext">${UI.icon('chevronRight')}</button>
          <span class="badge ${p?.status==='Paid'?'green':p?.status==='Approved'?'blue':'amber'}">${p?.status||'Draft'}</span>
          <span class="small muted">${all.length} workers · ${S.monthLabel(ym)}</span></div>
        <div class="row"><button class="btn sm" id="pRecalc">${UI.icon('refresh')} Recalculate</button>
          <button class="btn sm" id="pMarkPaid">${UI.icon('wallet')} Mark All Paid</button>
          <button class="btn sm" data-action="xls-full">${UI.icon('layers')} Full Workbook</button></div>
      </div></div>
      <div class="grid g5" style="margin-bottom:14px">
        ${kpi('Gross Earnings',S.money(t.gross),'Across '+all.length+' workers','#0b5ed7','wallet')}
        ${kpi('Overtime Pay',S.money(t.otAmount),S.round2(t.otHours)+' OT hours','#ea8c00','clock')}
        ${kpi('Total Deductions',S.money(t.totalDeductions),'Absence, advance, loan, tax…','#e0343c','edit')}
        ${kpi('Net Payable',S.money(t.net),'Across '+all.length+' workers','#16a34a','check')}
        ${kpi('Attendance',S.round2(t.workedHours)+' h',t.presentDays+' present · '+t.absentDays+' absent','#7c4dff','calendar')}
      </div>
      <div class="card"><div class="card-head" style="flex-wrap:wrap"><div class="row" style="gap:8px">
        <div class="search-box">${UI.icon('search')}<input id="pQ" placeholder="Search worker…" value="${S.esc(state.q)}"></div>
        <select id="pCat" style="width:auto">${UI.selectOptions(['Permanent','Temporary / Project','Contract'],state.category,'All categories')}</select>
      </div><span class="small muted">Click ✎ to edit salary, allowances, OT, deductions & payment details</span></div>
      <div class="card-body" style="padding:0"><div class="table-wrap" style="border:0;border-radius:0"><table class="tbl compact"><thead><tr>
        <th>Worker</th><th>Basis</th><th class="center">P / HD / A / L</th><th class="center">Hrs</th><th class="center">OT h</th>
        <th class="right">Basic / Wages</th><th class="right">OT Pay</th><th class="right">Allow+Bonus</th><th class="right">Gross</th>
        <th class="right">Deductions</th><th class="right">Net Pay</th><th class="right">Actions</th>
      </tr></thead><tbody>
      ${rows.map(r=>{
        const w=S.worker(r.workerId);
        return `<tr>
          <td><div class="cell-name">${UI.avatar(w,24)}<div>${S.esc(r.name)}<div class="tiny muted">${S.esc(r.code)} · ${S.esc(r.role)}</div></div></div></td>
          <td>${UI.payBasisBadge(w)}<div class="tiny muted">${r.workingDays} working days</div></td>
          <td class="center small nowrap"><span class="pos b">${r.presentDays}</span> / ${r.halfDays} / <span class="neg">${r.absentDays+r.unpaidLeaveDays}</span> / <span style="color:var(--purple)">${r.leaveDays}</span></td>
          <td class="center num">${S.round2(r.workedHours)}h</td>
          <td class="center num ${r.otHours?'pos b':''}">${S.round2(r.otHours)}h</td>
          <td class="right money">${S.money(r.basic)}</td>
          <td class="right money pos">${r.otAmount?S.money(r.otAmount):'—'}</td>
          <td class="right money">${r.allowancesTotal+r.bonus?(S.money(r.allowancesTotal+r.bonus)):'—'}</td>
          <td class="right money b">${S.money(r.gross)}</td>
          <td class="right money neg">${r.totalDeductions?'-'+S.money(r.totalDeductions):'—'}</td>
          <td class="right money pos b" style="font-size:13px">${S.money(r.net)}</td>
          <td class="right nowrap">
            <button class="btn xs" data-pay-edit="${r.workerId}" title="Edit payroll components">${UI.icon('edit')}</button>
            <button class="btn xs primary" data-pay-slip="${r.workerId}" title="View / Download Payslip">${UI.icon('file')}</button>
          </td></tr>`;
      }).join('')}
      </tbody><tfoot><tr>
        <td colspan="5">TOTAL · ${rows.length} workers</td>
        <td class="right money">${S.money(rows.reduce((a,r)=>a+r.basic,0))}</td>
        <td class="right money pos">${S.money(rows.reduce((a,r)=>a+r.otAmount,0))}</td>
        <td class="right money">${S.money(rows.reduce((a,r)=>a+r.allowancesTotal+r.bonus,0))}</td>
        <td class="right money">${S.money(rows.reduce((a,r)=>a+r.gross,0))}</td>
        <td class="right money neg">-${S.money(rows.reduce((a,r)=>a+r.totalDeductions,0))}</td>
        <td class="right money pos">${S.money(rows.reduce((a,r)=>a+r.net,0))}</td><td></td>
      </tr></tfoot></table></div>
      ${rows.length===0?UI.empty('wallet','No workers in this month','Add workers with join dates on or before this month'):''}
      </div></div>`;

    root.querySelector('#pPrev').onclick=()=>{state.month=S.shiftMonth(ym,-1);render(root);};
    root.querySelector('#pNext').onclick=()=>{state.month=S.shiftMonth(ym,1);render(root);};
    root.querySelector('#pMonth').onchange=e=>{state.month=e.target.value;render(root);};
    const q=root.querySelector('#pQ');q.oninput=e=>{state.q=e.target.value;const pos=e.target.selectionStart;clearTimeout(q._t);q._t=setTimeout(()=>{render(root);const n=document.getElementById('pQ');if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch(_){}}},140);};
    root.querySelector('#pCat').onchange=e=>{state.category=e.target.value;render(root);};
    root.querySelector('#pRecalc').onclick=()=>{S.save();UI.toast('Payroll recalculated from attendance');render(root);};
    root.querySelector('#payApprove').onclick=()=>{const p=S.payrollMonth(ym,true);p.status='Approved';p.approvedAt=new Date().toISOString();S.log('Approved payroll for '+ym,'payroll');S.save();UI.toast('Payroll approved');render(root);};
    root.querySelector('#pMarkPaid').onclick=()=>UI.confirm('Mark Payroll Paid','Mark all '+all.length+' workers as paid for '+S.monthLabel(ym)+'?',()=>{
      const p=S.payrollMonth(ym,true);p.status='Paid';p.paidAt=S.today();
      all.forEach(r=>{p.rows[r.workerId]=Object.assign({},p.rows[r.workerId]||{},{paidAmount:r.net,paymentDate:S.today(),paymentMode:p.rows[r.workerId]?.paymentMode||'Cash'});});
      S.log('Marked payroll paid for '+ym,'payroll');S.save();UI.toast('All salaries marked paid');render(root);
    },'Mark Paid');
    root.querySelectorAll('[data-pay-edit]').forEach(b=>b.onclick=()=>editor(b.dataset.payEdit,ym));
    root.querySelectorAll('[data-pay-slip]').forEach(b=>b.onclick=()=>payslipSheet(b.dataset.paySlip,ym));
  }
  function kpi(l,v,foot,c,ico){return `<div class="kpi" style="--kpi-bg:${c}1c;--kpi-fg:${c}"><div><div class="kpi-label">${l}</div><div class="kpi-val" style="font-size:21px">${v}</div><div class="kpi-foot">${foot}</div></div><div class="kpi-icon">${UI.icon(ico)}</div></div>`;}

  /* ---------------- Detailed payroll editor ---------------- */
  function editor(wid,ym){
    const w=S.worker(wid),p=S.payrollMonth(ym,true);
    const r=S.calcPayrollRow(w,ym,p.rows[wid]),orig=p.rows[wid]||{};
    UI.sheet({title:'Payroll Editor · '+w.name,sub:w.code+' · '+S.monthLabel(ym)+' · '+w.payBasis+' basis',size:'wide',
      body:`
        <div class="banner" style="margin-bottom:16px"><div class="banner-icon">${UI.icon('info')}</div><div><strong>Computed from Attendance</strong>
          <p>Present ${r.presentDays} · Half ${r.halfDays} · Absent/LOP ${r.absentDays+r.unpaidLeaveDays} · Paid Leave ${r.paidLeaveDays} · Worked ${S.round2(r.workedHours)}h · <b>OT ${S.round2(r.otHours)}h × ${S.money(r.otRate)} = ${S.money(r.otAmount)}</b></p></div></div>
        <div class="grid g3">
          <div class="field"><label>Source: Monthly Salary (this month) · ${S.get().settings.currency}</label><input type="number" id="peMonthly" value="${r.monthlySalary}" step="0.01"></div>
          <div class="field"><label>Source: Hourly Rate (this month)</label><input type="number" id="peHourly" value="${r.hourlyRate}" step="0.01"></div>
          <div class="field"><label>Source: Daily Rate (this month)</label><input type="number" id="peDaily" value="${r.dailyRate}" step="0.01"></div>
          <div class="field"><label>Manual Basic / Wages Override (blank = auto)</label><input type="number" id="peBasicManual" value="${orig.basicManual!=null?orig.basicManual:''}" step="0.01" placeholder="Auto: ${S.round2(r.basic)}"></div>
          <div class="field"><label>OT Hours Override</label><input type="number" id="peOtHours" value="${orig.otHours!=null?orig.otHours:S.round2(r.otHours)}" step="0.25" placeholder="Auto"></div>
          <div class="field"><label>OT Amount Override (blank = auto)</label><input type="number" id="peOtAmt" value="${orig.otAmount!=null?orig.otAmount:''}" step="0.01" placeholder="Auto: ${S.round2(r.otAmount)}"></div>
        </div>
        <h4 style="margin:18px 0 8px;font-size:13px">Earnings / Allowances</h4>
        <div class="grid g4">
          ${numFld('Housing Allowance','peHousing',r.allowances.housing)}
          ${numFld('Transport Allowance','peTransport',r.allowances.transport)}
          ${numFld('Food / Meal Allowance','peFood',r.allowances.food)}
          ${numFld('Other Allowance','peOther',r.allowances.other)}
          ${numFld('Bonus / Incentive','peBonus',r.bonus)}
        </div>
        <h4 style="margin:18px 0 8px;font-size:13px">Deductions</h4>
        <div class="grid g4">
          <div class="field"><label>Absence / LOP Deduction (auto)</label><input type="number" id="peAbsentManual" value="${orig.absentDeductManual!=null?orig.absentDeductManual:''}" step="0.01" placeholder="Auto: ${S.round2(r.deductions.absent)}"></div>
          ${numFld('Advance','peAdvance',r.deductions.advance)}
          ${numFld('Loan / Recovery','peLoan',r.deductions.loan)}
          ${numFld('Tax / TDS','peTax',r.deductions.tax)}
          ${numFld('Other Deduction','peOtherDed',r.deductions.other)}
          <div class="field"><label>Manual Adjustment (+ add / − deduct)</label><input type="number" id="peManualAdj" value="${r.deductions.manual||''}" step="0.01" placeholder="0"></div>
          <div class="field"><label>Adjustment Reason</label><input type="text" id="peAdjReason" value="${S.esc(orig.adjustmentReason||'')}" placeholder="e.g. Bonus / penalty"></div>
        </div>
        <h4 style="margin:18px 0 8px;font-size:13px">Payment & Remarks</h4>
        <div class="grid g3">
          <div class="field"><label>Payment Mode</label><select id="peMode">${UI.selectOptions(['Cash','Bank Transfer','Cheque','Other'],r.paymentMode||'Cash')}</select></div>
          <div class="field"><label>Payment Date</label><input type="date" id="pePayDate" value="${r.paymentDate||''}"></div>
          <div class="field"><label>Payslip Remarks</label><input type="text" id="peNote" value="${S.esc(orig.note||'')}"></div>
        </div>
        <div class="divider"></div>
        <div class="row" style="justify-content:space-between"><div>
          <span class="small muted">Gross <b class="money" id="peGross">${S.money(r.gross)}</b> · Deductions <b class="money neg" id="peDed">${S.money(r.totalDeductions)}</b></span>
          <div style="font-size:17px;font-weight:800;margin-top:3px">Net Payable: <span class="money pos" id="peNet">${S.money(r.net)}</span></div>
        </div><span class="badge blue">Live Preview</span></div>`,
      footer:'<button class="btn" data-close="1">Cancel</button><button class="btn" id="peSaveSlip">'+UI.icon('file')+' Save & Payslip</button><button class="btn primary" id="peSave">'+UI.icon('check')+' Save Payroll</button>',
      onOpen:(box,close)=>{
        const g=(id)=>box.querySelector('#'+id);
        const collect=()=>{
          const patch={
            monthlySalary:S.num(g('peMonthly').value),hourlyRate:S.num(g('peHourly').value),dailyRate:S.num(g('peDaily').value),
            otHours:g('peOtHours').value!==''?S.num(g('peOtHours').value):undefined,
            allowanceHousing:S.num(g('peHousing').value),allowanceTransport:S.num(g('peTransport').value),
            allowanceFood:S.num(g('peFood').value),allowanceOther:S.num(g('peOther').value),bonus:S.num(g('peBonus').value),
            advance:S.num(g('peAdvance').value),loan:S.num(g('peLoan').value),tax:S.num(g('peTax').value),
            otherDeduction:S.num(g('peOtherDed').value),manualAdjustment:S.num(g('peManualAdj').value),
            adjustmentReason:g('peAdjReason').value,paymentMode:g('peMode').value,paymentDate:g('pePayDate').value,
            note:g('peNote').value
          };
          if(g('peBasicManual').value!=='')patch.basicManual=S.num(g('peBasicManual').value);else delete patch.basicManual;
          if(g('peOtAmt').value!=='')patch.otAmount=S.num(g('peOtAmt').value);else delete patch.otAmount;
          if(g('peAbsentManual').value!=='')patch.absentDeductManual=S.num(g('peAbsentManual').value);else delete patch.absentDeductManual;
          return patch;
        };
        const preview=()=>{
          const calc=S.calcPayrollRow(w,ym,Object.assign({},orig,collect()));
          g('peGross').textContent=S.money(calc.gross);g('peDed').textContent=S.money(calc.totalDeductions);g('peNet').textContent=S.money(calc.net);
        };
        box.querySelectorAll('input,select').forEach(i=>i.oninput=preview);
        const doSave=()=>{
          const patch=collect();Object.keys(patch).forEach(k=>{if(patch[k]===undefined)delete patch[k];});
          p.rows[wid]=Object.assign({},p.rows[wid]||{},patch);
          S.log('Updated payroll for '+w.name+' · '+S.monthLabel(ym)+' · Net '+S.money(S.calcPayrollRow(w,ym,p.rows[wid]).net),'payroll');
          S.save();
        };
        g('peSave').onclick=()=>{doSave();close();UI.toast('Payroll saved');render(document.getElementById('viewRoot'));};
        g('peSaveSlip').onclick=()=>{doSave();close();setTimeout(()=>payslipSheet(wid,ym),120);};
      }
    });
  }
  function numFld(label,id,v){return `<div class="field"><label>${label}</label><input type="number" id="${id}" value="${S.round2(v)||''}" step="0.01"></div>`;}

  /* ---------------- Professional Payslip Sheet ---------------- */
  function payslipSheet(wid,ym){
    const w=S.worker(wid);if(!w){UI.toast('Worker not found','err');return;}
    const p=S.payrollMonth(ym,false),row=S.calcPayrollRow(w,ym,p?.rows?.[wid]);
    const co=S.get().settings.company,cur=S.get().settings.currency;
    const psNo=(S.get().settings.payslipPrefix||'ABC-PS')+'-'+ym.replace('-','')+'-'+String(w.code||'').replace(/\D/g,'').slice(-4);
    const earn=[['Basic / Wages',row.basic]];
    [['Housing Allowance',row.allowances.housing],['Transport Allowance',row.allowances.transport],
     ['Food / Meal Allowance',row.allowances.food],['Other Allowance',row.allowances.other],['Bonus / Incentive',row.bonus]]
     .forEach(x=>{if(S.num(x[1]))earn.push(x);});
    if(S.num(row.otHours))earn.push(['Overtime · '+S.round2(row.otHours)+' hrs × '+S.money(row.otRate)+' ('+row.otMultiplier+'×)',row.otAmount]);
    const ded=[];
    [['Absent / Unpaid Leave',row.deductions.absent],['Advance',row.deductions.advance],['Loan / Recovery',row.deductions.loan],
     ['Late / Penalty',row.deductions.late],['Tax / TDS',row.deductions.tax],['Other Deduction',row.deductions.other],
     ['Manual Adjustment',row.deductions.manual]].forEach(x=>{if(S.num(x[1]))ded.push(x);});
    const html=`
      <div class="payslip-preview" id="payslipDoc">
        <div class="ps-head"><img src="assets/letterhead-header.png" alt="Al Bowry Carpentry Letterhead"></div>
        <div class="ps-title"><h2>Salary Payslip</h2><p>${S.monthLabel(ym)} · ${S.esc(co.address)}</p></div>
        <div class="ps-meta">
          <div class="ps-box"><h4>Employee Details</h4>
            <div class="ps-line"><span>Name</span><b>${S.esc(w.name)}</b></div>
            <div class="ps-line"><span>Code</span><b>${S.esc(w.code)}</b></div>
            <div class="ps-line"><span>Designation</span><b>${S.esc(w.role||'—')}</b></div>
            <div class="ps-line"><span>Employment</span><b>${S.esc(w.category)}</b></div>
            <div class="ps-line"><span>Join Date</span><b>${S.shortDate(w.joinDate||w.contractStart)}</b></div>
          </div>
          <div class="ps-box"><h4>Payslip & Contract</h4>
            <div class="ps-line"><span>Payslip No.</span><b>${psNo}</b></div>
            <div class="ps-line"><span>Pay Period</span><b>01 ${S.shortDate(ym+'-01')} – ${S.shortDate(ym+'-'+S.pad(S.daysInMonth(ym)))}</b></div>
            <div class="ps-line"><span>Pay Basis</span><b>${({monthly:'Monthly Salary',hourly:'Hourly Contract',daily:'Daily Wage'})[w.payBasis]}</b></div>
            <div class="ps-line"><span>Duty / OT</span><b>${w.dutyHours}h/day · ${row.otMultiplier}× after duty</b></div>
            <div class="ps-line"><span>Bank / IBAN</span><b>${S.esc((w.bankName||'Cash')+(w.iban?' · '+w.iban:''))}</b></div>
          </div>
        </div>
        <div class="ps-meta" style="padding-top:0">
          <div class="ps-box" style="background:#f4f8ff"><h4>Attendance & Overtime Summary</h4>
            <div class="ps-line"><span>Working Days: <b>${row.workingDays}</b></span><span>Present: <b>${row.presentDays}</b></span><span>Half: <b>${row.halfDays}</b></span></div>
            <div class="ps-line"><span>Absent / LOP: <b>${row.absentDays+row.unpaidLeaveDays}</b></span><span>Paid Leave: <b>${row.paidLeaveDays}</b></span><span>Late Days: <b>${row.lateDays}</b></span></div>
            <div class="ps-line"><span>Worked Hours: <b>${S.round2(row.workedHours)} h</b></span><span>Overtime Hours: <b>${S.round2(row.otHours)} h</b></span><span>OT Rate: <b>${S.money(row.otRate)}/h</b></span></div>
          </div>
        </div>
        <div class="ps-meta" style="padding-top:0;gap:0">
          <div style="flex:1;padding-right:7px">
            <table class="ps-table" style="width:100%;margin:0"><thead><tr><th>EARNINGS</th><th style="text-align:right">AMOUNT (${cur})</th></tr></thead><tbody>
              ${earn.map(x=>`<tr><td>${S.esc(x[0])}</td><td style="text-align:right" class="money">${S.money(x[1])}</td></tr>`).join('')}
              <tr class="total"><td>GROSS EARNINGS</td><td style="text-align:right">${S.money(row.gross)}</td></tr>
            </tbody></table>
          </div>
          <div style="flex:1;padding-left:7px">
            <table class="ps-table" style="width:100%;margin:0"><thead><tr><th>DEDUCTIONS</th><th style="text-align:right">AMOUNT (${cur})</th></tr></thead><tbody>
              ${(ded.length?ded:[['No deductions',0]]).map(x=>`<tr><td>${S.esc(x[0])}</td><td style="text-align:right" class="money">${S.money(Math.abs(x[1]))}</td></tr>`).join('')}
              <tr class="total"><td>TOTAL DEDUCTIONS</td><td style="text-align:right">${S.money(row.totalDeductions)}</td></tr>
            </tbody></table>
          </div>
        </div>
        <div class="ps-net"><span>NET PAYABLE (${cur})</span><b>${S.money(row.net)}</b></div>
        <div class="ps-words"><b>Amount in words:</b> ${UI.numberInWords(row.net,cur)}</div>
        ${row.note||row.adjustmentReason?`<div class="ps-words"><b>Remarks:</b> ${S.esc(row.note||'')} ${row.adjustmentReason?' · Adjustment: '+S.esc(row.adjustmentReason):''}</div>`:''}
        ${row.paymentDate?`<div class="ps-words"><b>Paid on:</b> ${S.shortDate(row.paymentDate)} via ${S.esc(row.paymentMode||'Cash')}</div>`:''}
        <div class="ps-sign"><div>Employee Signature</div><div>${S.esc(S.get().settings.signatureLabel||'Authorized Signatory')}</div></div>
        <div class="ps-foot"><img src="assets/letterhead-footer.png" alt="Al Bowry Carpentry Footer"></div>
      </div>`;
    UI.sheet({title:'Payslip · '+w.name,sub:w.code+' · '+S.monthLabel(ym)+' · '+S.esc(co.nameEn),size:'wide',body:html,
      footer:`<button class="btn" data-close="1">Close</button>
        <button class="btn" id="psPrint">${UI.icon('print')} Print / Save PDF</button>
        <button class="btn" id="psEdit">${UI.icon('edit')} Edit Payroll</button>
        <button class="btn primary" id="psPdf">${UI.icon('download')} Download PDF</button>`,
      onOpen:(box,close)=>{
        box.querySelector('#psPdf').onclick=()=>PDF.payslip(w,ym,row);
        box.querySelector('#psPrint').onclick=()=>window.print();
        box.querySelector('#psEdit').onclick=()=>{close();setTimeout(()=>editor(wid,ym),120);};
      }
    });
  }
  function gratuitySheet(wid){
    const db=S.get();
    const workers=db.workers.slice().sort((a,b)=>String(a.name).localeCompare(String(b.name)));
    if(!workers.length)return UI.toast('Add a worker first','warn');
    let lastCalc=null;
    function field(label,inner){return '<div class="field"><label>'+label+'</label>'+inner+'</div>';}
    UI.sheet({title:'Gratuity / End of Service Benefits',sub:'UAE & worldwide EOSB calculator · official letterhead statement PDF',size:'wide',
      body:`
      <div class="banner" style="margin-bottom:14px"><div class="banner-icon">${UI.icon('award')}</div><div><strong>Gratuity Calculator</strong>
        <p>Service period join date se last working date tak auto-count hoti hai. Rule select karein (UAE New/Old, Saudi, Qatar, India, Custom) — wage payroll reference month se liya jata hai.</p></div></div>
      <div class="grid g3">
        ${field('Worker','<select id="gWorker">'+workers.map(w=>'<option value="'+w.id+'"'+(w.id===wid?' selected':'')+'>'+S.esc(w.code+' · '+w.name)+'</option>').join('')+'</select>')}
        ${field('Gratuity Rule (Country Preset)','<select id="gPreset">'+Object.entries(S.GRATUITY_PRESETS).map(([k,v])=>'<option value="'+k+'"'+(k===(db.settings.gratuityPreset||'uae_new')?' selected':'')+'>'+S.esc(v.label)+'</option>').join('')+'</select>')}
        ${field('Termination Type','<select id="gTerm">'+Object.entries(S.GRATUITY_TERMINATIONS).map(([k,v])=>'<option value="'+k+'">'+S.esc(v)+'</option>').join('')+'</select>')}
        ${field('Last Working Date','<input type="date" id="gEnd">')}
        ${field('Wage Reference Month','<input type="month" id="gRef" value="'+S.curMonth()+'">')}
        ${field('Wage Basis','<select id="gWageMode"><option value="total">Total Wage (Basic + Allowances)</option><option value="basic">Basic Wage Only</option><option value="manual">Manual Amount</option></select>')}
        <div id="gWageManualWrap" hidden>${field('Manual Monthly Wage','<input type="number" id="gWageManual" step="0.01" placeholder="0.00">')}</div>
        ${field('Notice Period Recovery','<input type="number" id="gNotice" step="0.01" min="0" value="0">')}
        ${field('Other Recovery / Dues','<input type="number" id="gOther" step="0.01" min="0" value="0">')}
        <div class="field"><label>&nbsp;</label><button class="btn primary" id="gCalc">${UI.icon('chart')} Calculate Gratuity</button></div>
      </div>
      <div id="gCustom" class="grid g3" style="margin-top:12px" hidden>
        ${field('Custom Divisor (30 Gulf / 26 India)','<input type="number" id="gDiv" value="30" step="1">')}
        ${field('First Slab Years','<input type="number" id="gSlab1Years" value="5" step="0.5">')}
        ${field('First Slab Days / Year','<input type="number" id="gSlab1Days" value="21" step="0.5">')}
        ${field('Beyond First Slab Days / Year','<input type="number" id="gSlab2Days" value="30" step="0.5">')}
        ${field('Minimum Years (Eligibility)','<input type="number" id="gMinYears" value="1" step="0.5">')}
        ${field('Resignation Factor %','<input type="number" id="gResignPct" value="100" step="1" min="0" max="100">')}
      </div>
      <div id="gResult" style="margin-top:16px"></div>
      <div class="divider"></div>
      <h3 class="card-title" style="margin-bottom:10px">${UI.icon('clipboard')} Saved Gratuity Records</h3>
      <div id="gHistory"></div>`,
      footer:'<button class="btn" data-close="1">Close</button><button class="btn" id="gPdf" disabled>'+UI.icon('file')+' Statement PDF</button><button class="btn primary" id="gSave" disabled>'+UI.icon('check')+' Save Record</button>',
      onOpen:(box,close)=>{
        const $=id=>box.querySelector('#'+id);
        const selWorker=()=>S.worker($('gWorker').value);
        function syncWorkerDefaults(){const w=selWorker();if(!w)return;$('gEnd').value=w.contractEnd||S.today();renderHistory();}
        function syncPreset(){
          const k=$('gPreset').value;$('gCustom').hidden=k!=='custom';
          const pr=S.GRATUITY_PRESETS[k];
          if(pr&&pr.wageModeDefault&&$('gWageMode').value!=='manual'){$('gWageMode').value=pr.wageModeDefault;syncWageMode();}
        }
        function syncWageMode(){$('gWageManualWrap').hidden=$('gWageMode').value!=='manual';}
        function currentCalc(){
          const w=selWorker();if(!w)return null;
          const mode=$('gWageMode').value;
          const opts={preset:$('gPreset').value,terminationType:$('gTerm').value,endDate:$('gEnd').value||S.today(),refMonth:$('gRef').value||S.curMonth(),
            wageMode:mode==='manual'?'basic':mode,wageOverride:mode==='manual'?S.num($('gWageManual').value):0,
            noticeRecovery:S.num($('gNotice').value),otherRecovery:S.num($('gOther').value)};
          if(opts.preset==='custom'){
            opts.divisor=S.num($('gDiv').value,30);
            opts.slabs=[{upto:S.num($('gSlab1Years').value,5),days:S.num($('gSlab1Days').value,21)},{upto:Infinity,days:S.num($('gSlab2Days').value,30)}];
            opts.minYears=S.num($('gMinYears').value,1);opts.resignSlabs=null;opts.resignFactor=S.num($('gResignPct').value,100)/100;
          }
          return S.gratuityCalc(w,opts);
        }
        function renderResult(c){
          if(!c){$('gResult').innerHTML='';return;}
          $('gResult').innerHTML=`
            ${c.eligible?'':`<div class="banner" style="border-color:rgba(224,52,60,.35);background:var(--red-soft);margin-bottom:12px"><div class="banner-icon" style="background:var(--red)">${UI.icon('info')}</div><div><strong>Not Eligible</strong><p>${S.esc(c.reason)}</p></div></div>`}
            <div class="grid g3">
              <div class="kv"><span class="k">Service Period</span><span class="v">${S.shortDate(c.startDate)} → ${S.shortDate(c.endDate)}</span></div>
              <div class="kv"><span class="k">Total Service</span><span class="v">${S.esc(c.serviceText)} · ${c.yearsExact} years</span></div>
              <div class="kv"><span class="k">Termination</span><span class="v">${S.esc(c.terminationLabel)}</span></div>
              ${c.lines.map(l=>`<div class="kv"><span class="k">${S.esc(l.label)}</span><span class="v">${l.years} yr × ${l.daysPerYear} days = ${l.days} days</span></div>`).join('')}
              <div class="kv"><span class="k">Last Wage (${c.wageMode==='basic'?'Basic':'Basic + Allow.'})</span><span class="v">${S.money(c.wage)}</span></div>
              <div class="kv"><span class="k">Daily Wage (÷ ${c.divisor})</span><span class="v">${S.money(c.dailyWage)}</span></div>
              <div class="kv"><span class="k">Gratuity Days</span><span class="v">${c.gratDays} days · ${S.esc(c.factorNote)}</span></div>
              ${c.capped?`<div class="kv"><span class="k">Cap Applied</span><span class="v">Max ${c.capMonths} months wages</span></div>`:''}
              <div class="kv"><span class="k">Gross Gratuity</span><span class="v">${S.money(c.gross)}</span></div>
              ${c.totalRecovery?`<div class="kv"><span class="k">Recoveries</span><span class="v neg">− ${S.money(c.totalRecovery)}</span></div>`:''}
            </div>
            <div class="banner" style="margin-top:14px;border-color:rgba(22,163,74,.4);background:var(--green-soft)"><div class="banner-icon" style="background:var(--green)">${UI.icon('wallet')}</div><div><strong>Net Gratuity Payable: ${S.money(c.net)}</strong><p>${S.esc(c.presetLabel)} · Wage source: ${S.esc(c.wageSource)}</p></div></div>`;
        }
        function renderHistory(){
          const wid2=$('gWorker').value;
          const recs=(S.get().gratuity||[]).filter(r=>r.workerId===wid2);
          $('gHistory').innerHTML=recs.length?`<div class="table-wrap"><table class="tbl compact"><thead><tr><th>Calc Date</th><th>Last Working</th><th>Rule</th><th>Type</th><th class="center">Service</th><th class="right">Gross</th><th class="right">Net</th><th></th></tr></thead><tbody>
            ${recs.map(r=>`<tr><td>${S.shortDate(String(r.calculatedAt||'').slice(0,10))}</td><td>${S.shortDate(r.endDate)}</td><td>${S.esc(r.presetLabel||'')}</td><td>${S.esc(r.terminationLabel||'')}</td><td class="center">${r.yearsExact} yrs</td><td class="right money">${S.money(r.gross)}</td><td class="right money pos b">${S.money(r.net)}</td>
              <td class="right nowrap"><button class="btn xs" data-grat-pdf="${r.id}" title="Download statement PDF again">${UI.icon('file')}</button><button class="btn xs danger" data-grat-del="${r.id}" title="Delete record">${UI.icon('trash')}</button></td></tr>`).join('')}
            </tbody></table></div>`:'<div class="small muted">Is worker ke liye abhi koi saved gratuity record nahi hai. Calculate karke "Save Record" dabayein.</div>';
          box.querySelectorAll('[data-grat-del]').forEach(b=>b.onclick=()=>{
            const db2=S.get();db2.gratuity=db2.gratuity.filter(x=>x.id!==b.dataset.gratDel);S.save();renderHistory();UI.toast('Record deleted');
          });
          box.querySelectorAll('[data-grat-pdf]').forEach(b=>b.onclick=()=>{
            const r=(S.get().gratuity||[]).find(x=>x.id===b.dataset.gratPdf);const w=S.worker(r.workerId);
            if(r&&w){PDF.gratuityStatement(w,r);UI.toast('Statement PDF downloaded');}
          });
        }
        $('gCalc').onclick=()=>{
          lastCalc=currentCalc();renderResult(lastCalc);
          const ok=!!lastCalc;$('gPdf').disabled=!ok;$('gSave').disabled=!ok;
          if(ok)UI.toast(lastCalc.eligible?'Gratuity calculated: '+S.money(lastCalc.net):'Worker abhi eligible nahi hai');
        };
        $('gSave').onclick=()=>{
          if(!lastCalc)return;
          const db2=S.get();db2.gratuity=db2.gratuity||[];
          db2.gratuity.unshift(Object.assign({},lastCalc,{id:S.uid('grat')}));
          S.log('Gratuity calculated & saved for '+lastCalc.name+' — Net '+S.money(lastCalc.net),'payroll');
          S.save();renderHistory();UI.toast('Gratuity record saved');
        };
        $('gPdf').onclick=()=>{if(!lastCalc)return;PDF.gratuityStatement(selWorker(),lastCalc);UI.toast('Gratuity statement PDF downloaded');};
        $('gWorker').onchange=()=>{syncWorkerDefaults();lastCalc=null;renderResult(null);$('gPdf').disabled=true;$('gSave').disabled=true;};
        $('gPreset').onchange=syncPreset;
        $('gWageMode').onchange=syncWageMode;
        syncWorkerDefaults();syncPreset();syncWageMode();
      }});
  }
  return {render,editor,payslipSheet,gratuitySheet};
})();
