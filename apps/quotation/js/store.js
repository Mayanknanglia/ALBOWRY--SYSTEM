/* ==========================================================================
   AL BOWRY QUOTATIONS — Enterprise Data Store v2.0
   Complete ERP Foundation for Carpentry & Joinery Business
   ========================================================================== */
window.S = (function(){
  'use strict';
  
  const STORAGE_KEY = 'albowry_quotation_db_v2';
  const FIREBASE_COLLECTION = 'albowry_suite';
  const FIREBASE_DOCUMENT = 'quotation';
  
  /* ==========================================================================
     MASTER DATA STRUCTURES
     ========================================================================== */
  
  // Currency definitions
  const CURRENCIES = {
    AED: { symbol: 'AED', name: 'UAE Dirham', minor: 'Fils', rate: 1 },
    USD: { symbol: '$', name: 'US Dollar', minor: 'Cents', rate: 3.67 },
    EUR: { symbol: '€', name: 'Euro', minor: 'Cents', rate: 3.97 },
    GBP: { symbol: '£', name: 'British Pound', minor: 'Pence', rate: 4.65 },
    INR: { symbol: '₹', name: 'Indian Rupee', minor: 'Paise', rate: 0.044 },
    SAR: { symbol: 'SAR', name: 'Saudi Riyal', minor: 'Halalas', rate: 0.98 }
  };
  
  // Units of measurement
  const UNITS = [
    { id: 'nos', name: 'Numbers', short: 'Nos' },
    { id: 'sqm', name: 'Square Meter', short: 'm²' },
    { id: 'sqft', name: 'Square Feet', short: 'sq.ft' },
    { id: 'lfm', name: 'Linear Meter', short: 'l.m' },
    { id: 'lft', name: 'Linear Feet', short: 'l.ft' },
    { id: 'cum', name: 'Cubic Meter', short: 'm³' },
    { id: 'kg', name: 'Kilogram', short: 'kg' },
    { id: 'ltr', name: 'Liter', short: 'ltr' },
    { id: 'set', name: 'Set', short: 'Set' },
    { id: 'lot', name: 'Lot', short: 'Lot' },
    { id: 'ls', name: 'Lump Sum', short: 'L.S.' },
    { id: 'sheet', name: 'Sheet', short: 'Sheet' },
    { id: 'day', name: 'Day', short: 'Day' },
    { id: 'hour', name: 'Hour', short: 'Hour' }
  ];
  
  // Material categories
  const MATERIAL_CATEGORIES = [
    { id: 'mdf', name: 'MDF Sheets', parent: null },
    { id: 'plywood', name: 'Plywood', parent: null },
    { id: 'plywood_melamine', name: 'Melamine Plywood', parent: 'plywood' },
    { id: 'plywood_commercial', name: 'Commercial Plywood', parent: 'plywood' },
    { id: 'plywood_marine', name: 'Marine Plywood', parent: 'plywood' },
    { id: 'solid_wood', name: 'Solid Wood', parent: null },
    { id: 'solid_meranti', name: 'Meranti Wood', parent: 'solid_wood' },
    { id: 'solid_teak', name: 'Teak Wood', parent: 'solid_wood' },
    { id: 'solid_oak', name: 'Oak Wood', parent: 'solid_wood' },
    { id: 'laminate', name: 'Laminates', parent: null },
    { id: 'veneer', name: 'Veneers', parent: null },
    { id: 'edge_band', name: 'Edge Banding', parent: null },
    { id: 'hardware', name: 'Hardware', parent: null },
    { id: 'hardware_hinges', name: 'Hinges', parent: 'hardware' },
    { id: 'hardware_handles', name: 'Handles', parent: 'hardware' },
    { id: 'hardware_channels', name: 'Drawer Channels', parent: 'hardware' },
    { id: 'hardware_screws', name: 'Screws & Fasteners', parent: 'hardware' },
    { id: 'paint', name: 'Paint & Polish', parent: null },
    { id: 'adhesive', name: 'Adhesives', parent: null },
    { id: 'glass', name: 'Glass', parent: null },
    { id: 'aluminum', name: 'Aluminum Profiles', parent: null },
    { id: 'electrical', name: 'Electrical & Lighting', parent: null },
    { id: 'consumables', name: 'Consumables', parent: null }
  ];
  
  // Quotation statuses
  const QUOTE_STATUSES = [
    { id: 'draft', name: 'Draft', color: '#6b7280', icon: '📝' },
    { id: 'sent', name: 'Sent', color: '#3b82f6', icon: '📤' },
    { id: 'viewed', name: 'Viewed', color: '#8b5cf6', icon: '👁️' },
    { id: 'negotiation', name: 'Negotiation', color: '#f59e0b', icon: '💬' },
    { id: 'approved', name: 'Approved', color: '#10b981', icon: '✅' },
    { id: 'rejected', name: 'Rejected', color: '#ef4444', icon: '❌' },
    { id: 'expired', name: 'Expired', color: '#6b7280', icon: '⏰' },
    { id: 'converted', name: 'Converted to Order', color: '#059669', icon: '🎯' }
  ];
  
  // Project statuses
  const PROJECT_STATUSES = [
    { id: 'planning', name: 'Planning', color: '#3b82f6' },
    { id: 'in_progress', name: 'In Progress', color: '#f59e0b' },
    { id: 'on_hold', name: 'On Hold', color: '#6b7280' },
    { id: 'completed', name: 'Completed', color: '#10b981' },
    { id: 'cancelled', name: 'Cancelled', color: '#ef4444' }
  ];
  
  /* ==========================================================================
     DEFAULT DATABASE STRUCTURE
     ========================================================================== */
  
  function createDefaultDB() {
    return {
      meta: {
        version: '2.0',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        app: 'Al Bowry Quotation Enterprise'
      },
      
      settings: {
        company: {
          name: 'AL BOWRY CARPENTRY L.L.C.SP',
          nameAr: 'البوري للنجارة ذ.م.م.ش.و.ش.و',
          tagline: 'Crafting Excellence Since 1989',
          address: 'Industrial Area 6, Sharjah, UAE',
          poBox: 'P.O. Box 12345',
          phone: '+971-6-5341234',
          mobile: '+971-50-1234567',
          email: 'info@albowry.com',
          website: 'www.albowry.com',
          trn: '100123456700003',
          logo: 'assets/abc-full-logo.png'
        },
        
        quotation: {
          prefix: 'ABC-Q',
          sequence: 1001,
          validityDays: 30,
          currency: 'AED',
          vatRate: 5,
          vatEnabled: true,
          defaultPaymentTerms: '70% advance with order, 30% on completion',
          defaultDeliveryTerms: '4-6 weeks from order confirmation',
          defaultWarranty: '1 year workmanship warranty'
        },
        
        calculations: {
          defaultWastage: 10,
          defaultMargin: 30,
          defaultOverhead: 15,
          labourRatePerHour: 35,
          cncRatePerHour: 45,
          installationRatePerHour: 40
        },
        
        security: {
          passwordHash: hashPassword('albowry123'),
          passwordChanged: false,
          twoFactorEnabled: false
        },
        
        firebase: {
          enabled: false,
          projectId: '',
          apiKey: '',
          lastSync: null
        },
        
        preferences: {
          theme: 'light',
          language: 'en',
          dateFormat: 'DD/MM/YYYY',
          timeFormat: '24h',
          itemsPerPage: 25
        }
      },
      
      // Master data
      materials: [],
      customers: [],
      suppliers: [],
      products: [],
      
      // Transactional data
      quotations: [],
      projects: [],
      salesOrders: [],
      invoices: [],
      payments: [],
      
      // Inventory
      warehouses: [
        {
          id: 'WH-MAIN',
          name: 'Main Warehouse',
          location: 'Industrial Area 6, Sharjah',
          manager: 'Warehouse Manager',
          capacity: '5000 sqm'
        }
      ],
      inventoryTransactions: [],
      
      // Production
      workOrders: [],
      jobCards: [],
      
      // System
      users: [
        {
          id: 'USR-001',
          name: 'Administrator',
          email: 'admin@albowry.com',
          role: 'Super Admin',
          status: 'Active'
        }
      ],
      auditLogs: [],
      notifications: []
    };
  }
  
  /* ==========================================================================
     UTILITY FUNCTIONS
     ========================================================================== */
  
  function generateId(prefix) {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `${prefix}-${timestamp}-${random}`.toUpperCase();
  }
  
  function hashPassword(password) {
    let hash = 0;
    const str = 'albowry::' + String(password || '');
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16).padStart(8, '0');
  }
  
  function formatCurrency(amount, currency = 'AED') {
    const curr = CURRENCIES[currency] || CURRENCIES.AED;
    return `${curr.symbol} ${parseFloat(amount || 0).toFixed(2)}`;
  }
  
  function formatDate(dateStr, format = 'DD/MM/YYYY') {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    
    if (format === 'DD/MM/YYYY') return `${day}/${month}/${year}`;
    if (format === 'MM/DD/YYYY') return `${month}/${day}/${year}`;
    if (format === 'YYYY-MM-DD') return `${year}-${month}-${day}`;
    return `${day}/${month}/${year}`;
  }
  
  function round2(value) {
    return Math.round((parseFloat(value) || 0) * 100) / 100;
  }
  
  /* ==========================================================================
     DATA PERSISTENCE
     ========================================================================== */
  
  let DB = null;
  
  function load() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      DB = data ? JSON.parse(data) : createDefaultDB();
      
      // Ensure all required fields exist
      if (!DB.materials) DB.materials = [];
      if (!DB.customers) DB.customers = [];
      if (!DB.suppliers) DB.suppliers = [];
      if (!DB.products) DB.products = [];
      if (!DB.quotations) DB.quotations = [];
      if (!DB.projects) DB.projects = [];
      if (!DB.salesOrders) DB.salesOrders = [];
      if (!DB.invoices) DB.invoices = [];
      if (!DB.payments) DB.payments = [];
      if (!DB.warehouses) DB.warehouses = [];
      if (!DB.inventoryTransactions) DB.inventoryTransactions = [];
      if (!DB.workOrders) DB.workOrders = [];
      if (!DB.jobCards) DB.jobCards = [];
      if (!DB.users) DB.users = [];
      if (!DB.auditLogs) DB.auditLogs = [];
      if (!DB.notifications) DB.notifications = [];
      
    } catch (error) {
      console.error('Load error:', error);
      DB = createDefaultDB();
    }
    
    return DB;
  }
  
  function save() {
    DB.meta.updatedAt = new Date().toISOString();
    
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DB));
    } catch (error) {
      console.error('Save error:', error);
      if (window.UI) UI.toast('Error saving data. Storage might be full.', 'error');
    }
    
    // Firebase sync
    if (DB.settings.firebase.enabled) {
      syncToFirebase();
    }
    
    // Parent sync (for suite integration)
    if (window.parent && window.parent.syncToCloud) {
      window.parent.syncToCloud('quotation');
    }
  }
  
  /* ==========================================================================
     FIREBASE SYNC
     ========================================================================== */
  
  function syncToFirebase() {
    if (!window.firebase || !DB.settings.firebase.enabled) return;
    
    try {
      const firestore = window.firebase.firestore();
      
      firestore
        .collection(FIREBASE_COLLECTION)
        .doc(FIREBASE_DOCUMENT)
        .set({
          ...DB,
          lastSynced: new Date().toISOString()
        }, { merge: true })
        .then(() => {
          console.log('✓ Synced to Firebase');
          DB.settings.firebase.lastSync = new Date().toISOString();
        })
        .catch(error => {
          console.error('Firebase sync error:', error);
        });
        
    } catch (error) {
      console.error('Firebase not available:', error);
    }
  }
  
  function loadFromFirebase(callback) {
    if (!window.firebase || !DB.settings.firebase.enabled) {
      if (callback) callback();
      return;
    }
    
    try {
      const firestore = window.firebase.firestore();
      
      firestore
        .collection(FIREBASE_COLLECTION)
        .doc(FIREBASE_DOCUMENT)
        .get()
        .then(doc => {
          if (doc.exists) {
            const cloudData = doc.data();
            // Merge cloud data (cloud wins for conflicts)
            Object.assign(DB, cloudData);
            save();
            console.log('✓ Loaded from Firebase');
          }
          if (callback) callback();
        })
        .catch(error => {
          console.error('Firebase load error:', error);
          if (callback) callback();
        });
        
    } catch (error) {
      console.error('Firebase not available:', error);
      if (callback) callback();
    }
  }
  
  function configureFirebase(apiKey, projectId, callback) {
    if (!window.firebase) {
      if (window.UI) UI.toast('Firebase SDK not loaded', 'error');
      if (callback) callback(false);
      return;
    }
    
    try {
      const config = {
        apiKey: apiKey,
        authDomain: `${projectId}.firebaseapp.com`,
        projectId: projectId,
        storageBucket: `${projectId}.appspot.com`
      };
      
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(config);
      }
      
      window.firebase.auth().signInAnonymously()
        .then(() => {
          DB.settings.firebase.enabled = true;
          DB.settings.firebase.apiKey = apiKey;
          DB.settings.firebase.projectId = projectId;
          save();
          
          loadFromFirebase(() => {
            if (window.UI) UI.toast('Firebase connected successfully!', 'success');
            if (callback) callback(true);
          });
        })
        .catch(error => {
          console.error('Firebase auth error:', error);
          if (window.UI) UI.toast('Firebase authentication failed', 'error');
          if (callback) callback(false);
        });
        
    } catch (error) {
      console.error('Firebase configuration error:', error);
      if (window.UI) UI.toast('Firebase configuration failed', 'error');
      if (callback) callback(false);
    }
  }
  
  /* ==========================================================================
     AUTHENTICATION
     ========================================================================== */
  
  function checkPassword(password) {
    return hashPassword(password) === DB.settings.security.passwordHash;
  }
  
  function setPassword(newPassword) {
    DB.settings.security.passwordHash = hashPassword(newPassword);
    DB.settings.security.passwordChanged = true;
    save();
  }
  
  function isDefaultPassword() {
    return !DB.settings.security.passwordChanged;
  }
  
  /* ==========================================================================
     MATERIALS MANAGEMENT
     ========================================================================== */
  
  function addMaterial(material) {
    material.id = material.id || generateId('MAT');
    material.createdAt = new Date().toISOString();
    material.updatedAt = new Date().toISOString();
    DB.materials.push(material);
    addAuditLog('MATERIAL_ADDED', `Material ${material.name} added`);
    save();
    return material;
  }
  
  function updateMaterial(id, updates) {
    const index = DB.materials.findIndex(m => m.id === id);
    if (index >= 0) {
      DB.materials[index] = { ...DB.materials[index], ...updates, updatedAt: new Date().toISOString() };
      addAuditLog('MATERIAL_UPDATED', `Material ${id} updated`);
      save();
    }
  }
  
  function deleteMaterial(id) {
    DB.materials = DB.materials.filter(m => m.id !== id);
    addAuditLog('MATERIAL_DELETED', `Material ${id} deleted`);
    save();
  }
  
  function getMaterial(id) {
    return DB.materials.find(m => m.id === id);
  }
  
  function getAllMaterials() {
    return DB.materials;
  }
  
  /* ==========================================================================
     CUSTOMERS MANAGEMENT
     ========================================================================== */
  
  function addCustomer(customer) {
    customer.id = customer.id || generateId('CUS');
    customer.createdAt = new Date().toISOString();
    customer.updatedAt = new Date().toISOString();
    customer.totalQuotations = 0;
    customer.totalOrders = 0;
    customer.totalRevenue = 0;
    DB.customers.push(customer);
    addAuditLog('CUSTOMER_ADDED', `Customer ${customer.name} added`);
    save();
    return customer;
  }
  
  function updateCustomer(id, updates) {
    const index = DB.customers.findIndex(c => c.id === id);
    if (index >= 0) {
      DB.customers[index] = { ...DB.customers[index], ...updates, updatedAt: new Date().toISOString() };
      save();
    }
  }
  
  function deleteCustomer(id) {
    DB.customers = DB.customers.filter(c => c.id !== id);
    addAuditLog('CUSTOMER_DELETED', `Customer ${id} deleted`);
    save();
  }
  
  function getCustomer(id) {
    return DB.customers.find(c => c.id === id);
  }
  
  function getAllCustomers() {
    return DB.customers;
  }
  
  /* ==========================================================================
     QUOTATIONS MANAGEMENT
     ========================================================================== */
  
  function generateQuotationNumber() {
    const prefix = DB.settings.quotation.prefix;
    const year = new Date().getFullYear();
    const seq = String(DB.settings.quotation.sequence).padStart(4, '0');
    DB.settings.quotation.sequence++;
    save();
    return `${prefix}-${year}-${seq}`;
  }
  
  function addQuotation(quotation) {
    quotation.id = quotation.id || generateId('QUO');
    quotation.number = quotation.number || generateQuotationNumber();
    quotation.createdAt = new Date().toISOString();
    quotation.updatedAt = new Date().toISOString();
    quotation.status = quotation.status || 'draft';
    quotation.validUntil = quotation.validUntil || 
      new Date(Date.now() + DB.settings.quotation.validityDays * 24 * 60 * 60 * 1000).toISOString();
    
    // Calculate totals
    quotation.totals = calculateQuotationTotals(quotation);
    
    DB.quotations.push(quotation);
    
    // Update customer stats
    if (quotation.customerId) {
      const customer = getCustomer(quotation.customerId);
      if (customer) {
        customer.totalQuotations = (customer.totalQuotations || 0) + 1;
        updateCustomer(customer.id, customer);
      }
    }
    
    addAuditLog('QUOTATION_ADDED', `Quotation ${quotation.number} created`);
    save();
    return quotation;
  }
  
  function updateQuotation(id, updates) {
    const index = DB.quotations.findIndex(q => q.id === id);
    if (index >= 0) {
      DB.quotations[index] = { ...DB.quotations[index], ...updates, updatedAt: new Date().toISOString() };
      
      // Recalculate totals if items changed
      if (updates.items) {
        DB.quotations[index].totals = calculateQuotationTotals(DB.quotations[index]);
      }
      
      addAuditLog('QUOTATION_UPDATED', `Quotation ${id} updated`);
      save();
    }
  }
  
  function deleteQuotation(id) {
    const quotation = DB.quotations.find(q => q.id === id);
    DB.quotations = DB.quotations.filter(q => q.id !== id);
    addAuditLog('QUOTATION_DELETED', `Quotation ${quotation?.number || id} deleted`);
    save();
  }
  
  function getQuotation(id) {
    return DB.quotations.find(q => q.id === id);
  }
  
  function getAllQuotations() {
    return DB.quotations;
  }
  
  function calculateQuotationTotals(quotation) {
    const items = quotation.items || [];
    
    let subtotal = 0;
    let totalCost = 0;
    
    items.forEach(item => {
      const lineAmount = round2((item.quantity || 0) * (item.unitPrice || 0));
      const lineCost = round2((item.quantity || 0) * (item.unitCost || 0));
      subtotal += lineAmount;
      totalCost += lineCost;
    });
    
    const discount = round2(subtotal * ((quotation.discountPercent || 0) / 100));
    const afterDiscount = round2(subtotal - discount);
    
    const vat = DB.settings.quotation.vatEnabled ? 
      round2(afterDiscount * (DB.settings.quotation.vatRate / 100)) : 0;
    
    const grandTotal = round2(afterDiscount + vat);
    const profit = round2(grandTotal - totalCost);
    const margin = grandTotal > 0 ? round2((profit / grandTotal) * 100) : 0;
    
    return {
      subtotal,
      discount,
      afterDiscount,
      vat,
      grandTotal,
      totalCost,
      profit,
      margin
    };
  }
  
  /* ==========================================================================
     AUDIT LOG
     ========================================================================== */
  
  function addAuditLog(action, description) {
    DB.auditLogs.push({
      id: generateId('LOG'),
      action,
      description,
      timestamp: new Date().toISOString(),
      user: 'System'
    });
    
    // Keep only last 1000 logs
    if (DB.auditLogs.length > 1000) {
      DB.auditLogs = DB.auditLogs.slice(-1000);
    }
  }
  
  function getAuditLogs() {
    return DB.auditLogs;
  }
  
  /* ==========================================================================
     PUBLIC API
     ========================================================================== */
  
  // Initialize
  load();
  
  return {
    // Core
    get: () => DB,
    save,
    loadFromFirebase,
    configureFirebase,
    
    // Auth
    checkPassword,
    setPassword,
    isDefaultPassword,
    
    // Materials
    addMaterial,
    updateMaterial,
    deleteMaterial,
    getMaterial,
    getAllMaterials,
    
    // Customers
    addCustomer,
    updateCustomer,
    deleteCustomer,
    getCustomer,
    getAllCustomers,
    
    // Quotations
    addQuotation,
    updateQuotation,
    deleteQuotation,
    getQuotation,
    getAllQuotations,
    calculateQuotationTotals,
    
    // Utilities
    formatCurrency,
    formatDate,
    generateId,
    
    // Constants
    CURRENCIES,
    UNITS,
    MATERIAL_CATEGORIES,
    QUOTE_STATUSES,
    PROJECT_STATUSES,
    
    // Audit
    getAuditLogs
  };
  
})();
