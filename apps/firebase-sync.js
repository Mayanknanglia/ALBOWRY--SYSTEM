/* ==========================================================================
   AL BOWRY — Firebase Sync Layer (Auth-Secured)
   Syncs localStorage data to Firestore ONLY for authenticated users.
   Include this script AFTER the app's store.js
   ========================================================================== */
(function() {
  'use strict';

  var FIREBASE_CONFIG = {
    apiKey: "AIzaSyAw1KZDZxNB1cwciovw35OI2Q_2FWOyQaU",
    authDomain: "albowrysuite.firebaseapp.com",
    projectId: "albowrysuite",
    storageBucket: "albowrysuite.firebasestorage.app",
    messagingSenderId: "335566171809",
    appId: "1:335566171809:web:93df3d48d5153a58d50ae0"
  };

  var APP_KEYS = {
    'albowry_hr_db_v1': 'hr',
    'albowry_quote_db_v1': 'quotation',
    'abc.deliverynote.v1': 'deliverynote'
  };

  var appKey = null;
  var appId = null;
  var db = null;
  var docRef = null;
  var isRemoteUpdate = false;
  var lastSyncTime = 0;
  var initDone = false;
  var currentUser = null;

  // Detect app
  for (var key in APP_KEYS) {
    if (localStorage.getItem(key)) {
      appKey = key;
      appId = APP_KEYS[key];
      break;
    }
  }
  if (!appKey) {
    if (document.title.indexOf('HR') > -1) { appKey = 'albowry_hr_db_v1'; appId = 'hr'; }
    else if (document.title.indexOf('Quotation') > -1) { appKey = 'albowry_quote_db_v1'; appId = 'quotation'; }
    else if (document.title.indexOf('Delivery') > -1) { appKey = 'abc.deliverynote.v1'; appId = 'deliverynote'; }
  }
  if (!appId) return;

  function loadScript(src) {
    return new Promise(function(resolve, reject) {
      if (window.firebase) { resolve(); return; }
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function init() {
    try {
      // Check if Firebase already loaded (from parent dashboard)
      if (!window.firebase) {
        await loadScript('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js');
        await loadScript('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth-compat.js');
        await loadScript('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore-compat.js');
        firebase.initializeApp(FIREBASE_CONFIG);
      } else if (!firebase.apps.length) {
        firebase.initializeApp(FIREBASE_CONFIG);
      }

      // If auth not already loaded
      if (!firebase.auth) {
        await loadScript('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth-compat.js');
      }

      // Load Firestore if not loaded
      if (!firebase.firestore) {
        await loadScript('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore-compat.js');
      }

      db = firebase.firestore();

      // Wait for auth state
      firebase.auth().onAuthStateChanged(function(user) {
        if (user) {
          currentUser = user;
          docRef = db.collection('albowry_suite').doc(appId);
          console.log('[Sync] Authenticated as: ' + user.email + ' | App: ' + appId);
          startSync();
        } else {
          console.log('[Sync] Not authenticated — sync paused');
          currentUser = null;
        }
      });

    } catch (e) {
      console.warn('[Sync] Init error:', e.message);
    }
  }

  async function startSync() {
    await pullFromCloud();
    listenForChanges();
    watchLocalChanges();
    initDone = true;
  }

  async function pullFromCloud() {
    try {
      var snapshot = await docRef.get();
      if (snapshot.exists) {
        var cloudData = snapshot.data();
        var cloudTime = cloudData._updatedAt || 0;
        var localData = localStorage.getItem(appKey);
        var localTime = 0;

        if (localData) {
          try {
            var parsed = JSON.parse(localData);
            localTime = new Date(parsed.meta && parsed.meta.updatedAt || 0).getTime();
          } catch(e) {}
        }

        if (cloudTime > localTime && cloudData.payload) {
          isRemoteUpdate = true;
          localStorage.setItem(appKey, cloudData.payload);
          console.log('[Sync] Cloud data is newer — updated local');
          setTimeout(function() {
            if (confirm('Data synced from another device. Reload to see latest?')) {
              location.reload();
            }
          }, 500);
        } else if (localData && cloudTime === 0) {
          await pushToCloud();
        }
      } else {
        var localData = localStorage.getItem(appKey);
        if (localData) await pushToCloud();
      }
    } catch (e) {
      console.warn('[Sync] Pull failed:', e.message);
    }
  }

  async function pushToCloud() {
    if (!docRef || !currentUser) return;
    var data = localStorage.getItem(appKey);
    if (!data) return;

    try {
      var now = Date.now();
      var payload = {
        payload: data,
        _updatedAt: now,
        _app: appId,
        _user: currentUser.email,
        _uid: currentUser.uid
      };

      var snapKey = appKey.replace('_db_v1', '_snapshots_v1');
      var snaps = localStorage.getItem(snapKey);
      if (snaps) payload.snapshots = snaps;

      await docRef.set(payload, { merge: true });
      lastSyncTime = now;
    } catch (e) {
      console.warn('[Sync] Push failed:', e.message);
    }
  }

  function listenForChanges() {
    docRef.onSnapshot(function(snapshot) {
      if (!snapshot.exists || isRemoteUpdate) {
        isRemoteUpdate = false;
        return;
      }

      var cloudData = snapshot.data();
      var cloudTime = cloudData._updatedAt || 0;

      if (cloudTime <= lastSyncTime + 2000) return;

      var localData = localStorage.getItem(appKey);
      if (cloudData.payload && cloudData.payload !== localData) {
        console.log('[Sync] Remote change detected');
        localStorage.setItem(appKey, cloudData.payload);
        lastSyncTime = cloudTime;
        setTimeout(function() {
          if (confirm('Data updated from another device. Reload?')) {
            location.reload();
          }
        }, 300);
      }
    });
  }

  function watchLocalChanges() {
    var debounceTimer = null;
    var origSet = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function(key, value) {
      origSet(key, value);
      if (key === appKey && initDone) {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(function() { pushToCloud(); }, 1500);
      }
    };

    setInterval(function() {
      if (!initDone || !currentUser) return;
      var data = localStorage.getItem(appKey);
      if (data) {
        try {
          var parsed = JSON.parse(data);
          var t = new Date(parsed.meta && parsed.meta.updatedAt || 0).getTime();
          if (t > lastSyncTime + 3000) pushToCloud();
        } catch(e) {}
      }
    }, 10000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() { setTimeout(init, 800); });
  } else {
    setTimeout(init, 800);
  }

})();
