/* ==========================================================================
   Leave Management — All leave types, balances, approvals & reports
   ========================================================================== */
window.ViewLeaves = (function(){
  let state={status:'',type:'',q:'',from:'',to:'',tab:'requests'};

  function render(root){
    const db=S.get();
    root.innerHTML=`
      <div class="page-head">
        <div><h1 class="page-title">Leave & Medical Management</h1>
          <p class="page-desc">Annual, medical, emergency, maternity, Hajj, unpaid & custom leave types · entitlement tracking, approvals, certificates and reports.</p></div>
        <div class="head-actions">
          <button class="btn" data-action="pdf-leaves">${UI.icon('file')} Leave Report PDF</button>
          <button class="btn" data-action="xls-leaves">${UI.icon('sheet')} Leave Report Excel</button>
          <button class="btn primary" data-action="new-leave">${UI.icon('plus')} Apply Leave</button>
        </div>
      </div>
      <div class="tabs" id="lvTabs">
        <button class="tab ${state.tab==='requests'?'active':''}" data-t="requests">Leave Requests</button>
        <button class="tab ${state.tab==='balances'?'active':''}" data-t="balances">Leave Balances</button>
        <button class="tab ${state.tab==='types'?'active':''}" data-t="types">Leave Type Catalog</button>
      </div>
      <div id="lvBody"></div>`;
    root.querySelectorAll('#lvTabs .tab').forEach(t=>t.onclick=()=>{state.tab=t.dataset.t;render(root);});
    const b=root.querySelector('#lvBody');
    if(state.tab==='requests')requests(b);
    else if(state.tab==='balances')balances(b);
    else types(b);
  }
  function requests(root){
    const db=S.get();
    let list=db.leaveRequests.slice().sort((a,b)=>b.appliedOn.localeCompare(a.appliedOn));
    if(state.status)list=list.filter(l=>l.status===state.status);
    if(state.type)list=list.filter(l=>l.type===state.type);
    if(state.from)list=list.filter(l=>l.to>=state.from);
    if(state.to)list=list.filter(l=>l.from<=state.to);
    if(state.q){const q=state.q.toLowerCase();list=list.filter(l=>{const w=S.worker(l.workerId);return [w?.name,w?.code,l.reason].some(x=>String(x||'').toLowerCase().includes(q));});}
    const pend=db.leaveRequests.filter(l=>l.status==='Pending').length;
    root.innerHTML=`
      <div class="grid g4" style="margin-bottom:14px">
        ${mini('Total Requests',db.leaveRequests.length,'#0b5ed7','calendar')}
        ${mini('Pending Approval',pend,'#ea8c00','clock')}
        ${mini('Approved',db.leaveRequests.filter(l=>l.status==='Approved').length,'#16a34a','check')}
        ${mini('Total Leave Days',db.leaveRequests.filter(l=>l.status==='Approved').reduce((a,l)=>a+S.num(l.days),0),'#7c4dff','shield')}
      </div>
      <div class="card"><div class="card-head" style="flex-wrap:wrap"><div class="row" style="gap:8px">
        <div class="search-box">${UI.icon('search')}<input id="lQ" placeholder="Search worker or reason…" value="${S.esc(state.q)}"></div>
        <select id="lStat" style="width:auto">${UI.selectOptions(['Pending','Approved','Rejected'],state.status,'All statuses')}</select>
        <select id="lType" style="width:auto">${UI.selectOptions(db.settings.leaveTypes.map(t=>({value:t.id,label:t.name})),state.type,'All leave types')}</select>
        <input type="date" id="lFrom" value="${state.from}" style="width:140px" title="From date">
        <input type="date" id="lTo" value="${state.to}" style="width:140px" title="To date">
        <button class="btn sm ghost" data-action="reset-leave-filters">Reset</button>
      </div><span class="small muted">${list.length} records</span></div>
      <div class="card-body" style="padding:0">
        <div class="table-wrap" style="border:0;border-radius:0"><table class="tbl"><thead><tr>
          <th>Worker</th><th>Leave Type</th><th>Period</th><th>Days</th><th>Pay</th><th>Certificate</th><th>Reason</th><th>Status</th><th class="right">Actions</th>
        </tr></thead><tbody>
        ${list.map(l=>{
          const w=S.worker(l.workerId),t=S.leaveType(l.type);
          return `<tr><td><div class="cell-name">${w?UI.avatar(w,24):''}<div>${S.esc(w?.name||'—')}<div class="tiny muted">${S.esc(w?.code||'')}</div></div></div></td>
            <td><span class="badge" style="color:${t?.color||''};background:${t?.color||'#888'}1c">${S.esc(t?.name||l.type)}</span></td>
            <td class="nowrap small">${S.shortDate(l.from)} → ${S.shortDate(l.to)}</td>
            <td class="b">${l.days}</td>
            <td><span class="badge ${t?.paid?'green':'amber'}">${t?.paid?'Paid':'Unpaid'}</span></td>
            <td>${l.certificate?'<span class="badge blue">Submitted</span>':'<span class="muted">—</span>'}</td>
            <td class="small">${S.esc(l.reason||'—')}</td>
            <td><span class="badge ${l.status==='Approved'?'green':l.status==='Rejected'?'red':'amber'}">${l.status}</span></td>
            <td class="right nowrap">
              ${l.status==='Pending'?`<button class="btn xs success" data-approve="${l.id}">${UI.icon('check')} Approve</button>
                <button class="btn xs danger" data-reject="${l.id}">Reject</button>`:''}
              <button class="btn xs" data-del-leave="${l.id}">${UI.icon('trash')}</button>
            </td></tr>`;
        }).join('')}
        </tbody></table></div>
        ${list.length===0?UI.empty('shield','No leave requests','Apply leave for any worker using all configured leave types'):''}
      </div></div>`;
    const q=root.querySelector('#lQ');q.oninput=e=>{state.q=e.target.value;const p=e.target.selectionStart;clearTimeout(q._t);q._t=setTimeout(()=>{requests(root);const n=document.getElementById('lQ');if(n){n.focus();try{n.setSelectionRange(p,p);}catch(_){}}},140);};
    root.querySelector('#lStat').onchange=e=>{state.status=e.target.value;requests(root);};
    root.querySelector('#lType').onchange=e=>{state.type=e.target.value;requests(root);};
    root.querySelector('#lFrom').onchange=e=>{state.from=e.target.value;requests(root);};
    root.querySelector('#lTo').onchange=e=>{state.to=e.target.value;requests(root);};
    root.querySelectorAll('[data-approve]').forEach(b=>b.onclick=()=>decide(b.dataset.approve,'Approved'));
    root.querySelectorAll('[data-reject]').forEach(b=>b.onclick=()=>decide(b.dataset.reject,'Rejected'));
    root.querySelectorAll('[data-del-leave]').forEach(b=>b.onclick=()=>{
      UI.confirm('Delete Leave Request','Remove this leave record?',()=>{
        S.get().leaveRequests=S.get().leaveRequests.filter(l=>l.id!==b.dataset.delLeave);S.save();UI.toast('Leave request deleted');render(document.getElementById('viewRoot'));
      },'Delete');
    });
  }
  function decide(id,status){
    const l=S.get().leaveRequests.find(x=>x.id===id);if(!l)return;
    l.status=status;l.decidedOn=S.today();l.decidedBy=S.get().settings.adminName||'Admin';
    if(status==='Approved'){
      // reflect approved leave in daily attendance registers for working dates
      let cur=S.parseISO(l.from),end=S.parseISO(l.to),n=0;
      while(cur<=end){
        const dt=S.iso(cur);
        if(!S.isWeekend(dt)&&!S.holidayOn(dt)){
          S.setEntry(dt,l.workerId,{status:'Leave',leaveType:l.type,inTime:'',outTime:''});n++;
        }
        cur.setDate(cur.getDate()+1);
      }
      UI.toast('Leave approved · '+n+' attendance day(s) updated');
    }else UI.toast('Leave rejected');
    S.log(status+' leave for '+S.workerName(l.workerId)+' ('+l.days+' days, '+S.leaveType(l.type)?.name+')','leave');
    S.save();render(document.getElementById('viewRoot'));
  }
  function balances(root){
    const db=S.get(),year=S.today().slice(0,4);
    const types=db.settings.leaveTypes.filter(t=>t.balance>0||t.id==='annual'||t.id==='medical');
    root.innerHTML=`<div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('award')} Leave Entitlement & Used Balances · ${year}</h3>
      <span class="small muted">Paid leave is never deducted from salary · Unpaid leave reduces monthly pay</span></div>
      <div class="card-body" style="padding:0"><div class="table-wrap" style="border:0;border-radius:0"><table class="tbl compact"><thead><tr>
        <th>Worker</th><th>Category</th>${types.map(t=>`<th class="center" title="${S.esc(t.name)}">${S.esc(t.code)}</th>`).join('')}
        <th class="center">Total Used</th></tr></thead><tbody>
        ${db.workers.map(w=>{
          let used=0;
          return `<tr><td><div class="cell-name">${UI.avatar(w,22)}<div>${S.esc(w.name)}<div class="tiny muted">${S.esc(w.code)}</div></div></div></td>
            <td>${UI.categoryBadge(w)}</td>
            ${types.map(t=>{
              const u=S.approvedLeavesFor(w.id,year).filter(l=>l.type===t.id).reduce((a,l)=>a+S.num(l.days),0);
              used+=u;const bal=S.leaveBalance(w.id,t.id,year);
              return `<td class="center"><span class="badge ${bal<=0?'red':bal<=2?'amber':'green'}">${S.round2(bal)} <span style="opacity:.6">/ ${S.round2(u)}u</span></span></td>`;
            }).join('')}
            <td class="center b">${S.round2(used)}</td></tr>`;
        }).join('')}
      </tbody></table></div></div></div>`;
  }
  function types(root){
    root.innerHTML=`<div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('globe')} Worldwide Leave Type Catalog (${S.get().settings.leaveTypes.length} types)</h3>
      <button class="btn sm primary" data-action="add-leave-type">${UI.icon('plus')} Add Custom Type</button></div>
      <div class="card-body" style="padding:0"><div class="table-wrap" style="border:0;border-radius:0"><table class="tbl"><thead><tr>
        <th>Leave Type</th><th>Code</th><th>Category</th><th>Pay Treatment</th><th>Annual Entitlement</th><th>Medical Certificate</th><th>Actions</th>
      </tr></thead><tbody>
      ${S.get().settings.leaveTypes.map((t,i)=>`<tr>
        <td><span class="dot-sm" style="background:${t.color};margin-right:7px"></span><b>${S.esc(t.name)}</b></td>
        <td><span class="badge">${S.esc(t.code)}</span></td><td>${S.esc(t.category||'General')}</td>
        <td><span class="badge ${t.paid?'green':'amber'}">${t.paid?'Paid':'Unpaid / LOP'}</span></td>
        <td>${t.balance||0} days</td><td>${t.requiresCert?'Required':'Optional'}</td>
        <td><button class="btn xs" data-edit-lt="${i}">${UI.icon('edit')}</button>
          ${S.get().settings.leaveTypes.length>1?`<button class="btn xs danger" data-del-lt="${i}">${UI.icon('trash')}</button>`:''}</td>
      </tr>`).join('')}
      </tbody></table></div></div></div>`;
    root.querySelectorAll('[data-edit-lt]').forEach(b=>b.onclick=()=>typeForm(Number(b.dataset.editLt)));
    root.querySelectorAll('[data-del-lt]').forEach(b=>b.onclick=()=>{
      UI.confirm('Remove Leave Type','Remove this leave type from the catalog?',()=>{
        S.get().settings.leaveTypes.splice(Number(b.dataset.delLt),1);S.save();types(root);
      },'Remove');
    });
  }
  function typeForm(idx){
    const t=idx==null?{id:S.uid('lt'),name:'',code:'',paid:false,balance:0,color:'#0b5ed7',category:'Custom',requiresCert:false}:
      JSON.parse(JSON.stringify(S.get().settings.leaveTypes[idx]));
    UI.sheet({title:idx==null?'Add Custom Leave Type':'Edit Leave Type',size:'narrow',
      body:`<div class="grid g2">
        <div class="field span2"><label>Leave Type Name *</label><input type="text" id="ltName" value="${S.esc(t.name)}" placeholder="e.g. Study Leave, Floating Holiday"></div>
        <div class="field"><label>Short Code</label><input type="text" id="ltCode" value="${S.esc(t.code)}" placeholder="e.g. STL"></div>
        <div class="field"><label>Category</label><select id="ltCat">${UI.selectOptions(['Planned','Health','Urgent','Unpaid','Family','Religious','Personal','Custom'],t.category)}</select></div>
        <div class="field"><label>Annual Entitlement (days)</label><input type="number" id="ltBal" value="${t.balance}" step="0.5"></div>
        <div class="field"><label>Color</label><input type="color" id="ltColor" value="${t.color}" style="padding:2px;height:34px"></div>
        <div class="field span2"><label class="check-row"><input type="checkbox" id="ltPaid" ${t.paid?'checked':''}> Paid leave (no salary deduction)</label>
        <label class="check-row" style="margin-top:6px"><input type="checkbox" id="ltCert" ${t.requiresCert?'checked':''}> Medical certificate / proof required</label></div>
      </div>`,
      footer:'<button class="btn" data-close="1">Cancel</button><button class="btn primary" id="ltSave">Save Type</button>',
      onOpen:(box,close)=>{box.querySelector('#ltSave').onclick=()=>{
        const name=box.querySelector('#ltName').value.trim();if(!name){UI.toast('Name required','err');return;}
        Object.assign(t,{name,code:box.querySelector('#ltCode').value.trim()||name.slice(0,3).toUpperCase(),
          category:box.querySelector('#ltCat').value,balance:S.num(box.querySelector('#ltBal').value),
          color:box.querySelector('#ltColor').value,paid:box.querySelector('#ltPaid').checked,
          requiresCert:box.querySelector('#ltCert').checked});
        const arr=S.get().settings.leaveTypes;if(idx==null)arr.push(t);else arr[idx]=t;
        S.log('Updated leave type catalog','settings');S.save();close();render(document.getElementById('viewRoot'));UI.toast('Leave type saved');
      };}
    });
  }
  function applyForm(workerId){
    const db=S.get();
    UI.sheet({title:'Apply Leave',sub:'Record leave for any worker · all leave types supported',size:'narrow',
      body:`<div class="grid g2">
        <div class="field span2"><label>Worker *</label><select id="lvWorker">${UI.selectOptions(db.workers.filter(w=>w.status==='Active').map(w=>({value:w.id,label:w.code+' · '+w.name+' ('+w.category+')'})),workerId||'','Select worker…')}</select></div>
        <div class="field span2"><label>Leave Type *</label><select id="lvType">${UI.selectOptions(db.settings.leaveTypes.map(t=>({value:t.id,label:t.name+(t.paid?' [Paid]':' [Unpaid]')})),'annual')}</select></div>
        <div class="field"><label>From Date *</label><input type="date" id="lvFrom" value="${S.today()}"></div>
        <div class="field"><label>To Date *</label><input type="date" id="lvTo" value="${S.today()}"></div>
        <div class="field span2"><label class="check-row"><input type="checkbox" id="lvCert"> Medical certificate / supporting document submitted</label></div>
        <div class="field span2"><label>Reason / Remarks</label><textarea id="lvReason" placeholder="Reason for leave, certificate number, handover notes…"></textarea></div>
        <div class="field span2"><div class="banner" style="margin:0"><div class="banner-icon">${UI.icon('info')}</div><div><strong>Auto Attendance Sync</strong><p>On approval, working days in this period are automatically marked as Leave in the daily register & reflected in payroll (paid or unpaid per leave type).</p></div></div></div>
      </div>`,
      footer:'<button class="btn" data-close="1">Cancel</button><button class="btn primary" id="lvSubmit">'+UI.icon('check')+' Submit Leave</button>',
      onOpen:(box,close)=>{
        const calc=()=>{
          const f=box.querySelector('#lvFrom').value,t=box.querySelector('#lvTo').value;
          return S.leaveDaysCount(f,t);
        };
        box.querySelector('#lvSubmit').onclick=()=>{
          const wid=box.querySelector('#lvWorker').value,type=box.querySelector('#lvType').value,
            from=box.querySelector('#lvFrom').value,to=box.querySelector('#lvTo').value;
          if(!wid||!from||!to||to<from){UI.toast('Select worker and a valid date range','err');return;}
          const days=calc(),t=S.leaveType(type),bal=S.leaveBalance(wid,type,S.today().slice(0,4));
          if(t.balance>0&&days>bal){
            UI.confirm('Leave Balance Exceeded','Only '+bal+' day(s) of '+t.name+' balance remain for '+S.workerName(wid)+'. Submit anyway?',()=>save(),'Submit Anyway');
          }else save();
          function save(){
            db.leaveRequests.unshift({id:S.uid('lv'),workerId:wid,type,from,to,days,
              reason:box.querySelector('#lvReason').value.trim(),certificate:box.querySelector('#lvCert').checked,
              status:'Pending',appliedOn:S.today(),decidedOn:'',decidedBy:''});
            S.log('Applied '+days+' day(s) '+t.name+' for '+S.workerName(wid),'leave');S.save();close();UI.toast('Leave application submitted');render(document.getElementById('viewRoot'));
          }
        };
      }
    });
  }
  function mini(l,v,c,ico){return `<div class="kpi" style="--kpi-bg:${c}1c;--kpi-fg:${c}"><div><div class="kpi-label">${l}</div><div class="kpi-val">${v}</div></div><div class="kpi-icon">${UI.icon(ico)}</div></div>`;}
  return {render,applyForm,decide};
})();
