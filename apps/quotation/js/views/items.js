/* ==========================================================================
   Item Library — reusable rate library for Studio
   ========================================================================== */
window.ViewItems = (function(){
  let query='',catFilter='All',deb=null;
  function $(id){return document.getElementById(id);}
  function categories(){return ['All',...new Set(S.get().items.map(i=>i.category).filter(Boolean))];}
  function filtered(){
    const ql=(query||'').toLowerCase();
    return S.get().items.filter(it=>{
      if(catFilter!=='All'&&(it.category||'')!==catFilter)return false;
      return !ql||[it.name,it.description,it.category,it.unit].join(' ').toLowerCase().includes(ql);
    }).sort((a,b)=>String(a.category||'').localeCompare(String(b.category||''))||String(a.name||'').localeCompare(String(b.name||'')));
  }
  function render(root){
    const db=S.get();
    root.innerHTML=`
      <div class="page-head">
        <div><h1 class="page-title">Item Library</h1><p class="page-desc">Rates ek baar yahan daalo — Studio mein one click se quotation item ban jayega.</p></div>
        <div class="head-actions">
          <button class="btn" id="itExport">${UI.icon('sheet')} Export Excel</button>
          <button class="btn primary" id="itAdd">${UI.icon('plus')} Add Item</button>
        </div>
      </div>
      <div class="grid g4" style="margin-bottom:14px">
        <div class="kpi" style="--kpi-bg:#e8effc;--kpi-fg:#0a347a"><div class="kpi-label">Library Items</div><div class="kpi-val">${db.items.length}</div><div class="kpi-foot">reusable rates</div><span class="kpi-icon">${UI.icon('package')}</span></div>
        <div class="kpi" style="--kpi-bg:#fef3c7;--kpi-fg:#b45309"><div class="kpi-label">Categories</div><div class="kpi-val">${categories().length-1}</div><div class="kpi-foot">Exhibition, Joinery, Outdoor…</div><span class="kpi-icon">${UI.icon('layers')}</span></div>
        <div class="kpi" style="--kpi-bg:#dcfce7;--kpi-fg:#15803d"><div class="kpi-label">Avg Rate</div><div class="kpi-val" style="font-size:19px;padding-top:5px">${S.moneyFmt(db.items.length?db.items.reduce((a,i)=>a+S.num(i.rate),0)/db.items.length:0,'AED')}</div><div class="kpi-foot">base currency AED</div><span class="kpi-icon">${UI.icon('wallet')}</span></div>
        <div class="kpi" style="--kpi-bg:#e0f2fe;--kpi-fg:#0277b6"><div class="kpi-label">Units</div><div class="kpi-val">${new Set(db.items.map(i=>i.unit)).size}</div><div class="kpi-foot">m² · L.S. · Nos · Day…</div><span class="kpi-icon">${UI.icon('ruler' in UI.icon? 'table':'table')}</span></div>
      </div>
      <div class="card"><div class="card-body">
        <div class="tabs" id="itTabs">${categories().map(c=>`<button class="tab ${c===catFilter?'active':''}" data-cat="${S.esc(c)}">${S.esc(c)}</button>`).join('')}</div>
        <div class="row" style="margin-bottom:12px">
          <div class="search-box" style="flex:1;max-width:360px">${UI.icon('search')}<input type="text" id="itSearch" placeholder="Search item name or description…"></div>
          <span class="spacer"></span><span class="small muted" id="itCount"></span>
        </div>
        <div class="table-wrap"><table class="tbl">
          <thead><tr><th>Item</th><th>Category</th><th>Unit</th><th class="num">Rate (AED)</th><th style="width:180px">Actions</th></tr></thead>
          <tbody id="itRows"></tbody>
        </table></div>
        <div id="itEmpty"></div>
      </div></div>`;
    const sIn=$('itSearch');sIn.value=query||'';
    sIn.addEventListener('input',()=>{clearTimeout(deb);const pos=sIn.selectionStart,val=sIn.value;deb=setTimeout(()=>{query=val;draw();const n=$('itSearch');n.value=val;n.focus();try{n.setSelectionRange(pos,pos);}catch(e){}},140);});
    $('itTabs').onclick=e=>{const b=e.target.closest('[data-cat]');if(!b)return;catFilter=b.dataset.cat;document.querySelectorAll('#itTabs .tab').forEach(t=>t.classList.toggle('active',t.dataset.cat===catFilter));draw();};
    $('itAdd').onclick=()=>openSheet(null);
    $('itExport').onclick=()=>{XLS.itemsExcel();UI.toast('Item Library Excel downloaded');};
    draw();
  }
  function draw(){
    const list=filtered();
    $('itCount').textContent=list.length+' item(s)';
    $('itRows').innerHTML=list.map(it=>`<tr>
      <td><b>${S.esc(it.name)}</b><div class="small muted">${S.esc(it.description||'')}</div></td>
      <td><span class="badge blue">${S.esc(it.category||'General')}</span></td>
      <td>${S.esc(it.unit||'L.S.')}</td>
      <td class="num"><b>${S.moneyFmt(it.rate,'AED')}</b></td>
      <td><div class="row" style="gap:5px">
        <button class="btn xs primary" data-act="use" data-id="${it.id}" title="Studio mein use karo">${UI.icon('plus')} Use</button>
        <button class="btn xs" data-act="edit" data-id="${it.id}">${UI.icon('edit')} Edit</button>
        <button class="btn xs danger" data-act="del" data-id="${it.id}" title="Delete">${UI.icon('trash')}</button>
      </div></td></tr>`).join('');
    $('itEmpty').innerHTML=list.length?'':UI.empty('package','No items found','Search/category change karo ya naya item add karo.','<button class="btn primary" id="itEmptyAdd">'+UI.icon('plus')+' Add Item</button>');
    const ea=$('itEmptyAdd');if(ea)ea.onclick=()=>openSheet(null);
    $('itRows').onclick=e=>{
      const b=e.target.closest('[data-act]');if(!b)return;
      const it=S.get().items.find(x=>x.id===b.dataset.id);if(!it&&b.dataset.act!=='use')return;
      if(b.dataset.act==='edit'&&it)openSheet(it);
      if(b.dataset.act==='use'){
        App.nav('studio');
        setTimeout(()=>{
          const sel=document.getElementById('qLibSelect');
          if(sel){sel.value=b.dataset.id;const btn=document.getElementById('qLibAdd');if(btn)btn.click();}
        },80);
      }
      if(b.dataset.act==='del'&&it)UI.confirm('Delete item?',it.name+' library se delete ho jayega. Purane quotations unaffected rahenge.',()=>{
        const d=S.get();d.items=d.items.filter(x=>x.id!==it.id);S.log('Library item deleted '+it.name,'item');S.save(true);UI.toast('Item deleted');render(document.getElementById('viewRoot'));
      },'Delete');
    };
  }
  function openSheet(it){
    const isEdit=!!it;it=it||{name:'',description:'',unit:'L.S.',rate:0,category:'',notes:''};
    UI.sheet({
      title:isEdit?'Edit Library Item':'Add Library Item',sub:'Rate AED mein rakho — Studio mein quotation currency ke hisaab se edit kar sakte ho.',
      body:`<div class="grid g2">
        <div class="field span2"><label>Item Name *</label><input type="text" id="ifName" value="${S.esc(it.name||'')}" placeholder="e.g. Teak Wood Pergola"></div>
        <div class="field span2"><label>Description (quotation mein dikhega)</label><textarea id="ifDesc" rows="3">${S.esc(it.description||'')}</textarea></div>
        <div class="field"><label>Unit</label><select id="ifUnit">${S.UNITS.map(u=>'<option'+(u===(it.unit||'L.S.')?' selected':'')+'>'+u+'</option>').join('')}<option${it.unit&&!S.UNITS.includes(it.unit)?' selected':''}>${S.esc(it.unit&&!S.UNITS.includes(it.unit)?it.unit:'')}</option></select></div>
        <div class="field"><label>Rate (AED)</label><input type="number" id="ifRate" min="0" step="0.01" value="${S.num(it.rate)}"></div>
        <div class="field"><label>Category</label><input type="text" id="ifCat" value="${S.esc(it.category||'')}" placeholder="Exhibition / Joinery / Outdoor…" list="ifCatList"><datalist id="ifCatList">${['Exhibition','Joinery','Furniture','Outdoor','Electrical','Workshop','Logistics','Labour'].map(c=>'<option value="'+c+'">').join('')}</datalist></div>
        <div class="field"><label>Notes (internal)</label><input type="text" id="ifNotes" value="${S.esc(it.notes||'')}" placeholder="Optional"></div>
      </div>`,
      footer:'<button class="btn" data-close="1">Cancel</button><button class="btn primary" id="ifSave">'+UI.icon('check')+' '+(isEdit?'Save Changes':'Add Item')+'</button>',
      onOpen:(box,close)=>{
        box.querySelector('#ifSave').onclick=()=>{
          const name=box.querySelector('#ifName').value.trim();
          if(!name)return UI.toast('Item name zaroor daalo','warn');
          const unit=box.querySelector('#ifUnit').value.trim()||'L.S.';
          const payload={name,description:box.querySelector('#ifDesc').value.trim(),unit,rate:S.num(box.querySelector('#ifRate').value),category:box.querySelector('#ifCat').value.trim(),notes:box.querySelector('#ifNotes').value.trim()};
          if(isEdit){Object.assign(it,payload);S.log('Library item updated '+name,'item');UI.toast('Item update ho gaya');}
          else{S.get().items.push(Object.assign({id:S.uid('it'),createdAt:new Date().toISOString()},payload));S.log('Library item added '+name,'item');UI.toast('Item add ho gaya');}
          S.save(true);close();render(document.getElementById('viewRoot'));
        };
      }
    });
  }
  return {render};
})();
