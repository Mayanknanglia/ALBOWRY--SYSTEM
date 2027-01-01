/* ==========================================================================
   AL BOWRY HR — Excel / CSV exports & imports (SheetJS, offline)
   ========================================================================== */
window.XLS = (function(){
  'use strict';
  const X = window.XLSX;
  function save(wb,name){X.writeFile(wb,name);}
  function sheetFromAOA(aoa){return X.utils.aoa_to_sheet(aoa);}
  function autoWidth(ws){
    const range=X.utils.decode_range(ws['!ref']);
    ws['!cols']=[];
    for(let c=range.s.c;c<=range.e.c;c++){
      let max=8;
      for(let r=range.s.r;r<=range.e.r;r++){
        const cell=ws[X.utils.encode_cell({r,c})];
        if(cell&&cell.v!=null)max=Math.max(max,String(cell.v).length+2);
      }
      ws['!cols'].push({wch:Math.min(max,42)});
    }
    return ws;
  }
  function add(wb,name,aoa){const ws=autoWidth(sheetFromAOA(aoa));X.utils.book_append_sheet(wb,ws,name.slice(0,31));return ws;}

  function workerRows(){
    return S.get().workers.map(w=>({
      'Code':w.code,'Name':w.name,'Trade / Role':w.role,'Category':w.category,'Status':w.status,
      'Pay Basis':w.payBasis,'Monthly Salary':S.round2(w.monthlySalary),'Hourly Rate':S.round2(w.hourlyRate),
      'Daily Rate':S.round2(w.dailyRate),'Duty Hours':w.dutyHours,'OT Multiplier':w.otMultiplier,
      'Shift Start':w.shiftStart,'Shift End':w.shiftEnd,'Break (min)':w.breakMinutes,
      'Join Date':w.joinDate,'Contract Start':w.contractStart,'Contract End':w.contractEnd,
      'Project / Site':S.get().projects.find(p=>p.id===w.projectId)?.name||'',
      'Nationality':w.nationality,'Phone':w.phone,'Emergency Contact':w.emergencyPhone,
      'ID / Visa No':w.idNumber,'Passport':w.passportNumber,'Bank':w.bankName,'IBAN / Account':w.iban||w.accountNumber,
      'Annual Leave Balance':w.annualLeaveBalance,'Sick Leave Balance':w.sickLeaveBalance,'Notes':w.notes
    }));
  }
  function attendanceRows(from,to){
    const out=[],ws=S.get().workers;
    let cur=S.parseISO(from),end=S.parseISO(to);
    while(cur<=end&&out.length<15000){
      const dt=S.iso(cur);
      ws.forEach(w=>{
        const e=S.entry(dt,w.id),c=S.calcEntry(e,w);
        out.push({
          'Date':dt,'Day':cur.toLocaleDateString('en-US',{weekday:'long'}),
          'Code':w.code,'Worker':w.name,'Category':w.category,
          'Project':S.get().projects.find(p=>p.id===(e?.projectId||w.projectId))?.name||'',
          'Status':e?.status||'Not Marked',
          'Leave Type':e?.leaveType?S.leaveType(e.leaveType)?.name||e.leaveType:'',
          'In Time':e?.inTime||'','Out Time':e?.outTime||'',
          'Break (min)':e?.breakMinutes||0,'Duty Hours':c.dutyHours,
          'Worked Hours':c.workedHours,'OT Hours':c.otHours,'Late (min)':c.lateMinutes,
          'Early Leave (min)':c.earlyLeaveMinutes,'OT Rate':c.otRate,'OT Amount':c.otAmount,
          'Remarks':e?.note||''
        });
      });
      cur.setDate(cur.getDate()+1);
    }
    return out;
  }
  function payrollRows(ym){
    return S.payrollRows(ym).map(r=>({
      'Month':ym,'Code':r.code,'Worker':r.name,'Role':r.role,'Category':r.category,'Pay Basis':r.payBasis,
      'Working Days':r.workingDays,'Present':r.presentDays,'Half Days':r.halfDays,'Absent':r.absentDays,
      'Paid Leave':r.paidLeaveDays,'Unpaid Leave':r.unpaidLeaveDays,'Late Days':r.lateDays,
      'Worked Hours':r.workedHours,'OT Hours':r.otHours,'OT Rate':r.otRate,
      'Monthly Salary':r.monthlySalary,'Hourly Rate':r.hourlyRate,'Daily Rate':r.dailyRate,
      'Basic / Wages':r.basic,'Housing':r.allowances?.housing||0,'Transport':r.allowances?.transport||0,
      'Food':r.allowances?.food||0,'Other Allowance':r.allowances?.other||0,'Bonus':r.bonus,
      'OT Amount':r.otAmount,'Gross':r.gross,
      'Absent / LOP Deduction':r.deductions?.absent||0,'Advance':r.deductions?.advance||0,
      'Loan':r.deductions?.loan||0,'Late Deduction':r.deductions?.late||0,'Tax / TDS':r.deductions?.tax||0,
      'Other Deduction':r.deductions?.other||0,'Manual Adjustment':r.deductions?.manual||0,
      'Total Deductions':r.totalDeductions,'NET PAY':r.net,
      'Payment Mode':r.paymentMode,'Payment Date':r.paymentDate,'Remarks':r.note
    }));
  }
  function leaveRows(from,to){
    return S.get().leaveRequests.filter(l=>!from||(l.from>=from&&l.from<=to)).map(l=>{
      const w=S.worker(l.workerId),t=S.leaveType(l.type);
      return {'Worker Code':w?.code||'','Worker':w?.name||'','Leave Type':t?.name||l.type,'Code':t?.code||'',
        'Paid / Unpaid':t?.paid?'Paid':'Unpaid','From':l.from,'To':l.to,'Days':l.days,
        'Medical Certificate':l.certificate?'Yes':'No','Status':l.status,
        'Applied On':l.appliedOn,'Approved By':l.decidedBy||'','Reason':l.reason||''};
    });
  }
  function aoa(rows){
    if(!rows.length)return [['No records']];
    const keys=Object.keys(rows[0]);
    return [keys,...rows.map(r=>keys.map(k=>r[k]==null?'':r[k]))];
  }
  function summaryRows(ym,from,to){
    const pr=S.payrollRows(ym),t=S.totals(pr),ws=S.get().workers;
    const att=attendanceRows(from,to);
    return [
      {'Metric':'Company',Value:S.get().settings.company.nameEn},
      {'Metric':'Report Period',Value:from+' to '+to},
      {'Metric':'Payroll Month',Value:ym},
      {'Metric':'Total Workers',Value:ws.length},
      {'Metric':'Permanent',Value:ws.filter(w=>w.category==='Permanent').length},
      {'Metric':'Temporary / Project',Value:ws.filter(w=>w.category!=='Permanent').length},
      {'Metric':'Active Projects',Value:S.get().projects.filter(p=>p.status==='Active').length},
      {'Metric':'Attendance Records',Value:att.length},
      {'Metric':'Present Entries',Value:att.filter(r=>r.Status==='Present').length},
      {'Metric':'Absent Entries',Value:att.filter(r=>r.Status==='Absent').length},
      {'Metric':'Total Worked Hours',Value:S.round2(att.reduce((a,r)=>a+r['Worked Hours'],0))},
      {'Metric':'Total OT Hours',Value:S.round2(att.reduce((a,r)=>a+r['OT Hours'],0))},
      {'Metric':'Payroll Gross',Value:t.gross},
      {'Metric':'Payroll Deductions',Value:t.totalDeductions},
      {'Metric':'Payroll Net',Value:t.net},
      {'Metric':'Currency',Value:S.get().settings.currency},
      {'Metric':'Generated On',Value:S.today()}
    ];
  }

  function fullWorkbook(ym,from,to,filename){
    const wb=X.utils.book_new();
    add(wb,'Summary',aoa(summaryRows(ym,from,to)));
    add(wb,'Workers',aoa(workerRows()));
    add(wb,'Attendance',aoa(attendanceRows(from,to)));
    add(wb,'Payroll '+ym,aoa(payrollRows(ym)));
    add(wb,'Leaves',aoa(leaveRows(from,to)));
    add(wb,'Projects',aoa(S.get().projects.map(p=>({'Code':p.code,'Name':p.name,'Client':p.client,'Location':p.location,
      'Start':p.startDate,'End':p.endDate,'Status':p.status,'Workers':(p.workerIds||[]).length,'Budget':p.budget,'Notes':p.notes||''}))));
    save(wb,filename||('AlBowryHR_Complete_Report_'+S.today()+'.xlsx'));
  }
  function monthAttendance(ym){
    const wb=X.utils.book_new();
    add(wb,'Daily Attendance',aoa(attendanceRows(ym+'-01',ym+'-'+S.pad(S.daysInMonth(ym)))));
    const matrix=attendanceMatrix(ym);
    add(wb,'Month Matrix',matrix);
    save(wb,'Attendance_'+ym+'.xlsx');
  }
  function attendanceMatrix(ym){
    const days=S.daysInMonth(ym),hdr=['Code','Worker','Category'];
    for(let i=1;i<=days;i++)hdr.push(String(i));
    hdr.push('Present','Half','Absent','Leave','Worked Hrs','OT Hrs');
    const rows=[hdr];
    S.get().workers.forEach(w=>{
      const r=[w.code,w.name,w.category],st=S.attendanceStats(w.id,ym);
      for(let i=1;i<=days;i++){
        const e=S.entry(ym+'-'+S.pad(i),w.id);
        r.push(!e?.status?'':{'Present':'P','Absent':'A','Half Day':'HD','Holiday':'H','Off':'O','On Duty':'OD','Work From Site':'WFS'}[e.status]||(e.status==='Leave'?(S.leaveType(e.leaveType)?.code||'L'):''));
      }
      r.push(st.presentDays,st.halfDays,st.absentDays,st.leaveDays,S.round2(st.workedHours),S.round2(st.otHours));
      rows.push(r);
    });
    return rows;
  }
  function monthPayroll(ym){
    const wb=X.utils.book_new();add(wb,'Payroll '+ym,aoa(payrollRows(ym)));save(wb,'Payroll_'+ym+'.xlsx');
  }
  function leaves(from,to){
    const wb=X.utils.book_new();add(wb,'Leave Report',aoa(leaveRows(from,to)));save(wb,'Leave_Report_'+from+'_'+to+'.xlsx');
  }
  function workerExcel(w,from,to){
    const rows=attendanceRows(from,to).filter(r=>r.Code===w.code);
    const wb=X.utils.book_new();add(wb,'History',aoa(rows));
    add(wb,'Payroll',aoa(payrollRows(from.slice(0,7)).filter(r=>r.Code===w.code)));
    save(wb,'Worker_'+w.code+'_'+from+'_'+to+'.xlsx');
  }
  function dailyExcel(date){
    const rows=attendanceRows(date,date);
    const wb=X.utils.book_new();add(wb,'Daily '+date,aoa(rows));save(wb,'Daily_Attendance_'+date+'.xlsx');
  }
  function projectExcel(prj,ym){
    const ids=prj.workerIds||[],rows=attendanceRows(ym+'-01',ym+'-'+S.pad(S.daysInMonth(ym))).filter(r=>ids.includes((S.get().workers.find(w=>w.code===r.Code)||{}).id));
    const wb=X.utils.book_new();add(wb,'Project Attendance',aoa(rows));save(wb,'Project_'+prj.code+'_'+ym+'.xlsx');
  }
  function workersExcel(){const wb=X.utils.book_new();add(wb,'Workers',aoa(workerRows()));save(wb,'Worker_Directory_'+S.today()+'.xlsx');}
  function template(){
    const wb=X.utils.book_new();
    add(wb,'Workers',[['Code','Name','Trade / Role','Category','Pay Basis','Monthly Salary','Hourly Rate','Daily Rate','Duty Hours','Shift Start','Shift End','Join Date','Contract End','Phone','Nationality','Bank','IBAN'],
      ['EMP-101','Ahmed Khan','Carpenter','Permanent','monthly',3800,0,0,8,'08:00','16:00','2026-01-01','','+971 50 123 4567','Indian','Emirates NBD','AE07 0000 0000 0000 0000 001']]);
    save(wb,'AlBowryHR_Worker_Import_Template.xlsx');
  }
  function parseWorkers(file,cb){
    const reader=new FileReader();
    reader.onload=e=>{
      try{
        const wb=X.read(new Uint8Array(e.target.result),{type:'array'});
        const rows=X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:''});
        const g=(r,...keys)=>{for(const k of keys){if(r[k]!==''&&r[k]!=null)return r[k];}return '';};
        const created=rows.map(r=>{
          const basis=String(g(r,'Pay Basis','Basis')||'monthly').toLowerCase();
          const cat=String(g(r,'Category','Employment Type')||'Permanent');
          const duty=S.num(g(r,'Duty Hours','Duty'),8);
          return {
            id:S.uid('w'),code:String(g(r,'Code','Employee Code')||('EMP-'+String(S.get().workers.length+1).padStart(3,'0'))),
            name:String(g(r,'Name','Worker Name','Full Name')||'Unnamed').trim(),
            role:String(g(r,'Trade / Role','Role','Trade','Designation')||'Carpenter'),
            department:'Production',category:cat,employmentType:cat.toLowerCase().includes('permanent')?'permanent':'temporary',
            payBasis:basis.includes('hour')?'hourly':basis.includes('day')?'daily':'monthly',status:'Active',
            monthlySalary:S.num(g(r,'Monthly Salary','Salary')),hourlyRate:S.num(g(r,'Hourly Rate','Hourly')),
            dailyRate:S.num(g(r,'Daily Rate','Daily')),dutyHours:duty,otMultiplier:S.get().settings.overtimeMultiplier,
            shiftStart:String(g(r,'Shift Start','Start Time')||'08:00'),shiftEnd:String(g(r,'Shift End','End Time')||'16:00'),
            breakMinutes:0,
            joinDate:String(g(r,'Join Date','Start Date')||S.today()).slice(0,10),
            contractStart:String(g(r,'Contract Start','Join Date','Start Date')||S.today()).slice(0,10),
            contractEnd:String(g(r,'Contract End','End Date')||'').slice(0,10),
            projectId:'',phone:String(g(r,'Phone','Mobile')||''),emergencyPhone:'',
            nationality:String(g(r,'Nationality')||''),idNumber:String(g(r,'ID / Visa No','ID Number')||''),
            passportNumber:String(g(r,'Passport')||''),bankName:String(g(r,'Bank')||''),iban:String(g(r,'IBAN','IBAN / Account','Account')||''),
            address:'',notes:'',annualLeaveBalance:S.get().settings.leaveTypes.find(t=>t.id==='annual')?.balance||30,
            sickLeaveBalance:15,createdAt:new Date().toISOString()
          };
        });
        cb(null,created);
      }catch(err){cb(err);}
    };
    reader.readAsArrayBuffer(file);
  }
  function gratuityExcel(){
    const wb=X.utils.book_new();
    const saved=S.get().gratuity||[];
    const calcs=saved.length?saved:S.get().workers.filter(w=>w.status!=='Inactive').map(w=>S.gratuityCalc(w,{preset:S.get().settings.gratuityPreset}));
    const head=['Code','Worker','Trade','Category','Join Date','Last Working Date','Service','Years (exact)','Termination','Rule','Basic','Allowances','Last Wage','Daily Wage','Gratuity Days','Factor','Gross Gratuity','Recoveries','NET GRATUITY','Eligible'];
    const data=calcs.map(c=>[c.code,c.name,c.role,c.category,c.startDate,c.endDate,c.serviceText,c.yearsExact,c.terminationLabel,c.presetLabel,c.basic,c.allowances,c.wage,c.dailyWage,c.gratDays,c.factor,c.gross,c.totalRecovery,c.net,c.eligible?'Yes':'No — '+c.reason]);
    add(wb,'Gratuity Register',[['AL BOWRY CARPENTRY L.L.C.SP — GRATUITY / END OF SERVICE REGISTER'],['Generated: '+S.today()+'  ·  Source: '+(saved.length?'Saved gratuity records ('+saved.length+')':'Computed for all active workers with default rule')],[],head,...data]);
    save(wb,'Gratuity_Register_'+S.today()+'.xlsx');
    return true;
  }
  return {fullWorkbook,monthAttendance,monthPayroll,leaves,workerExcel,dailyExcel,projectExcel,workersExcel,template,parseWorkers,attendanceRows,payrollRows,leaveRows,workerRows,gratuityExcel};
})();
