/* ==========================================================================
   Quotations — list, filters, KPIs, quick actions
   ========================================================================== */
window.ViewList = (function(){
  let filterStatus='All',query='',deb=null;

  function totalsByStatus(st,cur){
    return S.get().quotations.filter(q=>(!st||q.status===st)&&(!cur||q.currency===cur))
      .reduce((a,q)=>a+S.quoteTotals(q).grand,0);
  }
  function filtered(){
    const ql=(query||'').toLowerCase();
    return S.get().quotations.filter(q=>{
      if(filterStatus!=='All'&&q.status!==filterStatus)return false;
      if(!ql)return true;
      return [q.number,q.clientName,q.clientCompany,q.projectTitle,q.location,q.reference,q.contactPerson,q.clientEmail]
        .join(' ').toLowerCase().includes(ql);
    }).sort((a,b)=>String(b.number||'').localeCompare(String(a.number||''))||String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
  }

  function render(root){
    const db=S.get();
    const counts={};S.QUOTE_STATUSES.forEach(s=>counts[s]=db.quotations.filter(q=>q.status===s).length);
    const mainCur=db.settings.currency||'AED';
    const activeVal=db.quotations.filter(q=>q.status==='Approved'||q.status==='Sent').reduce((a,q)=>a+(q.currency===mainCur?S.quoteTotals(q).grand:0),0);
    root.innerHTML=`
      <div class="page-head">
        <div><h1 class="page-title">Quotations</h1>
        <p class="page-desc">Sab quotations ek jagah — status filter, search, PDF/Excel aur quick actions.</p></div>
        <div class="head-actions">
          <button class="btn" id="qlExport">${UI.icon('sheet')} Export Excel</button>
          <button class="btn primary" id="qlNew">${UI.icon('plus')} New Quotation</button>
        </div>
      </div>
      <div class="grid g4" style="margin-bottom:14px">
        <div class="kpi" style="--kpi-bg:#e8effc;--kpi-fg:#0a347a"><div class="kpi-label">Total Quotations</div><div class="kpi-val">${db.quotations.length}</div><div class="kpi-foot">${counts.Approved||0} approved · ${counts.Sent||0} sent</div><span class="kpi-icon">${UI.icon('file')}</span></div>
        <div class="kpi" style="--kpi-bg:#eef2f7;--kpi-fg:#475569"><div class="kpi-label">Draft</div><div class="kpi-val">${counts.Draft||0}</div><div class="kpi-foot">value ${S.moneyFmt(totalsByStatus('Draft',mainCur),mainCur)}</div><span class="kpi-icon">${UI.icon('edit')}</span></div>
        <div class="kpi" style="--kpi-bg:#e0f2fe;--kpi-fg:#0277b6"><div class="kpi-label">Sent</div><div class="kpi-val">${counts.Sent||0}</div><div class="kpi-foot">value ${S.moneyFmt(totalsByStatus('Sent',mainCur),mainCur)}</div><span class="kpi-icon">${UI.icon('check')}</span></div>
        <div class="kpi" style="--kpi-bg:#dcfce7;--kpi-fg:#15803d"><div class="kpi-label">Approved Value</div><div class="kpi-val" style="font-size:19px;padding-top:5px">${S.moneyFmt(activeVal,mainCur)}</div><div class="kpi-foot">Sent + Approved · ${mainCur}</div><span class="kpi-icon">${UI.icon('award')}</span></div>
      </div>
      <div class="card" style="margin-bottom:14px"><div class="card-body">
        <div class="row" style="margin-bottom:4px"><b style="font-size:13px">${UI.icon('chart')} Last 6 Months — Quotation Value</b><span class="spacer"></span><span class="small muted" id="qlWinRate"></span></div>
        <div id="qlChart"></div>
      </div></div>
      <div class="card">
        <div class="card-body">
          <div class="tabs" id="qlTabs">
            ${['All',...S.QUOTE_STATUSES].map(s=>`<button class="tab ${s===filterStatus?'active':''}" data-status="${s}">${s} <span class="badge ${s==='All'?'':({Draft:'',Sent:'blue',Approved:'green',Rejected:'red'})[s]||''}" style="margin-left:4px">${s==='All'?db.quotations.length:counts[s]||0}</span></button>`).join('')}
            <span class="spacer"></span>
            <div class="search-box">${UI.icon('search')}<input type="text" id="qlSearch" placeholder="Search no., client, project…"></div>
          </div>
          <div class="table-wrap">
            <table class="tbl">
              <thead><tr><th>Quotation</th><th>Client</th><th>Project / Site</th><th>Status</th><th class="num">Grand Total</th><th class="num">Valid Till</th><th style="width:210px">Actions</th></tr></thead>
              <tbody id="qlRows"></tbody>
            </table>
          </div>
          <div id="qlEmpty"></div>
        </div>
      </div>`;
    drawRows();drawChart();
    $('qlSearch').value=query||'';
    const sIn=$('qlSearch');
    sIn.addEventListener('input',()=>{
      clearTimeout(deb);
      const pos=sIn.selectionStart,val=sIn.value;
      deb=setTimeout(()=>{query=val;drawRows();const n=$('qlSearch');n.value=val;n.focus();try{n.setSelectionRange(pos,pos);}catch(e){}},140);
    });
    $('qlTabs').addEventListener('click',e=>{
      const b=e.target.closest('[data-status]');if(!b)return;
      filterStatus=b.dataset.status;
      document.querySelectorAll('#qlTabs .tab').forEach(t=>t.classList.toggle('active',t.dataset.status===filterStatus));
      drawRows();
    });
    $('qlNew').onclick=()=>{ViewStudio.editQuoteClear?ViewStudio.editQuoteClear():null;ViewStudio.newQuoteForClient('');};
    $('qlExport').onclick=()=>{XLS.quotationsExcel();UI.toast('All quotations Excel downloaded');};
  }
  function $(id){return document.getElementById(id);}
  function drawChart(){
    const host=$('qlChart');if(!host)return;
    const db=S.get();const months=[];
    const now=new Date();
    for(let k=5;k>=0;k--){const d=new Date(now.getFullYear(),now.getMonth()-k,1);months.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'));}
    const data=months.map(m=>{
      const qs=db.quotations.filter(q=>String(q.date||'').slice(0,7)===m);
      const val=qs.reduce((a,q)=>{const g=S.quoteTotals(q).grand;const ap=S.approxAED?S.approxAED(g,q.currency):null;return a+(ap!=null?ap:g);},0);
      return {m,count:qs.length,val};
    });
    const max=Math.max(1,...data.map(x=>x.val));
    const names=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    host.innerHTML='<div style="display:flex;gap:10px;align-items:flex-end;height:132px;padding-top:14px">'+data.map(x=>{
      const h=Math.max(3,Math.round(x.val/max*84));
      const lbl=names[Number(x.m.slice(5,7))-1]+' '+x.m.slice(2,4);
      return '<div style="flex:1;text-align:center;min-width:0"><div class="small muted" style="font-weight:700;white-space:nowrap">'+(x.val?S.moneyFmt(x.val,'AED').replace('AED ',''):'—')+'</div><div style="height:'+h+'px;background:linear-gradient(180deg,#0d9488,#0a347a);border-radius:8px 8px 3px 3px;margin:4px auto 0;max-width:64px;transition:height .3s"></div><div class="small" style="margin-top:5px;font-weight:700;color:var(--text-2)">'+lbl+'</div><div class="small muted">'+x.count+' quote'+(x.count===1?'':'s')+'</div></div>';
    }).join('')+'</div>';
    const sent=db.quotations.filter(q=>q.status==='Sent').length,app=db.quotations.filter(q=>q.status==='Approved').length;
    const wr=(sent+app)?Math.round(app/(sent+app)*100):0;
    const wrEl=$('qlWinRate');if(wrEl)wrEl.textContent='Win rate (Sent+Approved): '+wr+'% · '+app+' approved / '+(sent+app)+' decided';
  }
  function drawRows(){
    const tb=$('qlRows');if(!tb)return;
    const list=filtered();
    tb.innerHTML=list.map(q=>{
      const t=S.quoteTotals(q);
      const expired=q.validTill&&q.validTill<S.today()&&q.status==='Draft';
      return `<tr>
        <td><div class="cell-name"><span class="avatar-sm" style="background:${UI.colorFor(q.number)}">${S.esc(S.initials(q.number||'Q'))}</span>
          <div><b>${S.esc(q.number)}</b><div class="small muted">${S.shortDate(q.date)} · ${S.esc(q.currency||'')}</div></div></div></td>
        <td><b>${S.esc(q.clientName||'—')}</b><div class="small muted">${S.esc(q.clientCompany||q.contactPerson||'')}</div></td>
        <td>${S.esc(q.projectTitle||'—')}<div class="small muted">${S.esc(q.location||'')}</div></td>
        <td>${UI.statusBadge(q.status)}${expired?'<div class="small" style="color:#d97706;font-weight:700">Validity expired</div>':''}</td>
        <td class="num"><b>${S.moneyFmt(t.grand,q.currency)}</b>${(()=>{const ap=S.approxAED?S.approxAED(t.grand,q.currency):null;return ap!=null?'<div class="small muted">≈ '+S.moneyFmt(ap,'AED')+'</div>':'';})()}<div class="small muted">${(q.items||[]).length} items</div></td>
        <td class="num">${S.shortDate(q.validTill)}</td>
        <td><div class="row" style="gap:5px;flex-wrap:wrap">
          <button class="btn xs" data-act="edit" data-id="${q.id}" title="Edit in Studio">${UI.icon('edit')} Edit</button>
          <button class="btn xs" data-act="pdf" data-id="${q.id}">${UI.icon('file')} PDF</button>
          <button class="btn xs" data-act="xls" data-id="${q.id}">${UI.icon('sheet')} Excel</button>
          <button class="btn xs" data-act="wa" data-id="${q.id}" title="WhatsApp par share karo">${UI.icon('message')} WA</button>
          <button class="btn xs" data-act="dup" data-id="${q.id}">${UI.icon('copy')} Duplicate</button>
          <select class="qs-status" data-id="${q.id}" title="Change status" style="width:auto;padding:4px 6px;font-size:11px">${S.QUOTE_STATUSES.map(st=>'<option'+(st===q.status?' selected':'')+'>'+st+'</option>').join('')}</select>
          <button class="btn xs danger" data-act="del" data-id="${q.id}" title="Delete">${UI.icon('trash')}</button>
        </div></td></tr>`;
    }).join('');
    $('qlEmpty').innerHTML=list.length?'':UI.empty('file','No quotations found','Filter change karke dekho, ya naya quotation banao.','<button class="btn primary" onclick="document.getElementById(\'qlNew\').click()">'+UI.icon('plus')+' New Quotation</button>');
    bindRowActions();
  }
  function bindRowActions(){
    const tb=$('qlRows');if(!tb)return;
    tb.onclick=e=>{
      const b=e.target.closest('[data-act]');if(!b)return;
      const q=S.quoteById(b.dataset.id);if(!q)return;
      const act=b.dataset.act;
      if(act==='edit')ViewStudio.editQuote(q.id);
      if(act==='pdf'){PDF.quotation(q);UI.toast('PDF downloaded — '+q.number);}
      if(act==='xls'){XLS.quotationExcel(q);UI.toast('Excel downloaded — '+q.number);}
      if(act==='wa'){const tt=S.quoteTotals(q);const lines=['Quotation '+q.number+(q.revision?' ('+q.revision+')':'')+' — Al Bowry Carpentry L.L.C.SP','Client: '+q.clientName+(q.projectTitle?' | Project: '+q.projectTitle:''),'Grand Total: '+S.moneyFmt(tt.grand,q.currency),'Valid till: '+S.shortDate(q.validTill),'','Please find our quotation. For any clarification, feel free to contact us.'];window.open('https://wa.me/?text='+encodeURIComponent(lines.join('\n')),'_blank');}
      if(act==='dup'){
        const copy=JSON.parse(JSON.stringify(q));
        copy.id=S.uid('q');copy.number=S.nextQuoteNumber();copy.status='Draft';copy.date=S.today();
        copy.validTill=S.addDays(copy.date,S.num(S.get().settings.validityDays,30));
        copy.createdAt=new Date().toISOString();copy.updatedAt=copy.createdAt;
        const rm=String(q.revision||'Rev. 01').match(/(\d+)\s*$/);const rn=rm?Number(rm[1])+1:1;
        copy.revision='Rev. '+String(rn).padStart(2,'0');
        copy.history=[{ts:new Date().toISOString(),status:'Draft',text:'Duplicated from '+q.number,user:S.get().settings.adminName||'Admin'}];
        S.get().quotations.unshift(copy);S.log('Quotation duplicated as '+copy.number+' (from '+q.number+')','quotation');S.save(true);
        UI.toast('Duplicate ban gaya: '+copy.number);render(document.getElementById('viewRoot'));
      }
      if(act==='del'){
        UI.confirm('Delete quotation?',q.number+' — '+q.clientName+' hamesha ke liye delete ho jayega.',()=>{
          const db=S.get();db.quotations=db.quotations.filter(x=>x.id!==q.id);
          S.log('Quotation deleted '+q.number,'quotation');S.save(true);UI.toast('Deleted: '+q.number);render(document.getElementById('viewRoot'));
        },'Delete');
      }
    };
    tb.onchange=e=>{
      const sel=e.target.closest('.qs-status');if(!sel)return;
      const q=S.quoteById(sel.dataset.id);if(!q)return;
      S.setQuoteStatus(q,sel.value);
      S.log('Quotation '+q.number+' status → '+q.status,'quotation');S.save(true);
      UI.toast(q.number+' → '+q.status);render(document.getElementById('viewRoot'));
    };
  }
  return {render};
})();
