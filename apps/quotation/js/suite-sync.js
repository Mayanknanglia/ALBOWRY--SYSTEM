/* ==========================================================================
   AL BOWRY — SUITE SYNC (Firebase)
   --------------------------------------------------------------------------
   Ye app ALBOWRY--SYSTEM-main suite ke andar `apps/quotation/` par chalta hai.

   Suite shell (parent index.html) hi Firebase handle karta hai:
     • Firestore project : albowrysuite
     • Collection        : albowry_suite
     • Document          : quotation
     • Field             : payload  (poore DB ka JSON string)
     • localStorage key  : albowry_quote_db_v1

   Is liye app ko sirf itna karna hai:
     1) usi localStorage key me data rakhe  (data.js me ho gaya)
     2) save hone par parent ko bole       -> parent.syncToCloud('quotation')
     3) cloud se data badle to reload       -> parent localStorage update -> storage event

   Baihar (standalone / GitHub Pages) chalaye to:
     • agar usi origin par Firebase + signed-in user mil jaye to direct Firestore push
     • warna simple local mode (koi error nahi)
   ========================================================================== */
window.SuiteSync = (function () {
  'use strict';

  var APP_ID = 'quotation';
  var KEY = 'albowry_quote_db_v1';
  var COLLECTION = 'albowry_suite';

  var FIREBASE_CONFIG = {
    apiKey: 'AIzaSyAw1KZDZxNB1cwciovw35OI2Q_2FWOyQaU',
    authDomain: 'albowrysuite.firebaseapp.com',
    projectId: 'albowrysuite',
    storageBucket: 'albowrysuite.firebasestorage.app',
    messagingSenderId: '335566171809',
    appId: '1:335566171809:web:93df3d48d5153a58d50ae0'
  };

  var inSuite = false;
  try { inSuite = !!(window.parent && window.parent !== window); } catch (e) { inSuite = false; }

  var pushTimer = null;
  var lastPushHash = '';
  var state = 'local';       // local | synced | syncing | error
  var statusEl = null;

  /* ---------------- status pill ---------------- */
  function setStatus(s, text) {
    state = s;
    if (!statusEl) statusEl = document.getElementById('syncPill');
    if (!statusEl) return;
    var map = {
      local: ['local', '● Local only'],
      syncing: ['syncing', '⟳ Syncing…'],
      synced: ['synced', '☁ Synced'],
      error: ['error', '⚠ Sync error']
    };
    var m = map[s] || map.local;
    statusEl.className = 'sync-pill ' + m[0];
    statusEl.textContent = text || m[1];
    statusEl.style.display = '';
  }

  function hash(str) {
    var h = 0, i;
    for (i = 0; i < str.length; i++) { h = ((h << 5) - h) + str.charCodeAt(i); h |= 0; }
    return 'h' + h;
  }

  /* ---------------- push (local -> cloud) ---------------- */
  function pushNow() {
    var payload = null;
    try { payload = localStorage.getItem(KEY); } catch (e) { return false; }
    if (!payload) return false;
    var h = hash(payload);
    if (h === lastPushHash) return true;

    /* 1) Suite ke andar -> parent shell se push karwayein */
    if (inSuite) {
      try {
        if (typeof window.parent.syncToCloud === 'function') {
          setStatus('syncing');
          window.parent.syncToCloud(APP_ID);
          lastPushHash = h;
          setTimeout(function () { setStatus('synced'); }, 900);
          return true;
        }
      } catch (e) { /* cross-origin ya parent abhi ready nahi */ }
    }

    /* 2) Direct Firebase (agar same origin par signed-in user hai) */
    try {
      if (window.firebase && firebase.apps && firebase.apps.length && firebase.auth && firebase.firestore) {
        var user = firebase.auth().currentUser;
        if (user) {
          setStatus('syncing');
          firebase.firestore().collection(COLLECTION).doc(APP_ID).set({
            payload: payload,
            _updatedAt: Date.now(),
            _app: APP_ID,
            _user: user.email || '',
            _uid: user.uid || ''
          }, { merge: true }).then(function () {
            lastPushHash = h;
            lastPushedPayload = payload;
            setStatus('synced');
          }).catch(function () { setStatus('error'); });
          return true;
        }
      }
    } catch (e) { /* ignore */ }

    setStatus(inSuite ? 'local' : 'local', inSuite ? '● Local (suite se connect nahi)' : '● Local only');
    return false;
  }

  function schedulePush() {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(pushNow, 1200);
  }

  /* ---------------- pull (cloud -> local, parent ke through) -------- */
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    if (!e.newValue) return;
    /* storage event sirf doosre document se aata hai (parent shell / cloud listener),
       is liye ye pakka "bahar se aaya naya data" hai.
       Draft (open form) DB ka hissa nahi hai — wo App.state me rehta hai, is liye
       DB reload karne se type kiya hua kaam zaya nahi hota. */
    try {
      DB.reload();
      if (window.App && App.render) App.render();
      if (window.App && App.toast) App.toast('Cloud se data update ho gaya ☁', 'ok');
      setStatus('synced');
    } catch (err) {
      try { location.reload(); } catch (e2) { }
    }
  });

  /* ==================================================================
     STANDALONE MODE (GitHub Pages / kisi bhi hosting par akela app)
     - wahi Firebase project, wahi collection/doc/field
     - pill par click -> email/password login -> live cloud sync
     ================================================================== */
  var fbReady = false, listenerOn = false, lastPushedPayload = '';

  function fbOk() {
    try {
      return !!(window.firebase && firebase.apps && firebase.apps.length &&
        firebase.auth && firebase.firestore);
    } catch (e) { return false; }
  }

  function loadFirebaseIfPossible(done) {
    if (inSuite) return;                             // suite me parent handle karta hai
    if (window.firebase && fbOk()) { fbReady = true; if (done) done(); return; }
    var files = [
      'https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js',
      'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth-compat.js',
      'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore-compat.js'
    ];
    var i = 0;
    function next() {
      if (i >= files.length) {
        fbReady = true;
        try { if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG); } catch (e) { }
        try {
          firebase.auth().onAuthStateChanged(function (u) {
            if (u) {
              setStatus('synced', '☁ ' + (u.email || 'Synced'));
              attachListener();
              pushNow();
            } else {
              setStatus('local', '☁ Login');
              statusEl && (statusEl.title = 'Suite account se login karke cloud sync on karein');
            }
          });
        } catch (e) { setStatus('local'); }
        if (done) done();
        return;
      }
      var sc = document.createElement('script');
      sc.src = files[i++];
      sc.onload = next;
      sc.onerror = function () { setStatus('local', '● Local only'); };
      document.head.appendChild(sc);
    }
    next();
  }

  /* cloud -> local (live listener) */
  function attachListener() {
    if (listenerOn || inSuite) return;
    if (!fbOk() || !firebase.auth().currentUser) return;
    listenerOn = true;
    try {
      firebase.firestore().collection(COLLECTION).doc(APP_ID).onSnapshot(function (snap) {
        var d = snap && snap.data ? snap.data() : null;
        var pl = d && d.payload;
        if (!pl || pl === lastPushedPayload) return;
        try { localStorage.setItem(KEY, pl); } catch (e) { return; }
        try {
          DB.reload();
          if (window.App && App.render) App.render();
          if (window.App && App.toast) App.toast('Cloud se data update ho gaya ☁', 'ok');
          setStatus('synced');
        } catch (e2) { }
      }, function () { setStatus('error', '⚠ Cloud read fail'); });
    } catch (e) { listenerOn = false; }
  }

  /* ---------------- chhota login popup ---------------- */
  var SYNC_FLAG = 'albowry_sync_on';

  function showLogin() {
    if (inSuite) return;
    if (!fbOk()) {
      /* pehli baar: Firebase sirf tab load karein jab user chahe (offline app saaf rahe) */
      setStatus('syncing', '⟳ Firebase…');
      loadFirebaseIfPossible(function () {
        if (!fbOk()) {
          setStatus('local', '● Local only');
          if (window.App && App.toast) App.toast('Firebase load nahi hua — internet check karein', 'err');
          return;
        }
        showLogin();
      });
      return;
    }
    var auth = firebase.auth();
    var user = auth.currentUser;
    var old = document.getElementById('syncLogin');
    if (old) old.parentNode.removeChild(old);

    var wrap = document.createElement('div');
    wrap.id = 'syncLogin';
    wrap.className = 'login-bg';
    wrap.innerHTML =
      '<div class="login-card">' +
      '<h3>☁ Cloud Sync</h3>' +
      '<p class="hint">AL BOWRY suite ka hi Firebase account use karein — data ' +
      'sab devices + suite app me same rahega.</p>' +
      (user
        ? '<div class="who">Signed in: <b>' + (user.email || '') + '</b></div>' +
          '<div class="inline" style="justify-content:flex-end;gap:8px;margin-top:12px">' +
          '<button class="btn btn-ghost" data-lg="close">Band karein</button>' +
          '<button class="btn btn-soft" data-lg="out">Logout</button></div>'
        : '<div class="field"><label>Email</label><input id="lgEmail" type="email" autocomplete="username" placeholder="you@albowry.com"></div>' +
          '<div class="field" style="margin-top:8px"><label>Password</label><input id="lgPass" type="password" autocomplete="current-password" placeholder="••••••••"></div>' +
          '<div class="lg-err" id="lgErr"></div>' +
          '<div class="inline" style="justify-content:flex-end;gap:8px;margin-top:12px">' +
          '<button class="btn btn-ghost" data-lg="close">Cancel</button>' +
          '<button class="btn btn-primary" data-lg="in">Login &amp; Sync</button></div>') +
      '</div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (ev) {
      if (ev.target === wrap) wrap.parentNode.removeChild(wrap);
    });
    var close = function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); };
    bind(wrap, '[data-lg="close"]', close);
    bind(wrap, '[data-lg="out"]', function () {
      try { localStorage.removeItem(SYNC_FLAG); } catch (e) { }
      try { auth.signOut(); } catch (e) { }
      close(); setStatus('local', '☁ Login');
    });
    bind(wrap, '[data-lg="in"]', function () {
      var em = (document.getElementById('lgEmail') || {}).value || '';
      var pw = (document.getElementById('lgPass') || {}).value || '';
      var err = document.getElementById('lgErr');
      if (!em || !pw) { if (err) err.textContent = 'Email aur password dono daalein'; return; }
      if (err) err.textContent = 'Login ho raha hai…';
      setStatus('syncing');
      auth.signInWithEmailAndPassword(em.trim(), pw).then(function () {
        try { localStorage.setItem(SYNC_FLAG, '1'); } catch (e) { }
        close();
        setStatus('synced', '☁ Synced');
        attachListener();
        pushNow();
        if (window.App && App.toast) App.toast('Cloud sync on ☁', 'ok');
      }).catch(function (e) {
        setStatus('local', '☁ Login');
        if (err) err.textContent = 'Login fail: ' + ((e && e.code) || (e && e.message) || 'error');
      });
    });
    function bind(root, sel, fn) {
      var el = root.querySelector(sel);
      if (el) el.onclick = fn;
    }
  }

  /* pill click -> login / status */
  function pillClick() {
    if (inSuite) {
      pushNow();
      if (window.App && App.toast) App.toast('Cloud sync: ' + state, 'ok');
      return;
    }
    showLogin();
  }

  /* ---------------- boot ---------------- */
  function boot() {
    statusEl = document.getElementById('syncPill');
    if (statusEl) { statusEl.style.cursor = 'pointer'; statusEl.onclick = pillClick; }
    if (inSuite) {
      document.body.classList.add('in-suite');
      setStatus('syncing');
      /* parent abhi tayaar ho jaye tab tak thoda intezaar */
      var tries = 0;
      var t = setInterval(function () {
        tries++;
        if (!window.parent || typeof window.parent.syncToCloud !== 'function') {
          if (tries > 20) { clearInterval(t); setStatus('local', '● Local only'); }
          return;
        }
        clearInterval(t);
        setStatus('synced');
        pushNow();
      }, 500);
      window.addEventListener('beforeunload', function () { pushNow(); });
    } else {
      var resume = false;
      try { resume = localStorage.getItem(SYNC_FLAG) === '1'; } catch (e) { }
      if (resume) { setStatus('syncing', '⟳ Sync…'); loadFirebaseIfPossible(); }
      else setStatus('local', '☁ Login');
    }
    /* periodic safety push (agar koi save miss ho gaya) */
    setInterval(function () {
      if (document.visibilityState === 'hidden') return;
      pushNow();
    }, 30000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 300); });
  } else {
    setTimeout(boot, 300);
  }

  return {
    schedulePush: schedulePush,
    showLogin: showLogin,
    attachListener: attachListener,
    pushNow: pushNow,
    setStatus: setStatus,
    inSuite: function () { return inSuite; },
    KEY: KEY, APP_ID: APP_ID
  };
})();
