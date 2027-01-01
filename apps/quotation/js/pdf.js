/* ==========================================================================
   AL BOWRY QUOTATIONS — Official PDF generator V2 (exact company letterhead)
   Fixes V1: Amount-in-words box no longer overlaps totals column.
   Supports: heading/note rows, tax inclusive mode, other charges,
   approx. AED conversion, manual words override, section toggles.
   ========================================================================== */
window.PDF = (function(){
  'use strict';
  const {jsPDF}=window.jspdf;
  const NAVY=[10,52,122], BLUE=[11,94,215], LIGHT=[238,243,251], GREY=[100,116,139], LINE=[205,216,232], DARK=[30,41,59], WHITE=[255,255,255];

  function doc(){
    const d=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});
    d.setProperties({title:'Al Bowry Quotations — Quotation',author:'Al Bowry Carpentry L.L.C.SP',subject:'Official quotation on company letterhead'});
    return d;
  }
  function pageW(d){return d.internal.pageSize.getWidth();}
  function pageH(d){return d.internal.pageSize.getHeight();}
  function header(d,title,sub){
    const w=pageW(d),margin=(w-172)/2;
    if(window.LETTERHEAD&&LETTERHEAD.header)d.addImage(LETTERHEAD.header,'PNG',margin,7,172,28.1);
    d.setFont('helvetica','bold');d.setFontSize(13);d.setTextColor(...NAVY);
    d.text(String(title||'').toUpperCase(),w/2,42,{align:'center'});
    if(sub){d.setFont('helvetica','normal');d.setFontSize(8.5);d.setTextColor(...GREY);d.text(sub,w/2,47,{align:'center'});}
    d.setDrawColor(...LINE);d.setLineWidth(.25);d.line(14,50,w-14,50);
    return 53;
  }
  function footer(d,pageNo,total){
    const w=pageW(d),h=pageH(d),margin=(w-172)/2;
    if(window.LETTERHEAD&&LETTERHEAD.footer)d.addImage(LETTERHEAD.footer,'PNG',margin,h-21,172,11.1);
    d.setFont('helvetica','normal');d.setFontSize(7.5);d.setTextColor(...GREY);
    d.text('Page '+pageNo+' of '+total+'  ·  Generated '+S.shortDate(S.today()),w/2,h-4.5,{align:'center'});
  }
  function finalize(d,name){
    const n=d.getNumberOfPages();
    for(let i=1;i<=n;i++){d.setPage(i);footer(d,i,n);}
    d.save(name);
  }
  function txt(d,s,x,y,size,style,color,align){
    d.setFont('helvetica',style||'normal');d.setFontSize(size||8.5);
    d.setTextColor(...(color||DARK));
    d.text(String(s==null?'':s),x,y,align?{align:align}:{});
  }
  function money(v,cur){return S.moneyFmt(v,cur);}
  function box(d,x,y,w,h,fill){
    d.setFillColor(...(fill||WHITE));d.setDrawColor(...LINE);d.setLineWidth(.25);
    d.roundedRect(x,y,w,h,1.5,1.5,'FD');
  }
  function ensureSpace(d,y,need,title,sub){
    if(y+need>pageH(d)-26){d.addPage();return header(d,title,sub);}
    return y;
  }
  function para(d,text,x,y,w,size,color,style,leading){
    if(!text)return y;
    d.setFont('helvetica',style||'normal');d.setFontSize(size||8.5);d.setTextColor(...(color||DARK));
    const lines=d.splitTextToSize(String(text),w);
    lines.forEach((ln,i)=>{d.text(ln,x,y+i*(leading||4.2));});
    return y+lines.length*(leading||4.2);
  }
  function section(d,title,text,x,w,y,headTitle){
    if(!text||!String(text).trim())return y;
    y=ensureSpace(d,y,14,headTitle||'Quotation',S.get().settings.company.nameEn);
    d.setFillColor(...NAVY);d.rect(x,y-4.2,w,6.4,'F');
    txt(d,title.toUpperCase(),x+3,y,7.8,'bold',WHITE);
    y+=5;
    y=para(d,text,x+1,y+2.6,w-2,8.2,DARK,'normal',3.7);
    return y+1.5;
  }
  function showOpt(q,key){return !(q.options&&q.options[key]===false);}

  function quotation(q){
    const d=doc(),W=pageW(d),L=14,R=W-14,B=R-L;
    const t=S.quoteTotals(q),cur=q.currency||'AED';
    const approx=S.approxAED?S.approxAED(t.grand,cur):null;
    const words=q.wordsOverride&&String(q.wordsOverride).trim()?String(q.wordsOverride).trim():S.amountInWords(t.grand,cur);
    let y=header(d,'Quotation','Estimate for Carpentry & Fit-Out Works · '+S.get().settings.company.tagline);

    // Meta bar
    box(d,L,y,B,15,LIGHT);
    const meta=[['QUOTATION NO.',(q.number||'—')+(q.revision?'  ·  '+q.revision:'')],['DATE',S.shortDate(q.date)],['VALID TILL',S.shortDate(q.validTill)],['CURRENCY',cur+' — '+((S.CURR[cur]||{}).name||'')]];
    const mw=B/meta.length;
    meta.forEach((m,i)=>{
      const cx=L+i*mw;
      txt(d,m[0],cx+3,y+4.8,6.5,'bold',GREY);
      txt(d,m[1],cx+3,y+10.5,8.6,'bold',NAVY);
      if(i)d.setDrawColor(...LINE),d.line(cx,y+2,cx,y+13);
    });
    y+=19;

    // Client & Project boxes
    const half=(B-4)/2;
    box(d,L,y,half,38);box(d,L+half+4,y,half,38);
    txt(d,'QUOTED TO (CLIENT)',L+3,y+5,7.3,'bold',BLUE);
    let yy=y+10.5;
    txt(d,q.clientName||'—',L+3,yy,9.5,'bold',NAVY);yy+=4.6;
    const visit=(s)=>{if(s){yy=para(d,s,L+3,yy,half-6,8,DARK,'normal',3.9);yy+=0.6;}};
    visit(q.clientCompany);visit(q.contactPerson?'Attn: '+q.contactPerson:'');
    visit(q.clientAddress);visit([q.clientPhone,q.clientEmail].filter(Boolean).join('  ·  '));visit(q.clientTrn?'TRN: '+q.clientTrn:'');
    const bx=L+half+4;
    txt(d,'PROJECT / SITE',bx+3,y+5,7.3,'bold',BLUE);
    yy=y+10.5;
    yy=para(d,q.projectTitle||'—',bx+3,yy,half-6,9.5,NAVY,'bold',4.4);yy+=0.6;
    const visit2=(s)=>{if(s){yy=para(d,s,bx+3,yy,half-6,8,DARK,'normal',3.9);yy+=0.6;}};
    visit2(q.location);visit2(q.reference?'Ref: '+q.reference:'');visit2(q.preparedBy?'Prepared by: '+q.preparedBy:'');
    if(q.status)visit2('Status: '+q.status);
    y+=42;

    // Items table
    const cols=[
      {label:'S.NO',w:12,align:'center'},
      {label:'DESCRIPTION',w:82,align:'left'},
      {label:'UNIT',w:14,align:'center'},
      {label:'QTY',w:14,align:'right'},
      {label:'RATE',w:24,align:'right'},
      {label:'DISC',w:12,align:'center'},
      {label:'AMOUNT',w:24,align:'right'}
    ];
    const totalW=cols.reduce((a,c)=>a+c.w,0);
    function drawHead(){
      d.setFillColor(...NAVY);d.rect(L,y,totalW,8,'F');
      let cx=L;
      cols.forEach(c=>{txt(d,c.label,cx+(c.align==='right'?c.w-1.5:c.align==='center'?c.w/2:1.5),y+5.2,7.2,'bold',WHITE,c.align);cx+=c.w;});
      y+=8;
    }
    drawHead();
    let sn=0;
    (q.items||[]).forEach((it,i)=>{
      const type=it.type||'item';
      if(type==='heading'){
        d.setFont('helvetica','bold');d.setFontSize(8.4);
        const lines=d.splitTextToSize(String(it.description||''),totalW-6);
        const rowH=Math.max(7.5,lines.length*4+2.5);
        if(y+rowH>pageH(d)-26){d.addPage();y=header(d,'Quotation',q.number||'');drawHead();}
        d.setFillColor(...LIGHT);d.rect(L,y,totalW,rowH,'F');
        lines.forEach((ln,li)=>txt(d,ln,L+2,y+5+li*4,8.4,'bold',NAVY,'left'));
        d.setDrawColor(...LINE);d.line(L,y+rowH,L+totalW,y+rowH);
        y+=rowH;return;
      }
      if(type==='note'){
        d.setFont('helvetica','italic');d.setFontSize(8);
        const lines=d.splitTextToSize(String(it.description||''),totalW-6);
        const rowH=Math.max(6.5,lines.length*3.7+2);
        if(y+rowH>pageH(d)-26){d.addPage();y=header(d,'Quotation',q.number||'');drawHead();}
        lines.forEach((ln,li)=>txt(d,ln,L+2,y+4.6+li*3.7,8,'italic',GREY,'left'));
        y+=rowH;return;
      }
      sn++;
      const amt=t.lines[i]!=null?t.lines[i]:S.lineAmount(it);
      d.setFont('helvetica','normal');d.setFontSize(8.2);
      const descLines=d.splitTextToSize(String(it.description||'—'),cols[1].w-3);
      const rowH=Math.max(7.2,descLines.length*3.9+2.5);
      if(y+rowH>pageH(d)-26){d.addPage();y=header(d,'Quotation',q.number||'');drawHead();}
      if(sn%2===0){d.setFillColor(247,249,253);d.rect(L,y,totalW,rowH,'F');}
      const vals=[String(sn),null,String(it.unit||''),String(S.num(it.qty)),money(it.rate,cur),(S.num(it.disc)?S.num(it.disc)+'%':'—'),money(amt,cur)];
      let cx=L;
      cols.forEach((c,ci)=>{
        if(ci===1)descLines.forEach((ln,li)=>txt(d,ln,cx+1.5,y+4.8+li*3.9,8.2,'normal',DARK,'left'));
        else txt(d,vals[ci],cx+(c.align==='right'?c.w-1.5:c.align==='center'?c.w/2:1.5),y+4.8+(rowH-7.5)/2,8.1,ci===6?'bold':'normal',ci===6?NAVY:DARK,c.align);
        cx+=c.w;
      });
      d.setDrawColor(...LINE);d.setLineWidth(.15);d.line(L,y+rowH,L+totalW,y+rowH);
      y+=rowH;
    });
    if(!(q.items||[]).length){txt(d,'No items added.',L+totalW/2,y+5,8.5,'normal',GREY,'center');y+=9;}
    d.setDrawColor(...NAVY);d.setLineWidth(.5);d.line(L,y,L+totalW,y);
    y+=6;

    /* ===== Totals (right) + Amount in words (left) — NO OVERLAP =====
       Words box width is strictly limited to totX - L - 6, so it can
       never cover the totals labels (V1 bug fixed). */
    y=ensureSpace(d,y,30,'Quotation',q.number||'');
    const totW=62,totX=R-totW;
    const wordsW=Math.max(40,totX-L-6); // ends 6mm before totals start
    const showWords=showOpt(q,'words');
    // Estimate totals height first
    let tRows=2; // subtotal + taxable
    if(t.discountAmt)tRows++;
    if(t.otherCharges)tRows++;
    if(t.tax)tRows++;
    const totH=tRows*6.5+12; // rows + grand bar + gap
    // Words box (drawn FIRST, totals drawn after — no overlap possible)
    let wordsH=0;
    if(showWords){
      d.setFont('helvetica','bold');d.setFontSize(8.6);
      const wl=d.splitTextToSize(words,wordsW-6);
      wordsH=12+wl.length*4.3+(q.delivery?10:0);
      const boxH=Math.max(totH,wordsH);
      box(d,L,y,wordsW,boxH,LIGHT);
      txt(d,'AMOUNT IN WORDS',L+3,y+5,7,'bold',BLUE);
      let wy=y+10.5;
      wl.forEach((ln,i)=>txt(d,ln,L+3,wy+i*4.3,8.6,'bold',DARK,'left'));
      wy+=wl.length*4.3;
      if(q.delivery){wy+=2.5;wy=para(d,'Delivery / Installation: '+q.delivery,L+3,wy+2,wordsW-6,8.2,DARK,'normal',4);}
      wordsH=boxH;
    }
    // Totals on the right
    let ty=y;
    function totRow(label,val,bold){
      const rh=6.5;
      txt(d,label,totX+2,ty+4.6,8,bold?'bold':'normal',bold?NAVY:DARK);
      txt(d,val,R-2,ty+4.6,8,bold?'bold':'normal',bold?NAVY:DARK,'right');
      ty+=rh;
    }
    totRow('Subtotal',money(t.subtotal,cur),false);
    if(t.discountAmt)totRow('Discount ('+S.num(q.discountPercent)+'%)','− '+money(t.discountAmt,cur),false);
    if(t.otherCharges)totRow(q.otherChargeLabel||'Other Charges',money(t.otherCharges,cur),false);
    totRow('Taxable Value',money(t.taxable,cur),false);
    if(t.tax)totRow(t.taxInclusive?('Tax incl. ('+S.num(q.taxPercent)+'%)'):('Tax / VAT ('+S.num(q.taxPercent)+'%)'),money(t.tax,cur),false);
    d.setFillColor(...NAVY);d.rect(totX,ty-0.5,totW,10,'F');
    txt(d,'GRAND TOTAL',totX+2,ty+6.2,8.8,'bold',WHITE);
    txt(d,money(t.grand,cur),R-2,ty+6.2,9.5,'bold',WHITE,'right');
    ty+=12;
    if(approx!=null){txt(d,'Approx. AED '+S.round2(approx).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),R-2,ty+2,7.8,'italic',GREY,'right');ty+=4;}
    if(S.num(q.advancePercent)>0){
      const adv=S.round2(t.grand*S.num(q.advancePercent)/100);
      txt(d,'Advance '+S.num(q.advancePercent)+'%: '+money(adv,cur),R-2,ty+2,7.8,'bold',BLUE,'right');ty+=4;
    }
    y=Math.max(ty,y+Math.max(totH,wordsH))+4;

    if(showOpt(q,'scope'))y=section(d,'Scope of Work',q.scope,L,B,y,q.number);
    if(showOpt(q,'payment'))y=section(d,'Payment Terms',q.paymentTerms,L,B,y,q.number);
    if(showOpt(q,'terms'))y=section(d,'Terms & Conditions',q.terms,L,B,y,q.number);

    if(showOpt(q,'signatures')){
      let sigY;
      if(y+16<=pageH(d)-24)sigY=y+8;
      else if(y+4<=pageH(d)-36)sigY=pageH(d)-36;
      else{d.addPage();y=header(d,'Quotation',q.number||'');sigY=y+10;}
      d.setDrawColor(150,165,190);d.setLineWidth(.25);
      d.line(L+8,sigY,L+62,sigY);d.line(L+70,sigY,L+118,sigY);d.line(R-58,sigY,R-6,sigY);
      txt(d,'Prepared By',L+35,sigY+4.5,7.5,'normal',GREY,'center');
      txt(d,q.preparedBy||'',L+35,sigY+9,8.5,'bold',NAVY,'center');
      txt(d,'Client Acceptance',L+94,sigY+4.5,7.5,'normal',GREY,'center');
      txt(d,q.clientName||'Client',L+94,sigY+9,8.5,'bold',NAVY,'center');
      txt(d,S.get().settings.company.nameEn,R-32,sigY+4.5,7,'normal',GREY,'center');
      txt(d,S.get().settings.signatureLabel||'Authorized Signatory',R-32,sigY+9,8.5,'bold',NAVY,'center');
    }

    const fname='Quotation_'+String(q.number||'Draft').replace(/[^\w\-]+/g,'_')+(q.revision?'_'+String(q.revision).replace(/[^\w]+/g,''):'')+'_'+String(q.clientName||'Client').replace(/[^\w]+/g,'_')+'.pdf';
    finalize(d,fname);
    return fname;
  }

  return {quotation};
})();
