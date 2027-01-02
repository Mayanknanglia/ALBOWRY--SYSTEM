/* ==========================================================================
   AL BOWRY — SMART QUOTATION APP
   data.js — storage, master data (raw materials + product templates)
   ========================================================================== */
window.DB = (function () {
  'use strict';

  /* suite (ALBOWRY--SYSTEM-main) ke saath same key — parent shell isi key ko
     Firestore albowry_suite/quotation me sync karta hai */
  var KEY = 'albowry_quote_db_v1';
  var OLD_KEY = 'albowry_qcalc_v1';        // is app ka purana key (auto migrate)
  var LEGACY_HINT = 'albowry_quotation_db_v2';

  /* ------------------------------------------------------------------ */
  /* helpers                                                             */
  /* ------------------------------------------------------------------ */
  function uid(p) {
    return (p || 'ID') + '-' + Date.now().toString(36).toUpperCase() +
      '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function num(v, d) { var n = parseFloat(v); return isNaN(n) ? (d === undefined ? 0 : d) : n; }
  function money(v) {
    var n = num(v, 0);
    return n.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function today() { return new Date().toISOString().slice(0, 10); }
  function addDays(dateStr, days) {
    var d = new Date(dateStr + 'T00:00:00');
    d.setDate(d.getDate() + Number(days || 0));
    return d.toISOString().slice(0, 10);
  }
  function dmy(s) {
    if (!s) return '';
    var p = String(s).slice(0, 10).split('-');
    if (p.length !== 3) return s;
    return p[2] + '/' + p[1] + '/' + p[0];
  }

  /* ------------------------------------------------------------------ */
  /* material kinds — how a material is bought & consumed                */
  /* ------------------------------------------------------------------ */
  var MATERIAL_KINDS = [
    { id: 'sheet',  name: 'Sheet / Board (per sheet)', unit: 'sheet' },
    { id: 'area',   name: 'Area rate (per sq.ft / sq.m)', unit: 'sqft' },
    { id: 'length', name: 'Length rate (per l.m / ft)', unit: 'lm' },
    { id: 'piece',  name: 'Per piece (Nos)', unit: 'nos' },
    { id: 'liquid', name: 'Weight / Volume (kg, ltr)', unit: 'kg' }
  ];

  var CATEGORIES = [
    'Plywood & Boards', 'MDF / Chipboard', 'Laminates & Veneer', 'Solid Wood',
    'Edge Banding', 'Hardware & Fittings', 'Adhesive & Chemicals', 'Paint & Polish',
    'Glass & Mirror', 'Aluminium & Metal', 'Consumables', 'Other'
  ];

  /* ------------------------------------------------------------------ */
  /* DEFAULT SETTINGS                                                    */
  /* ------------------------------------------------------------------ */
  function defaultSettings() {
    return {
      company: {
        name: 'AL BOWRY CARPENTRY L.L.C.SP',
        tagline: 'Crafting Excellence Since 1989',
        address: 'Industrial Area 6, Sharjah — United Arab Emirates',
        phone: '+971 6 534 1234',
        mobile: '+971 50 123 4567',
        email: 'info@albowry.com',
        altEmail: 'albowry1989@gmail.com',
        website: 'www.albowry.com',
        trn: '100123456700003',
        logo: 'assets/logo.png'
      },
      quoting: {
        currency: 'AED',
        preparedBy: '',
        prefix: 'ABC-Q',
        nextNo: 1,
        validityDays: 15,
        vat: 5,
        margin: 20,          // default profit on cost %
        overhead: 0,         // % on subtotal
        roundOff: true,
        docStyle: 'letterhead',     // letterhead | classic | modern | minimal | bold
        wmAuto: true,               // status ke hisaab se watermark (Draft -> DRAFT)
        wmSize: 20,                 // watermark size (1 unit = 2mm text height)
        wmOpacity: 9,               // %
        wmAngle: -30,               // degrees
        wmColor: '#0B2545',
        showMaterialOnPrint: false, // client ko raw material description dikhayein?
        showLogo: true,
        showTerms: true,
        paymentTerms: '50% advance with order, 50% before delivery.',
        delivery: 'Ex-works Sharjah. Delivery within 15–20 working days from approval of drawing.',
        terms: '1. Prices are valid for the validity period mentioned above.\n2. Any change in size, design or material after approval will be charged extra.\n3. 5% VAT as applicable is shown separately.\n4. Site access and power supply to be provided by the client.\n5. Orders once confirmed cannot be cancelled.'
      },
      sizeUnit: 'mm'
    };
  }

  /* ------------------------------------------------------------------ */
  /* SEED RAW MATERIALS (sample UAE rates — apni rates se replace karein)*/
  /* ------------------------------------------------------------------ */
  function seedMaterials() {
    var m = function (o) {
      return {
        id: uid('MAT'), code: o.code || '', name: o.name, category: o.category,
        kind: o.kind, rate: o.rate, wastage: o.wastage,
        sheetL: o.sheetL || 0, sheetW: o.sheetW || 0,
        unit: o.unit || '', supplier: o.supplier || '', notes: o.notes || ''
      };
    };
    return [
      /* ---- Sheets ---- */
      m({ code: 'PLY18', name: 'Commercial Plywood 18mm (8×4 ft)', category: 'Plywood & Boards', kind: 'sheet', rate: 95, wastage: 8, sheetL: 2440, sheetW: 1220, unit: 'sheet' }),
      m({ code: 'PLY12', name: 'Commercial Plywood 12mm (8×4 ft)', category: 'Plywood & Boards', kind: 'sheet', rate: 72, wastage: 8, sheetL: 2440, sheetW: 1220, unit: 'sheet' }),
      m({ code: 'PLY06', name: 'Commercial Plywood 6mm (8×4 ft)', category: 'Plywood & Boards', kind: 'sheet', rate: 48, wastage: 8, sheetL: 2440, sheetW: 1220, unit: 'sheet' }),
      m({ code: 'MPLY18', name: 'Marine Plywood 18mm (8×4 ft)', category: 'Plywood & Boards', kind: 'sheet', rate: 168, wastage: 8, sheetL: 2440, sheetW: 1220, unit: 'sheet' }),
      m({ code: 'BLK19', name: 'Blockboard 19mm (8×4 ft)', category: 'Plywood & Boards', kind: 'sheet', rate: 118, wastage: 8, sheetL: 2440, sheetW: 1220, unit: 'sheet' }),
      m({ code: 'MDF18', name: 'MDF Board 18mm (8×4 ft)', category: 'MDF / Chipboard', kind: 'sheet', rate: 78, wastage: 8, sheetL: 2440, sheetW: 1220, unit: 'sheet' }),
      m({ code: 'MDF12', name: 'MDF Board 12mm (8×4 ft)', category: 'MDF / Chipboard', kind: 'sheet', rate: 62, wastage: 8, sheetL: 2440, sheetW: 1220, unit: 'sheet' }),
      m({ code: 'MFC18', name: 'Melamine Faced Chipboard 18mm', category: 'MDF / Chipboard', kind: 'sheet', rate: 88, wastage: 8, sheetL: 2440, sheetW: 1220, unit: 'sheet' }),
      m({ code: 'HPL4', name: 'HPL Compact Sheet 4mm', category: 'Laminates & Veneer', kind: 'sheet', rate: 210, wastage: 10, sheetL: 2440, sheetW: 1220, unit: 'sheet' }),

      /* ---- Area rate ---- */
      m({ code: 'LAM1', name: 'Laminate 1mm (per sq.ft)', category: 'Laminates & Veneer', kind: 'area', rate: 5.5, wastage: 12, unit: 'sqft' }),
      m({ code: 'LAM08', name: 'Laminate 0.8mm (per sq.ft)', category: 'Laminates & Veneer', kind: 'area', rate: 4.2, wastage: 12, unit: 'sqft' }),
      m({ code: 'VEN', name: 'Natural Veneer (per sq.ft)', category: 'Laminates & Veneer', kind: 'area', rate: 12, wastage: 15, unit: 'sqft' }),
      m({ code: 'GL6', name: 'Glass 6mm (per sq.ft)', category: 'Glass & Mirror', kind: 'area', rate: 14, wastage: 5, unit: 'sqft' }),
      m({ code: 'MIR5', name: 'Mirror 5mm (per sq.ft)', category: 'Glass & Mirror', kind: 'area', rate: 12, wastage: 5, unit: 'sqft' }),
      m({ code: 'POL', name: 'Polish / PU Lacquer (per sq.ft)', category: 'Paint & Polish', kind: 'area', rate: 7, wastage: 6, unit: 'sqft' }),
      m({ code: 'PNT', name: 'Spray Paint / Duco (per sq.ft)', category: 'Paint & Polish', kind: 'area', rate: 6.5, wastage: 6, unit: 'sqft' }),

      /* ---- Length rate ---- */
      m({ code: 'PVC22', name: 'PVC Edge Band 22mm (per l.m)', category: 'Edge Banding', kind: 'length', rate: 1.2, wastage: 12, unit: 'lm' }),
      m({ code: 'ABS2', name: 'ABS Edge Band 2mm (per l.m)', category: 'Edge Banding', kind: 'length', rate: 2.8, wastage: 12, unit: 'lm' }),
      m({ code: 'WOOD25', name: 'Solid Wood Beading 25mm (per l.m)', category: 'Solid Wood', kind: 'length', rate: 4.5, wastage: 8, unit: 'lm' }),
      m({ code: 'MERAN', name: 'Meranti Wood 2"×2" (per l.m)', category: 'Solid Wood', kind: 'length', rate: 16, wastage: 8, unit: 'lm' }),
      m({ code: 'TEAK', name: 'Teak Wood 2"×2" (per l.m)', category: 'Solid Wood', kind: 'length', rate: 42, wastage: 10, unit: 'lm' }),
      m({ code: 'ALU', name: 'Aluminium Profile (per l.m)', category: 'Aluminium & Metal', kind: 'length', rate: 18, wastage: 5, unit: 'lm' }),

      /* ---- Per piece ---- */
      m({ code: 'HIN', name: 'Concealed Hinge — Soft Close', category: 'Hardware & Fittings', kind: 'piece', rate: 7.5, wastage: 0, unit: 'nos' }),
      m({ code: 'HINHYD', name: 'Hydraulic Hinge 35mm', category: 'Hardware & Fittings', kind: 'piece', rate: 9, wastage: 0, unit: 'nos' }),
      m({ code: 'CH450', name: 'Drawer Channel 450mm — Soft Close', category: 'Hardware & Fittings', kind: 'piece', rate: 22, wastage: 0, unit: 'nos' }),
      m({ code: 'CH500', name: 'Telescopic Channel 500mm', category: 'Hardware & Fittings', kind: 'piece', rate: 28, wastage: 0, unit: 'nos' }),
      m({ code: 'HND128', name: 'Cabinet Handle 128mm', category: 'Hardware & Fittings', kind: 'piece', rate: 9, wastage: 0, unit: 'nos' }),
      m({ code: 'KNOB', name: 'Cabinet Knob', category: 'Hardware & Fittings', kind: 'piece', rate: 4, wastage: 0, unit: 'nos' }),
      m({ code: 'LOCK', name: 'Door Lock Set', category: 'Hardware & Fittings', kind: 'piece', rate: 38, wastage: 0, unit: 'nos' }),
      m({ code: 'LEG', name: 'Adjustable Cabinet Leg', category: 'Hardware & Fittings', kind: 'piece', rate: 3.5, wastage: 0, unit: 'nos' }),
      m({ code: 'DOW', name: 'Wooden Dowel / Biscuit', category: 'Hardware & Fittings', kind: 'piece', rate: 0.35, wastage: 5, unit: 'nos' }),
      m({ code: 'SCR', name: 'Screws & Fasteners (per box)', category: 'Hardware & Fittings', kind: 'piece', rate: 12, wastage: 0, unit: 'box' }),

      /* ---- Liquid / weight ---- */
      m({ code: 'GLUE', name: 'Wood Adhesive (per kg)', category: 'Adhesive & Chemicals', kind: 'liquid', rate: 14, wastage: 5, unit: 'kg' }),
      m({ code: 'CONT', name: 'Contact Adhesive (per ltr)', category: 'Adhesive & Chemicals', kind: 'liquid', rate: 22, wastage: 5, unit: 'ltr' }),
      m({ code: 'THIN', name: 'Thinner (per ltr)', category: 'Adhesive & Chemicals', kind: 'liquid', rate: 9, wastage: 5, unit: 'ltr' }),
      m({ code: 'SAND', name: 'Sanding Paper (per pc)', category: 'Consumables', kind: 'piece', rate: 2.5, wastage: 10, unit: 'nos' })
    ];
  }

  /* ------------------------------------------------------------------ */
  /* SEED PRODUCT TEMPLATES (recipes)                                    */
  /* basis: area | perimeter | length | nos | fixed                     */
  /* factor = multiplier per one finished piece                          */
  /* ------------------------------------------------------------------ */
  function seedRecipes(mats) {
    var byCode = {};
    mats.forEach(function (x) { byCode[x.code] = x.id; });
    var L = function (code, basis, factor, wastage) {
      return {
        materialId: byCode[code] || '',
        basis: basis,
        factor: factor,
        wastage: (wastage === undefined ? '' : wastage)
      };
    };
    return [
      {
        id: uid('TPL'), name: 'Door — Panel / Flush (single shutter)',
        category: 'Doors', sizeBasis: 'area', labourBasis: 'sqft', labourRate: 22,
        lines: [
          L('PLY18', 'area', 1),           /* core board */
          L('LAM1', 'area', 2),            /* both faces */
          L('PVC22', 'perimeter', 1),      /* edge banding */
          L('HINHYD', 'nos', 3),           /* 3 hinges per door */
          L('HND128', 'nos', 1),
          L('LOCK', 'nos', 1),
          L('GLUE', 'fixed', 0.15)         /* 0.15 kg per door */
        ],
        notes: 'Shutter only. Frame / chowkhat alag se quote karein.'
      },
      {
        id: uid('TPL'), name: 'Wardrobe — 2 Door (carcass + shutters)',
        category: 'Wardrobes', sizeBasis: 'area', labourBasis: 'sqft', labourRate: 28,
        lines: [
          L('PLY18', 'area', 2.4),
          L('MDF12', 'area', 0.35),
          L('LAM1', 'area', 2.8),
          L('PVC22', 'perimeter', 4),
          L('HIN', 'nos', 6),
          L('HND128', 'nos', 2),
          L('CH450', 'nos', 2),
          L('LEG', 'nos', 4),
          L('GLUE', 'fixed', 0.4),
          L('SCR', 'fixed', 0.12)
        ],
        notes: 'Standard depth 600mm. Thickness/size badalne par factor adjust karein.'
      },
      {
        id: uid('TPL'), name: 'Kitchen Base Cabinet (per running length)',
        category: 'Kitchen', sizeBasis: 'length', labourBasis: 'lm', labourRate: 165,
        lines: [
          L('PLY18', 'area', 2.2),
          L('LAM1', 'area', 2.6),
          L('PVC22', 'length', 3),
          L('HIN', 'nos', 4),
          L('CH450', 'nos', 2),
          L('HND128', 'nos', 2),
          L('LEG', 'nos', 4)
        ],
        notes: 'Width 600mm, height 850mm assumed. size me length × 600 dalein.'
      },
      {
        id: uid('TPL'), name: 'TV Unit / Feature Wall Panel',
        category: 'Living', sizeBasis: 'area', labourBasis: 'sqft', labourRate: 26,
        lines: [
          L('PLY18', 'area', 1.4),
          L('VEN', 'area', 1.2),
          L('PVC22', 'perimeter', 2),
          L('SCR', 'fixed', 0.2),
          L('GLUE', 'fixed', 0.2)
        ],
        notes: 'Veneer finish. Laminate chahiye to material badal dein.'
      },
      {
        id: uid('TPL'), name: 'Bed — King Size 1800 × 2000 (with storage)',
        category: 'Bedroom', sizeBasis: 'area', labourBasis: 'sqft', labourRate: 30,
        lines: [
          L('PLY18', 'area', 2.6),
          L('MERAN', 'perimeter', 3),
          L('LAM1', 'area', 2.2),
          L('CH500', 'nos', 2),
          L('LEG', 'nos', 6),
          L('GLUE', 'fixed', 0.6)
        ],
        notes: 'Storage bed with hydraulic-less drawers.'
      }
    ];
  }

  /* ------------------------------------------------------------------ */
  /* DATABASE                                                            */
  /* ------------------------------------------------------------------ */
  var db = null;

  function blank() {
    var mats = seedMaterials();
    return {
      meta: { version: 1, createdAt: new Date().toISOString(), app: 'Al Bowry Smart Quotation' },
      settings: defaultSettings(),
      materials: mats,
      recipes: seedRecipes(mats),
      quotes: [],
      customers: []
    };
  }

  /* ---------- legacy (purane suite quotation app) se migrate ---------- */
  function kindFromUnit(u) {
    u = String(u || '').toLowerCase();
    if (u === 'sheet') return 'sheet';
    if (u === 'sqm' || u === 'sqft' || u === 'sq.m' || u === 'sq.ft' || u === 'm2' || u === 'ft2'
        || u === 'sq mt' || u === 'sq ft') return 'area';
    if (u === 'lfm' || u === 'lft' || u === 'lm' || u === 'l.m' || u === 'l.m.' || u === 'rmt'
        || u === 'ft' || u === 'feet' || u === 'm' || u === 'mtr' || u === 'meter' || u === 'running') return 'length';
    if (u === 'kg' || u === 'ltr' || u === 'cum') return 'liquid';
    if (u === 'nos' || u === 'set' || u === 'lot' || u === 'ls' || u === 'day' || u === 'hour') return 'piece';
    return 'area';
  }
  function isLegacy(o) {
    if (!o || typeof o !== 'object') return false;
    var hasOldQuotes = Array.isArray(o.quotations) || Array.isArray(o.items) || Array.isArray(o.clients);
    var hasNewQuotes = Array.isArray(o.quotes);
    return hasOldQuotes && !hasNewQuotes;
  }
  function migrateLegacy(o) {
    var b = blank();
    b.legacy = o;                                  // purana data safe rahe
    b.quotes = [];
    if (o.meta && o.meta.createdAt) b.meta.createdAt = o.meta.createdAt;
    /* settings/company */
    var oc = (o.settings && o.settings.company) || {};
    ['name', 'tagline', 'address', 'phone', 'mobile', 'email', 'website', 'trn'].forEach(function (k) {
      if (oc[k]) b.settings.company[k] = oc[k];
    });
    var oq = (o.settings && o.settings.quotation) || {};
    if (oq.currency) b.settings.quoting.currency = oq.currency;
    if (oq.vat !== undefined) b.settings.quoting.vat = num(oq.vat, 5);
    if (oq.validityDays) b.settings.quoting.validityDays = num(oq.validityDays, 15);
    /* materials */
    if (Array.isArray(o.materials) && o.materials.length) {
      b.materials = o.materials.map(function (m) {
        return {
          id: m.id || uid('MAT'), code: m.code || '', name: m.name || 'Material',
          category: m.category || 'Other', kind: kindFromUnit(m.unit),
          rate: num(m.rate), wastage: num(m.wastage, 8),
          sheetL: num(m.length) || 0, sheetW: num(m.width) || 0,
          unit: m.unit || '', supplier: m.supplier || '', notes: m.notes || ''
        };
      });
    }
    /* customers / clients (khaali array ko sach maan kar clients skip na karein) */
    var cl = (Array.isArray(o.customers) && o.customers.length) ? o.customers
           : (Array.isArray(o.clients) && o.clients.length) ? o.clients
           : (Array.isArray(o.customers) ? o.customers : []);
    b.customers = cl.map(function (c) {
      return {
        id: c.id || uid('CUS'), name: c.name || '', company: c.company || '',
        phone: c.phone || c.mobile || '', email: c.email || '',
        trn: c.trn || '', address: c.address || '', project: ''
      };
    });
    /* purani app ki quotations bhi le aayein (suite me replace karne par
       customer ko kuch khali na dikhe) — item -> lumpsum line ban jate hain */
    if (Array.isArray(o.quotations) && o.quotations.length) {
      b.quotes = o.quotations.map(function (q) {
        q = q || {};
        var cmap = {};
        cl.forEach(function (c) { if (c && c.id) cmap[c.id] = c; });
        var src = cmap[q.customerId] || (q.customer && typeof q.customer === 'object' ? q.customer : null) || {};
        var cust = {
          name: src.name || q.customerName || (typeof q.customer === 'string' ? q.customer : '') || 'Customer',
          company: src.company || q.company || '', attn: src.contactPerson || src.attn || '',
          phone: src.phone || src.mobile || '', email: src.email || '',
          trn: src.trn || '', address: src.address || '',
          project: q.projectName || q.project || src.project || ''
        };
        var items = Array.isArray(q.items) ? q.items : [];
        var lines = items.map(function (it, i) {
          it = it || {};
          var qty = num(it.quantity, num(it.qty, 1)) || 1;
          var up = num(it.unitPrice, num(it.rate, 0));
          var amt = it.amount !== undefined ? num(it.amount) : qty * up;
          return {
            id: uid('L'), desc: it.description || it.name || ('Item ' + (i + 1)),
            mode: 'lumpsum', templateId: '', materialId: '', basis: 'nos', factor: '',
            wastage: '', materials: [], L: '', W: '', unit: 'mm', qty: qty,
            labourBasis: '', labourRate: '', margin: '', extra: '',
            amount: amt ? amt : (qty * up), disc: num(it.discountPercent, 0) || '',
            rateOverride: up && !amt ? up : '', amountOverride: '',
            _old: { unitPrice: up, unit: it.unit || '', quantity: qty }
          };
        });
        var stt = String(q.status || 'draft').toLowerCase();
        var statusMap = { draft: 'Draft', sent: 'Sent', approved: 'Approved', rejected: 'Rejected', expired: 'Rejected', cancelled: 'Rejected' };
        var dt = (q.date || q.createdAt || new Date().toISOString()).toString().slice(0, 10);
        var vt = (q.validUntil || q.validTill || '').toString().slice(0, 10) || addDays(dt, num(b.settings.quoting.validityDays, 15));
        return {
          id: q.id || uid('Q'), no: q.number || q.no || 'OLD-' + (q.id || ''),
          date: dt, validTill: vt, status: statusMap[stt] || 'Draft',
          customer: cust, lines: lines,
          transport: '', discount: num(q.discountPercent, 0) || '', discountType: '%',
          overhead: '', vat: '', roundOff: true,
          notes: q.notes || '', preparedBy: q.preparedBy || q.salesman || '', ref: q.poNumber || q.ref || '',
          terms: q.terms || b.settings.quoting.terms,
          paymentTerms: q.paymentTerms || b.settings.quoting.paymentTerms,
          delivery: q.delivery || b.settings.quoting.delivery,
          currency: q.currency || b.settings.quoting.currency,
          createdAt: q.createdAt || new Date().toISOString(),
          docStyle: b.settings.quoting.docStyle || 'letterhead',
          showMaterial: false, showLogo: true, showTerms: true, showPayment: true, showDelivery: true,
          wmAuto: true, wmText: '', wmCustom: '',
          wmSize: b.settings.quoting.wmSize || 20,
          wmOpacity: (b.settings.quoting.wmOpacity === undefined ? 9 : b.settings.quoting.wmOpacity),
          wmAngle: (b.settings.quoting.wmAngle === undefined ? -30 : b.settings.quoting.wmAngle),
          wmColor: b.settings.quoting.wmColor || '#0B2545',
          _migratedFrom: 'suite-quotation'
        };
      });
    }

    return b;
  }

  function load() {
    try {
      /* is app ka purana key ho to copy kar lein */
      if (!localStorage.getItem(KEY) && localStorage.getItem(OLD_KEY)) {
        localStorage.setItem(KEY, localStorage.getItem(OLD_KEY));
      }
      var raw = localStorage.getItem(KEY);
      if (!raw) { db = blank(); save(); return db; }
      db = JSON.parse(raw);

      /* purana suite quotation data mila -> migrate */
      if (isLegacy(db)) {
        var migrated = migrateLegacy(db);
        db = migrated;
        save();
        setTimeout(function () {
          if (window.App && App.toast) {
            App.toast('Purana quotation data mila — materials & customers import ho gaye ✔', 'ok');
          }
        }, 900);
        return db;
      }

      var b = blank();
      // forward-compatible merge
      db.settings = Object.assign({}, b.settings, db.settings || {});
      db.settings.company = Object.assign({}, b.settings.company, (db.settings || {}).company || {});
      db.settings.quoting = Object.assign({}, b.settings.quoting, (db.settings || {}).quoting || {});
      db.materials = db.materials || [];
      db.recipes = db.recipes || [];
      db.quotes = db.quotes || [];
      db.customers = db.customers || [];
      return db;
    } catch (e) {
      console.warn('DB load failed, resetting', e);
      db = blank(); save(); return db;
    }
  }

  function save() {
    try {
      if (db && db.meta) db.meta.updatedAt = new Date().toISOString();
      localStorage.setItem(KEY, JSON.stringify(db));
      if (window.SuiteSync && window.SuiteSync.schedulePush) window.SuiteSync.schedulePush();
      return true;
    }
    catch (e) {
      console.error('save failed', e);
      if (window.__storageWarned !== true) {
        window.__storageWarned = true;
        setTimeout(function () {
          if (window.App && App.toast) App.toast('Note: is preview me browser storage band hai, is liye save nahi hoga. App ko asli browser (ya GitHub Pages link) me kholein.', 'err');
        }, 800);
      }
      return false;
    }
  }

  function get() { return db || load(); }

  function resetAll() { db = blank(); save(); }

  /* cloud se naya data aaya -> memory me reload */
  function reload() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) { db = blank(); return db; }
      db = JSON.parse(raw);
      if (isLegacy(db)) { db = migrateLegacy(db); save(); return db; }
      var b = blank();
      db.settings = Object.assign({}, b.settings, db.settings || {});
      db.settings.company = Object.assign({}, b.settings.company, (db.settings || {}).company || {});
      db.settings.quoting = Object.assign({}, b.settings.quoting, (db.settings || {}).quoting || {});
      db.materials = db.materials || []; db.recipes = db.recipes || [];
      db.quotes = db.quotes || []; db.customers = db.customers || [];
      return db;
    } catch (e) { return get(); }
  }

  /* materials CRUD */
  function material(id) { return get().materials.filter(function (x) { return x.id === id; })[0] || null; }
  function saveMaterial(obj) {
    var d = get();
    if (!obj.id) { obj.id = uid('MAT'); d.materials.unshift(obj); }
    else {
      for (var i = 0; i < d.materials.length; i++) if (d.materials[i].id === obj.id) { d.materials[i] = obj; break; }
    }
    save(); return obj;
  }
  function deleteMaterial(id) {
    var d = get();
    d.materials = d.materials.filter(function (x) { return x.id !== id; });
    save();
  }

  /* recipes CRUD */
  function recipe(id) { return get().recipes.filter(function (x) { return x.id === id; })[0] || null; }
  function saveRecipe(obj) {
    var d = get();
    if (!obj.id) { obj.id = uid('TPL'); d.recipes.unshift(obj); }
    else { for (var i = 0; i < d.recipes.length; i++) if (d.recipes[i].id === obj.id) { d.recipes[i] = obj; break; } }
    save(); return obj;
  }
  function deleteRecipe(id) {
    var d = get();
    d.recipes = d.recipes.filter(function (x) { return x.id !== id; });
    save();
  }

  /* quotes CRUD */
  function quote(id) { return get().quotes.filter(function (x) { return x.id === id; })[0] || null; }
  function saveQuote(q) {
    var d = get();
    if (!q.id) q.id = uid('Q');
    var idx = -1;
    for (var i = 0; i < d.quotes.length; i++) if (d.quotes[i].id === q.id) { idx = i; break; }
    if (idx >= 0) d.quotes[idx] = q; else d.quotes.unshift(q);
    save(); return q;
  }
  function deleteQuote(id) {
    var d = get();
    d.quotes = d.quotes.filter(function (x) { return x.id !== id; });
    save();
  }
  function nextQuoteNo() {
    var s = get().settings.quoting;
    var y = new Date().getFullYear();
    var n = String(s.nextNo || 1).padStart(4, '0');
    return s.prefix + '-' + y + '-' + n;
  }
  function bumpQuoteNo() { var s = get().settings.quoting; s.nextNo = Number(s.nextNo || 1) + 1; save(); }

  /* customers */
  function upsertCustomer(c) {
    var d = get();
    if (!c.id) c.id = uid('CUS');
    var i = d.customers.findIndex(function (x) { return x.id === c.id; });
    if (i >= 0) d.customers[i] = c; else d.customers.unshift(c);
    save(); return c;
  }

  /* backup */
  function exportJSON() { return JSON.stringify(get(), null, 2); }
  function importJSON(txt) {
    var obj = JSON.parse(txt);
    if (!obj || !obj.materials) throw new Error('Invalid backup file');
    db = obj; save(); return db;
  }

  return {
    KEY: KEY, uid: uid, esc: esc, num: num, money: money, today: today, addDays: addDays, dmy: dmy,
    MATERIAL_KINDS: MATERIAL_KINDS, CATEGORIES: CATEGORIES,
    defaultSettings: defaultSettings, seedMaterials: seedMaterials, seedRecipes: seedRecipes,
    load: load, save: save, get: get, resetAll: resetAll, reload: reload,
    OLD_KEY: OLD_KEY,
    material: material, saveMaterial: saveMaterial, deleteMaterial: deleteMaterial,
    recipe: recipe, saveRecipe: saveRecipe, deleteRecipe: deleteRecipe,
    quote: quote, saveQuote: saveQuote, deleteQuote: deleteQuote,
    nextQuoteNo: nextQuoteNo, bumpQuoteNo: bumpQuoteNo, upsertCustomer: upsertCustomer,
    exportJSON: exportJSON, importJSON: importJSON
  };
})();
