/* ==========================================================================
   AL BOWRY QUOTATIONS — Excel exports (SheetJS, offline)
   ========================================================================== */
window.XLS = (function(){
  'use strict';
  const X=window.XLSX;
  function save(wb,name){X.writeFile(wb,name);}
  function sheetFromAOA(aoa){return X.utils.aoa_to_sheet(aoa);}
  function autoWidth(ws,maxW){
    const range=X.utils.decode_range(ws['!ref']||'A1:A1');
    ws['!cols']=[];
    for(let c=range.s.c;c<=range.e.c;c++){
      let max=9;
      for(let r=range.s.r;r<=range.e.r;r++){
        const cell=ws[X.utils.encode_cell({r,c})];
        if(cell&&cell.v!=null)max=Math.max(max,String(cell.v).length+1);
      }
      ws['!cols'].push({wch:Math.min(max,maxW||34)});
    }
    return ws;
  }
  function add(wb,name,aoa,merge){
    const ws=autoWidth(sheetFromAOA(aoa));
    if(merge)ws['!merges']=merge;
    X.utils.book_append_sheet(wb,ws,name.slice(0,31));
    return ws;
  }
  function aoa(rows){
    if(!rows.length)return [['No records']];
    const keys=Object.keys(rows[0]);
    return [keys,...rows.map(r=>keys.map(k=>r[k]==null?'':r[k]))];
  }
  const co=S.get().settings.company;

  function quotationExcel(q){
    const t=S.quoteTotals(q),cur=q.currency||'AED';
    const rows=[];
    rows.push([co.nameEn]);
    rows.push([co.tagline]);
    rows.push(['Address:',co.address,'  |  E-mail: '+co.email1+' | '+co.email2+'  |  Web: '+co.web+'  |  Tel: '+co.phone]);
    rows.push([]);
    rows.push(['QUOTATION']);
    rows.push(['Quotation No.',(q.number||'')+(q.revision?' · '+q.revision:''),'Date',S.shortDate(q.date),'Valid Till',S.shortDate(q.validTill),'Currency',cur,'Status',q.status||'']);
    rows.push([]);
    rows.push(['CLIENT DETAILS']);
    rows.push(['Client',q.clientName||'','Company',q.clientCompany||'']);
    rows.push(['Contact',q.contactPerson||'','Email',q.clientEmail||'']);
    rows.push(['Phone',q.clientPhone||'','Address',q.clientAddress||'']);
    rows.push(['TRN',q.clientTrn||'','','']);
    rows.push([]);
    rows.push(['PROJECT']);
    rows.push(['Project Title',q.projectTitle||'','Location',q.location||'']);
    rows.push(['Reference',q.reference||'','Prepared By',q.preparedBy||'']);
    rows.push([]);
    rows.push(['S.No','Description','Unit','Qty','Rate ('+cur+')','Disc %','Amount ('+cur+')']);
    let sn=0;
    (q.items||[]).forEach((it,i)=>{
      if(it.type==='heading'){rows.push(['',String(it.description||'').toUpperCase(),'','', '', '', '']);return;}
      if(it.type==='note'){rows.push(['','Note: '+(it.description||''),'','', '', '', '']);return;}
      sn++;
      rows.push([sn,it.description||'',it.unit||'',S.num(it.qty),S.round2(it.rate),S.num(it.disc),t.lines[i]!=null?t.lines[i]:S.lineAmount(it)]);
    });
    rows.push([]);
    rows.push(['','','','','','Subtotal',t.subtotal]);
    if(t.discountAmt)rows.push(['','','','','','Discount ('+S.num(q.discountPercent)+'%)',-t.discountAmt]);
    if(t.otherCharges)rows.push(['','','','','',(q.otherChargeLabel||'Other Charges'),t.otherCharges]);
    rows.push(['','','','','','Taxable Value',t.taxable]);
    if(t.tax)rows.push(['','','','','',t.taxInclusive?('Tax incl. ('+S.num(q.taxPercent)+'%)'):('Tax / VAT ('+S.num(q.taxPercent)+'%)'),t.tax]);
    rows.push(['','','','','','GRAND TOTAL',t.grand]);
    const apx=S.approxAED?S.approxAED(t.grand,cur):null;
    if(apx!=null)rows.push(['','','','','','Approx. AED',apx]);
    if(S.num(q.advancePercent)>0)rows.push(['','','','','','Advance ('+S.num(q.advancePercent)+'%)',S.round2(t.grand*S.num(q.advancePercent)/100)]);
    rows.push([]);
    rows.push(['Amount in Words:',(q.wordsOverride&&String(q.wordsOverride).trim()?String(q.wordsOverride).trim():S.amountInWords(t.grand,cur))]);
    if(q.delivery)rows.push(['Delivery / Installation:',q.delivery]);
    const opt=q.options||{};
    if(opt.scope!==false&&q.scope)rows.push([],['Scope of Work:',q.scope]);
    if(opt.payment!==false&&q.paymentTerms)rows.push([],['Payment Terms:',q.paymentTerms]);
    if(opt.terms!==false&&q.terms)rows.push([],['Terms & Conditions:',q.terms]);
    rows.push([]);
    rows.push(['Prepared By:',q.preparedBy||'','Client Acceptance:',q.clientName||'','Authorized Signatory:',S.get().settings.signatureLabel||'']);

    const wb=X.utils.book_new();
    const ws=add(wb,'Quotation',rows);
    ws['!cols']=[{wch:9},{wch:52},{wch:14},{wch:10},{wch:16},{wch:10},{wch:18}];
    ws['A1'].font={bold:true,sz:14};
    const fname='Quotation_'+String(q.number||'Draft').replace(/[^\w\-]+/g,'_')+'.xlsx';
    save(wb,fname);
    return fname;
  }

  function quotationsExcel(){
    const rows=S.get().quotations.map(q=>{
      const t=S.quoteTotals(q);
      return {
        'Quotation No.':q.number,'Date':q.date,'Valid Till':q.validTill,'Status':q.status,
        'Client':q.clientName,'Company':q.clientCompany,'Contact':q.contactPerson,
        'Email':q.clientEmail,'Phone':q.clientPhone,'Address':q.clientAddress,'TRN':q.clientTrn,
        'Project':q.projectTitle,'Location':q.location,'Reference':q.reference,
        'Currency':q.currency,'Items':(q.items||[]).length,
        'Subtotal':t.subtotal,'Discount':t.discountAmt,'Taxable':t.taxable,'Tax':t.tax,'Grand Total':t.grand,
        'Tax %':S.num(q.taxPercent),'Tax Mode':q.taxMode==='inclusive'?'Inclusive':'Exclusive','Other Charges':t.otherCharges||0,'Approx AED':(S.approxAED?S.approxAED(t.grand,q.currency):''),'Discount %':S.num(q.discountPercent),'Revision':q.revision||'',
        'Delivery':q.delivery,'Prepared By':q.preparedBy,'Notes':q.notes
      };
    });
    const wb=X.utils.book_new();
    add(wb,'Quotations',aoa(rows));
    // items detail sheet
    const itemRows=[];
    S.get().quotations.forEach(q=>{
      const t=S.quoteTotals(q);
      (q.items||[]).forEach((it,i)=>itemRows.push({
        'Quotation No.':q.number,'Client':q.clientName,'S.No':i+1,'Description':it.description,
        'Unit':it.unit,'Qty':it.qty,'Rate':it.rate,'Disc %':it.disc,'Amount':t.lines[i]!=null?t.lines[i]:S.lineAmount(it),'Currency':q.currency
      }));
    });
    add(wb,'Quotation Items',aoa(itemRows));
    const fname='AlBowry_All_Quotations_'+S.today()+'.xlsx';
    save(wb,fname);return fname;
  }

  function clientsExcel(){
    const rows=S.get().clients.map(c=>({
      'Client Name':c.name,'Company':c.company,'Contact Person':c.contactPerson,
      'Email':c.email,'Phone':c.phone,'Address':c.address,'TRN':c.trn,'Notes':c.notes||'',
      'Quotations':S.get().quotations.filter(q=>q.clientId===c.id).length
    }));
    const wb=X.utils.book_new();add(wb,'Clients',aoa(rows));
    const fname='AlBowry_Clients_'+S.today()+'.xlsx';save(wb,fname);return fname;
  }

  function itemsExcel(){
    const rows=S.get().items.map(it=>({
      'Item Name':it.name,'Description':it.description,'Unit':it.unit,'Rate (AED)':it.rate,'Category':it.category||'','Notes':it.notes||''
    }));
    const wb=X.utils.book_new();add(wb,'Item Library',aoa(rows));
    const fname='AlBowry_Item_Library_'+S.today()+'.xlsx';save(wb,fname);return fname;
  }

  return {quotationExcel,quotationsExcel,clientsExcel,itemsExcel};
})();
