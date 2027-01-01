/* ==========================================================================
   AL BOWRY QUOTATIONS — Shared UI primitives (icons, sheets, toasts)
   ========================================================================== */
window.UI = (function(){
  'use strict';
  const P = {
    edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
    layers:'<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l-.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82.33l.06.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0 .33 1.82z"/>',
    lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
    check:'<path d="M20 6L9 17l-5-5"/>',
    x:'<path d="M18 6L6 18M6 6l12 12"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    download:'<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v3h16v-3"/>',
    upload:'<path d="M12 16V4m0 0L8 8m4-4l4 4M4 17v3h16v-3"/>',
    sheet:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
    wallet:'<rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20M16 14h3"/>',
    award:'<circle cx="12" cy="8" r="6"/><path d="M8.21 13.89L7 22l5-3 5 3-1.21-8.11"/>',
    building:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h1M11 6h1M14 6h1M8 10h1M11 10h1M14 10h1M8 14h1M11 14h1M14 14h1"/>',
    eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff:'<path d="M3 3l18 18M10.6 5.1A9.8 9.8 0 0 1 12 5c7 0 11 7 11 7a17.6 17.6 0 0 1-2.9 3.4M6.6 6.6A16.4 16.4 0 0 0 1 12s4 8 11 8a10 10 0 0 0 3.4-.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    moon:'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    chevronRight:'<path d="M9 18l6-6-6-6"/>',
    chevronLeft:'<path d="M15 18l-6-6 6-6"/>',
    chevronDown:'<path d="M6 9l6 6 6-6"/>',
    copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    printer:'<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/>',
    clipboard:'<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h4"/>',
    chart:'<path d="M3 3v18h18M7 15l4-5 3 3 5-7"/>',
    trend:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    database:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>',
    refresh:'<path d="M21 12a9 9 0 0 1-15.5 6.3L3 15"/><path d="M3 12a9 9 0 0 1 15.5-6.3L21 9"/><path d="M21 3v6h-6M3 21v-6h6"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    key:'<circle cx="7.5" cy="16.5" r="4.5"/><path d="M10.8 13.2L20 4M16 8l3 3M19.5 4.5l2 2"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    briefcase:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M2 13h20"/>',
    package:'<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    bolt:'<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>',
    logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
    table:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
    share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.6l6.8-4.2M8.6 13.4l6.8 4.2"/>',
    mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.9 5.7 3.9 9S14.5 18.4 12 21c-2.5-2.6-3.9-5.7-3.9-9S9.5 5.6 12 3z"/>',
    history:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    sliders:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h13M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="19" cy="18" r="2"/>',
    percent:'<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    message:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z"/>',
    zap:'<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>',
    send:'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>'
  };
  function icon(name,cls){return '<svg class="'+(cls||'')+'" viewBox="0 0 24 24">'+(P[name]||P.info)+'</svg>';}
  function colorFor(seed){
    const cols=['#0b5ed7','#7c4dff','#16a34a','#ea8c00','#e2498a','#0d9488','#e0343c','#3b82f6','#8b5cf6','#0f766e'];
    let h=0;for(const c of String(seed||''))h=(h*31+c.charCodeAt(0))>>>0;return cols[h%cols.length];
  }
  function avatar(name,size){
    return '<span class="avatar" style="background:'+colorFor(name)+';'+(size?'width:'+size+'px;height:'+size+'px;':'')+'">'+S.esc(S.initials(name))+'</span>';
  }
  function toast(msg,kind){
    const host=document.getElementById('toastHost');if(!host)return;
    const el=document.createElement('div');el.className='toast '+(kind||'');
    el.innerHTML=icon(kind==='err'?'x':kind==='warn'?'info':'check')+'<span>'+S.esc(msg)+'</span>';
    host.appendChild(el);
    setTimeout(()=>{el.style.transition='.25s';el.style.opacity='0';el.style.transform='translateX(14px)';setTimeout(()=>el.remove(),260);},3200);
  }
  function sheet(opts){
    const host=document.getElementById('sheetHost');host.innerHTML='';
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
  function statusBadge(st){
    const map={Draft:'',Sent:'blue',Approved:'green',Rejected:'red'};
    return '<span class="badge '+(map[st]||'')+'"><span class="dot"></span>'+S.esc(st||'Draft')+'</span>';
  }
  function selectOptions(list,val,placeholder){
    let h=placeholder?'<option value="">'+S.esc(placeholder)+'</option>':'';
    list.forEach(o=>{const v=typeof o==='object'?o.value:o,l=typeof o==='object'?o.label:o;
      h+='<option value="'+S.esc(v)+'"'+(String(v)===String(val)?' selected':'')+'>'+S.esc(l)+'</option>';});
    return h;
  }
  function empty(iconName,title,sub,action){
    return '<div class="empty">'+icon(iconName)+'<div style="font-weight:700;color:var(--text);margin-bottom:4px">'+S.esc(title)+'</div>'+
      '<div class="small">'+S.esc(sub||'')+'</div>'+(action?'<div style="margin-top:14px">'+action+'</div>':'')+'</div>';
  }
  return {icon,toast,sheet,confirm,statusBadge,avatar,selectOptions,empty,colorFor};
})();
