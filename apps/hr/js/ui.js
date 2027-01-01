/* ==========================================================================
   AL BOWRY HR — Shared UI primitives (icons, sheets, toasts, formatting)
   ========================================================================== */
window.UI = (function(){
  'use strict';
  const P = {
    dashboard:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    clipboard:'<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h4"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    wallet:'<rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20M16 14h3"/>',
    briefcase:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M2 13h20"/>',
    chart:'<path d="M3 3v18h18M7 15l4-5 3 3 5-7"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    database:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>',
    download:'<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v3h16v-3"/>',
    upload:'<path d="M12 16V4m0 0L8 8m4-4l4 4M4 17v3h16v-3"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
    check:'<path d="M20 6L9 17l-5-5"/>',
    x:'<path d="M18 6L6 18M6 6l12 12"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    print:'<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/>',
    file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    sheet:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    moon:'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/>',
    bolt:'<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>',
    shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    refresh:'<path d="M21 12a9 9 0 0 1-15.5 6.3L3 15"/><path d="M3 12a9 9 0 0 1 15.5-6.3L21 9"/><path d="M21 3v6h-6M3 21v-6h6"/>',
    eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    filter:'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
    chevronRight:'<path d="M9 18l6-6-6-6"/>',
    chevronLeft:'<path d="M15 18l-6-6 6-6"/>',
    chevronDown:'<path d="M6 9l6 6 6-6"/>',
    more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    award:'<circle cx="12" cy="8" r="6"/><path d="M8.21 13.89L7 22l5-3 5 3-1.21-8.11"/>',
    building:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h1M11 6h1M14 6h1M8 10h1M11 10h1M14 10h1M8 14h1M11 14h1M14 14h1"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    layers:'<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>',
    sun2:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
    tag:'<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1"/>',
    archive:'<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v12a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V8M10 12h4"/>',
    home:'<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
    logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
    key:'<circle cx="7.5" cy="16.5" r="4.5"/><path d="M10.8 13.2L20 4M16 8l3 3M19.5 4.5l2 2"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    star:'<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21 7 14.2 2 9.3l6.9-1z"/>',
    trend:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    plane:'<path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    heart:'<path d="M19.5 12.6L12 20l-7.5-7.4A5 5 0 1 1 12 6.2a5 5 0 1 1 7.5 6.4z"/>',
    eyeOff:'<path d="M3 3l18 18M10.6 5.1A9.8 9.8 0 0 1 12 5c7 0 11 7 11 7a17.6 17.6 0 0 1-2.9 3.4M6.6 6.6A16.4 16.4 0 0 0 1 12s4 8 11 8a10 10 0 0 0 3.4-.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'
  };
  function icon(name,cls){return '<svg class="'+(cls||'')+'" viewBox="0 0 24 24">'+(P[name]||P.info)+'</svg>';}

  function toast(msg,kind){
    const host=document.getElementById('toastHost');if(!host)return;
    const el=document.createElement('div');el.className='toast '+(kind||'');
    el.innerHTML=icon(kind==='err'?'x':kind==='warn'?'info':'check')+'<span>'+S.esc(msg)+'</span>';
    host.appendChild(el);
    setTimeout(()=>{el.style.opacity='0';el.style.transform='translateX(14px)';el.style.transition='.2s';setTimeout(()=>el.remove(),220);},3200);
  }

  /* Modal sheet */
  function sheet(opts){
    const host=document.getElementById('sheetHost');
    host.innerHTML='';
    const bd=document.createElement('div');bd.className='sheet-backdrop';
    const box=document.createElement('div');box.className='sheet '+(opts.size||'');
    box.innerHTML=
      '<div class="sheet-head"><div style="flex:1"><div class="sheet-title">'+S.esc(opts.title||'')+'</div>'+
      (opts.sub?'<div class="sheet-sub">'+S.esc(opts.sub)+'</div>':'')+'</div>'+
      '<button class="btn icon ghost" data-close="1" title="Close">'+icon('x')+'</button></div>'+
      '<div class="sheet-body">'+(opts.body||'')+'</div>'+
      (opts.footer===false?'':'<div class="sheet-foot">'+(opts.footer||'<button class="btn" data-close="1">Close</button>')+'</div>');
    host.appendChild(bd);host.appendChild(box);
    requestAnimationFrame(()=>{bd.classList.add('show');box.classList.add('show');});
    const close=()=>{bd.classList.remove('show');box.classList.add('closing');setTimeout(()=>{host.innerHTML='';},210);};
    bd.addEventListener('click',close);
    box.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',close));
    if(opts.onOpen)opts.onOpen(box,close);
    return {el:box,close:close};
  }
  function confirm(title,msg,onYes,yesLabel){
    return sheet({
      title:title,size:'narrow',
      body:'<p style="margin:0;font-size:13px;color:var(--text-2)">'+S.esc(msg)+'</p>',
      footer:'<button class="btn" data-close="1">Cancel</button><button class="btn danger" id="cfmYes">'+S.esc(yesLabel||'Confirm')+'</button>',
      onOpen:(box,close)=>{box.querySelector('#cfmYes').onclick=()=>{close();onYes&&onYes();};}
    });
  }

  function statusBadge(st,leaveType){
    if(!st)return '<span class="badge">Not marked</span>';
    const map={'Present':'green','Absent':'red','Half Day':'amber','Leave':'purple','Holiday':'blue','Off':'','On Duty':'teal','Work From Site':'blue'};
    let label=st;
    if(st==='Leave'&&leaveType){const t=S.leaveType(leaveType);label='Leave · '+(t?t.code:leaveType);}
    return '<span class="badge '+(map[st]||'')+'"><span class="dot"></span>'+S.esc(label)+'</span>';
  }
  function categoryBadge(w){
    if(w.category==='Permanent')return '<span class="badge blue">Permanent</span>';
    if(w.category==='Temporary / Project')return '<span class="badge amber">Temporary / Project</span>';
    if(w.category==='Contract')return '<span class="badge purple">Contract</span>';
    return '<span class="badge">'+S.esc(w.category||'—')+'</span>';
  }
  function payBasisBadge(w){
    const m={monthly:'Monthly Salary',hourly:'Hourly Contract',daily:'Daily Wage'};
    return '<span class="badge teal">'+(m[w.payBasis]||w.payBasis)+'</span>';
  }
  function avatar(w,size){
    return '<span class="avatar" style="background:'+S.colorFor(w.name)+';'+(size?'width:'+size+'px;height:'+size+'px;':'')+'">'+S.esc(S.initials(w.name))+'</span>';
  }
  function selectOptions(list,val,placeholder){
    let h=placeholder?'<option value="">'+S.esc(placeholder)+'</option>':'';
    list.forEach(o=>{
      const v=typeof o==='object'?o.value:o,l=typeof o==='object'?o.label:o;
      h+='<option value="'+S.esc(v)+'"'+(String(v)===String(val)?' selected':'')+'>'+S.esc(l)+'</option>';
    });
    return h;
  }
  function empty(iconName,title,sub,action){
    return '<div class="empty">'+icon(iconName)+'<div style="font-weight:700;color:var(--text);margin-bottom:4px">'+S.esc(title)+'</div>'+
      '<div class="small">'+S.esc(sub||'')+'</div>'+(action?'<div style="margin-top:14px">'+action+'</div>':'')+'</div>';
  }

  /* Number to words for payslips */
  function numberInWords(num,cur){
    num=Math.round(S.num(num)*100)/100;
    const ones=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
    const tens=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
    function under1000(n){let s='';if(n>=100){s+=ones[Math.floor(n/100)]+' Hundred ';n%=100;}if(n>=20){s+=tens[Math.floor(n/10)]+(n%10?' '+ones[n%10]:'');}else if(n>0){s+=ones[n];}return s.trim();}
    function convert(n){if(n<1000)return under1000(n);const th=Math.floor(n/1000);let s=convert(th)+' Thousand';const rem=n%1000;return rem?s+' '+under1000(rem):s;}
    const whole=Math.floor(num),paise=Math.round((num-whole)*100);
    let s=convert(whole)+' '+(cur||'')+' Only';
    if(paise)s=convert(whole)+' '+(cur||'')+' and '+convert(paise)+' Fils Only';
    return s;
  }

  return {icon,toast,sheet,confirm,statusBadge,categoryBadge,payBasisBadge,avatar,selectOptions,empty,numberInWords,initials:S.initials};
})();
