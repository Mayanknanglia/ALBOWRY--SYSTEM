/* ==========================================================================
   AL BOWRY QUOTATIONS — App shell: login, tabs, theme, search, lock
   ========================================================================== */
window.App = (function(){
  'use strict';
  const SESSION_KEY='albowry_quote_session_v1';
  const TRUST_KEY='albowry_quote_trust_v1';
  const TABS=[
    {id:'studio',label:'Studio',icon:'edit'},
    {id:'list',label:'Quotations',icon:'file'},
    {id:'clients',label:'Clients',icon:'users'},
    {id:'items',label:'Items',icon:'package'},
    {id:'settings',label:'Settings',icon:'settings'}
  ];
  const VIEWS={studio:()=>window.ViewStudio,list:()=>window.ViewList,clients:()=>window.ViewClients,items:()=>window.ViewItems,settings:()=>window.ViewSettings};
  let current='studio',unlocked=false;
  function $(id){return document.getElementById(id);}

  function trustValid(){
    try{
      const t=Number(localStorage.getItem(TRUST_KEY)||0);
      return t&& (Date.now()-t)<30*24*60*60*1000;
    }catch(e){return false;}
  }
  function isAuthed(){return localStorage.getItem(SESSION_KEY)==='1'||trustValid();}

  function applyTheme(prefer){
    const th=prefer||S.get().settings.theme||document.documentElement.getAttribute('data-theme')||'light';
    document.documentElement.setAttribute('data-theme',th);
    const b=$('btnTheme');if(b)b.innerHTML=UI.icon(th==='dark'?'sun':'moon');
    return th;
  }
  function refreshUser(){
    const s=S.get().settings;
    const name=s.adminName||'Admin',role=s.adminRole||'Administrator';
    const setTxt=(id,v)=>{const el=$(id);if(el)el.textContent=v;};
    setTxt('topUserName',name);setTxt('topUserRole',role);
    setTxt('loginWelcome','Welcome back, '+name.split(' ')[0]);setTxt('loginRole',role);
    const ini=S.initials(name);
    ['topAvatar','loginAvatar'].forEach(id=>{const el=$(id);if(el){el.textContent=ini;el.style.background=UI.colorFor(name);}});
    const sb=$('sbLogin');if(sb)sb.textContent='Logged in as '+name;
    const hint=$('loginHint');if(hint)hint.hidden=!S.isDefaultPassword();
  }

  function renderTabs(){
    const host=$('qtTabs');if(!host)return;
    const db=S.get();
    const counts={list:db.quotations.length,clients:db.clients.length,items:db.items.length};
    host.innerHTML=TABS.map(t=>{
      const c=counts[t.id]?' <span style="background:rgba(255,255,255,.18);border-radius:20px;padding:0 6px;font-size:10px;font-weight:800">'+counts[t.id]+'</span>':'';
      return '<button class="qt-tab'+(t.id===current?' active':'')+'" data-nav="'+t.id+'" title="'+t.label+'">'+UI.icon(t.icon)+'<span>'+t.label+'</span>'+c+'</button>';
    }).join('');
  }

  function nav(id){
    if(!VIEWS[id])id='studio';
    current=id;renderTabs();
    const root=$('viewRoot');if(!root)return;
    root.scrollTop=0;
    root.classList.remove('view-enter');void root.offsetWidth;root.classList.add('view-enter');
    root.innerHTML='';
    try{VIEWS[id]().render(root);}
    catch(e){console.error(e);root.innerHTML='<div class="card"><div class="card-body">View load nahi hua: '+S.esc(e.message||e)+'</div></div>';}
    if(window.innerWidth<900){/* tabs scroll */}
  }

  function enterApp(){
    unlocked=true;
    const ov=$('loginOverlay');
    ov.classList.add('unlock-ok');
    setTimeout(()=>{ov.classList.remove('show');ov.classList.remove('unlock-ok');ov.classList.remove('leaving');},450);
    refreshUser();applyTheme();
    current='studio';nav('studio');
    const sb=$('sbLogin');if(sb)sb.textContent='System Online · '+S.shortDate(S.today());
  }
  function lock(){
    unlocked=false;
    try{localStorage.removeItem(SESSION_KEY);localStorage.removeItem(TRUST_KEY);}catch(e){}
    const ov=$('loginOverlay');
    ov.classList.add('show');ov.classList.remove('leaving');ov.classList.remove('unlock-ok');
    const pw=$('loginPassword');if(pw)pw.value='';
    const err=$('loginError');if(err)err.hidden=true;
    refreshUser();
    setTimeout(()=>{if(pw)pw.focus();},60);
  }

  function bindLogin(){
    const form=$('loginForm'),pw=$('loginPassword');
    $('loginToggle').onclick=()=>{
      const eye=UI.icon(pw.type==='password'?'eye':'eyeOff');
      pw.type=pw.type==='password'?'text':'password';
      $('loginToggle').innerHTML=eye;pw.focus();
    };
    const caps=$('loginCaps');
    function capsCheck(e){
      let on=false;
      try{on=e.getModifierState&&e.getModifierState('CapsLock');}catch(_){}
      if(!on&&e.key&&e.key.length===1){
        if(/^[A-Z]$/.test(e.key)&&!e.shiftKey)on=true;
        else if(/^[a-z]$/.test(e.key))on=false;
      }
      if(caps)caps.hidden=!on;
    }
    pw.addEventListener('keydown',capsCheck);pw.addEventListener('keyup',capsCheck);
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const btn=$('loginBtn'),txt=$('loginBtnTxt');
      btn.disabled=true;txt.innerHTML='<span class="btn-spin"></span> Unlocking…';
      setTimeout(()=>{
        btn.disabled=false;txt.textContent='Unlock System';
        if(S.checkPassword(pw.value)){
          try{
            localStorage.setItem(SESSION_KEY,'1');
            if($('loginRemember').checked)localStorage.setItem(TRUST_KEY,String(Date.now()));
          }catch(_){}
          pw.value='';
          enterApp();
          UI.toast('Welcome to Al Bowry Quotations');
        }else{
          const err=$('loginError');err.textContent='Galat password — dobara try karo.';err.hidden=false;
          const card=$('loginCard');card.classList.remove('shake');void card.offsetWidth;card.classList.add('shake');
          pw.select();
        }
      },420);
    });
  }

  function bindShell(){
    document.querySelector('.qt-brand').addEventListener('click',()=>nav('studio'));
    $('qtTabs').addEventListener('click',e=>{const b=e.target.closest('[data-nav]');if(b)nav(b.dataset.nav);});
    $('btnTheme').onclick=()=>{
      const next=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';
      applyTheme(next);S.get().settings.theme=next;S.save(true);
      UI.toast(next==='dark'?'Dark appearance on':'Light appearance on');
    };
    $('btnLock').onclick=lock;
    $('btnUser').onclick=()=>{
      const s=S.get().settings;
      UI.sheet({
        title:'Admin Profile',sub:'Al Bowry Quotations workspace',
        body:`<div class="row" style="align-items:center;margin-bottom:14px">${UI.avatar(s.adminName,52)}
          <div><b style="font-size:16px;color:var(--text)">${S.esc(s.adminName)}</b><div class="small muted">${S.esc(s.adminRole)} · Sharjah, UAE</div>
          <div class="small muted">${S.esc(s.company.email1||'')} ${s.company.phone?'· '+S.esc(s.company.phone):''}</div></div></div>
          <div class="kv-list">
            <div class="kv"><span>Quotations</span><b>${S.get().quotations.length}</b></div>
            <div class="kv"><span>Clients</span><b>${S.get().clients.length}</b></div>
            <div class="kv"><span>Library Items</span><b>${S.get().items.length}</b></div>
            <div class="kv"><span>Default Currency / Tax</span><b>${S.esc(s.currency)} · ${S.num(s.taxPercent)}%</b></div>
            <div class="kv"><span>Password</span><b>${S.isDefaultPassword()?'Default':'Custom'}</b></div>
          </div>`,
        footer:'<button class="btn" data-close="1">Close</button><button class="btn" id="umSettings">'+UI.icon('settings')+' Settings</button><button class="btn danger" id="umLock">'+UI.icon('lock')+' Lock</button>',
        onOpen:(box,close)=>{
          box.querySelector('#umLock').onclick=()=>{close();setTimeout(lock,180);};
          box.querySelector('#umSettings').onclick=()=>{close();setTimeout(()=>nav('settings'),180);};
        }
      });
    };
    $('topSearch').onclick=openPalette;
    document.addEventListener('keydown',e=>{
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(unlocked)openPalette();}
      if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='l'){e.preventDefault();if(unlocked)lock();}
      if(e.key==='Escape')closePalette();
    });
    document.addEventListener('click',e=>{
      const b=e.target.closest('[data-nav]');if(b&&!e.target.closest('#qtTabs'))nav(b.dataset.nav);
    });
  }

  /* ---------- Command palette ---------- */
  let palIndex=0,palItems=[];
  function paletteEntries(q){
    const db=S.get(),ql=(q||'').trim().toLowerCase();
    const out=[];
    TABS.forEach(t=>out.push({icon:t.icon,title:'Go to '+t.label,sub:'Navigation',run:()=>nav(t.id)}));
    out.push({icon:'plus',title:'New Quotation',sub:'Studio mein naya form kholo',run:()=>ViewStudio.newQuoteForClient('')});
    db.quotations.forEach(qo=>out.push({icon:'file',title:qo.number+' — '+qo.clientName,sub:qo.status+' · '+S.moneyFmt(S.quoteTotals(qo).grand,qo.currency)+' · '+(qo.projectTitle||''),run:()=>ViewStudio.editQuote(qo.id)}));
    db.clients.forEach(c=>out.push({icon:'users',title:c.name,sub:'Client · '+(c.company||''),run:()=>ViewStudio.newQuoteForClient(c.id)}));
    db.items.forEach(it=>out.push({icon:'package',title:it.name,sub:'Library item · '+S.moneyFmt(it.rate,'AED')+' / '+(it.unit||''),run:()=>{
      nav('studio');setTimeout(()=>{const sel=$('qLibSelect');if(sel){sel.value=it.id;const b=$('qLibAdd');if(b)b.click();}},100);
    }}));
    if(!ql)return out.slice(0,18);
    return out.filter(x=>(x.title+' '+x.sub).toLowerCase().includes(ql)).slice(0,18);
  }
  function openPalette(){
    const host=$('cmdHost');if(!host)return;
    host.innerHTML='<div class="sheet-backdrop show" id="cmdBd"></div><div class="cmd-box show" role="dialog"><div class="cmd-input-row"><span class="cmd-ico">'+UI.icon('search')+'</span><input id="cmdInput" type="text" placeholder="Search quotations, clients, items, actions…" autocomplete="off"><kbd>ESC</kbd></div><div class="cmd-list" id="cmdList"></div></div>';
    const inp=$('cmdInput');
    const draw=()=>{
      palItems=paletteEntries(inp.value);palIndex=Math.min(palIndex,Math.max(0,palItems.length-1));
      $('cmdList').innerHTML=palItems.length?palItems.map((it,i)=>'<div class="cmd-item'+(i===palIndex?' active':'')+'" data-i="'+i+'"><span class="cmd-ico">'+UI.icon(it.icon)+'</span><div style="flex:1;min-width:0"><div style="font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+S.esc(it.title)+'</div><div class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+S.esc(it.sub||'')+'</div></div></div>').join(''):'<div class="empty" style="padding:26px">Kuch nahi mila</div>';
      $('cmdList').querySelectorAll('.cmd-item').forEach(el=>el.onclick=()=>{const it=palItems[Number(el.dataset.i)];closePalette();if(it)setTimeout(it.run,60);});
    };
    draw();inp.focus();
    inp.addEventListener('input',()=>{palIndex=0;draw();});
    inp.addEventListener('keydown',e=>{
      if(e.key==='ArrowDown'){e.preventDefault();palIndex=Math.min(palItems.length-1,palIndex+1);draw();}
      else if(e.key==='ArrowUp'){e.preventDefault();palIndex=Math.max(0,palIndex-1);draw();}
      else if(e.key==='Enter'){const it=palItems[palIndex];closePalette();if(it)setTimeout(it.run,60);}
    });
    $('cmdBd').onclick=closePalette;
  }
  function closePalette(){const h=$('cmdHost');if(h)h.innerHTML='';}

  function init(){
    S.load();
    applyTheme();
    refreshUser();
    bindLogin();bindShell();renderTabs();
    if(isAuthed())enterApp();
    else setTimeout(()=>{const pw=$('loginPassword');if(pw)pw.focus();},120);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();

  return {nav,lock,enterApp,refreshUser,applyTheme,openPalette};
})();
