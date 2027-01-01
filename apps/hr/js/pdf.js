/* ==========================================================================
   AL BOWRY HR — Official PDF generators (exact company letterhead)
   ========================================================================== */
window.PDF = (function(){
  'use strict';
  const {jsPDF}=window.jspdf;
  const NAVY=[10,52,122], BLUE=[11,94,215], LIGHT=[238,243,251], GREY=[100,116,139], LINE=[205,216,232];

  function doc(landscape){
    const d=new jsPDF({orientation:landscape?'landscape':'portrait',unit:'mm',format:'a4'});
    d.setProperties({title:'Al Bowry Carpentry L.L.C.SP — HR Document',author:'Al Bowry HR System',subject:'Official workforce document'});
    return d;
  }
  function pageW(d){return d.internal.pageSize.getWidth();}
  function pageH(d){return d.internal.pageSize.getHeight();}
  function header(d,title,sub){
    const w=pageW(d),margin=(w-172)/2;
    if(window.LETTERHEAD&&LETTERHEAD.header)d.addImage(LETTERHEAD.header,'PNG',margin,7,172,28.1);
    d.setFont('helvetica','bold');d.setFontSize(12);d.setTextColor(...NAVY);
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
    const n=d.getNumberOfPages(),w=pageW(d);
    for(let i=1;i<=n;i++){d.setPage(i);footer(d,i,n);}
    d.save(name);
  }
  function txt(d,s,x,y,size,style,color,align){
    d.setFont('helvetica',style||'normal');d.setFontSize(size||8.5);
    d.setTextColor(...(color||[30,41,59]));
    d.text(String(s==null?'':s),x,y,align?{align:align}:{});
  }
  function money(v){return (S.CURRENCY_SYMBOLS[S.get().settings.currency]||S.get().settings.currency)+' '+S.round2(v||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function box(d,x,y,w,h,fill){
    d.setFillColor(...(fill||[255,255,255]));d.setDrawColor(...LINE);d.setLineWidth(.25);
    d.roundedRect(x,y,w,h,1.5,1.5,'FD');
  }

  /* Generic paginated table */
  function table(d,opts){
    const x=opts.x||14,topY=opts.y,width=opts.width||(pageW(d)-28);
    const cols=opts.cols,rowH=opts.rowH||7.2,headH=opts.headH||8;
    let y=topY;
    function drawHead(){
      d.setFillColor(...NAVY);d.rect(x,y,width,headH,'F');
      let cx=x;
      cols.forEach(c=>{
        txt(d,c.label,cx+(c.align==='right'?c.w-1.5:c.align==='center'?c.w/2:1.5),y+5.2,7.2,'bold',[255,255,255],c.align);
        cx+=c.w;
      });
      y+=headH;
    }
    drawHead();
    (opts.rows||[]).forEach((r,idx)=>{
      if(y+rowH>pageH(d)-24){d.addPage();y=header(d,opts.docTitle||'',opts.docSub||'');drawHead();}
      if(idx%2===1){d.setFillColor(247,249,253);d.rect(x,y,width,rowH,'F');}
      let cx=x;
      cols.forEach(c=>{
        const val=typeof c.get==='function'?c.get(r):(r[c.key]??'');
        txt(d,val,cx+(c.align==='right'?c.w-1.5:c.align==='center'?c.w/2:1.5),y+4.8,c.fontSize||7.3,c.bold?'bold':'normal',typeof c.color==='function'?c.color(r):[30,41,59],c.align);
        cx+=c.w;
      });
      d.setDrawColor(...LINE);d.setLineWidth(.15);d.line(x,y+rowH,x+width,y+rowH);
      y+=rowH;
    });
    if(opts.totalRow){
      if(y+rowH>pageH(d)-24){d.addPage();y=header(d,opts.docTitle||'',opts.docSub||'');}
      d.setFillColor(...LIGHT);d.rect(x,y,width,rowH,'F');
      let cx=x;
      cols.forEach(c=>{
        const val=typeof opts.totalRow==='object'?(opts.totalRow[c.key]??''):'';
        txt(d,val,cx+(c.align==='right'?c.w-1.5:c.align==='center'?c.w/2:1.5),y+4.8,7.4,'bold',NAVY,c.align);
        cx+=c.w;
      });
      y+=rowH;
    }
    return y;
  }

  /* ---------------- PAYSLIP (exact letterhead) ---------------- */
  function payslip(w,ym,row,filename){
    const d=doc(false),W=pageW(d),L=14,R=W-14,B=R-L;
    let y=header(d,'Salary Payslip',S.monthLabel(ym)+'  ·  '+S.get().settings.company.nameEn);

    // Meta bar
    const psNo=(S.get().settings.payslipPrefix||'ABC-PS')+'-'+ym.replace('-','')+'-'+String(w.code||w.id).replace(/\D/g,'').slice(-4);
    box(d,L,y,B,15,LIGHT);
    txt(d,'PAYSLIP NO.',L+3,y+4.5,6.5,'bold',GREY);txt(d,psNo,L+3,y+10,8.5,'bold',NAVY);
    txt(d,'PAY PERIOD',L+65,y+4.5,6.5,'bold',GREY);txt(d,'01 '+S.shortDate(ym+'-01')+'  to  '+S.shortDate(ym+'-'+S.pad(S.daysInMonth(ym))),L+65,y+10,8.2,'bold',NAVY);
    txt(d,'PAY BASIS',L+140,y+4.5,6.5,'bold',GREY);txt(d,({monthly:'Monthly',hourly:'Hourly',daily:'Daily'})[w.payBasis]||'Monthly',L+140,y+10,8.2,'bold',NAVY);
    y+=19;

    // Employee & Bank blocks
    const half=(B-4)/2;
    box(d,L,y,half,33);box(d,L+half+4,y,half,33);
    txt(d,'EMPLOYEE DETAILS',L+3,y+4.5,7,'bold',BLUE);
    const info=[
      ['Employee Name',w.name],['Employee Code',w.code],['Designation / Trade',w.role||'—'],
      ['Employment Type',w.category||'—'],['Join Date',S.shortDate(w.joinDate||w.contractStart)]
    ];
    info.forEach((p,i)=>{
      const yy=y+9.5+i*4.6;
      txt(d,p[0]+':',L+3,yy,7.4,'normal',GREY);
      txt(d,p[1],L+34,yy,7.6,'bold',[30,41,59]);
    });
    const bx=L+half+4;
    txt(d,'PAYMENT & CONTRACT DETAILS',bx+3,y+4.5,7,'bold',BLUE);
    const info2=[
      ['Contract From',S.shortDate(w.contractStart||w.joinDate)],['Contract To',w.contractEnd?S.shortDate(w.contractEnd):'Open / Permanent'],
      ['Daily Duty Hours',(w.dutyHours||S.get().settings.defaultDutyHours)+' hrs'],['Payment Mode',row.paymentMode||'Cash'],
      ['Bank / IBAN',w.bankName?(w.bankName+' · '+(w.iban||w.accountNumber||'')):'Cash / Not on file']
    ];
    info2.forEach((p,i)=>{
      const yy=y+9.5+i*4.6;
      txt(d,p[0]+':',bx+3,yy,7.4,'normal',GREY);
      txt(d,String(p[1]).slice(0,48),bx+38,yy,7.5,'bold',[30,41,59]);
    });
    y+=37;

    // Attendance summary strip
    box(d,L,y,B,13,LIGHT);
    const cells=[
      ['Working Days',row.workingDays],['Present',row.presentDays],['Half Days',row.halfDays],
      ['Absent / LOP',row.absentDays+row.unpaidLeaveDays],['Paid Leave',row.paidLeaveDays],
      ['Worked Hrs',S.round2(row.workedHours)+' h'],['OT Hrs',S.round2(row.otHours)+' h']
    ];
    const cw=B/cells.length;
    cells.forEach((c,i)=>{
      const cx=L+i*cw;
      txt(d,c[0],cx+cw/2,y+4.5,6.3,'bold',GREY,'center');
      txt(d,c[1],cx+cw/2,y+10,8.2,'bold',NAVY,'center');
      if(i)d.setDrawColor(...LINE),d.line(cx,y+2,cx,y+11);
    });
    y+=17;

    // Earnings / Deductions two-column tables
    const earn=[],ded=[];
    earn.push(['Basic / Wages',money(row.basic)]);
    if(w.payBasis!=='monthly')earn.push(['Basis',(w.payBasis==='hourly'?S.round2(row.workedHours)+' hrs × '+money(row.hourlyRate):(row.presentDays+0.5*row.halfDays)+' days × '+money(row.dailyRate))]);
    [['Housing Allowance',row.allowances?.housing],['Transport Allowance',row.allowances?.transport],
     ['Food / Meal Allowance',row.allowances?.food],['Other Allowance',row.allowances?.other],
     ['Bonus / Incentive',row.bonus]].forEach(p=>{if(S.num(p[1]))earn.push([p[0],money(p[1])]);});
    if(S.num(row.otHours))earn.push(['Overtime ('+S.round2(row.otHours)+' hrs × '+money(row.otRate)+' @ '+row.otMultiplier+'x)',money(row.otAmount)]);
    const gross=row.gross;

    [['Absent / Unpaid Leave Deduction',row.deductions?.absent],['Advance',row.deductions?.advance],
     ['Loan / Recovery',row.deductions?.loan],['Late / Penalty',row.deductions?.late],
     ['Tax / TDS',row.deductions?.tax],['Other Deduction',row.deductions?.other],
     ['Manual Adjustment (+/-)',row.deductions?.manual]].forEach(p=>{if(S.num(p[1]))ded.push([p[0],money(Math.abs(p[1]))]);});
    const totalDed=row.totalDeductions;

    function miniBlock(x,title,items,totalLabel,totalVal,accent){
      let yy=y;
      d.setFillColor(...accent);d.rect(x,yy,half,7.5,'F');
      txt(d,title,x+3,yy+5.1,7.5,'bold',[255,255,255]);
      yy+=7.5;
      d.setDrawColor(...LINE);d.rect(x,yy,half,Math.max(46,items.length*6.6+11),'S');
      items.forEach((it,i)=>{
        const ry=yy+5.5+i*6.6;
        txt(d,String(it[0]).slice(0,48),x+2.5,ry,7.3,'normal',[51,65,85]);
        txt(d,it[1],x+half-2.5,ry,7.5,'bold',[30,41,59],'right');
        d.setDrawColor(232,238,247);d.line(x+2,ry+1.8,x+half-2,ry+1.8);
      });
      const tY=yy+Math.max(46,items.length*6.6+11)-4;
      d.setFillColor(...LIGHT);d.rect(x,tY-5,half,9,'F');
      txt(d,totalLabel,x+2.5,tY+1,7.8,'bold',NAVY);
      txt(d,totalVal,x+half-2.5,tY+1,8.5,'bold',NAVY,'right');
      return tY+9;
    }
    const eBottom=miniBlock(L,'EARNINGS',earn,'GROSS EARNINGS',money(gross),BLUE);
    const dBottom=miniBlock(L+half+4,'DEDUCTIONS',ded.length?ded:[['No deductions',money(0)]],'TOTAL DEDUCTIONS',money(totalDed),NAVY);
    y=Math.max(eBottom,dBottom)+6;

    if(y>pageH(d)-55){d.addPage();y=header(d,'Salary Payslip',S.monthLabel(ym)+'  ·  '+w.name);}
    // Net pay banner
    d.setFillColor(...NAVY);d.roundedRect(L,y,B,15,2,2,'F');
    txt(d,'NET PAYABLE',L+4,y+9.5,9,'bold',[255,255,255]);
    txt(d,money(row.net),R-4,y+10.5,14,'bold',[255,255,255],'right');
    y+=19;
    txt(d,'Amount in words: '+UI.numberInWords(row.net,S.get().settings.currency),L,y,8,'italic',[51,65,85]);
    y+=6;
    if(row.note||row.adjustmentReason){txt(d,'Remarks: '+(row.note||'')+(row.adjustmentReason?'  |  Adjustment: '+row.adjustmentReason:''),L,y,7.5,'normal',GREY);y+=6;}
    if(row.paymentDate)txt(d,'Paid on: '+S.shortDate(row.paymentDate)+'  ·  Mode: '+(row.paymentMode||'Cash'),L,y,7.5,'normal',GREY);

    // Signatures
    const sigY=pageH(d)-37;
    d.setDrawColor(150,165,190);d.setLineWidth(.25);
    d.line(L+10,sigY,L+70,sigY);d.line(R-70,sigY,R-10,sigY);
    txt(d,'Employee Signature',L+40,sigY+4,7.5,'normal',GREY,'center');
    txt(d,S.get().settings.signatureLabel||'Authorized Signatory',R-40,sigY+4,7.5,'bold',NAVY,'center');
    txt(d,'This is a computer-generated payslip from Al Bowry HR System.',W/2,sigY+10,6.5,'normal',GREY,'center');

    finalize(d,filename||('Payslip_'+w.code+'_'+ym+'.pdf'));
  }
  function payslipsBatch(ym,rows){
    const d=doc(false);
    rows.forEach((r,i)=>{
      if(i>0)d.addPage();
      const w=S.worker(r.workerId);if(!w)return;
      // Build a fresh doc per payslip then merge pages via addPage? jsPDF can't merge easily -> use single doc helper
      const single=payslipDataDoc(d,w,ym,r);
      if(single>pageH(d)-24)d.addPage();
    });
    finalize(d,'Payslips_'+ym+'_All.pdf');
  }
  function payslipDataDoc(d,w,ym,row){
    // For batch mode: draw a simplified but complete payslip page onto existing doc
    const W=pageW(d),L=14,R=W-14,B=R-L;
    let y=header(d,'Salary Payslip',S.monthLabel(ym)+'  ·  '+S.get().settings.company.nameEn);
    box(d,L,y,B,13,LIGHT);
    txt(d,'EMPLOYEE: '+w.name+'  ('+w.code+')',L+3,y+5,9,'bold',NAVY);
    txt(d,w.role+'  ·  '+w.category+'  ·  Duty '+(w.dutyHours||8)+'h',L+3,y+10,7.5,'normal',GREY);
    txt(d,S.monthLabel(ym),R-3,y+8.5,8.5,'bold',NAVY,'right');
    y+=17;
    const cells=[['Working Days',row.workingDays],['Present',row.presentDays],['Half',row.halfDays],['Absent/LOP',row.absentDays+row.unpaidLeaveDays],['Paid Leave',row.paidLeaveDays],['Worked Hrs',S.round2(row.workedHours)+'h'],['OT Hrs',S.round2(row.otHours)+'h']];
    const cw=B/cells.length;
    box(d,L,y,B,12,LIGHT);
    cells.forEach((c,i)=>{const cx=L+i*cw;txt(d,c[0],cx+cw/2,y+4.4,6.2,'bold',GREY,'center');txt(d,c[1],cx+cw/2,y+9.5,8,'bold',NAVY,'center');});
    y+=16;
    const earn=[['Basic / Wages',money(row.basic)]];
    [['Housing Allowance',row.allowances?.housing],['Transport Allowance',row.allowances?.transport],['Food Allowance',row.allowances?.food],['Other Allowance',row.allowances?.other],['Bonus',row.bonus]].forEach(p=>{if(S.num(p[1]))earn.push(p);});
    if(S.num(row.otHours))earn.push(['Overtime ('+S.round2(row.otHours)+'h × '+money(row.otRate)+')',money(row.otAmount)]);
    const ded=[];
    [['Absent / LOP',row.deductions?.absent],['Advance',row.deductions?.advance],['Loan',row.deductions?.loan],['Late',row.deductions?.late],['Tax / TDS',row.deductions?.tax],['Other',row.deductions?.other],['Adjustment',row.deductions?.manual]].forEach(p=>{if(S.num(p[1]))ded.push([p[0],money(Math.abs(p[1]))]);});
    const half=(B-4)/2;
    function block(x,title,items,totLabel,totVal,col){
      let yy=y;d.setFillColor(...col);d.rect(x,yy,half,7,'F');txt(d,title,x+2.5,yy+4.7,7.3,'bold',[255,255,255]);yy+=7;
      d.setDrawColor(...LINE);d.rect(x,yy,half,50,'S');
      items.forEach((it,i)=>{txt(d,String(it[0]).slice(0,45),x+2.5,yy+5+i*6.2,7.2,'normal',[51,65,85]);txt(d,it[1],x+half-2.5,yy+5+i*6.2,7.3,'bold',[30,41,59],'right');});
      d.setFillColor(...LIGHT);d.rect(x,yy+42,half,8,'F');txt(d,totLabel,x+2.5,yy+47.5,7.6,'bold',NAVY);txt(d,totVal,x+half-2.5,yy+47.5,8.2,'bold',NAVY,'right');
    }
    block(L,'EARNINGS',earn,'GROSS',money(row.gross),BLUE);
    block(L+half+4,'DEDUCTIONS',ded.length?ded:[['No deductions',0]],'DEDUCTIONS',money(row.totalDeductions),NAVY);
    y+=61;
    d.setFillColor(...NAVY);d.roundedRect(L,y,B,13,2,2,'F');
    txt(d,'NET PAYABLE',L+4,y+8.5,8.5,'bold',[255,255,255]);txt(d,money(row.net),R-4,y+9.5,12.5,'bold',[255,255,255],'right');
    y+=17;
    txt(d,'In words: '+UI.numberInWords(row.net,S.get().settings.currency),L,y,7.8,'italic',[51,65,85]);
    const sy=pageH(d)-34;d.setDrawColor(150,165,190);d.line(L+10,sy,L+70,sy);d.line(R-70,sy,R-10,sy);
    txt(d,'Employee Signature',L+40,sy+4,7,'normal',GREY,'center');
    txt(d,'Authorized Signatory',R-40,sy+4,7,'bold',NAVY,'center');
    return y;
  }

  /* ---------------- DAILY ATTENDANCE FORM (per day) ---------------- */
  function dailySheet(date,workerIds,filename){
    const d=doc(true),W=pageW(d),L=12,R=W-12,B=W-24;
    const dayRec=S.day(date)||{entries:{},note:''};
    const workers=(workerIds&&workerIds.length?workerIds:S.get().workers.filter(w=>S.workerActiveOn(w,date)).map(w=>w.id))
      .map(S.worker).filter(Boolean);
    let y=header(d,'Daily Attendance Sheet',S.niceDate(date)+'  ·  '+S.get().settings.company.nameEn);
    const counts={Present:0,Absent:0,'Half Day':0,Leave:0,Other:0};
    let totOT=0,totWorked=0,lateCount=0;
    const rows=workers.map((w,i)=>{
      const e=S.entry(date,w.id)||{status:'',inTime:'',outTime:'',breakMinutes:0};
      const c=S.calcEntry(e,w);
      const st=e.status||'';
      if(counts[st]!=null)counts[st]++;else if(st)counts.Other++;
      totOT+=c.otHours;totWorked+=c.workedHours;if(c.lateMinutes>0)lateCount++;
      const prj=S.get().projects.find(p=>p.id===(e.projectId||w.projectId));
      return {
        sn:i+1,code:w.code,name:w.name,category:w.category==='Permanent'?'Perm':(w.category==='Contract'?'Cont':'Temp'),
        project:prj?prj.code:'—',status:st||'—',in:e.inTime||'—',out:e.outTime||'—',
        duty:S.round2(c.dutyHours)+'h',worked:S.round2(c.workedHours)+'h',ot:S.round2(c.otHours)+'h',
        late:c.lateMinutes?c.lateMinutes+'m':'—',sign:''
      };
    });
    const cols=[
      {label:'#',key:'sn',w:9,align:'center'},
      {label:'Code',key:'code',w:20},
      {label:'Worker Name',key:'name',w:44},
      {label:'Type',key:'category',w:14,align:'center'},
      {label:'Site / Project',key:'project',w:24},
      {label:'Status',key:'status',w:21,align:'center',bold:true},
      {label:'In',key:'in',w:15,align:'center'},
      {label:'Out',key:'out',w:15,align:'center'},
      {label:'Duty',key:'duty',w:15,align:'center'},
      {label:'Worked',key:'worked',w:17,align:'center'},
      {label:'OT',key:'ot',w:14,align:'center',bold:true,color:r=>S.num(String(r.ot).replace('h',''))>0?[200,60,20]:[30,41,59]},
      {label:'Late',key:'late',w:14,align:'center'},
      {label:'Signature',key:'sign',w:B-(9+20+44+14+24+21+15+15+15+17+14+14)}
    ];
    y=table(d,{x:L,y:y,width:B,cols:cols,rows:rows,rowH:7.4,docTitle:'Daily Attendance Sheet',docSub:S.niceDate(date)});
    y+=5;
    const sw=(B-12)/6;
    [['Present',counts.Present],['Absent',counts.Absent],['Half Day',counts['Half Day']],['Leave',counts.Leave],['Total Worked Hrs',S.round2(totWorked)+' h'],['Total OT Hrs',S.round2(totOT)+' h']].forEach((p,i)=>{
      const x=L+i*(sw+2);
      box(d,x,y,sw,11,LIGHT);txt(d,p[0],x+sw/2,y+4.4,6.3,'bold',GREY,'center');txt(d,p[1],x+sw/2,y+9,9,'bold',NAVY,'center');
    });
    y+=16;
    if(dayRec.note){txt(d,'Daily Remarks: '+dayRec.note,L,y,8,'normal',[51,65,85]);y+=7;}
    txt(d,'Late Arrivals: '+lateCount,L,y,7.8,'normal',GREY);y+=13;
    const sy=Math.max(y,pageH(d)-28);
    d.setDrawColor(150,165,190);d.line(L+5,sy,L+85,sy);d.line(W/2-40,sy,W/2+40,sy);d.line(R-85,sy,R-5,sy);
    txt(d,'Supervisor / Site In-Charge',L+45,sy+4,7.5,'bold',NAVY,'center');
    txt(d,'HR / Admin',W/2,sy+4,7.5,'bold',NAVY,'center');
    txt(d,'Authorized Signatory',R-45,sy+4,7.5,'bold',NAVY,'center');
    finalize(d,filename||('Daily_Attendance_'+date+'.pdf'));
  }

  /* ---------------- MONTHLY ATTENDANCE REGISTER ---------------- */
  function attendanceMonth(ym,filename){
    const d=doc(true),W=pageW(d),L=10,R=W-10,B=W-20,days=S.daysInMonth(ym);
    const workers=S.get().workers.filter(w=>w.status!=='Inactive');
    let y=header(d,'Monthly Attendance Register',S.monthLabel(ym)+'  ·  '+S.get().settings.company.nameEn);
    const codeOf=e=>{
      if(!e||!e.status)return '·';
      return {'Present':'P','Absent':'A','Half Day':'HD','Holiday':'H','Off':'O','On Duty':'OD','Work From Site':'WFS'}[e.status]||
        (e.status==='Leave'?(S.leaveType(e.leaveType)?.code||'L').slice(0,3):'');
    };
    const nameW=44,metaW=12+12+16+16+16+16+15+15,dayW=(B-nameW-metaW)/days;
    const cols=[{label:'Worker',key:'name',w:nameW},{label:'Code',key:'code',w:12,align:'center'}];
    for(let i=1;i<=days;i++)cols.push({label:String(i),key:'d'+i,w:dayW,align:'center',fontSize:5.8});
    cols.push({label:'P',key:'present',w:10,align:'center'},
      {label:'HD',key:'half',w:10,align:'center'},
      {label:'A',key:'absent',w:10,align:'center'},
      {label:'L',key:'leave',w:10,align:'center'},
      {label:'Hrs',key:'hours',w:14,align:'center'},
      {label:'OT',key:'ot',w:12,align:'center'},
      {label:'Net',key:'net',w:16,align:'center'});
    const payrollIdx={};S.payrollRows(ym).forEach(r=>payrollIdx[r.workerId]=r);
    const rows=workers.map(w=>{
      const r={name:w.name,code:w.code,present:0,half:0,absent:0,leave:0,hours:0,ot:0};
      for(let i=1;i<=days;i++){
        const dt=ym+'-'+S.pad(i);
        if(!S.workerActiveOn(w,dt)){r['d'+i]='-';continue;}
        const e=S.entry(dt,w.id),c=S.calcEntry(e,w);
        r['d'+i]=codeOf(e);
        if(e?.status==='Present'||e?.status==='On Duty'||e?.status==='Work From Site')r.present++;
        else if(e?.status==='Half Day')r.half++;
        else if(e?.status==='Absent'||!e?.status)r.absent++;
        else if(e?.status==='Leave')r.leave++;
        r.hours+=c.workedHours;r.ot+=c.otHours;
      }
      const pr=payrollIdx[w.id];
      r.net=pr?money(pr.net):'—';
      r.hours=S.round2(r.hours)+'h';r.ot=S.round2(r.ot)+'h';
      return r;
    });
    y=table(d,{x:L,y:y,width:B,cols:cols,rows:rows,rowH:7,headH:8.5,docTitle:'Monthly Attendance Register',docSub:S.monthLabel(ym)});
    y+=5;
    txt(d,'Legend: P Present · A Absent · HD Half Day · L Leave (AL/ML/LOP etc.) · H Holiday · O Off · OD On Duty · WFS Work From Site · - Outside contract',L,y,6.8,'normal',GREY);y+=9;
    d.setDrawColor(150,165,190);d.line(L+10,y+8,L+80,y+8);d.line(R-80,y+8,R-10,y+8);
    txt(d,'Prepared by (HR / Admin)',L+45,y+12,7.2,'bold',NAVY,'center');
    txt(d,'Approved by (Management)',R-45,y+12,7.2,'bold',NAVY,'center');
    finalize(d,filename||('Attendance_Register_'+ym+'.pdf'));
  }

  /* ---------------- WORKER FULL HISTORY ---------------- */
  function workerHistory(w,from,to,filename){
    const d=doc(false),W=pageW(d),L=12,B=W-24;
    let y=header(d,'Worker Attendance & Payroll History',w.name+'  ('+w.code+')  ·  '+S.shortDate(from)+' to '+S.shortDate(to));
    box(d,L,y,B,26,LIGHT);
    const meta=[['Trade',w.role],['Category',w.category],['Pay Basis',w.payBasis],['Duty Hours',w.dutyHours+' h/day'],
      ['Shift',(w.shiftStart||'08:00')+' – '+(w.shiftEnd||'16:00')],['Join / Contract',S.shortDate(w.joinDate||w.contractStart)],
      ['Contract End',w.contractEnd?S.shortDate(w.contractEnd):'Permanent / Open'],['Monthly Salary',money(w.monthlySalary)],
      ['Hourly Rate',money(w.hourlyRate)],['Daily Rate',money(w.dailyRate)]];
    meta.forEach((m,i)=>{
      const col=i%2,row=Math.floor(i/2),x=L+col*(B/2)+3,yy=y+5+row*5.3;
      txt(d,m[0]+':',x,yy,7,'normal',GREY);txt(d,String(m[1]),x+35,yy,7.4,'bold',NAVY);
    });
    y+=30;
    const dates=[];let cur=S.parseISO(from),end=S.parseISO(to);
    while(cur<=end&&dates.length<400){dates.push(S.iso(cur));cur.setDate(cur.getDate()+1);}
    let worked=0,ot=0,present=0,half=0,absent=0,leave=0,late=0;
    const rows=dates.map((dt,i)=>{
      const e=S.entry(dt,w.id)||{status:'',inTime:'',outTime:''},c=S.calcEntry(e,w);
      worked+=c.workedHours;ot+=c.otHours;if(c.lateMinutes>0)late++;
      if(e.status==='Present'||e.status==='On Duty'||e.status==='Work From Site')present++;
      else if(e.status==='Half Day')half++;
      else if(e.status==='Absent'||!e.status)absent++;
      else if(e.status==='Leave')leave++;
      const prj=S.get().projects.find(p=>p.id===(e.projectId||w.projectId));
      return {sn:i+1,date:S.shortDate(dt),day:S.parseISO(dt).toLocaleDateString('en-US',{weekday:'short'}),
        status:e.status||'Not marked',in:e.inTime||'—',out:e.outTime||'—',
        worked:S.round2(c.workedHours)+'h',ot:S.round2(c.otHours)+'h',late:c.lateMinutes+'m',
        project:prj?prj.name.slice(0,22):'—',note:(e.note||'').slice(0,25)};
    });
    const cols=[
      {label:'#',key:'sn',w:8,align:'center'},{label:'Date',key:'date',w:22},{label:'Day',key:'day',w:12,align:'center'},
      {label:'Status',key:'status',w:26,bold:true},{label:'In',key:'in',w:13,align:'center'},{label:'Out',key:'out',w:13,align:'center'},
      {label:'Worked',key:'worked',w:17,align:'center'},{label:'OT',key:'ot',w:14,align:'center'},
      {label:'Late',key:'late',w:14,align:'center'},{label:'Project',key:'project',w:B-8-22-12-26-13-13-17-14-14-28},
      {label:'Remarks',key:'note',w:28}
    ];
    y=table(d,{x:L,y:y,width:B,cols:cols,rows:rows,rowH:6.6,docTitle:'Worker History',docSub:w.name});
    y+=6;
    const sum=[['Days Present',present],['Half Days',half],['Days Absent',absent],['Leave Days',leave],['Total Worked Hrs',S.round2(worked)+' h'],['Total OT Hrs',S.round2(ot)+' h'],['Late Arrivals',late]];
    const sw=B/sum.length;
    sum.forEach((p,i)=>{const x=L+i*sw;box(d,x,y,sw-1,11,LIGHT);txt(d,p[0],x+(sw-1)/2,y+4.4,6,'bold',GREY,'center');txt(d,p[1],x+(sw-1)/2,y+9,8.5,'bold',NAVY,'center');});
    finalize(d,filename||('Worker_History_'+w.code+'_'+from+'_to_'+to+'.pdf'));
  }

  /* ---------------- LEAVE REPORT ---------------- */
  function leaveReport(from,to,filename){
    const d=doc(true),W=pageW(d),L=12,B=W-24;
    let y=header(d,'Leave Report',S.shortDate(from)+' to '+S.shortDate(to)+'  ·  '+S.get().settings.company.nameEn);
    const reqs=(S.get().leaveRequests||[]).filter(l=>l.from>=from&&l.from<=to).sort((a,b)=>a.from.localeCompare(b.from));
    const rows=reqs.map((l,i)=>{
      const w=S.worker(l.workerId),t=S.leaveType(l.type);
      return {sn:i+1,code:w?.code||'—',name:w?.name||'—',type:t?.name||l.type,code2:t?.code||'—',
        from:S.shortDate(l.from),to:S.shortDate(l.to),days:l.days,
        paid:t?.paid?'Paid':'Unpaid',cert:l.certificate?'Yes':'No',status:l.status,reason:(l.reason||'').slice(0,40)};
    });
    const cols=[
      {label:'#',key:'sn',w:8,align:'center'},{label:'Code',key:'code',w:18},{label:'Worker',key:'name',w:38},
      {label:'Leave Type',key:'type',w:42},{label:'Code',key:'code2',w:12,align:'center'},
      {label:'From',key:'from',w:22},{label:'To',key:'to',w:22},{label:'Days',key:'days',w:12,align:'center'},
      {label:'Pay',key:'paid',w:15,align:'center'},{label:'Cert',key:'cert',w:11,align:'center'},
      {label:'Status',key:'status',w:20,align:'center',bold:true},{label:'Reason',key:'reason',w:B-8-18-38-42-12-22-22-12-15-11-20}
    ];
    y=table(d,{x:L,y:y,width:B,cols:cols,rows:rows,rowH:7.2,docTitle:'Leave Report',docSub:S.shortDate(from)+' to '+S.shortDate(to)});
    y+=6;
    const totDays=rows.reduce((a,r)=>a+S.num(r.days),0),approved=rows.filter(r=>r.status==='Approved').length,pending=rows.filter(r=>r.status==='Pending').length;
    txt(d,'Total Requests: '+rows.length+'   |   Approved: '+approved+'   |   Pending: '+pending+'   |   Total Leave Days: '+totDays,L,y,8.2,'bold',NAVY);
    finalize(d,filename||('Leave_Report_'+from+'_to_'+to+'.pdf'));
  }

  /* ---------------- PAYROLL REGISTER ---------------- */
  function payrollRegister(ym,filename){
    const d=doc(true),W=pageW(d),L=10,R=W-10,B=W-20;
    let y=header(d,'Monthly Payroll Register',S.monthLabel(ym)+'  ·  '+S.get().settings.company.nameEn);
    const rows=S.payrollRows(ym);
    const cols=[
      {label:'Code',key:'code',w:18},{label:'Worker',key:'name',w:35},{label:'Basis',key:'payBasis',w:16},
      {label:'P',key:'present',w:9,align:'center'},{label:'HD',key:'half',w:9,align:'center'},
      {label:'A',key:'absent',w:9,align:'center'},{label:'L',key:'leave',w:9,align:'center'},
      {label:'Hrs',key:'workedHours',w:14,align:'center'},{label:'OT h',key:'otHours',w:13,align:'center'},
      {label:'Basic',key:'basic',w:22,align:'right'},{label:'Allow',key:'allowancesTotal',w:20,align:'right'},
      {label:'Bonus',key:'bonus',w:18,align:'right'},{label:'OT Amt',key:'otAmount',w:22,align:'right'},
      {label:'Gross',key:'gross',w:24,align:'right',bold:true},{label:'Deduct',key:'totalDeductions',w:22,align:'right'},
      {label:'NET PAY',key:'net',w:26,align:'right',bold:true}
    ];
    // adjust name column to fit
    const sumW=cols.reduce((a,c)=>a+c.w,0);cols[1].w+=B-sumW;
    const fmtRows=rows.map(r=>Object.assign({},r,{
      payBasis:{monthly:'Monthly',hourly:'Hourly',daily:'Daily'}[r.payBasis]||r.payBasis,
      workedHours:S.round2(r.workedHours)+'h',otHours:S.round2(r.otHours)+'h',
      basic:money(r.basic),allowancesTotal:money(r.allowancesTotal),bonus:money(r.bonus),
      otAmount:money(r.otAmount),gross:money(r.gross),totalDeductions:money(r.totalDeductions),net:money(r.net)
    }));
    const t=S.totals(rows);
    y=table(d,{x:L,y:y,width:B,cols:cols,rows:fmtRows,rowH:7.2,
      totalRow:{name:'TOTAL ('+rows.length+' workers)',basic:money(t.basic),allowancesTotal:money(rows.reduce((a,r)=>a+(r.allowancesTotal||0),0)),
        bonus:money(rows.reduce((a,r)=>a+(r.bonus||0),0)),otAmount:money(t.otAmount),gross:money(t.gross),
        totalDeductions:money(t.totalDeductions),net:money(t.net),workedHours:S.round2(t.workedHours)+'h',otHours:S.round2(t.otHours)+'h'},
      docTitle:'Payroll Register',docSub:S.monthLabel(ym)});
    y+=8;
    txt(d,'Overtime Hours: '+S.round2(t.otHours)+' h   ·   Gross: '+money(t.gross)+'   ·   Deductions: '+money(t.totalDeductions)+'   ·   Net Payable: '+money(t.net),L,y,8.5,'bold',NAVY);
    const sy=pageH(d)-26;d.setDrawColor(150,165,190);d.line(L+10,sy,L+85,sy);d.line(R-85,sy,R-10,sy);
    txt(d,'Prepared by (HR / Admin)',L+47,sy+4,7.2,'bold',NAVY,'center');
    txt(d,'Approved by (Management)',R-47,sy+4,7.2,'bold',NAVY,'center');
    finalize(d,filename||('Payroll_Register_'+ym+'.pdf'));
  }

  /* ---------------- WORKER DIRECTORY ---------------- */
  function workerDirectory(filename){
    const d=doc(true),W=pageW(d),L=10,B=W-20;
    let y=header(d,'Worker Master Directory',S.get().settings.company.nameEn+'  ·  '+S.shortDate(S.today()));
    const rows=S.get().workers.map((w,i)=>({
      sn:i+1,code:w.code,name:w.name,role:w.role,category:w.category,payBasis:{monthly:'Monthly',hourly:'Hourly',daily:'Daily'}[w.payBasis],
      rate:w.payBasis==='hourly'?money(w.hourlyRate)+'/h':w.payBasis==='daily'?money(w.dailyRate)+'/d':money(w.monthlySalary),
      duty:(w.dutyHours||8)+'h',shift:(w.shiftStart||'08:00')+'-'+(w.shiftEnd||'16:00'),
      join:S.shortDate(w.joinDate||w.contractStart),end:w.contractEnd?S.shortDate(w.contractEnd):'Open',
      project:S.get().projects.find(p=>p.id===w.projectId)?.code||'—',status:w.status,phone:w.phone||'—'
    }));
    const cols=[
      {label:'#',key:'sn',w:8,align:'center'},{label:'Code',key:'code',w:19},{label:'Name',key:'name',w:40},
      {label:'Trade / Role',key:'role',w:34},{label:'Employment',key:'category',w:30},
      {label:'Pay Basis',key:'payBasis',w:20},{label:'Rate',key:'rate',w:27,align:'right'},
      {label:'Duty',key:'duty',w:12,align:'center'},{label:'Shift',key:'shift',w:24,align:'center'},
      {label:'Join Date',key:'join',w:22},{label:'End Date',key:'end',w:22},
      {label:'Site',key:'project',w:18},{label:'Status',key:'status',w:17},{label:'Phone',key:'phone',w:B-(8+19+40+34+30+20+27+12+24+22+22+18+17)}
    ];
    table(d,{x:L,y:y,width:B,cols:cols,rows:rows,rowH:7,docTitle:'Worker Directory'});
    finalize(d,filename||('Worker_Directory_'+S.today()+'.pdf'));
  }

  /* ---------------- PROJECT REPORT ---------------- */
  function projectReport(prj,ym,filename){
    const d=doc(false),W=pageW(d),L=14,B=W-28;
    let y=header(d,'Project Manpower & Attendance Report',prj.name+'  ·  '+S.monthLabel(ym));
    box(d,L,y,B,24,LIGHT);
    [['Project Code',prj.code],['Client',prj.client],['Location',prj.location],
     ['Period',S.shortDate(prj.startDate)+' to '+(prj.endDate?S.shortDate(prj.endDate):'Ongoing')],
     ['Status',prj.status],['Assigned Workers',(prj.workerIds||[]).length]].forEach((m,i)=>{
      const col=i%2,row=Math.floor(i/2),x=L+col*(B/2)+3,yy=y+5+row*5.6;
      txt(d,m[0]+':',x,yy,7.2,'normal',GREY);txt(d,String(m[1]||'—'),x+38,yy,7.6,'bold',NAVY);
    });
    y+=29;
    const pr=S.payrollRows(ym);
    const rows=(prj.workerIds||[]).map(id=>{
      const w=S.worker(id),r=pr.find(x=>x.workerId===id);
      if(!w)return null;
      return {code:w.code,name:w.name,role:w.role,category:w.category,present:r?.presentDays??0,half:r?.halfDays??0,
        absent:r?.absentDays??0,leave:r?.leaveDays??0,hours:S.round2(r?.workedHours||0)+'h',ot:S.round2(r?.otHours||0)+'h',
        est:r?money(r.gross):'—'};
    }).filter(Boolean);
    const cols=[
      {label:'Code',key:'code',w:20},{label:'Worker',key:'name',w:44},{label:'Trade',key:'role',w:36},
      {label:'Type',key:'category',w:28},{label:'P',key:'present',w:10,align:'center'},
      {label:'HD',key:'half',w:10,align:'center'},{label:'A',key:'absent',w:10,align:'center'},
      {label:'L',key:'leave',w:10,align:'center'},{label:'Hrs',key:'hours',w:15,align:'center'},
      {label:'OT',key:'ot',w:14,align:'center'},{label:'Gross Wages',key:'est',w:B-20-44-36-28-10-10-10-10-15-14,align:'right'}
    ];
    table(d,{x:L,y:y,width:B,cols:cols,rows:rows,rowH:7.3,docTitle:'Project Report',docSub:prj.name});
    finalize(d,filename||('Project_'+prj.code+'_'+ym+'.pdf'));
  }

  /* ---------------- GRATUITY / END OF SERVICE STATEMENT ---------------- */
  function gratuityStatement(w,c,filename){
    if(!w||!c)return;
    const d=doc(false),W=pageW(d),L=14,R=W-14,B=R-L;
    let y=header(d,'End of Service Gratuity Statement',S.get().settings.company.nameEn+'  ·  '+c.presetLabel);
    const half=(B-4)/2;
    box(d,L,y,half,34);box(d,L+half+4,y,half,34);
    txt(d,'EMPLOYEE DETAILS',L+3,y+4.5,7,'bold',BLUE);
    [['Employee Name',w.name],['Employee Code',w.code],['Designation / Trade',w.role||'—'],['Employment Type',w.category||'—'],['Join / Contract Start',S.shortDate(c.startDate)]].forEach((p,i)=>{
      const yy=y+9.5+i*4.6;txt(d,p[0]+':',L+3,yy,7.4,'normal',GREY);txt(d,String(p[1]),L+34,yy,7.6,'bold',[30,41,59]);
    });
    const bx=L+half+4;
    txt(d,'SERVICE & TERMINATION',bx+3,y+4.5,7,'bold',BLUE);
    [['Last Working Date',S.shortDate(c.endDate)],['Total Service',c.serviceText+' ('+c.yearsExact+' yrs)'],['Termination Type',c.terminationLabel],['Gratuity Rule',c.presetLabel],['Eligible',c.eligible?'Yes':'No']].forEach((p,i)=>{
      const yy=y+9.5+i*4.6;txt(d,p[0]+':',bx+3,yy,7.4,'normal',GREY);txt(d,String(p[1]).slice(0,42),bx+34,yy,7.5,'bold',[30,41,59]);
    });
    y+=38;
    // Wage strip
    box(d,L,y,B,15,LIGHT);
    const cells=[['Basic Wage',money(c.basic)]];
    if(c.wageMode!=='basic')cells.push(['Allowances',money(c.allowances)]);
    cells.push(['Last Wage ('+(c.wageMode==='basic'?'Basic only':'Basic + Allow.')+')',money(c.wage)],['Daily Wage ('+money(c.wage)+' / '+c.divisor+')',money(c.dailyWage)]);
    const cw=B/cells.length;
    cells.forEach((cl,i)=>{const cx=L+i*cw;txt(d,cl[0],cx+cw/2,y+4.6,6.2,'bold',GREY,'center');txt(d,cl[1],cx+cw/2,y+10.5,8.4,'bold',NAVY,'center');if(i){d.setDrawColor(...LINE);d.line(cx,y+2,cx,y+13);}});
    y+=20;
    txt(d,'Wage source: '+c.wageSource+'   ·   Reference month: '+S.monthLabel(c.refMonth),L,y,7.5,'normal',GREY);y+=6;
    // Slab table
    const rows=(c.lines||[]).map(l=>({period:l.label,years:S.round2(l.years)+' yr',perDay:l.daysPerYear+' days/yr',days:S.round2(l.days)+' days',amount:money(l.amount)}));
    const cols=[
      {label:'Service Period',key:'period',w:60},{label:'Years',key:'years',w:22,align:'center'},
      {label:'Rate',key:'perDay',w:30,align:'center'},{label:'Payable Days',key:'days',w:30,align:'center'},
      {label:'Amount',key:'amount',w:B-60-22-30-30,align:'right'}
    ];
    y=table(d,{x:L,y:y,width:B,cols:cols,rows:rows,rowH:8,
      totalRow:{period:'GROSS GRATUITY'+(c.factor<1?'  ('+c.factorNote+')':''),years:'',perDay:'',days:S.round2(c.gratDays)+' days',amount:money(c.gross)},
      docTitle:'Gratuity Statement',docSub:w.name+' · '+S.shortDate(c.startDate)+' to '+S.shortDate(c.endDate)});
    y+=6;
    if(c.capped){txt(d,'Note: Gratuity capped at '+c.capMonths+' months wages under the selected rule ('+c.presetLabel+').',L,y,7.8,'normal',[180,83,9]);y+=6;}
    if(!c.eligible){txt(d,'Not eligible: '+c.reason,L,y,8,'bold',[200,52,52]);y+=6;}
    if(c.totalRecovery>0){
      box(d,L,y,B,12);
      txt(d,'Less: Notice period recovery'+(c.otherRecovery?'  +  Other recovery '+money(c.otherRecovery):''),L+4,y+8,8,'normal',[51,65,85]);
      txt(d,'− '+money(c.totalRecovery),R-4,y+8.5,8.5,'bold',[30,41,59],'right');y+=16;
    }
    d.setFillColor(...NAVY);d.roundedRect(L,y,B,15,2,2,'F');
    txt(d,'NET GRATUITY PAYABLE',L+4,y+9.5,9,'bold',[255,255,255]);
    txt(d,money(c.net),R-4,y+10.5,14,'bold',[255,255,255],'right');y+=19;
    txt(d,'Amount in words: '+UI.numberInWords(c.net,S.get().settings.currency),L,y,8,'italic',[51,65,85]);y+=6;
    txt(d,'Calculated as per '+c.presetLabel+'. Final payment is subject to company policy and applicable labor law of the country.',L,y,7.3,'normal',GREY);
    const sigY=pageH(d)-37;
    d.setDrawColor(150,165,190);d.setLineWidth(.25);
    d.line(L+10,sigY,L+70,sigY);d.line(R-70,sigY,R-10,sigY);
    txt(d,'Employee Signature',L+40,sigY+4,7.5,'normal',GREY,'center');
    txt(d,S.get().settings.signatureLabel||'Authorized Signatory',R-40,sigY+4,7.5,'bold',NAVY,'center');
    txt(d,'This is a computer-generated statement from Al Bowry HR System.',W/2,sigY+10,6.5,'normal',GREY,'center');
    finalize(d,filename||('Gratuity_'+w.code+'_'+c.endDate+'.pdf'));
    return c;
  }

  return {payslip,payslipsBatch,dailySheet,attendanceMonth,workerHistory,leaveReport,payrollRegister,workerDirectory,projectReport,gratuityStatement};
})();
