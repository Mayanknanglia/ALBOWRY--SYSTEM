/* ==========================================================================
   Quotation Studio — Builder (left) + Live Letterhead Preview (right)
   ========================================================================== */
window.ViewStudio = (function(){
  let state={editingId:null,pendingId:null,draft:null};
  let updTimer=null,updQueued=false,resizeBound=false;

  function peekNumber(){
    const s=S.get().settings;
    return (s.quotePrefix||'ABC-Q')+'-'+new Date().getFullYear()+'-'+String(S.num(s.quoteSeq)+1).padStart(4,'0');
  }
  function blankDraft(){
    const s=S.get().settings;
    return {
      id:null,number:peekNumber(),date:S.today(),validTill:S.addDays(S.today(),S.num(s.validityDays,30)),
      status:'Draft',currency:s.currency||'AED',taxPercent:S.num(s.taxPercent,5),taxMode:'exclusive',discountPercent:0,
      otherCharges:0,otherChargeLabel:'Delivery / Other Charges',advancePercent:0,revision:'',wordsOverride:'',
      options:{words:true,scope:true,payment:true,terms:true,signatures:true},history:[],
      clientId:'',clientName:'',clientCompany:'',contactPerson:'',clientEmail:'',clientPhone:'',clientAddress:'',clientTrn:'',
      projectTitle:'',location:'',reference:'',
      items:[{description:'',unit:'L.S.',qty:1,rate:0,disc:0,type:'item'}],
      scope:'',paymentTerms:s.defaultPaymentTerms||'',delivery:'',terms:s.defaultTerms||'',preparedBy:s.adminName||'',notes:''
    };
  }
  function nl(t){return S.esc(t||'').replace(/\n/g,'<br>');}
  function field(label,inner,req){return '<div class="field"><label>'+label+(req?' <span class="req">*</span>':'')+'</label>'+inner+'</div>';}
  function secHead(num,title,sub){
    return '<div class="card-head"><h3 class="card-title"><span class="sec-num">'+num+'</span> '+title+'</h3>'+(sub?'<span class="card-sub">'+sub+'</span>':'')+'</div>';
  }

  function render(root){
    const db=S.get(),s=db.settings;
    root.innerHTML=`
      <div class="page-head">
        <div><h1 class="page-title">Quotation Studio</h1>
          <p class="page-desc">Form bharo, right side live letterhead preview dekho — PDF/Excel ready. Har change auto-preview mein dikhta hai.</p></div>
        <div class="head-actions">
          <span class="mode-chip new" id="qModeChip">New Quotation</span>
          <button class="btn" id="qNewBtn">${UI.icon('plus')} New</button>
        </div>
      </div>
      <div class="studio-grid">
        <div class="studio-left" id="studioLeft">
          <div class="card studio-sec">
            ${secHead(1,'Quotation Details','number auto-generate hota hai')}
            <div class="card-body grid g4">
              ${field('Quotation No.','<input type="text" id="qNumber">')}
              ${field('Date','<input type="date" id="qDate">')}
              ${field('Validity (days)','<input type="number" id="qValidDays" min="0" step="1">')}
              ${field('Valid Till','<input type="date" id="qValidTill" readonly title="Date + validity days">')}
              ${field('Status','<select id="qStatus">'+S.QUOTE_STATUSES.map(st=>'<option>'+st+'</option>').join('')+'</select>')}
              ${field('Currency','<select id="qCurrency">'+Object.keys(S.CURR).map(c=>'<option value="'+c+'">'+c+' — '+S.CURR[c].name+'</option>').join('')+'</select>')}
              ${field('Tax / VAT %','<input type="number" id="qTax" min="0" step="0.5">')}
              ${field('Global Discount %','<input type="number" id="qDiscPct" min="0" max="100" step="0.5">')}
              ${field('Tax Mode','<select id="qTaxMode"><option value="exclusive">Exclusive (tax on top)</option><option value="inclusive">Inclusive (tax inside rates)</option></select>')}
              ${field('Other Charges','<input type="number" id="qOther" min="0" step="0.01" placeholder="0.00">')}
              ${field('Other Charge Label','<input type="text" id="qOtherLabel" placeholder="Delivery / Transport">')}
              ${field('Advance % (info)','<input type="number" id="qAdvance" min="0" max="100" step="0.5" placeholder="e.g. 70">')}
              ${field('Revision','<input type="text" id="qRevision" placeholder="e.g. Rev. 01">')}
            </div>
          </div>

          <div class="card studio-sec">
            ${secHead(2,'Client','saved client select karo ya manual daalo')}
            <div class="card-body">
              <div class="grid g3" style="margin-bottom:12px">
                ${field('Saved Client','<select id="qClientSel"></select>')}
                <div class="field"><label>&nbsp;</label><button class="btn" id="qSaveClient">${UI.icon('check')} Save as Client</button></div>
                ${field('Contact Person','<input type="text" id="qContact" placeholder="e.g. Mr. Ahmed">')}
              </div>
              <div class="grid g2">
                ${field('Client Name','<input type="text" id="qClientName" placeholder="Company / person name">',1)}
                ${field('Company','<input type="text" id="qClientCompany" placeholder="Company name (optional)">')}
                ${field('Email','<input type="email" id="qClientEmail" placeholder="email@example.com">')}
                ${field('Phone','<input type="text" id="qClientPhone" placeholder="+971 …">')}
                <div class="field"><label>Address</label><input type="text" id="qClientAddress" placeholder="City, Country"></div>
                ${field('TRN / VAT No.','<input type="text" id="qClientTrn" placeholder="Tax registration no.">')}
              </div>
            </div>
          </div>

          <div class="card studio-sec">
            ${secHead(3,'Project / Site','')}
            <div class="card-body grid g3">
              ${field('Project Title','<input type="text" id="qProjectTitle" placeholder="e.g. Exhibition Stand — ADNEC">')}
              ${field('Site Location','<input type="text" id="qLocation" placeholder="City / venue">')}
              ${field('Reference','<input type="text" id="qReference" placeholder="Client ref / tender no.">')}
            </div>
          </div>

          <div class="card studio-sec">
            ${secHead(4,'Items & Pricing','amount auto-calculate hota hai')}
            <div class="card-body" style="padding-top:12px">
              <div class="lib-add" style="margin-bottom:10px">
                <select id="qLibSelect"></select>
                <button class="btn sm" id="qLibAdd">${UI.icon('plus')} Add from Library</button>
              </div>
              <div class="table-wrap" style="border-radius:10px">
                <table class="items-editor" id="qItemsTbl">
                  <thead><tr><th style="width:34px" class="center">#</th><th style="width:104px">Type</th><th>Description</th><th style="width:92px">Unit</th><th style="width:76px">Qty</th><th style="width:112px">Rate</th><th style="width:74px">Disc %</th><th style="width:118px">Amount</th><th style="width:40px"></th></tr></thead>
                  <tbody id="qItemsRows"></tbody>
                </table>
              </div>
              <div class="row" style="margin-top:10px">
                <button class="btn sm" id="qAddItem">${UI.icon('plus')} Add Item Row</button>
                <span class="hint">Qty × Rate × (1 − Disc%) = line amount</span>
              </div>
            </div>
          </div>

          <div class="card studio-sec">
            ${secHead(5,'Scope, Payment & Terms','preview mein same dikhega')}
            <div class="card-body">
              <div class="row" style="margin-bottom:12px;flex-wrap:wrap">
                <div class="field" style="min-width:220px;flex:1"><label>Apply Template (scope/payment/terms)</label><select id="qTplSel"></select></div>
                <div class="field"><label>&nbsp;</label><button class="btn sm" id="qTplApply">${UI.icon('check')} Apply Template</button></div>
              </div>
              <div class="field" style="margin-bottom:12px"><label>Amount in Words — Manual Override (khali = auto-generate)</label><input type="text" id="qWordsOverride" placeholder="Apne words likho, warna auto banege"></div>
              <div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:12px" id="qOptsRow">
                <label class="small" style="display:flex;gap:6px;align-items:center;cursor:pointer;font-weight:650"><input type="checkbox" id="optWords" checked style="width:auto"> Amount in Words</label>
                <label class="small" style="display:flex;gap:6px;align-items:center;cursor:pointer;font-weight:650"><input type="checkbox" id="optScope" checked style="width:auto"> Scope</label>
                <label class="small" style="display:flex;gap:6px;align-items:center;cursor:pointer;font-weight:650"><input type="checkbox" id="optPayment" checked style="width:auto"> Payment Terms</label>
                <label class="small" style="display:flex;gap:6px;align-items:center;cursor:pointer;font-weight:650"><input type="checkbox" id="optTerms" checked style="width:auto"> Terms</label>
                <label class="small" style="display:flex;gap:6px;align-items:center;cursor:pointer;font-weight:650"><input type="checkbox" id="optSignatures" checked style="width:auto"> Signatures</label>
              </div>
              <div id="qHistoryBox"></div>
            </div>
            <div class="card-body grid g2" style="padding-top:0">
              <div class="field"><label>Scope of Work</label><textarea id="qScope" rows="4" placeholder="Supply & installation scope…"></textarea></div>
              <div class="field"><label>Payment Terms</label><textarea id="qPayment" rows="4"></textarea></div>
              ${field('Delivery / Installation Period','<input type="text" id="qDelivery" placeholder="e.g. 3–4 weeks from advance">')}
              ${field('Prepared By','<input type="text" id="qPreparedBy">')}
              <div class="field span2"><label>Terms &amp; Conditions</label><textarea id="qTerms" rows="5"></textarea></div>
              <div class="field span2"><label>Internal Notes (sirf aapke liye — PDF mein nahi jata)</label><input type="text" id="qNotes" placeholder="e.g. Client budget tight hai, 5% discount diya"></div>
            </div>
          </div>

          <div class="totals-panel" id="qTotalsPanel">
            <div class="tot-row"><span class="tl">Subtotal</span><span class="tv" id="tSubtotal">—</span></div>
            <div class="tot-row"><span class="tl">Discount</span><span class="tv" id="tDiscount">—</span></div>
            <div class="tot-row" id="tOtherRow" style="display:none"><span class="tl" id="tOtherLabel">Other Charges</span><span class="tv" id="tOther">—</span></div>
            <div class="tot-row"><span class="tl">Taxable Value</span><span class="tv" id="tTaxable">—</span></div>
            <div class="tot-row"><span class="tl" id="tTaxLabel">Tax</span><span class="tv" id="tTax">—</span></div>
            <div class="tot-row" id="tApproxRow" style="display:none"><span class="tl">Approx. AED</span><span class="tv" id="tApprox">—</span></div>
            <div class="tot-row" id="tAdvRow" style="display:none"><span class="tl" id="tAdvLabel">Advance</span><span class="tv" id="tAdvance">—</span></div>
            <div class="tot-row tot-grand"><span class="tl" style="color:#ffd43b">GRAND TOTAL</span><span class="tv" id="tGrand">—</span></div>
            <div class="tot-words" id="tWords"></div>
          </div>

          <div class="studio-actions">
            <button class="btn primary" id="qSave">${UI.icon('check')} Save Quotation</button>
            <button class="btn amber" id="qPdfBtn">${UI.icon('file')} Download PDF</button>
            <button class="btn" id="qXlsBtn">${UI.icon('sheet')} Excel</button>
            <button class="btn ghost" id="qPrintBtn">${UI.icon('printer')} Print</button>
            <button class="btn" id="qWaBtn">${UI.icon('message')} WhatsApp</button>
            <button class="btn" id="qMailBtn">${UI.icon('mail')} Email</button>
            <span class="spacer"></span>
            <span class="small muted" id="qSavedNote"></span>
          </div>
        </div>

        <div class="preview-pane">
          <div class="preview-head">
            <b class="small" style="display:flex;align-items:center;gap:7px">${UI.icon('eye')} LIVE PREVIEW — A4 Letterhead</b>
            <span class="badge blue" id="ppBadge">Draft</span>
          </div>
          <div class="preview-scale" id="paperScale"><div class="paper" id="paper"></div></div>
        </div>
      </div>`;

    buildClientOptions();
    buildLibOptions();
    // Decide what to load
    let initial=null;
    if(state.pendingId){initial=S.quoteById(state.pendingId);state.pendingId=null;}
    if(!initial&&state.editingId)initial=S.quoteById(state.editingId);
    fillForm(initial||blankDraft());
    bind(root);
    if(!resizeBound){resizeBound=true;window.addEventListener('resize',()=>requestAnimationFrame(fitPaper));}
    requestAnimationFrame(()=>{update(true);fitPaper();});
  }

  function buildClientOptions(selectedId){
    const sel=document.getElementById('qClientSel');if(!sel)return;
    const db=S.get();
    sel.innerHTML='<option value="manual">— Manual / New Client —</option>'+db.clients.map(c=>'<option value="'+c.id+'">'+S.esc(c.name+(c.company&&c.company!==c.name?' · '+c.company:''))+'</option>').join('');
    sel.value=selectedId&&db.clients.some(c=>c.id===selectedId)?selectedId:'manual';
  }
  function buildLibOptions(){
    const sel=document.getElementById('qLibSelect');if(!sel)return;
    const items=S.get().items||[];
    sel.innerHTML=items.length?items.map(it=>'<option value="'+it.id+'">'+S.esc(it.name)+' — '+S.moneyFmt(it.rate,'AED')+' / '+S.esc(it.unit)+'</option>').join(''):'<option value="">Library khaali hai — pehle Item Library mein add karo</option>';
  }
  function buildTplOptions(){
    const sel=$('qTplSel');if(!sel)return;
    const tpls=S.get().settings.templates||[];
    sel.innerHTML=tpls.length?tpls.map(tp=>'<option value="'+S.esc(tp.id)+'">'+S.esc(tp.name)+'</option>').join(''):'<option value="">No templates — Settings mein banao</option>';
  }
  function renderHistory(q){
    const box=$('qHistoryBox');if(!box)return;
    const h=(q&&q.history)||[];
    if(!h.length){box.innerHTML='';return;}
    box.innerHTML='<div class="small" style="font-weight:800;color:var(--text-2);margin-bottom:6px;display:flex;gap:6px;align-items:center">'+UI.icon('history')+' STATUS HISTORY</div>'+
      h.slice(0,6).map(x=>'<div class="small muted" style="padding:4px 0;border-bottom:1px dashed var(--line)">'+S.shortDate(String(x.ts||'').slice(0,10))+' — <b style="color:var(--text)">'+S.esc(x.text||x.status||'')+'</b> · '+S.esc(x.user||'')+'</div>').join('');
  }
  function $(id){return document.getElementById(id);}

  function fillForm(q){
    state.editingId=q.id||null;state.draft=q;
    $('qNumber').value=q.number||peekNumber();
    $('qDate').value=q.date||S.today();
    const vd=S.num(S.get().settings.validityDays,30);
    $('qValidDays').value=q.validTill&&q.date?Math.max(0,Math.round((S.parseISO(q.validTill)-S.parseISO(q.date))/864e5)):vd;
    $('qValidTill').value=q.validTill||S.addDays(q.date||S.today(),vd);
    $('qStatus').value=q.status||'Draft';
    $('qCurrency').value=q.currency||S.get().settings.currency||'AED';
    $('qTax').value=q.taxPercent!=null?q.taxPercent:S.get().settings.taxPercent;
    $('qDiscPct').value=q.discountPercent||0;
    $('qTaxMode').value=q.taxMode==='inclusive'?'inclusive':'exclusive';
    $('qOther').value=S.num(q.otherCharges)||'';
    $('qOtherLabel').value=q.otherChargeLabel||'Delivery / Other Charges';
    $('qAdvance').value=S.num(q.advancePercent)||'';
    $('qRevision').value=q.revision||'';
    $('qWordsOverride').value=q.wordsOverride||'';
    const _o=q.options||{};
    [['optWords','words'],['optScope','scope'],['optPayment','payment'],['optTerms','terms'],['optSignatures','signatures']].forEach(pr=>{const el=$(pr[0]);if(el)el.checked=_o[pr[1]]!==false;});
    buildClientOptions(q.clientId||'');buildTplOptions();
    $('qContact').value=q.contactPerson||'';
    $('qClientName').value=q.clientName||'';
    $('qClientCompany').value=q.clientCompany||'';
    $('qClientEmail').value=q.clientEmail||'';
    $('qClientPhone').value=q.clientPhone||'';
    $('qClientAddress').value=q.clientAddress||'';
    $('qClientTrn').value=q.clientTrn||'';
    $('qProjectTitle').value=q.projectTitle||'';
    $('qLocation').value=q.location||'';
    $('qReference').value=q.reference||'';
    $('qScope').value=q.scope||'';
    $('qPayment').value=q.paymentTerms||'';
    $('qDelivery').value=q.delivery||'';
    $('qPreparedBy').value=q.preparedBy||S.get().settings.adminName||'';
    $('qTerms').value=q.terms||'';
    $('qNotes').value=q.notes||'';
    const tb=$('qItemsRows');tb.innerHTML='';
    (q.items&&q.items.length?q.items:[{description:'',unit:'L.S.',qty:1,rate:0,disc:0}]).forEach(it=>tb.appendChild(itemRow(it)));
    renumber();renderHistory(q);
    updateModeChip();
  }
  function updateModeChip(){
    const chip=$('qModeChip');if(!chip)return;
    if(state.editingId){chip.className='mode-chip';chip.textContent='Editing · '+($('qNumber')?$('qNumber').value:'');}
    else{chip.className='mode-chip new';chip.textContent='New Quotation · '+($('qNumber')?$('qNumber').value:'');}
  }
  function itemRow(it){
    it=it||{};
    const tr=document.createElement('tr');tr.className='qi-row';
    tr.innerHTML=
      '<td class="qi-sn">1</td>'+
      '<td><select class="qi-type"><option value="item"'+((it.type||'item')==='item'?' selected':'')+'>Item</option><option value="heading"'+((it.type||'')==='heading'?' selected':'')+'>Heading</option><option value="note"'+((it.type||'')==='note'?' selected':'')+'>Note</option></select></td>'+
      '<td><textarea class="qi-desc" rows="2" placeholder="Item / work description…">'+S.esc(it.description||'')+'</textarea></td>'+
      '<td><select class="qi-unit">'+S.UNITS.map(u=>'<option'+(u===(it.unit||'L.S.')?' selected':'')+'>'+u+'</option>').join('')+'</select></td>'+
      '<td><input type="number" class="qi-qty" min="0" step="any" value="'+S.num(it.qty,1)+'"></td>'+
      '<td><input type="number" class="qi-rate" min="0" step="0.01" value="'+S.num(it.rate)+'"></td>'+
      '<td><input type="number" class="qi-disc" min="0" max="100" step="0.5" value="'+S.num(it.disc)+'"></td>'+
      '<td class="qi-amt">—</td>'+
      '<td><button type="button" class="btn xs danger qi-del" title="Remove item">'+UI.icon('trash')+'</button></td>';
    return tr;
  }
  function renumber(){
    document.querySelectorAll('#qItemsRows .qi-row').forEach((r,i)=>{r.querySelector('.qi-sn').textContent=i+1;});
  }
  function readRowAmt(tr){
    const it={qty:S.num(tr.querySelector('.qi-qty').value),rate:S.num(tr.querySelector('.qi-rate').value),disc:S.num(tr.querySelector('.qi-disc').value)};
    return S.lineAmount(it);
  }
  function collect(){
    const items=[];
    document.querySelectorAll('#qItemsRows .qi-row').forEach(tr=>{
      const desc=tr.querySelector('.qi-desc').value.trim();
      const qty=S.num(tr.querySelector('.qi-qty').value),rate=S.num(tr.querySelector('.qi-rate').value),disc=S.num(tr.querySelector('.qi-disc').value);
      const ty=(tr.querySelector('.qi-type')||{}).value||'item';
      if((ty==='item'&&(desc||rate))||(ty!=='item'&&desc))items.push({description:desc,type:ty,unit:tr.querySelector('.qi-unit').value,qty:qty,rate:rate,disc:disc});
    });
    const date=$('qDate').value||S.today();
    const q={
      id:state.editingId||null,
      number:$('qNumber').value.trim()||peekNumber(),
      date:date,validTill:$('qValidTill').value||S.addDays(date,S.num($('qValidDays').value,30)),
      status:$('qStatus').value,currency:$('qCurrency').value,taxPercent:S.num($('qTax').value),taxMode:$('qTaxMode').value,discountPercent:S.num($('qDiscPct').value),
      otherCharges:S.num($('qOther').value),otherChargeLabel:$('qOtherLabel').value.trim()||'Other Charges',advancePercent:S.num($('qAdvance').value),
      revision:$('qRevision').value.trim(),wordsOverride:$('qWordsOverride').value.trim(),
      options:{words:$('optWords').checked,scope:$('optScope').checked,payment:$('optPayment').checked,terms:$('optTerms').checked,signatures:$('optSignatures').checked},
      history:(state.draft&&Array.isArray(state.draft.history))?state.draft.history:[],
      clientId:$('qClientSel').value==='manual'?'':$('qClientSel').value,
      contactPerson:$('qContact').value.trim(),clientName:$('qClientName').value.trim(),clientCompany:$('qClientCompany').value.trim(),
      clientEmail:$('qClientEmail').value.trim(),clientPhone:$('qClientPhone').value.trim(),clientAddress:$('qClientAddress').value.trim(),clientTrn:$('qClientTrn').value.trim(),
      projectTitle:$('qProjectTitle').value.trim(),location:$('qLocation').value.trim(),reference:$('qReference').value.trim(),
      items:items,scope:$('qScope').value,paymentTerms:$('qPayment').value,delivery:$('qDelivery').value.trim(),
      terms:$('qTerms').value,preparedBy:$('qPreparedBy').value.trim(),notes:$('qNotes').value.trim()
    };
    return q;
  }
  function update(immediate){
    const run=()=>{
      const q=collect();state.draft=q;
      // valid till sync
      const vt=S.addDays(q.date||S.today(),S.num($('qValidDays').value,30));
      if($('qValidTill').value!==vt)$('qValidTill').value=vt;
      q.validTill=vt;
      const t=S.quoteTotals(q),cur=q.currency;
      document.querySelectorAll('#qItemsRows .qi-row').forEach(tr=>{
        const tyEl=tr.querySelector('.qi-type');const ty=tyEl?tyEl.value:'item';const dis=ty!=='item';
        ['.qi-unit','.qi-qty','.qi-rate','.qi-disc'].forEach(s2=>{const el2=tr.querySelector(s2);if(el2)el2.disabled=dis;});
        tr.style.opacity=dis?'0.62':'1';
        tr.querySelector('.qi-amt').textContent=ty==='heading'?'SECTION':(ty==='note'?'—':S.moneyFmt(readRowAmt(tr),cur));
      });
      $('tSubtotal').textContent=S.moneyFmt(t.subtotal,cur);
      $('tDiscount').textContent='− '+S.moneyFmt(t.discountAmt,cur)+(S.num(q.discountPercent)?' ('+q.discountPercent+'%)':'');
      $('tTaxable').textContent=S.moneyFmt(t.taxable,cur);
      $('tOtherRow').style.display=t.otherCharges?'':'none';
      if($('tOtherRow').style.display!=='none'){$('tOtherLabel').textContent=q.otherChargeLabel||'Other Charges';$('tOther').textContent=S.moneyFmt(t.otherCharges,cur);}
      $('tTaxLabel').textContent=t.taxInclusive?'Tax (included)':'Tax';
      $('tTax').textContent=S.moneyFmt(t.tax,cur)+' ('+S.num(q.taxPercent)+'%)'+(t.taxInclusive?' incl.':'');
      const apx=S.approxAED?S.approxAED(t.grand,cur):null;
      $('tApproxRow').style.display=apx!=null?'':'none';if(apx!=null)$('tApprox').textContent=S.moneyFmt(apx,'AED');
      const advOn=S.num(q.advancePercent)>0;
      $('tAdvRow').style.display=advOn?'':'none';
      if(advOn){$('tAdvLabel').textContent='Advance ('+S.num(q.advancePercent)+'%)';$('tAdvance').textContent=S.moneyFmt(S.round2(t.grand*S.num(q.advancePercent)/100),cur);}
      $('tGrand').textContent=S.moneyFmt(t.grand,cur);
      $('tWords').innerHTML='Amount in words: <b>'+S.esc((q.wordsOverride&&String(q.wordsOverride).trim())?String(q.wordsOverride).trim():S.amountInWords(t.grand,cur))+'</b>'+((q.wordsOverride&&String(q.wordsOverride).trim())?' <span class="badge amber">manual</span>':'');
      const badge=$('ppBadge');if(badge)badge.textContent=q.status;
      renderPreview(q,t);
      updateModeChip();
      requestAnimationFrame(fitPaper);
    };
    if(immediate){run();return;}
    if(updQueued)return;updQueued=true;requestAnimationFrame(()=>{updQueued=false;run();});
  }
  function fitPaper(){
    const wrap=$('paperScale'),paper=$('paper');if(!wrap||!paper)return;
    const w=wrap.clientWidth;if(!w)return;
    const sc=Math.min(1,w/794);
    paper.style.transform='scale('+sc+')';
    wrap.style.height=(paper.offsetHeight*sc)+'px';
  }
  function renderPreview(q,t){
    t=t||S.quoteTotals(q);
    const cur=q.currency,curName=(S.CURR[cur]||{}).name||cur;
    const opt=q.options||{};
    const approxP=S.approxAED?S.approxAED(t.grand,cur):null;
    const advP=S.num(q.advancePercent)>0?S.round2(t.grand*S.num(q.advancePercent)/100):0;
    const rows=q.items.length?(()=>{let sn=0;return q.items.map((it,i)=>{
      const ty=it.type||'item';
      if(ty==='heading')return '<tr class="pp-heading-row"><td colspan="7"><b>'+S.esc(it.description||'')+'</b></td></tr>';
      if(ty==='note')return '<tr class="pp-note-row"><td colspan="7"><i>'+nl(it.description)+'</i></td></tr>';
      sn++;
      const amt=t.lines[i]!=null?t.lines[i]:S.lineAmount(it);
      return '<tr><td class="ctr">'+sn+'</td><td>'+nl(it.description)+'</td><td class="ctr">'+S.esc(it.unit)+'</td>'+
        '<td class="num">'+S.num(it.qty)+'</td><td class="num">'+S.moneyFmt(it.rate,cur)+'</td>'+
        '<td class="ctr">'+(S.num(it.disc)?S.num(it.disc)+'%':'—')+'</td><td class="num"><b>'+S.moneyFmt(amt,cur)+'</b></td></tr>';
    }).join('');})():'<tr><td colspan="7" style="text-align:center;color:#94a3b8;padding:18px">No items added yet</td></tr>';
    const clientAddr=[q.clientAddress,q.clientEmail?[q.clientPhone,q.clientEmail].filter(Boolean).join(' · '):q.clientPhone].filter(Boolean);
    $('paper').innerHTML=
      '<img class="pp-head" src="assets/letterhead-header.png" alt="">'+
      '<div class="pp-title"><h2>QUOTATION</h2><p>Estimate for Carpentry &amp; Fit-Out Works · '+S.esc(S.get().settings.company.tagline||'')+'</p></div>'+
      '<div class="pp-meta">'+
        '<div class="cell"><span class="k">Quotation No.</span><span class="v">'+S.esc(q.number)+(q.revision?' · '+S.esc(q.revision):'')+'</span></div>'+
        '<div class="cell"><span class="k">Date</span><span class="v">'+S.shortDate(q.date)+'</span></div>'+
        '<div class="cell"><span class="k">Valid Till</span><span class="v">'+S.shortDate(q.validTill)+'</span></div>'+
        '<div class="cell"><span class="k">Currency</span><span class="v">'+S.esc(cur)+' — '+S.esc(curName)+'</span></div>'+
      '</div>'+
      '<div class="pp-cols">'+
        '<div class="pp-box"><h4>Quoted To (Client)</h4><div class="nm">'+S.esc(q.clientName||'—')+'</div>'+
          (q.clientCompany?'<p><b>'+S.esc(q.clientCompany)+'</b></p>':'')+
          (q.contactPerson?'<p>Attn: '+S.esc(q.contactPerson)+'</p>':'')+
          clientAddr.map(a=>'<p>'+S.esc(a)+'</p>').join('')+
          (q.clientTrn?'<p>TRN: '+S.esc(q.clientTrn)+'</p>':'')+'</div>'+
        '<div class="pp-box"><h4>Project / Site</h4><div class="nm">'+S.esc(q.projectTitle||'—')+'</div>'+
          (q.location?'<p>'+S.esc(q.location)+'</p>':'')+
          (q.reference?'<p>Ref: '+S.esc(q.reference)+'</p>':'')+
          (q.preparedBy?'<p>Prepared by: '+S.esc(q.preparedBy)+'</p>':'')+'</div>'+
      '</div>'+
      '<table class="pp-items"><thead><tr><th style="width:38px" class="ctr">S.No</th><th>Description</th><th style="width:64px" class="ctr">Unit</th><th style="width:64px" class="num">Qty</th><th style="width:118px" class="num">Rate</th><th style="width:58px" class="ctr">Disc</th><th style="width:128px" class="num">Amount</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<div style="display:flex;gap:18px;margin-top:12px">'+
        (opt.words===false&&!q.delivery?'':'<div class="pp-words" style="flex:1;margin-top:0">'+(opt.words===false?'':'Amount in words:<br><b>'+S.esc((q.wordsOverride&&String(q.wordsOverride).trim())?String(q.wordsOverride).trim():S.amountInWords(t.grand,cur))+'</b>')+(q.delivery?'<br><br><b style="color:#0a347a">Delivery / Installation:</b> '+S.esc(q.delivery):'')+'</div>')+
        '<div class="pp-totals">'+
          '<div class="row"><span>Subtotal</span><span>'+S.moneyFmt(t.subtotal,cur)+'</span></div>'+
          (t.discountAmt?'<div class="row"><span>Discount ('+S.num(q.discountPercent)+'%)</span><span>− '+S.moneyFmt(t.discountAmt,cur)+'</span></div>':'')+
          (t.otherCharges?'<div class="row"><span>'+S.esc(q.otherChargeLabel||'Other Charges')+'</span><span>'+S.moneyFmt(t.otherCharges,cur)+'</span></div>':'')+
          '<div class="row"><span>Taxable Value</span><span>'+S.moneyFmt(t.taxable,cur)+'</span></div>'+
          (t.tax?'<div class="row"><span>'+(t.taxInclusive?('Tax incl. ('+S.num(q.taxPercent)+'%)'):('Tax / VAT ('+S.num(q.taxPercent)+'%)'))+'</span><span>'+S.moneyFmt(t.tax,cur)+'</span></div>':'')+
          '<div class="row grand"><span>GRAND TOTAL</span><b>'+S.moneyFmt(t.grand,cur)+'</b></div>'+
          (approxP!=null?'<div class="row"><span>Approx. AED</span><span>'+S.moneyFmt(approxP,'AED')+'</span></div>':'')+
          (advP?'<div class="row"><span>Advance ('+S.num(q.advancePercent)+'%)</span><span>'+S.moneyFmt(advP,cur)+'</span></div>':'')+
        '</div></div>'+
      (opt.scope!==false&&q.scope&&q.scope.trim()?'<div class="pp-sec"><h4>Scope of Work</h4><div class="txt">'+nl(q.scope)+'</div></div>':'')+
      (opt.payment!==false&&q.paymentTerms&&q.paymentTerms.trim()?'<div class="pp-sec"><h4>Payment Terms</h4><div class="txt">'+nl(q.paymentTerms)+'</div></div>':'')+
      (opt.terms!==false&&q.terms&&q.terms.trim()?'<div class="pp-sec"><h4>Terms &amp; Conditions</h4><div class="txt">'+nl(q.terms)+'</div></div>':'')+
      (opt.signatures===false?'':'<div class="pp-sign">'+
        '<div class="sg"><div class="line">Prepared By<br><b class="nm">'+S.esc(q.preparedBy||'—')+'</b></div></div>'+
        '<div class="sg"><div class="line">Client Acceptance<br><b class="nm">'+S.esc(q.clientName||'Client')+'</b></div></div>'+
        '<div class="sg"><div class="line">'+S.esc(S.get().settings.company.nameEn)+'<br><b class="nm">'+S.esc(S.get().settings.signatureLabel||'Authorized Signatory')+'</b></div></div>'+
      '</div>')+
      '<img class="pp-foot" src="assets/letterhead-footer.png" alt="">';
  }

  function saveQuote(silent){
    const q=collect();
    const prevQ=state.editingId?S.quoteById(state.editingId):null;
    const prevStatus=prevQ?prevQ.status:null;
    if(!q.clientName){if(!silent)UI.toast('Client name zaroor daalo','warn');return null;}
    if(!q.items.length){if(!silent)UI.toast('Kam se kam ek item add karo','warn');return null;}
    const db=S.get(),now=new Date().toISOString();
    q.updatedAt=now;
    if(state.editingId){
      const idx=db.quotations.findIndex(x=>x.id===state.editingId);
      if(idx>=0){q.createdAt=db.quotations[idx].createdAt;db.quotations[idx]=q;}
      else{q.createdAt=now;db.quotations.unshift(q);}
    }else{
      q.id=S.uid('q');q.createdAt=now;state.editingId=q.id;
      db.settings.quoteSeq=Math.max(S.num(db.settings.quoteSeq),parseInt(String(q.number).split('-').pop(),10)||0)+ (String(q.number).includes(String(S.num(db.settings.quoteSeq)+1).padStart(4,'0'))?0:0);
      if(!db.quotations.some(x=>x.number===q.number))db.settings.quoteSeq+=0;
      db.quotations.unshift(q);
    }
    // keep sequence ahead of any manually typed number
    const tail=parseInt(String(q.number).split('-').pop(),10);
    if(tail&&tail>db.settings.quoteSeq)db.settings.quoteSeq=tail;
    if(!prevQ)S.addHistory(q,'Quotation created');
    else if(prevStatus!==q.status)S.setQuoteStatus(q,q.status);
    renderHistory(q);
    S.log((state.editingId?'Quotation saved ':'Quotation created ')+q.number+' — '+S.moneyFmt(S.quoteTotals(q).grand,q.currency),'quotation');
    S.save();
    const note=$('qSavedNote');if(note)note.textContent='Saved · '+S.shortDate(S.today());
    updateModeChip();
    if(!silent)UI.toast('Quotation '+q.number+' saved');
    return q;
  }

  function bind(root){
    const left=$('studioLeft');
    left.addEventListener('input',e=>{
      const row=e.target.closest('.qi-row');
      if(row){const cur=($('qCurrency')||{}).value||'AED';row.querySelector('.qi-amt').textContent=S.moneyFmt(readRowAmt(row),cur);}
      update();
    });
    left.addEventListener('change',e=>{
      if(e.target.id==='qClientSel'){
        const id=e.target.value;
        if(id&&id!=='manual'){const c=S.clientById(id);if(c){
          $('qContact').value=c.contactPerson||'';$('qClientName').value=c.name||'';$('qClientCompany').value=c.company||'';
          $('qClientEmail').value=c.email||'';$('qClientPhone').value=c.phone||'';$('qClientAddress').value=c.address||'';$('qClientTrn').value=c.trn||'';
        }}
      }
      if(e.target.id==='qSav'){/* noop */}
      update();
    });
    $('qItemsRows').addEventListener('click',e=>{
      const del=e.target.closest('.qi-del');if(!del)return;
      const rows=document.querySelectorAll('#qItemsRows .qi-row');
      if(rows.length<=1){const r=rows[0];r.querySelector('.qi-desc').value='';r.querySelector('.qi-rate').value='';update();return;}
      del.closest('.qi-row').remove();renumber();update(true);
    });
    $('qAddItem').onclick=()=>{$('qItemsRows').appendChild(itemRow({}));renumber();update(true);$('qItemsRows').lastElementChild.querySelector('.qi-desc').focus();};
    $('qLibAdd').onclick=()=>{
      const id=$('qLibSelect').value;const it=(S.get().items||[]).find(x=>x.id===id);
      if(!it)return UI.toast('Pehle Item Library mein item add karo','warn');
      // replace a trailing blank row if present
      const rows=document.querySelectorAll('#qItemsRows .qi-row');
      const last=rows[rows.length-1];
      if(last&&!last.querySelector('.qi-desc').value.trim()&&!S.num(last.querySelector('.qi-rate').value)){
        last.querySelector('.qi-desc').value=it.description||it.name;
        last.querySelector('.qi-unit').value=it.unit||'L.S.';
        last.querySelector('.qi-qty').value=1;
        last.querySelector('.qi-rate').value=it.rate||0;
        last.querySelector('.qi-disc').value=0;
      }else{
        $('qItemsRows').appendChild(itemRow({description:it.description||it.name,unit:it.unit,qty:1,rate:it.rate,disc:0}));
        renumber();
      }
      update(true);UI.toast('Item add ho gaya: '+it.name);
    };
    $('qSaveClient').onclick=()=>{
      const q=collect();
      if(!q.clientName)return UI.toast('Client name daalo pehle','warn');
      const db=S.get();
      const existing=q.clientId?db.clients.find(c=>c.id===q.clientId):null;
      const payload={name:q.clientName,company:q.clientCompany||q.clientName,contactPerson:q.contactPerson,email:q.clientEmail,phone:q.clientPhone,address:q.clientAddress,trn:q.clientTrn,notes:existing?existing.notes:''};
      if(existing){Object.assign(existing,payload);UI.toast('Client update ho gaya');}
      else{const c=Object.assign({id:S.uid('cl'),createdAt:new Date().toISOString()},payload);db.clients.push(c);q.clientId=c.id;UI.toast('Client save ho gaya');}
      S.save();buildClientOptions(q.clientId);$('qClientSel').value=q.clientId;
    };
    const tplBtn=$('qTplApply');if(tplBtn)tplBtn.onclick=()=>{
      const id=$('qTplSel').value;const tp=(S.get().settings.templates||[]).find(x=>x.id===id);
      if(!tp)return UI.toast('Pehle Settings mein template banao','warn');
      if(tp.scope)$('qScope').value=tp.scope;
      if(tp.payment)$('qPayment').value=tp.payment;
      if(tp.terms)$('qTerms').value=tp.terms;
      update(true);UI.toast('Template apply ho gaya: '+tp.name);
    };
    const waBtn=$('qWaBtn');if(waBtn)waBtn.onclick=()=>{
      const q=collect();if(!q.clientName)return UI.toast('Client name daalo pehle','warn');
      const tt=S.quoteTotals(q);
      const lines=['Quotation '+q.number+(q.revision?' ('+q.revision+')':'')+' — Al Bowry Carpentry L.L.C.SP','Client: '+q.clientName+(q.projectTitle?' | Project: '+q.projectTitle:''),'Grand Total: '+S.moneyFmt(tt.grand,q.currency),'Valid till: '+S.shortDate(q.validTill),'','Please find our quotation. For any clarification, feel free to contact us.'];
      window.open('https://wa.me/?text='+encodeURIComponent(lines.join('\n')),'_blank');
    };
    const mailBtn=$('qMailBtn');if(mailBtn)mailBtn.onclick=()=>{
      const q=collect();if(!q.clientName)return UI.toast('Client name daalo pehle','warn');
      const tt=S.quoteTotals(q);
      const subject='Quotation '+q.number+' — Al Bowry Carpentry L.L.C.SP';
      const body='Dear '+q.clientName+',\n\nPlease find our quotation '+q.number+' for '+(q.projectTitle||'the referenced work')+'.\nGrand Total: '+S.moneyFmt(tt.grand,q.currency)+'\nValid till: '+S.shortDate(q.validTill)+'\n\nNote: Please attach the PDF generated from our quotation system before sending.\n\nRegards,\n'+(q.preparedBy||'')+'\nAl Bowry Carpentry L.L.C.SP\n'+S.get().settings.company.email1;
      window.location.href='mailto:'+(q.clientEmail||'')+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    };
    $('qSave').onclick=()=>{saveQuote(false);};
    $('qPdfBtn').onclick=()=>{const q=collect();if(!q.clientName)return UI.toast('Client name daalo pehle','warn');PDF.quotation(q);UI.toast('Quotation PDF downloaded');};
    $('qXlsBtn').onclick=()=>{const q=collect();if(!q.clientName)return UI.toast('Client name daalo pehle','warn');XLS.quotationExcel(q);UI.toast('Quotation Excel downloaded');};
    $('qPrintBtn').onclick=()=>window.print();
    $('qNewBtn').onclick=()=>{
      state.editingId=null;state.pendingId=null;
      fillForm(blankDraft());update(true);
      UI.toast('Naya quotation — form clear');
    };
  }

  function editQuote(id){state.pendingId=id;if(window.App)App.nav('studio');}
  function newQuoteForClient(clientId){
    state.pendingId=null;state.editingId=null;
    const q=blankDraft();
    const c=clientId?S.clientById(clientId):null;
    if(c){q.clientId=c.id;q.clientName=c.name;q.clientCompany=c.company;q.contactPerson=c.contactPerson;q.clientEmail=c.email;q.clientPhone=c.phone;q.clientAddress=c.address;q.clientTrn=c.trn;}
    state._preset=q;
    if(window.App)App.nav('studio');
  }
  // render() honours _preset (used by Clients -> New Quotation)
  const _origRender=render;

  return {render:(root)=>{
    if(state._preset){const p=state._preset;state._preset=null;_origRender(root);
      // fillForm already ran with blank; override with preset client values
      const q=blankDraft();Object.assign(q,p);
      // keep generated number fresh
      q.number=peekNumber();
      fillForm(q);update(true);return;}
    _origRender(root);
  },editQuote,newQuoteForClient,collect:()=>collect(),saveCurrent:()=>saveQuote(false)};
})();
