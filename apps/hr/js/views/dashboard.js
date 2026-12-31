/* ==========================================================================
   Dashboard — Photo-style HR Modules launcher + Organization Overview
   ========================================================================== */
window.ViewDashboard = (function(){
  let layoutMode='folders';
  function render(root){
    const db=S.get(),td=S.today(),ym=S.curMonth();
    const day=S.day(td),att=day?day.entries:{};
    let present=0,absent=0,onLeave=0,half=0,otToday=0,lateToday=0,marked=0;
    db.workers.forEach(w=>{
      if(!S.workerActiveOn(w,td))return;
      const e=att[w.id],c=S.calcEntry(e,w),st=e?.status||'';
      if(st){marked++;if(st==='Present'||st==='On Duty'||st==='Work From Site')present++;
        else if(st==='Absent')absent++;else if(st==='Leave')onLeave++;else if(st==='Half Day')half++;}
      else absent++;
      otToday+=c.otHours;if(c.lateMinutes>0)lateToday++;
    });
    const active=db.workers.filter(w=>w.status==='Active');
    const perm=active.filter(w=>w.category==='Permanent').length;
    const temp=active.length-perm;
    const pr=S.payrollRows(ym),tot=S.totals(pr);
    const pending=db.leaveRequests.filter(l=>l.status==='Pending');
    const pct=active.length?Math.round(present/active.length*100):0;
    const leavePct=active.length?Math.round(onLeave/active.length*100):0;
    const hour=new Date().getHours();
    const greet=hour<12?'Good morning':hour<17?'Good afternoon':'Good evening';
    const admin=db.settings.adminName||'Admin';
    const first=String(admin).trim().split(/\s+/)[0]||'Admin';

    const folders=[
      {title:'Employee Management',color:'#0b5ed7',tint:'#eaf2fe',apps:[
        {lbl:'Employee Records',ico:'users',color:'#2f7df6',nav:'workers'},
        {lbl:'Onboarding',ico:'user',color:'#8b5cf6',act:'new-worker'},
        {lbl:'Employee Directory',ico:'sheet',color:'#16a34a',act:'pdf-directory'},
        {lbl:'Org & Sites',ico:'building',color:'#f59e0b',nav:'projects'}
      ]},
      {title:'Payroll & Finance',color:'#7c4dff',tint:'#f2edff',apps:[
        {lbl:'Payroll Processing',ico:'wallet',color:'#16a34a',nav:'payroll'},
        {lbl:'Salary Reports',ico:'file',color:'#2f7df6',nav:'payroll'},
        {lbl:'Deductions',ico:'edit',color:'#8b5cf6',nav:'payroll'},
        {lbl:'Payslips PDF',ico:'download',color:'#0d9488',act:'pdf-payslips'}
      ]},
      {title:'Attendance & Leave',color:'#16a34a',tint:'#ebf8ef',apps:[
        {lbl:'Attendance Logs',ico:'clipboard',color:'#2f7df6',nav:'attendance'},
        {lbl:'Leave Management',ico:'plane',color:'#f59e0b',nav:'leaves'},
        {lbl:'Shift / Daily Form',ico:'calendar',color:'#16a34a',act:'pdf-daily'},
        {lbl:'Holiday Calendar',ico:'star',color:'#8b5cf6',nav:'leaves'}
      ]},
      {title:'Performance & Growth',color:'#ea8c00',tint:'#fff3e0',apps:[
        {lbl:'Worker History',ico:'trend',color:'#16a34a',nav:'reports'},
        {lbl:'OT Summary',ico:'clock',color:'#f59e0b',act:'att-month'},
        {lbl:'Leave Balances',ico:'award',color:'#2f7df6',nav:'leaves'},
        {lbl:'Insights',ico:'target',color:'#e2498a',nav:'reports'}
      ]},
      {title:'Reports & Analytics',color:'#0d9488',tint:'#e6f5f2',apps:[
        {lbl:'HR Reports',ico:'chart',color:'#2f7df6',nav:'reports'},
        {lbl:'Analytics Dashboard',ico:'trend',color:'#8b5cf6',nav:'reports'},
        {lbl:'Export Excel',ico:'sheet',color:'#16a34a',act:'xls-full'},
        {lbl:'Payroll PDF',ico:'file',color:'#f59e0b',act:'pdf-payroll'}
      ]},
      {title:'Settings & Administration',color:'#e2498a',tint:'#fdebf2',apps:[
        {lbl:'System Settings',ico:'settings',color:'#2f7df6',nav:'settings'},
        {lbl:'Password & Access',ico:'key',color:'#8b5cf6',act:'goto-security'},
        {lbl:'Backup & Restore',ico:'database',color:'#16a34a',nav:'backup'},
        {lbl:'About',ico:'info',color:'#f59e0b',act:'about'}
      ]}
    ];

    root.innerHTML=`
      <div class="dash-welcome">
        <div>
          <h1>Welcome back, ${S.esc(first)}! 👋</h1>
          <p>${greet} — here's what's happening at your organization today.</p>
          <span class="swoosh"></span>
        </div>
        <div class="dash-clock">
          <div class="dc-date" id="dashDate"></div>
          <div class="dc-time" id="dashTime"></div>
        </div>
      </div>

      <div class="dash-grid">
        <div class="stack">
          <div class="card modules-card" id="modulesCard" data-layout="${layoutMode}">
            <div class="card-head">
              <h3 class="card-title">${UI.icon('layers')} Your HR Modules</h3>
              <div class="seg" role="tablist">
                <button class="seg-btn ${layoutMode==='folders'?'active':''}" data-mk-layout="folders">${UI.icon('folder')} Folders</button>
                <button class="seg-btn ${layoutMode==='list'?'active':''}" data-mk-layout="list">${UI.icon('clipboard')} List</button>
                <button class="seg-btn ${layoutMode==='grid'?'active':''}" data-mk-layout="grid">${UI.icon('dashboard')} Grid</button>
              </div>
            </div>
            <div class="card-body">
              <div class="folder-grid">
                ${folders.map(f=>`
                  <div class="folder-card" style="--tint:${f.tint}" ${f.apps[0].nav?'data-nav="'+f.apps[0].nav+'"':'data-action="'+f.apps[0].act+'"'} title="${S.esc(f.title)}">
                    <div class="folder-head">
                      <span class="folder-icon" style="background:${f.color};color:${f.color}"></span>
                      <span class="folder-title">${f.title}</span>
                      <span style="color:var(--text-3)">${UI.icon('chevronRight')}</span>
                    </div>
                    <div class="mini-apps">
                      ${f.apps.map(a=>`<div class="mini-app" ${a.nav?'data-nav="'+a.nav+'"':'data-action="'+a.act+'"'} title="${S.esc(a.lbl)}">
                        <span class="mini-ico" style="background:${a.color}">${UI.icon(a.ico)}</span>
                        <span class="mini-lbl">${a.lbl}</span>
                      </div>`).join('')}
                    </div>
                  </div>`).join('')}
              </div>
              <div class="quick-access">
                <span class="qa-ico">${UI.icon('bolt')}</span>
                <span class="qa-titles"><b>Quick Access</b><small>Jump to popular features</small></span>
                <span class="spacer"></span>
                <button class="btn sm" data-nav="payroll">${UI.icon('file')} View Payslip</button>
                <button class="btn sm" data-nav="attendance">${UI.icon('calendar')} Mark Attendance</button>
                <button class="btn sm" data-action="new-leave">${UI.icon('plane')} Apply Leave</button>
                <button class="btn sm" data-nav="reports">${UI.icon('download')} Download Reports</button>
                <button class="btn sm qa-arrow" data-nav="reports" title="All reports">${UI.icon('chevronRight')}</button>
              </div>
            </div>
          </div>

          <div class="grid g2">
            <div class="card">
              <div class="card-head"><h3 class="card-title">${UI.icon('briefcase')} Site-wise Crew Today</h3><button class="link-btn" data-nav="projects">View All →</button></div>
              <div class="card-body" style="padding:12px 16px">
                ${db.projects.slice(0,4).map(p=>{
                  const ids=p.workerIds||[];
                  const onSite=ids.filter(id=>{const e=att[id];return e&&['Present','On Duty','Work From Site','Half Day'].includes(e.status);}).length;
                  return `<div class="stat-row"><span class="b">${S.esc(p.name)}</span><span class="badge ${p.status==='Active'?'green':''}">${onSite}/${ids.length} on site</span></div>
                    <div class="prog" style="margin-bottom:12px"><i style="width:${ids.length?Math.round(onSite/ids.length*100):0}%"></i></div>`;
                }).join('')||UI.empty('briefcase','No projects yet','Add a site or project to track crew')}
              </div>
            </div>
            <div class="card">
              <div class="card-head"><h3 class="card-title">${UI.icon('shield')} Pending Leave Approvals</h3><span class="badge amber">${pending.length} waiting</span></div>
              <div class="card-body" style="padding:10px 16px">
                ${pending.slice(0,5).map(l=>{
                  const w=S.worker(l.workerId),t=S.leaveType(l.type);
                  return `<div class="act-item"><div class="act-dot" style="background:var(--amber-soft);color:var(--amber)">${UI.icon('clock')}</div>
                    <div style="flex:1"><div class="act-text">${S.esc(w?.name||'Worker')} · ${S.esc(t?.name||l.type)}</div>
                    <div class="act-time">${S.shortDate(l.from)} – ${S.shortDate(l.to)} · ${l.days} day(s)</div></div>
                    <button class="btn xs success" data-quick-approve="${l.id}">Approve</button></div>`;
                }).join('')||UI.empty('check','No pending leave approvals','All leave requests have been reviewed')}
              </div>
            </div>
          </div>
        </div>

        <div class="stack">
          <div class="card">
            <div class="card-head"><h3 class="card-title">${UI.icon('building')} Organization Overview</h3></div>
            <div class="card-body" style="padding-top:6px;padding-bottom:8px">
              <div class="ov-row">
                <div><div class="ov-lbl">Total Employees</div><div class="ov-num">${active.length}</div>
                  <div class="ov-sub"><span class="trend-up">▲ ${perm} Permanent</span> · ${temp} Temp / Contract</div></div>
                ${sparkline(active.length)}
              </div>
              <div class="ov-row">
                <div><div class="ov-lbl">Present Today</div><div class="ov-num">${present} <span class="ov-sub">${pct}% of workforce</span></div>
                  <div class="ov-sub">${marked} marked · ${half} half-day · ${lateToday} late</div></div>
                ${ring(pct,'#16a34a')}
              </div>
              <div class="ov-row">
                <div><div class="ov-lbl">On Leave</div><div class="ov-num">${onLeave} <span class="ov-sub">${leavePct}%</span></div>
                  <div class="ov-sub">${pending.length} approval(s) pending</div></div>
                ${ring(leavePct,'#f5a300')}
              </div>
              <div class="ov-row">
                <div><div class="ov-lbl">Absent Today</div><div class="ov-num" style="color:var(--red)">${absent}</div>
                  <div class="ov-sub">Overtime today: ${S.round2(otToday)} h</div></div>
                ${ring(active.length?Math.round(absent/active.length*100):0,'#e0343c')}
              </div>
              <div class="ov-row">
                <div><div class="ov-lbl">Payroll · ${S.monthLabel(ym).split(' ')[0]}</div><div class="ov-num" style="font-size:20px">${S.money(tot.net)}</div>
                  <div class="ov-sub">Gross ${S.money(tot.gross)} · OT ${S.round2(tot.otHours)} h · ${pr.length} workers</div></div>
                <span class="kpi-icon" style="--kpi-bg:rgba(13,148,136,.12);color:#0d9488">${UI.icon('wallet')}</span>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-head"><h3 class="card-title">${UI.icon('bolt')} Recent Activities</h3><button class="link-btn" data-nav="backup">View All →</button></div>
            <div class="card-body" style="padding:8px 16px">
              ${db.activity.slice(0,7).map(a=>`<div class="act-item">
                <div class="act-dot" style="background:${actColor(a.type)};color:${actColor(a.type,true)}">${UI.icon(a.type==='payroll'?'wallet':a.type==='attendance'?'clipboard':a.type==='worker'?'user':'bolt')}</div>
                <div><div class="act-text">${S.esc(a.text)}</div><div class="act-time">${timeAgo(a.ts)}</div></div>
              </div>`).join('')||UI.empty('bolt','No activity yet')}
            </div>
          </div>
        </div>
      </div>`;

    // Folders / List / Grid toggle
    root.querySelectorAll('[data-mk-layout]').forEach(b=>b.onclick=()=>{
      layoutMode=b.dataset.mkLayout;
      const card=root.querySelector('#modulesCard');if(card)card.dataset.layout=layoutMode;
      root.querySelectorAll('[data-mk-layout]').forEach(x=>x.classList.toggle('active',x===b));
    });
    // live clock (App.tick updates #dashDate/#dashTime every second)
    const d=new Date();
    const dd=root.querySelector('#dashDate'),dt=root.querySelector('#dashTime');
    if(dd)dd.textContent=d.toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
    if(dt)dt.innerHTML=d.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'})+' '+UI.icon('clock');
  }
  function ring(pct,color){
    const c=2*Math.PI*22,off=c*(1-Math.min(100,Math.max(0,pct))/100);
    return `<span class="ring-wrap"><svg viewBox="0 0 56 56">
      <circle cx="28" cy="28" r="22" fill="none" stroke="var(--surface-3)" stroke-width="6"/>
      <circle cx="28" cy="28" r="22" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round"
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 28 28)"/>
    </svg><span class="ring-txt">${pct}%</span></span>`;
  }
  function sparkline(total){
    // Present count trend — last 7 days (working days with records)
    const pts=[];let added=0,todayD=S.today();
    for(let i=0;i<14&&added<7;i++){
      const dt=S.iso(new Date(Date.now()-i*864e5));
      const rec=S.day(dt);if(!rec)continue;
      let n=0;Object.values(rec.entries||{}).forEach(e=>{if(['Present','On Duty','Work From Site','Half Day'].includes(e.status))n++;});
      pts.unshift(n);added++;
    }
    while(pts.length<7)pts.unshift(total||1);
    const max=Math.max(...pts,1),w=92,h=38,step=w/(pts.length-1);
    const coords=pts.map((v,i)=>`${(i*step).toFixed(1)},${(h-3-(v/max)*(h-8)).toFixed(1)}`).join(' ');
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" style="width:${w}px;height:${h}px">
      <polyline points="${coords}" fill="none" stroke="#2f7df6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="0,${h} ${coords} ${w},${h}" fill="rgba(47,125,246,.12)" stroke="none"/>
    </svg>`;
  }
  function actColor(type,fg){
    const m={payroll:['#e6f7ee','#16a34a'],attendance:['#eaf2fe','#0b5ed7'],worker:['#eaf2fe','#0b5ed7'],leave:['#fff3e0','#ea8c00']};
    const c=m[type]||['#f2edff','#7c4dff'];
    return fg?c[1]:c[0];
  }
  function timeAgo(ts){
    const m=Math.floor((Date.now()-new Date(ts).getTime())/60000);
    if(m<1)return 'Just now';if(m<60)return m+' min ago';
    const h=Math.floor(m/60);if(h<24)return h+' hour'+(h>1?'s':'')+' ago';
    return Math.floor(h/24)+' day'+(h>24?'s':'')+' ago';
  }
  return {render};
})();
