/* ==========================================================================
   Vehicle Management - Data Store
   ========================================================================== */
const S = (function(){
  const STORAGE_KEY = 'albowry_vehicle_db_v1';
  
  // Default database structure
  const defaultDB = {
    meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), version: '2.0' },
    settings: {
      companyName: 'Al Bowry Carpentry L.L.C.SP',
      companyAddress: 'Sharjah, UAE',
      currency: 'AED',
      security: { passwordHash: hashPw('albowry123'), passwordChanged: false },
      firebase: { enabled: false, projectId: '', apiKey: '' }
    },
    suppliers: [
      { id: 'SUP-001', name: 'WAQAS TRANSPORT', contact: 'Trucks & Pickups', phone: '+971-50-1234567', email: 'waqas@transport.ae', notes: 'Reliable for Dubai-Sharjah routes', rating: 5 },
      { id: 'SUP-002', name: 'AL SAQR TRANSPORT', contact: 'Heavy vehicles', phone: '+971-55-9876543', email: 'info@alsaqr.ae', notes: 'Specializes in heavy equipment', rating: 4 },
      { id: 'SUP-003', name: 'EMIRATES RENTAL', contact: 'Forklifts & equipment', phone: '+971-52-5551234', email: 'rental@emirates.ae', notes: 'Best for forklift rentals', rating: 5 }
    ],
    vehicleTypes: [
      '3-Ton Pickup 16 FEET', '7-Ton Truck', '10-Ton Truck', '3-Ton Pickup 14 FEET',
      'Flatbed Trailer', 'Refrigerated Truck', '1.5-Ton Pickup', 'Container Truck 20ft',
      'Container Truck 40ft', 'Low Bed Trailer'
    ],
    forkliftTypes: [
      '3-Ton Forklift', '5-Ton Forklift', '7-Ton Forklift', '10-Ton Forklift',
      'Reach Stacker', 'Telescopic Handler', 'Pallet Jack', 'Boom Lift'
    ],
    rateBases: ['Per Trip', 'Per Hour', 'Per Day', 'Per Week', 'Per Month', 'Lump Sum'],
    paymentStatuses: ['Unpaid', 'Paid', 'Partial', 'Pending Invoice', 'Overdue'],
    emirates: ['Dubai', 'Sharjah', 'Abu Dhabi', 'Ajman', 'RAK', 'Fujairah', 'UAQ'],
    trips: [],
    forklifts: [],
    vehicles: [] // Master vehicle list with detailed info
  };

  let DB = null;

  function hashPw(pw) {
    let h = 0;
    for (let i = 0; i < pw.length; i++) {
      h = ((h << 5) - h) + pw.charCodeAt(i);
      h |= 0;
    }
    return String(h);
  }

  function load() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      DB = data ? JSON.parse(data) : JSON.parse(JSON.stringify(defaultDB));
      // Ensure all fields exist
      if (!DB.vehicles) DB.vehicles = [];
      if (!DB.suppliers) DB.suppliers = defaultDB.suppliers;
      if (!DB.vehicleTypes) DB.vehicleTypes = defaultDB.vehicleTypes;
      if (!DB.forkliftTypes) DB.forkliftTypes = defaultDB.forkliftTypes;
      if (!DB.rateBases) DB.rateBases = defaultDB.rateBases;
      if (!DB.paymentStatuses) DB.paymentStatuses = defaultDB.paymentStatuses;
    } catch (e) {
      console.error('Load error:', e);
      DB = JSON.parse(JSON.stringify(defaultDB));
    }
  }

  function save() {
    DB.meta.updatedAt = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DB));
    
    // Trigger Firebase sync if enabled
    if (DB.settings.firebase && DB.settings.firebase.enabled) {
      syncToFirebase();
    }
    
    // Trigger parent sync
    if (window.parent && window.parent.syncToCloud) {
      window.parent.syncToCloud('vehicle');
    }
  }

  function syncToFirebase() {
    if (!window.firebase || !DB.settings.firebase.enabled) return;
    
    try {
      const db = window.firebase.firestore();
      const userId = window.firebase.auth().currentUser?.uid;
      if (!userId) return;
      
      // Sync to Firebase
      db.collection('users').doc(userId).collection('vehicle_data').doc('main').set({
        ...DB,
        lastSynced: new Date().toISOString()
      }, { merge: true }).then(() => {
        console.log('Synced to Firebase');
      }).catch(err => {
        console.error('Firebase sync error:', err);
      });
    } catch (err) {
      console.error('Firebase not available:', err);
    }
  }

  function loadFromFirebase(callback) {
    if (!window.firebase || !DB.settings.firebase.enabled) {
      if (callback) callback();
      return;
    }
    
    try {
      const db = window.firebase.firestore();
      const userId = window.firebase.auth().currentUser?.uid;
      if (!userId) {
        if (callback) callback();
        return;
      }
      
      db.collection('users').doc(userId).collection('vehicle_data').doc('main').get()
        .then(doc => {
          if (doc.exists) {
            const cloudData = doc.data();
            // Merge cloud data with local (cloud wins for conflicts)
            Object.assign(DB, cloudData);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(DB));
            console.log('Loaded from Firebase');
          }
          if (callback) callback();
        })
        .catch(err => {
          console.error('Firebase load error:', err);
          if (callback) callback();
        });
    } catch (err) {
      console.error('Firebase not available:', err);
      if (callback) callback();
    }
  }

  function configureFirebase(apiKey, projectId, callback) {
    if (!window.firebase) {
      UI.toast('Firebase SDK not loaded', 'error');
      if (callback) callback(false);
      return;
    }

    try {
      const firebaseConfig = {
        apiKey: apiKey,
        authDomain: `${projectId}.firebaseapp.com`,
        projectId: projectId,
        storageBucket: `${projectId}.appspot.com`,
        messagingSenderId: '',
        appId: ''
      };

      // Initialize Firebase if not already
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(firebaseConfig);
      }

      // Enable authentication
      window.firebase.auth().onAuthStateChanged(user => {
        if (user) {
          DB.settings.firebase.enabled = true;
          DB.settings.firebase.apiKey = apiKey;
          DB.settings.firebase.projectId = projectId;
          save();
          loadFromFirebase(() => {
            UI.toast('Firebase connected successfully!', 'success');
            if (callback) callback(true);
          });
        }
      });

      // Auto-login
      window.firebase.auth().signInAnonymously().catch(err => {
        console.error('Firebase auth error:', err);
        UI.toast('Firebase authentication failed', 'error');
        if (callback) callback(false);
      });

    } catch (err) {
      console.error('Firebase configuration error:', err);
      UI.toast('Firebase configuration failed: ' + err.message, 'error');
      if (callback) callback(false);
    }
  }

  function get() { return DB; }

  function checkPassword(pw) {
    const sec = DB.settings.security;
    return !!sec.passwordHash && hashPw(pw || '') === sec.passwordHash;
  }

  function setPassword(pw) {
    DB.settings.security.passwordHash = hashPw(pw);
    DB.settings.security.passwordChanged = true;
    save();
  }

  function isDefaultPassword() {
    return !(DB.settings.security && DB.settings.security.passwordChanged);
  }

  // Vehicle Management
  function addVehicle(v) {
    v.id = v.id || 'VH-' + Date.now();
    v.createdAt = new Date().toISOString();
    DB.vehicles.push(v);
    save();
    return v;
  }

  function updateVehicle(id, updates) {
    const idx = DB.vehicles.findIndex(v => v.id === id);
    if (idx >= 0) {
      Object.assign(DB.vehicles[idx], updates, { updatedAt: new Date().toISOString() });
      save();
    }
  }

  function deleteVehicle(id) {
    DB.vehicles = DB.vehicles.filter(v => v.id !== id);
    save();
  }

  function getVehicle(plateNo) {
    return DB.vehicles.find(v => v.plateNo && v.plateNo.toLowerCase() === plateNo.toLowerCase());
  }

  function getAllVehicles() {
    return DB.vehicles;
  }

  // Trip Management
  function addTrip(t) {
    t.id = t.id || 'RV-' + (100 + DB.trips.length + 1);
    t.createdAt = new Date().toISOString();
    DB.trips.push(t);
    save();
    return t;
  }

  function updateTrip(id, updates) {
    const idx = DB.trips.findIndex(t => t.id === id);
    if (idx >= 0) {
      Object.assign(DB.trips[idx], updates, { updatedAt: new Date().toISOString() });
      save();
    }
  }

  function deleteTrip(id) {
    DB.trips = DB.trips.filter(t => t.id !== id);
    save();
  }

  function getAllTrips() {
    return DB.trips;
  }

  // Forklift Management
  function addForklift(f) {
    f.id = f.id || 'RF-' + (200 + DB.forklifts.length + 1);
    f.createdAt = new Date().toISOString();
    DB.forklifts.push(f);
    save();
    return f;
  }

  function updateForklift(id, updates) {
    const idx = DB.forklifts.findIndex(f => f.id === id);
    if (idx >= 0) {
      Object.assign(DB.forklifts[idx], updates, { updatedAt: new Date().toISOString() });
      save();
    }
  }

  function deleteForklift(id) {
    DB.forklifts = DB.forklifts.filter(f => f.id !== id);
    save();
  }

  function getAllForklifts() {
    return DB.forklifts;
  }

  // Supplier Management
  function addSupplier(s) {
    s.id = s.id || 'SUP-' + Date.now();
    s.createdAt = new Date().toISOString();
    DB.suppliers.push(s);
    save();
    return s;
  }

  function updateSupplier(id, updates) {
    const idx = DB.suppliers.findIndex(s => s.id === id);
    if (idx >= 0) {
      Object.assign(DB.suppliers[idx], updates, { updatedAt: new Date().toISOString() });
      save();
    }
  }

  function deleteSupplier(id) {
    DB.suppliers = DB.suppliers.filter(s => s.id !== id);
    save();
  }

  function getAllSuppliers() {
    return DB.suppliers;
  }

  // Utility functions
  function num(v, d) { const n = parseFloat(v); return isNaN(n) ? (d || 0) : n; }
  function round2(n) { return Math.round(num(n) * 100) / 100; }
  function money(n) { return (DB.settings.currency || 'AED') + ' ' + round2(n).toFixed(2); }
  function today() { return new Date().toISOString().split('T')[0]; }
  function curMonth() { return new Date().toISOString().substring(0, 7); }
  function esc(s) { return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  // Statistics
  function getStats() {
    const trips = DB.trips;
    const forklifts = DB.forklifts;
    
    const totalTripCost = trips.reduce((sum, t) => sum + num(t.totalAmount), 0);
    const totalForkliftCost = forklifts.reduce((sum, f) => sum + num(f.totalAmount), 0);
    const unpaidTrips = trips.filter(t => t.paymentStatus !== 'Paid');
    const unpaidForklifts = forklifts.filter(f => f.paymentStatus !== 'Paid');
    
    const unpaidTripAmount = unpaidTrips.reduce((sum, t) => sum + num(t.totalAmount), 0);
    const unpaidForkliftAmount = unpaidForklifts.reduce((sum, f) => sum + num(f.totalAmount), 0);

    return {
      totalTrips: trips.length,
      totalForklifts: forklifts.length,
      totalTripCost: round2(totalTripCost),
      totalForkliftCost: round2(totalForkliftCost),
      totalCost: round2(totalTripCost + totalForkliftCost),
      unpaidTrips: unpaidTrips.length,
      unpaidForklifts: unpaidForklifts.length,
      totalUnpaid: unpaidTrips.length + unpaidForklifts.length,
      totalUnpaidAmount: round2(unpaidTripAmount + unpaidForkliftAmount)
    };
  }

  // Initialize
  load();

  return {
    get, save, load,
    checkPassword, setPassword, isDefaultPassword,
    hashPw,
    addVehicle, updateVehicle, deleteVehicle, getVehicle, getAllVehicles,
    addTrip, updateTrip, deleteTrip, getAllTrips,
    addForklift, updateForklift, deleteForklift, getAllForklifts,
    addSupplier, updateSupplier, deleteSupplier, getAllSuppliers,
    getStats,
    num, round2, money, today, curMonth, esc
  };
})();
