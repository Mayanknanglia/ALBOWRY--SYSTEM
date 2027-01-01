/* ==========================================================================
   Backup & Restore — Full JSON backup, snapshots, activity log, data health
   ========================================================================== */
window.ViewBackup = (function(){
  function render(root){
    const db=S.get(),snaps=S.snapshots(),sizeKB=Math.round(JSON.stringify(db).length/1024);
    root.innerHTML=`
      <div class="page-head">
        <div><h1 class="page-title">Backup, Restore & Data Center</h1>
          <p class="page-desc">Your complete workforce database stays on your device. Export a full backup anytime, create snapshots, restore, or export everything to Excel.</p></div>
        <div class="head-actions"><button class="btn primary" data-action="backup-export">${UI.icon('download')} Export Full Backup</button></div>
      </div>
      <div class="grid g4" style="margin-bottom:16px">
        ${mini('Workers',db.workers.length,'#0b5ed7','users')}
        ${mini('Attendance Days',Object.keys(db.attendance).length,'#16a34a','calendar')}
        ${mini('Projects',db.projects.length,'#0d9488','briefcase')}
        ${mini('Database Size',sizeKB+' KB','#7c4dff','database')}
      </div>
      <div class="grid g2">
        <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('shield')} Full Backup & Restore</h3></div><div class="card-body">
          <div class="banner" style="margin-bottom:14px"><div class="banner-icon">${UI.icon('info')}</div><div><strong>Local-first & Portable</strong>
            <p>All records auto-save to this browser. Download a JSON backup regularly — it contains every worker, daily attendance entry, leave, payroll, project and setting, and can be restored on any computer.</p></div></div>
          <div class="row" style="gap:8px">
            <button class="btn primary" id="bkExport">${UI.icon('download')} Download Full Backup (.json)</button>
            <button class="btn" id="bkImportBtn">${UI.icon('upload')} Restore from Backup</button>
            <input type="file" id="bkFile" accept=".json,application/json" style="display:none">
          </div>
          <div class="divider"></div>
          <h4 style="margin:0 0 8px;font-size:12.5px">One-Click Exports</h4>
          <div class="row" style="gap:7px">
            <button class="btn sm" data-action="xls-full">${UI.icon('sheet')} Complete Excel Workbook</button>
            <button class="btn sm" data-action="xls-workers">${UI.icon('sheet')} Workers Directory</button>
            <button class="btn sm" data-action="pdf-payslips">${UI.icon('file')} All Payslips PDF</button>
            <button class="btn sm" data-action="pdf-directory">${UI.icon('file')} Directory PDF</button>
          </div>
          ${db.meta.lastBackupAt?`<p class="hint" style="margin-top:10px">Last backup exported: ${new Date(db.meta.lastBackupAt).toLocaleString()}</p>`:''}
        </div></div>

        <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('archive')} Snapshot History</h3>
          <button class="btn sm" id="snapNow">${UI.icon('plus')} Create Snapshot</button></div>
          <div class="card-body" style="padding:10px 16px">
            ${snaps.length?snaps.map(s=>`<div class="act-item"><div class="act-dot">${UI.icon('archive')}</div>
              <div style="flex:1"><div class="act-text">${S.esc(s.label)}</div><div class="act-time">${new Date(s.ts).toLocaleString()} · ${Math.round(s.size/1024)} KB</div></div>
              <button class="btn xs" data-restore-snap="${s.id}">Restore</button></div>`).join(''):
              '<div class="empty" style="padding:24px">'+UI.icon('archive')+'<div class="small">No snapshots yet. Create one before major edits.</div></div>'}
            <p class="hint" style="margin-top:10px">Up to 6 automatic/manual snapshots are kept in this browser.</p>
          </div></div>
      </div>

      <div class="card" style="margin-top:14px"><div class="card-head"><h3 class="card-title">${UI.icon('bolt')} Audit Trail / Recent Activity (${db.activity.length})</h3></div>
        <div class="card-body" style="padding:8px 16px;max-height:320px;overflow:auto">
          ${db.activity.slice(0,60).map(a=>`<div class="act-item"><div class="act-dot">${UI.icon('check')}</div>
            <div style="flex:1"><div class="act-text">${S.esc(a.text)}</div><div class="act-time">${new Date(a.ts).toLocaleString()} · by ${S.esc(a.user||'Admin')}</div></div></div>`).join('')||UI.empty('bolt','No activity')}
        </div></div>`;
    root.querySelector('#bkExport').onclick=()=>{const fn=S.exportBackup();UI.toast('Backup downloaded: '+fn);render(root);};
    root.querySelector('#bkImportBtn').onclick=()=>root.querySelector('#bkFile').click();
    root.querySelector('#bkFile').onchange=e=>{
      const f=e.target.files[0];if(!f)return;
      const rd=new FileReader();rd.onload=ev=>{
        try{
          const parsed=JSON.parse(ev.target.result);
          UI.sheet({title:'Restore Backup',size:'narrow',
            body:`<p style="margin:0 0 12px">File: <b>${S.esc(f.name)}</b><br>
              Contains <b>${(parsed.data||parsed).workers?.length||0}</b> workers and <b>${Object.keys((parsed.data||parsed).attendance||{}).length}</b> attendance days.</p>
              <p class="small muted">Choose <b>Replace</b> to restore the exact backup (current data overwritten), or <b>Merge</b> to combine workers/attendance with your current data.</p>`,
            footer:'<button class="btn" data-close="1">Cancel</button><button class="btn" id="bkMerge">Merge Data</button><button class="btn primary" id="bkReplace">Replace All</button>',
            onOpen:(box,close)=>{
              box.querySelector('#bkReplace').onclick=()=>{try{S.importBackup(parsed,'replace');close();UI.toast('Backup restored (replaced)');App.refresh();}catch(err){UI.toast(err.message,'err');}};
              box.querySelector('#bkMerge').onclick=()=>{try{S.importBackup(parsed,'merge');close();UI.toast('Backup merged');App.refresh();}catch(err){UI.toast(err.message,'err');}};
            }});
        }catch(err){UI.toast('Invalid backup file: '+err.message,'err');}
      };rd.readAsText(f);
    };
    root.querySelector('#snapNow').onclick=()=>{
      const ok=S.createSnapshot('Manual snapshot · '+S.today());
      if(!ok)UI.toast('Browser storage full — export a backup instead','warn');else UI.toast('Snapshot created');
      render(root);
    };
    root.querySelectorAll('[data-restore-snap]').forEach(b=>b.onclick=()=>UI.confirm('Restore Snapshot','Replace current data with this snapshot? Current unsaved changes will be lost.',()=>{
      try{S.restoreSnapshot(b.dataset.restoreSnap);UI.toast('Snapshot restored');App.refresh();}catch(e){UI.toast(e.message,'err');}
    },'Restore'));
  }
  function mini(l,v,c,ico){return `<div class="kpi" style="--kpi-bg:${c}1c;--kpi-fg:${c}"><div><div class="kpi-label">${l}</div><div class="kpi-val">${v}</div></div><div class="kpi-icon">${UI.icon(ico)}</div></div>`;}
  return {render};
})();
