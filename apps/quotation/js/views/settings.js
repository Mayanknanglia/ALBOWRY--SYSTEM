/* ==========================================================================
   Settings — company, defaults, security (password), backup
   ========================================================================== */
window.ViewSettings = (function(){
  let tab='general';
  function $(id){return document.getElementById(id);}
  function field(label,id,val,ph,type,span){
    return '<div class="field'+(span?' span2':'')+'"><label>'+label+'</label><input type="'+(type||'text')+'" id="'+id+'" value="'+S.esc(val==null?'':val)+'" placeholder="'+S.esc(ph||'')+'"></div>';
  }
  function render(root){
    const s=S.get().settings;
    root.innerHTML=`
      <div class="page-head"><div><h1 class="page-title">Settings</h1>
      <p class="page-desc">Company details, quotation defaults, password aur backup — sab yahan se control hota hai.</p></div></div>
      <div class="tabs" id="setTabs">
        <button class="tab ${tab==='general'?'active':''}" data-tab="general">${UI.icon('building')} General & Defaults</button>
        <button class="tab ${tab==='security'?'active':''}" data-tab="security">${UI.icon('shield')} Security</button>
        <button class="tab ${tab==='backup'?'active':''}" data-tab="backup">${UI.icon('database')} Backup & Data</button>
      </div>
      <div id="setBody"></div>`;
    $('setTabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;tab=b.dataset.tab;document.querySelectorAll('#setTabs .tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===tab));draw();};
    draw();
  }
  function draw(){
    const body=$('setBody');if(!body)return;
    const s=S.get().settings;
    if(tab==='general'){
      body.innerHTML=`
      <div class="card" style="margin-bottom:14px"><div class="card-head"><h3 class="card-title">${UI.icon('building')} Company Details</h3><span class="card-sub">Letterhead image fixed hai — ye details Excel/info mein use hote hain</span></div>
        <div class="card-body grid g2">
          ${field('Company Name (EN)','setCoName',s.company.nameEn)}
          ${field('Company Name (AR)','setCoAr',s.company.nameAr)}
          ${field('Tagline','setCoTag',s.company.tagline)}
          ${field('Address','setCoAddr',s.company.address)}
          ${field('Email 1','setCoE1',s.company.email1,'','email')}
          ${field('Email 2','setCoE2',s.company.email2,'','email')}
          ${field('Phone','setCoPhone',s.company.phone)}
          ${field('Web','setCoWeb',s.company.web)}
          ${field('Admin Name','setAdmin',s.adminName)}
          ${field('Admin Role','setRole',s.adminRole)}
        </div></div>
      <div class="card" style="margin-bottom:14px"><div class="card-head"><h3 class="card-title">${UI.icon('file')} Quotation Defaults</h3><span class="card-sub">Naye quotation par auto-fill hota hai</span></div>
        <div class="card-body grid g4">
          <div class="field"><label>Default Currency</label><select id="setCur">${Object.keys(S.CURR).map(c=>'<option value="'+c+'"'+(c===s.currency?' selected':'')+'>'+c+' — '+S.CURR[c].name+'</option>').join('')}</select></div>
          ${field('Default Tax / VAT %','setTax',s.taxPercent,'5','number')}
          ${field('Quotation Prefix','setPrefix',s.quotePrefix,'ABC-Q')}
          ${field('Validity (days)','setValid',s.validityDays,'30','number')}
          ${field('Signature Label','setSig',s.signatureLabel)}
          <div class="field"><label>Next Number Preview</label><input type="text" readonly value="${S.esc((s.quotePrefix||'ABC-Q')+'-'+new Date().getFullYear()+'-'+String(S.num(s.quoteSeq)+1).padStart(4,'0'))}"></div>
        </div>
        <div class="card-body grid g2" style="padding-top:0">
          <div class="field"><label>Default Payment Terms</label><textarea id="setPay" rows="5">${S.esc(s.defaultPaymentTerms||'')}</textarea></div>
          <div class="field"><label>Default Terms & Conditions</label><textarea id="setTerms" rows="5">${S.esc(s.defaultTerms||'')}</textarea></div>
        </div></div>
      <div class="card" style="margin-bottom:14px"><div class="card-head"><h3 class="card-title">${UI.icon('globe')} Exchange Rates (Manual)</h3><span class="card-sub">1 unit foreign = kitne AED — Approx AED conversion ke liye. Save Settings dabao.</span></div>
        <div class="card-body grid g4">
          ${Object.keys(S.CURR).filter(c=>c!=='AED').map(c=>field('1 '+c+' = AED','rate_'+c,(s.rates&&s.rates[c])||'','e.g. 3.67','number')).join('')}
        </div></div>
      <div class="grid g2" style="margin-bottom:14px">
        <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('plus')} Custom Currency</h3><span class="card-sub">Apni currency banao — Studio/PDF/Excel sab mein aa jayegi</span></div>
          <div class="card-body">
            <div id="curList">${(s.customCurrencies||[]).length?s.customCurrencies.map(c=>'<div class="kv"><span><b>'+S.esc(c.code)+'</b> ('+S.esc(c.sym||'')+') — '+S.esc(c.name||'')+'</span><button class="btn xs danger" data-delcur="'+S.esc(c.code)+'">'+UI.icon('trash')+'</button></div>').join(''):'<p class="small muted" style="margin:0">Abhi koi custom currency nahi hai.</p>'}</div>
            <div class="grid g2" style="margin-top:10px">
              ${field('Code (3-5 letters)','curCode','','AED')}
              ${field('Symbol','curSym','','Rs / $')}
              ${field('Name (words ke liye)','curName','','Rupees')}
              ${field('Minor Unit','curMinor','','Paise / Cents')}
            </div>
            <button class="btn primary sm" id="curAddBtn" style="margin-top:10px">${UI.icon('plus')} Add Currency</button>
          </div></div>
        <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('layers')} Document Templates</h3><span class="card-sub">Studio mein one-click apply (scope/payment/terms)</span></div>
          <div class="card-body">
            <div id="tplList">${(s.templates||[]).length?s.templates.map(tp=>'<div class="kv"><span><b>'+S.esc(tp.name)+'</b></span><button class="btn xs danger" data-deltpl="'+S.esc(tp.id)+'">'+UI.icon('trash')+'</button></div>').join(''):'<p class="small muted" style="margin:0">Abhi koi template nahi hai.</p>'}</div>
            <div style="margin-top:10px">
              ${field('Template Name','tplName','','e.g. 50% Advance')}
              <div class="field" style="margin-top:8px"><label>Scope of Work</label><textarea id="tplScope" rows="2"></textarea></div>
              <div class="field" style="margin-top:8px"><label>Payment Terms</label><textarea id="tplPay" rows="2"></textarea></div>
              <div class="field" style="margin-top:8px"><label>Terms & Conditions</label><textarea id="tplTerms" rows="2"></textarea></div>
            </div>
            <button class="btn primary sm" id="tplAddBtn" style="margin-top:10px">${UI.icon('plus')} Add Template</button>
          </div></div>
      </div>
      <div class="row"><button class="btn primary" id="setSave">${UI.icon('check')} Save Settings</button><span class="small muted">Save karne ke baad naye quotations par defaults apply honge.</span></div>`;
      $('setSave').onclick=()=>{
        const g=S.get(),st=g.settings;
        st.company.nameEn=$('setCoName').value.trim()||st.company.nameEn;
        st.company.nameAr=$('setCoAr').value;st.company.tagline=$('setCoTag').value;
        st.company.address=$('setCoAddr').value;st.company.email1=$('setCoE1').value;st.company.email2=$('setCoE2').value;
        st.company.phone=$('setCoPhone').value;st.company.web=$('setCoWeb').value;
        st.adminName=$('setAdmin').value.trim()||st.adminName;st.adminRole=$('setRole').value;
        st.currency=$('setCur').value;st.taxPercent=S.num($('setTax').value);st.quotePrefix=$('setPrefix').value.trim()||'ABC-Q';
        st.validityDays=Math.max(0,S.num($('setValid').value,30));st.signatureLabel=$('setSig').value.trim();
        st.defaultPaymentTerms=$('setPay').value;st.defaultTerms=$('setTerms').value;
        if(!st.rates)st.rates={};
        Object.keys(S.CURR).forEach(c=>{const el=$('rate_'+c);if(el&&S.num(el.value)>0)st.rates[c]=S.num(el.value);});
        S.log('Settings updated','settings');S.save(true);
        if(window.App&&App.refreshUser)App.refreshUser();
        UI.toast('Settings save ho gayin');
      };
      const curAdd=$('curAddBtn');if(curAdd)curAdd.onclick=()=>{
        const code=$('curCode').value.trim().toUpperCase();
        if(!/^[A-Z]{2,5}$/.test(code))return UI.toast('Code sirf 2-5 letters ka ho, e.g. AED','warn');
        if(S.CURR[code])return UI.toast(code+' pehle se hai','warn');
        const st=S.get().settings;if(!Array.isArray(st.customCurrencies))st.customCurrencies=[];
        st.customCurrencies.push({code,sym:$('curSym').value.trim()||code,name:$('curName').value.trim()||code,minor:$('curMinor').value.trim()||'Cents'});
        S.registerCustomCurrencies();S.log('Custom currency added '+code,'settings');S.save(true);
        UI.toast('Currency add ho gayi: '+code);draw();
      };
      document.querySelectorAll('[data-delcur]').forEach(b=>b.onclick=()=>{
        const code=b.dataset.delcur;const st=S.get().settings;
        st.customCurrencies=(st.customCurrencies||[]).filter(c=>c.code!==code);delete S.CURR[code];
        S.log('Custom currency removed '+code,'settings');S.save(true);UI.toast('Currency remove: '+code);draw();
      });
      const tplAdd=$('tplAddBtn');if(tplAdd)tplAdd.onclick=()=>{
        const name=$('tplName').value.trim();if(!name)return UI.toast('Template name daalo','warn');
        const st=S.get().settings;if(!Array.isArray(st.templates))st.templates=[];
        st.templates.push({id:S.uid('tpl'),name,scope:$('tplScope').value,payment:$('tplPay').value,terms:$('tplTerms').value});
        S.log('Template added '+name,'settings');S.save(true);UI.toast('Template add ho gaya: '+name);draw();
      };
      document.querySelectorAll('[data-deltpl]').forEach(b=>b.onclick=()=>{
        const st=S.get().settings;const tp=(st.templates||[]).find(x=>x.id===b.dataset.deltpl);
        st.templates=(st.templates||[]).filter(x=>x.id!==b.dataset.deltpl);
        S.log('Template deleted '+(tp?tp.name:''),'settings');S.save(true);UI.toast('Template delete ho gaya');draw();
      });
    }
    else if(tab==='security'){
      const isDef=S.isDefaultPassword();
      body.innerHTML=`
      <div class="card" style="margin-bottom:14px"><div class="card-head"><h3 class="card-title">${UI.icon('key')} Change Password</h3><span class="card-sub">Same system password — HR app se alag store hota hai is app mein</span></div>
        <div class="card-body">
          ${isDef?'<div class="banner" style="margin-bottom:14px"><span class="banner-icon">'+UI.icon('info')+'</span><div><strong>Abhi default password chal raha hai</strong><p>Security ke liye turant apna password badal dein. </p></div></div>':''}
          <div class="grid g3">
            ${field('Current Password *','secCur','','Enter current password','password')}
            ${field('New Password * (kam se kam 6)','secNew','','New password','password')}
            ${field('Confirm New Password *','secNew2','','Repeat new password','password')}
          </div>
          <div class="row" style="margin-top:14px">
            <button class="btn primary" id="secSave">${UI.icon('check')} Change Password</button>
            <button class="btn ghost" id="secLockNow">${UI.icon('lock')} Lock Now</button>
          </div>
          <p class="small muted" style="margin-top:10px">Password is device ke browser (localStorage) mein hashed form mein save hota hai. Backup file mein password hash bhi aata hai — backup ko safe rakhein.</p>
        </div></div>
      <div class="card"><div class="card-body row">
        <span class="banner-icon" style="background:#fee2e2;color:#b91c1c">${UI.icon('shield')}</span>
        <div style="flex:1"><b>Session</b><div class="small muted">Lock karne se app turant password maangega. “Yaad rakhein” device trust bhi clear ho jayega.</div></div>
        <button class="btn danger" id="secLock2">${UI.icon('lock')} Lock System</button>
      </div></div>`;
      $('secSave').onclick=()=>{
        const cur=$('secCur').value,nw=$('secNew').value,nw2=$('secNew2').value;
        if(!S.checkPassword(cur))return UI.toast('Current password galat hai','err');
        if(nw.length<6)return UI.toast('New password kam se kam 6 characters ka ho','warn');
        if(nw!==nw2)return UI.toast('New password aur confirm match nahi kar rahe','warn');
        S.setPassword(nw);S.log('Password changed','security');
        $('secCur').value=$('secNew').value=$('secNew2').value='';
        UI.toast('Password change ho gaya');draw();
      };
      const lockFn=()=>{if(window.App)App.lock();};
      $('secLockNow').onclick=lockFn;$('secLock2').onclick=lockFn;
    }
    else{
      const db=S.get();
      body.innerHTML=`
      <div class="grid g2">
        <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('download')} Backup Export</h3></div>
          <div class="card-body">
            <p class="small" style="color:var(--text-2);margin:0 0 12px">Poora data — ${db.quotations.length} quotations, ${db.clients.length} clients, ${db.items.length} items, settings — ek JSON file mein download hoga.</p>
            <button class="btn primary" id="bkExport">${UI.icon('download')} Download Backup (.json)</button>
            <div class="row" style="margin-top:12px;flex-wrap:wrap">
              <button class="btn" id="bkXlsAll">${UI.icon('sheet')} All Quotations Excel</button>
              <button class="btn" id="bkClientsXls">${UI.icon('users')} Clients Excel</button>
              <button class="btn" id="bkItemsXls">${UI.icon('package')} Items Excel</button>
            </div>
          </div></div>
        <div class="card"><div class="card-head"><h3 class="card-title">${UI.icon('upload')} Backup Restore</h3></div>
          <div class="card-body">
            <p class="small" style="color:var(--text-2);margin:0 0 12px">Backup JSON file choose karo — current data usi se replace ho jayega. Pehle export kar lena safe rahega.</p>
            <label class="btn" for="bkFile">${UI.icon('upload')} Choose Backup File</label>
            <input type="file" id="bkFile" accept=".json,application/json" hidden>
            <div class="small muted" id="bkMsg" style="margin-top:10px"></div>
          </div></div>
      </div>
      <div class="card" style="margin-top:14px;border-color:#fecaca"><div class="card-body row">
        <span class="banner-icon" style="background:#fee2e2;color:#b91c1c">${UI.icon('info')}</span>
        <div style="flex:1"><b>Reset demo data</b><div class="small muted">Saara current data delete karke fresh demo quotations/clients/items load ho jayenge.</div></div>
        <button class="btn danger" id="bkReset">Reset to Demo</button>
      </div></div>
      <div class="card" style="margin-top:14px"><div class="card-head"><h3 class="card-title">${UI.icon('clock')} Recent Activity</h3></div>
        <div class="card-body">${(S.get().activity||[]).length?('<div class="kv-list">'+S.get().activity.slice(0,12).map(a=>'<div class="kv"><span>'+S.esc(a.text)+'</span><span class="small muted">'+S.shortDate(String(a.ts||'').slice(0,10))+'</span></div>').join('')+'</div>'):'<p class="small muted" style="margin:0">Abhi koi activity nahi hai.</p>'}</div></div>`;
      $('bkExport').onclick=()=>{const fn=S.exportBackup();S.log('Backup exported','backup');UI.toast('Backup downloaded: '+fn);};
      $('bkXlsAll').onclick=()=>{XLS.quotationsExcel();UI.toast('Excel downloaded');};
      $('bkClientsXls').onclick=()=>{XLS.clientsExcel();UI.toast('Excel downloaded');};
      $('bkItemsXls').onclick=()=>{XLS.itemsExcel();UI.toast('Excel downloaded');};
      $('bkFile').onchange=e=>{
        const file=e.target.files[0];if(!file)return;
        const rd=new FileReader();
        rd.onload=()=>{
          try{
            const msg=S.importBackup(String(rd.result));
            S.log('Backup restored from '+file.name,'backup');S.save(true);
            $('bkMsg').textContent='✓ '+msg;
            UI.toast('Backup restore ho gaya');if(window.App)App.refreshUser();
          }catch(err){$('bkMsg').textContent='✗ '+err.message;UI.toast('Backup invalid hai: '+err.message,'err');}
        };
        rd.readAsText(file);e.target.value='';
      };
      $('bkReset').onclick=()=>UI.confirm('Reset to demo data?','Current quotations, clients aur items delete hokar fresh demo data load hoga. Backup pehle export kar lein.',()=>{
        S.seedDemo();S.save(true);UI.toast('Demo data reset ho gaya');if(window.App){App.refreshUser();App.nav('studio');}
      },'Reset Demo');
    }
  }
  return {render};
})();
