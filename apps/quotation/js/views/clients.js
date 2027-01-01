/* ==========================================================================
   Clients — database of clients for quotations
   ========================================================================== */
window.ViewClients = (function(){
  let query='',deb=null;
  function $(id){return document.getElementById(id);}
  function filtered(){
    const ql=(query||'').toLowerCase();
    return S.get().clients.filter(c=>!ql||[c.name,c.company,c.contactPerson,c.email,c.phone,c.address,c.trn].join(' ').toLowerCase().includes(ql))
      .sort((a,b)=>String(a.name||'').localeCompare(String(b.name||'')));
  }
  function render(root){
    const db=S.get();
    root.innerHTML=`
      <div class="page-head">
        <div><h1 class="page-title">Clients</h1><p class="page-desc">Client database — ek baar save karo, har quotation mein naam, email, address auto-fill.</p></div>
        <div class="head-actions">
          <button class="btn" id="clExport">${UI.icon('sheet')} Export Excel</button>
          <button class="btn primary" id="clAdd">${UI.icon('plus')} Add Client</button>
        </div>
      </div>
      <div class="grid g4" style="margin-bottom:14px">
        <div class="kpi" style="--kpi-bg:#e8effc;--kpi-fg:#0a347a"><div class="kpi-label">Total Clients</div><div class="kpi-val">${db.clients.length}</div><div class="kpi-foot">saved in library</div><span class="kpi-icon">${UI.icon('users')}</span></div>
        <div class="kpi" style="--kpi-bg:#dcfce7;--kpi-fg:#15803d"><div class="kpi-label">With Quotations</div><div class="kpi-val">${db.clients.filter(c=>db.quotations.some(q=>q.clientId===c.id)).length}</div><div class="kpi-foot">active clients</div><span class="kpi-icon">${UI.icon('check')}</span></div>
        <div class="kpi" style="--kpi-bg:#fef3c7;--kpi-fg:#b45309"><div class="kpi-label">Approved Quotations</div><div class="kpi-val">${db.quotations.filter(q=>q.status==='Approved').length}</div><div class="kpi-foot">across all clients</div><span class="kpi-icon">${UI.icon('award')}</span></div>
        <div class="kpi" style="--kpi-bg:#e0f2fe;--kpi-fg:#0277b6"><div class="kpi-label">Library Items</div><div class="kpi-val">${db.items.length}</div><div class="kpi-foot"><span class="link-btn" id="clGoItems" style="cursor:pointer;color:var(--accent);font-weight:700">Item Library kholin →</span></div><span class="kpi-icon">${UI.icon('layers')}</span></div>
      </div>
      <div class="card"><div class="card-body">
        <div class="row" style="margin-bottom:12px">
          <div class="search-box" style="flex:1;max-width:360px">${UI.icon('search')}<input type="text" id="clSearch" placeholder="Search client, company, email, phone…"></div>
          <span class="spacer"></span><span class="small muted" id="clCount"></span>
        </div>
        <div class="table-wrap"><table class="tbl">
          <thead><tr><th>Client</th><th>Contact</th><th>Phone / Email</th><th>TRN</th><th class="num">Quotes</th><th style="width:230px">Actions</th></tr></thead>
          <tbody id="clRows"></tbody>
        </table></div>
        <div id="clEmpty"></div>
      </div></div>`;
    const sIn=$('clSearch');sIn.value=query||'';
    sIn.addEventListener('input',()=>{clearTimeout(deb);const pos=sIn.selectionStart,val=sIn.value;deb=setTimeout(()=>{query=val;draw();const n=$('clSearch');n.value=val;n.focus();try{n.setSelectionRange(pos,pos);}catch(e){}},140);});
    $('clAdd').onclick=()=>openSheet(null);
    $('clExport').onclick=()=>{XLS.clientsExcel();UI.toast('Clients Excel downloaded');};
    const gi=$('clGoItems');if(gi)gi.onclick=()=>App.nav('items');
    draw();
  }
  function draw(){
    const list=filtered(),db=S.get();
    $('clCount').textContent=list.length+' client(s)';
    $('clRows').innerHTML=list.map(c=>{
      const qs=db.quotations.filter(q=>q.clientId===c.id);
      const val=qs.filter(q=>q.status==='Approved').reduce((a,q)=>a+S.quoteTotals(q).grand,0);
      return `<tr>
        <td><div class="cell-name">${UI.avatar(c.name)}<div><b>${S.esc(c.name)}</b><div class="small muted">${S.esc(c.company||'')}</div></div></div></td>
        <td>${S.esc(c.contactPerson||'—')}<div class="small muted">${S.esc(c.address||'')}</div></td>
        <td>${S.esc(c.phone||'—')}<div class="small">${S.esc(c.email||'')}</div></td>
        <td>${S.esc(c.trn||'—')}</td>
        <td class="num"><b>${qs.length}</b>${val?'<div class="small muted">'+S.moneyFmt(val,db.settings.currency||'AED')+' approved</div>':''}</td>
        <td><div class="row" style="gap:5px;flex-wrap:wrap">
          <button class="btn xs primary" data-act="newq" data-id="${c.id}">${UI.icon('plus')} Quotation</button>
          <button class="btn xs" data-act="edit" data-id="${c.id}">${UI.icon('edit')} Edit</button>
          <button class="btn xs danger" data-act="del" data-id="${c.id}" title="Delete">${UI.icon('trash')}</button>
        </div></td></tr>`;
    }).join('');
    $('clEmpty').innerHTML=list.length?'':UI.empty('users','No clients found','Search change karo ya naya client add karo.','<button class="btn primary" id="clEmptyAdd">'+UI.icon('plus')+' Add Client</button>');
    const ea=$('clEmptyAdd');if(ea)ea.onclick=()=>openSheet(null);
    $('clRows').onclick=e=>{
      const b=e.target.closest('[data-act]');if(!b)return;
      const c=S.clientById(b.dataset.id);if(!c)return;
      if(b.dataset.act==='edit')openSheet(c);
      if(b.dataset.act==='newq')ViewStudio.newQuoteForClient(c.id);
      if(b.dataset.act==='del')UI.confirm('Delete client?',c.name+' delete ho jayega. Purane quotations par client details snapshot ke roop mein rahenge, lekin link hat jayega.',()=>{
        const d=S.get();d.clients=d.clients.filter(x=>x.id!==c.id);
        d.quotations.forEach(q=>{if(q.clientId===c.id)q.clientId='';});
        S.log('Client deleted '+c.name,'client');S.save(true);UI.toast('Client deleted');draw();
      },'Delete');
    };
  }
  function openSheet(c){
    const isEdit=!!c;c=c||{name:'',company:'',contactPerson:'',email:'',phone:'',address:'',trn:'',notes:''};
    const f=(label,id,val,ph,type)=>'<div class="field"><label>'+label+'</label><input type="'+(type||'text')+'" id="'+id+'" value="'+S.esc(val||'')+'" placeholder="'+S.esc(ph||'')+'"></div>';
    UI.sheet({
      title:isEdit?'Edit Client':'Add Client',sub:'Quotation Studio mein is client ko one-click select kar sakoge.',
      body:`<div class="grid g2">
        ${f('Client Name *','cfName',c.name,'Company / person name')}
        ${f('Company','cfCompany',c.company,'Company name')}
        ${f('Contact Person','cfContact',c.contactPerson,'Mr. Ahmed')}
        ${f('Phone','cfPhone',c.phone,'+971 …')}
        ${f('Email','cfEmail',c.email,'email@example.com','email')}
        ${f('TRN / VAT No.','cfTrn',c.trn,'Tax registration no.')}
        <div class="field span2"><label>Address</label><input type="text" id="cfAddress" value="${S.esc(c.address||'')}" placeholder="City, Country"></div>
        <div class="field span2"><label>Notes</label><textarea id="cfNotes" rows="3">${S.esc(c.notes||'')}</textarea></div>
      </div>`,
      footer:'<button class="btn" data-close="1">Cancel</button><button class="btn primary" id="cfSave">'+UI.icon('check')+' '+(isEdit?'Save Changes':'Add Client')+'</button>',
      onOpen:(box,close)=>{
        box.querySelector('#cfSave').onclick=()=>{
          const name=box.querySelector('#cfName').value.trim();
          if(!name)return UI.toast('Client name zaroor daalo','warn');
          const payload={name,company:box.querySelector('#cfCompany').value.trim()||name,
            contactPerson:box.querySelector('#cfContact').value.trim(),phone:box.querySelector('#cfPhone').value.trim(),
            email:box.querySelector('#cfEmail').value.trim(),trn:box.querySelector('#cfTrn').value.trim(),
            address:box.querySelector('#cfAddress').value.trim(),notes:box.querySelector('#cfNotes').value};
          if(isEdit){Object.assign(c,payload);S.log('Client updated '+name,'client');UI.toast('Client update ho gaya');}
          else{S.get().clients.push(Object.assign({id:S.uid('cl'),createdAt:new Date().toISOString()},payload));S.log('Client added '+name,'client');UI.toast('Client add ho gaya');}
          S.save(true);close();draw();
        };
      }
    });
  }
  return {render};
})();
