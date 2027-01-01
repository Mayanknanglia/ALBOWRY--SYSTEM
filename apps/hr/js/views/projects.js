/* ==========================================================================
   Projects / Sites — Crew assignment & site-wise manpower tracking
   ========================================================================== */
window.ViewProjects = (function(){
  function render(root){
    const db=S.get(),ym=S.curMonth();
    root.innerHTML=`
      <div class="page-head">
        <div><h1 class="page-title">Projects & Work Sites</h1>
          <p class="page-desc">Track which worker is working on which project, crew strength, site-wise attendance and monthly manpower cost.</p></div>
        <div class="head-actions">
          <button class="btn" data-action="xls-workers">${UI.icon('sheet')} Workers Excel</button>
          <button class="btn primary" data-action="new-project">${UI.icon('plus')} New Project / Site</button>
        </div>
      </div>
      <div class="grid g3">
        ${db.projects.map(p=>{
          const crew=(p.workerIds||[]).map(S.worker).filter(Boolean);
          const todayPresent=crew.filter(w=>['Present','On Duty','Work From Site','Half Day'].includes(S.entry(S.today(),w.id)?.status)).length;
          const ot=S.totals(S.payrollRows(ym).filter(r=>(p.workerIds||[]).includes(r.workerId))).otHours;
          return `<div class="card">
            <div class="card-head"><h3 class="card-title">${UI.icon('briefcase')} <span title="${S.esc(p.name)}">${S.esc(p.name.length>28?p.name.slice(0,28)+'…':p.name)}</span></h3>
              <span class="badge ${p.status==='Active'?'green':''}">${S.esc(p.status)}</span></div>
            <div class="card-body">
              <div class="kv-list" style="margin-bottom:12px">
                ${kv('Code',p.code)}${kv('Client',p.client)}${kv('Location',p.location)}
                ${kv('Period',S.shortDate(p.startDate)+' → '+(p.endDate?S.shortDate(p.endDate):'Ongoing'))}
              </div>
              <div class="row" style="gap:6px;margin-bottom:10px">
                <span class="badge blue">${crew.length} assigned</span>
                <span class="badge green">${todayPresent} present today</span>
                <span class="badge amber">${S.round2(ot)}h OT (${S.monthLabel(ym).split(' ')[0]})</span>
              </div>
              <div class="row" style="gap:6px">
                <button class="btn sm" data-crew="${p.id}">${UI.icon('users')} Manage Crew</button>
                <button class="btn sm" data-rep-pdf="${p.id}">${UI.icon('file')} PDF</button>
                <button class="btn sm" data-rep-xls="${p.id}">${UI.icon('sheet')} Excel</button>
                <span class="spacer"></span>
                <button class="btn sm icon" data-edit-prj="${p.id}">${UI.icon('edit')}</button>
                <button class="btn sm icon danger" data-del-prj="${p.id}">${UI.icon('trash')}</button>
              </div>
              ${crew.length?`<div class="divider"></div><div class="row" style="gap:5px">${crew.slice(0,8).map(w=>`<span class="badge" title="${S.esc(w.name)}">${UI.initials(w.name)} ${S.esc(w.name.split(' ')[0])}</span>`).join('')}${crew.length>8?`<span class="badge">+${crew.length-8}</span>`:''}</div>`:''}
            </div></div>`;
        }).join('')}
      </div>
      <div class="card" style="margin-top:14px"><div class="card-head"><h3 class="card-title">${UI.icon('users')} Worker → Site Assignment Overview</h3>
        <span class="small muted">Each worker's default project is used in daily attendance, and can be overridden per day</span></div>
        <div class="card-body" style="padding:0"><div class="table-wrap" style="border:0;border-radius:0"><table class="tbl compact"><thead><tr>
          <th>Worker</th><th>Trade</th><th>Category</th><th>Assigned Site</th><th>Change Site</th><th>Contract Period</th>
        </tr></thead><tbody>
        ${db.workers.map(w=>`<tr>
          <td><div class="cell-name">${UI.avatar(w,22)}<div>${S.esc(w.name)}<div class="tiny muted">${S.esc(w.code)}</div></div></div></td>
          <td>${S.esc(w.role)}</td><td>${UI.categoryBadge(w)}</td>
          <td>${S.esc(db.projects.find(p=>p.id===w.projectId)?.name||'Unassigned')}</td>
          <td><select class="assign-sel" data-wid="${w.id}" style="width:190px">${UI.selectOptions(db.projects.map(p=>({value:p.id,label:p.name})),w.projectId||'','Unassigned')}</select></td>
          <td class="small">${S.shortDate(w.contractStart||w.joinDate)} → ${w.contractEnd?S.shortDate(w.contractEnd):'Open'}</td>
        </tr>`).join('')}
        </tbody></table></div></div></div>`;
    root.querySelectorAll('.assign-sel').forEach(sel=>sel.onchange=()=>{
      const w=S.worker(sel.dataset.wid),old=w.projectId,now=sel.value;
      if(old){const op=db.projects.find(p=>p.id===old);if(op)op.workerIds=(op.workerIds||[]).filter(x=>x!==w.id);}
      w.projectId=now;
      if(now){const np=db.projects.find(p=>p.id===now);if(np&&!np.workerIds.includes(w.id))np.workerIds.push(w.id);}
      S.log('Assigned '+w.name+' to '+(db.projects.find(p=>p.id===now)?.name||'Unassigned'),'worker');
      S.save();UI.toast('Crew assignment updated');render(root);
    });
    root.querySelectorAll('[data-crew]').forEach(b=>b.onclick=()=>crewSheet(b.dataset.crew));
    root.querySelectorAll('[data-rep-pdf]').forEach(b=>b.onclick=()=>PDF.projectReport(S.get().projects.find(p=>p.id===b.dataset.repPdf),S.curMonth()));
    root.querySelectorAll('[data-rep-xls]').forEach(b=>b.onclick=()=>XLS.projectExcel(S.get().projects.find(p=>p.id===b.dataset.repXls),S.curMonth()));
    root.querySelectorAll('[data-edit-prj]').forEach(b=>b.onclick=()=>form(S.get().projects.find(p=>p.id===b.dataset.editPrj)));
    root.querySelectorAll('[data-del-prj]').forEach(b=>b.onclick=()=>{
      const p=S.get().projects.find(x=>x.id===b.dataset.delPrj);
      UI.confirm('Delete Project','Delete '+p.name+'? Workers remain in the directory but become Unassigned.',()=>{
        const db=S.get();db.projects=db.projects.filter(x=>x.id!==p.id);db.workers.forEach(w=>{if(w.projectId===p.id)w.projectId='';});
        S.log('Deleted project '+p.name);S.save();render(root);
      },'Delete Project');
    });
  }
  function kv(k,v){return `<div class="kv"><span class="k">${S.esc(k)}</span><span class="v small">${S.esc(v||'—')}</span></div>`;}

  function form(existing){
    const p=existing?JSON.parse(JSON.stringify(existing)):{id:S.uid('prj'),code:'PRJ-'+S.today().slice(0,4)+'-'+String(S.get().projects.length+1).padStart(2,'0'),
      name:'',client:'',location:'Sharjah, UAE',startDate:S.today(),endDate:'',status:'Active',budget:0,notes:'',workerIds:[]};
    UI.sheet({title:existing?'Edit Project':'New Project / Work Site',size:'narrow',
      body:`<div class="grid g2">
        <div class="field"><label>Project Code</label><input type="text" id="pjCode" value="${S.esc(p.code)}"></div>
        <div class="field"><label>Status</label><select id="pjStatus">${UI.selectOptions(['Active','Planned','On Hold','Completed'],p.status)}</select></div>
        <div class="field span2"><label>Project / Site Name *</label><input type="text" id="pjName" value="${S.esc(p.name)}" placeholder="e.g. Exhibition Stand — ADNEC"></div>
        <div class="field"><label>Client</label><input type="text" id="pjClient" value="${S.esc(p.client)}"></div>
        <div class="field"><label>Location</label><input type="text" id="pjLocation" value="${S.esc(p.location)}"></div>
        <div class="field"><label>Start Date</label><input type="date" id="pjStart" value="${p.startDate}"></div>
        <div class="field"><label>End Date</label><input type="date" id="pjEnd" value="${p.endDate}"></div>
        <div class="field span2"><label>Budget (${S.get().settings.currency})</label><input type="number" id="pjBudget" value="${p.budget||0}"></div>
        <div class="field span2"><label>Notes</label><textarea id="pjNotes">${S.esc(p.notes||'')}</textarea></div>
      </div>`,
      footer:'<button class="btn" data-close="1">Cancel</button><button class="btn primary" id="pjSave">Save Project</button>',
      onOpen:(box,close)=>{box.querySelector('#pjSave').onclick=()=>{
        const name=box.querySelector('#pjName').value.trim();if(!name){UI.toast('Project name required','err');return;}
        Object.assign(p,{code:box.querySelector('#pjCode').value,name,status:box.querySelector('#pjStatus').value,
          client:box.querySelector('#pjClient').value,location:box.querySelector('#pjLocation').value,
          startDate:box.querySelector('#pjStart').value,endDate:box.querySelector('#pjEnd').value,
          budget:S.num(box.querySelector('#pjBudget').value),notes:box.querySelector('#pjNotes').value});
        const db=S.get();if(!existing)db.projects.push(p);
        S.log((existing?'Updated':'Created')+' project '+p.name);S.save();close();render(document.getElementById('viewRoot'));UI.toast('Project saved');
      };}
    });
  }
  function crewSheet(pid){
    const db=S.get(),p=db.projects.find(x=>x.id===pid);if(!p)return;
    const sel=new Set(p.workerIds||[]);
    UI.sheet({title:'Manage Crew · '+p.name,sub:'Select workers assigned to this project / work site',
      body:`<div class="row" style="margin-bottom:10px"><button class="btn sm" id="crAll">Select All</button><button class="btn sm" id="crNone">Clear All</button>
        <span class="spacer"></span><span class="badge blue" id="crCount">${sel.size} selected</span></div>
        <div class="table-wrap"><table class="tbl compact"><thead><tr><th style="width:34px"></th><th>Worker</th><th>Trade</th><th>Employment</th><th>Pay Basis</th><th>Current Site</th></tr></thead><tbody>
        ${db.workers.map(w=>`<tr><td><input type="checkbox" class="crChk" value="${w.id}" ${sel.has(w.id)?'checked':''}></td>
          <td><div class="cell-name">${UI.avatar(w,22)}<div>${S.esc(w.name)}<div class="tiny muted">${S.esc(w.code)}</div></div></div></td>
          <td>${S.esc(w.role)}</td><td>${UI.categoryBadge(w)}</td><td>${UI.payBasisBadge(w)}</td>
          <td>${S.esc(db.projects.find(x=>x.id===w.projectId)?.name||'Unassigned')}</td></tr>`).join('')}
        </tbody></table></div>`,
      footer:'<button class="btn" data-close="1">Cancel</button><button class="btn primary" id="crSave">Save Crew Assignment</button>',
      onOpen:(box,close)=>{
        const cnt=()=>box.querySelector('#crCount').textContent=box.querySelectorAll('.crChk:checked').length+' selected';
        box.querySelectorAll('.crChk').forEach(c=>c.onchange=cnt);
        box.querySelector('#crAll').onclick=()=>{box.querySelectorAll('.crChk').forEach(c=>c.checked=true);cnt();};
        box.querySelector('#crNone').onclick=()=>{box.querySelectorAll('.crChk').forEach(c=>c.checked=false);cnt();};
        box.querySelector('#crSave').onclick=()=>{
          const chosen=Array.from(box.querySelectorAll('.crChk:checked')).map(c=>c.value);
          p.workerIds=chosen;
          db.workers.forEach(w=>{
            if(chosen.includes(w.id)){if(w.projectId!==p.id)w.projectId=p.id;}
            else if(w.projectId===p.id)w.projectId='';
          });
          S.log('Updated crew for '+p.name+' ('+chosen.length+' workers)');S.save();close();render(document.getElementById('viewRoot'));UI.toast('Crew updated');
        };
      }
    });
  }
  return {render,form,crewSheet};
})();
