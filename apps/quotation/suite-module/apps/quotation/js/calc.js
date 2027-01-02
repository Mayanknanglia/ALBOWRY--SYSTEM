/* ==========================================================================
   AL BOWRY — SMART QUOTATION APP
   calc.js — the automatic calculation engine
   --------------------------------------------------------------------------
   Rule: har material ki apni nature hoti hai
     sheet  -> 8x4 ft sheet, price per sheet, area se calculate
     area   -> per sq.ft / sq.m rate
     length -> per l.m / l.ft rate (edge band, beading)
     piece  -> per Nos (hinge, channel, handle)
     liquid -> per kg / ltr (glue, paint)
   Har material ka apna wastage % judta hai, uske baad quantity round hoti hai.
   ========================================================================== */
window.Calc = (function () {
  'use strict';

  var MM_PER_IN = 25.4;
  var MM_PER_FT = 304.8;
  var MM_PER_CM = 10;
  var SQM_TO_SQFT = 10.7639104;

  /* ---------- unit conversion ---------- */
  function toMM(v, unit) {
    v = parseFloat(v) || 0;
    if (unit === 'cm') return v * MM_PER_CM;
    if (unit === 'in') return v * MM_PER_IN;
    if (unit === 'ft') return v * MM_PER_FT;
    if (unit === 'm') return v * 1000;
    return v; // mm
  }
  function sqftOf(Lmm, Wmm) { return (Lmm / MM_PER_FT) * (Wmm / MM_PER_FT); }
  function sqftToSqm(s) { return s / SQM_TO_SQFT; }
  function sqmToSqft(s) { return s * SQM_TO_SQFT; }
  function mToFt(m) { return m * 3.280839895; }
  function r2(n) { return Math.round((parseFloat(n) || 0) * 100) / 100; }
  function r1(n) { return Math.round((parseFloat(n) || 0) * 10) / 10; }

  /* ---------- material helpers ---------- */
  function kindDim(kind) {
    if (kind === 'sheet' || kind === 'area') return 'area';
    if (kind === 'length') return 'length';
    return 'nos';
  }
  function materialUnit(mat) {
    if (!mat) return '';
    if (mat.kind === 'sheet') return 'sheet';
    if (mat.kind === 'area') return mat.unit === 'sqm' ? 'sq.m' : 'sq.ft';
    if (mat.kind === 'length') return mat.unit === 'lft' ? 'l.ft' : 'l.m';
    if (mat.kind === 'piece') return 'Nos';
    if (mat.kind === 'liquid') return mat.unit || 'kg';
    return '';
  }
  function sheetAreaSqft(mat) {
    if (!mat || !mat.sheetL || !mat.sheetW) return 0;
    return sqftOf(mat.sheetL, mat.sheetW);
  }

  /* ------------------------------------------------------------------ */
  /* SIZE of one piece -> derived measurements                          */
  /* ------------------------------------------------------------------ */
  function pieceMetrics(line) {
    var unit = line.unit || 'mm';
    var L = toMM(line.L, unit);
    var W = toMM(line.W, unit);
    var pieces = Math.max(0, parseFloat(line.qty) || 0);
    var areaSqft = sqftOf(L, W);
    var runningM = L / 1000;                       // ek piece ki running length
    var perimeterM = 2 * (L + W) / 1000;           // chaaron side
    return {
      Lmm: L, Wmm: W, pieces: pieces,
      areaSqft: areaSqft, areaSqm: sqftToSqm(areaSqft),
      runningM: runningM, perimeterM: perimeterM,
      totalAreaSqft: areaSqft * pieces,
      totalRunningM: runningM * pieces,
      totalPerimeterM: perimeterM * pieces
    };
  }

  /* ------------------------------------------------------------------ */
  /* ONE RECIPE LINE -> material quantity + cost                        */
  /* basis: area | perimeter | length | nos | fixed                     */
  /* ------------------------------------------------------------------ */
  function evalRecipeLine(rl, mat, pm) {
    var out = {
      materialId: rl.materialId, name: mat ? mat.name : '(material deleted)',
      kind: mat ? mat.kind : '', basis: rl.basis, factor: parseFloat(rl.factor) || 0,
      warn: '', needed: 0, wastage: 0, orderQty: 0, unit: materialUnit(mat),
      cost: 0, rate: mat ? parseFloat(mat.rate) || 0 : 0, note: ''
    };
    if (!mat) { out.warn = 'Material delete ho gaya hai — template update karein.'; return out; }

    var f = out.factor;
    var dim = kindDim(mat.kind);
    var basisDim = { area: 'area', perimeter: 'length', length: 'length', nos: 'nos', fixed: 'nos' }[rl.basis] || 'nos';
    var wast = (rl.wastage === '' || rl.wastage === undefined || rl.wastage === null)
      ? (parseFloat(mat.wastage) || 0) : (parseFloat(rl.wastage) || 0);
    out.wastage = wast;

    var needed = 0, note = '';

    if (rl.basis === 'fixed') {
      // seedha material ki unit me: factor × pieces
      needed = f * pm.pieces;
      note = f + ' ' + out.unit + ' / piece';
    } else if (basisDim !== dim) {
      // mismatch: "Calculate by" material ki nature se match nahi kar raha
      // is liye factor ko material ki apni unit me maan kar cost nikali gayi
      needed = f * pm.pieces;
      var suggest = dim === 'area' ? 'Area (L × W)'
        : dim === 'length' ? 'Perimeter / Running length'
          : 'Per piece';
      out.warn = '⚠️ Ye material ' + out.unit + ' me milta hai, is liye factor ko ' + out.unit +
        ' maan kar calculate kiya — “Calculate by” me “' + suggest + '” chunein.';
    } else if (basisDim === 'area') {
      // area material: sheet/area — sq.ft me
      var sqft = (rl.basis === 'area') ? pm.areaSqft : pm.runningM; // safety
      needed = sqft * f * pm.pieces;
      note = f + ' × area';
      if (mat.kind === 'area' && mat.unit === 'sqm') needed = sqftToSqm(needed);
    } else if (basisDim === 'length') {
      var lenM = (rl.basis === 'perimeter') ? pm.perimeterM : pm.runningM;
      needed = lenM * f * pm.pieces;
      note = (rl.basis === 'perimeter' ? 'perimeter ' + r1(pm.perimeterM) + ' m' : 'length ' + r1(pm.runningM) + ' m') + ' × ' + f;
      if (mat.unit === 'lft') { needed = mToFt(needed); out.unit = 'l.ft'; }
    } else {
      // nos
      needed = f * pm.pieces;
      note = f + ' / piece';
    }

    out.needed = needed;
    // display unit for the "required" column
    if (mat.kind === 'sheet') out.needUnit = 'sq.ft';
    else if (mat.kind === 'area') out.needUnit = (mat.unit === 'sqm' ? 'sq.m' : 'sq.ft');
    else if (mat.kind === 'length') out.needUnit = (mat.unit === 'lft' ? 'l.ft' : 'l.m');
    else out.needUnit = mat.unit || (mat.kind === 'piece' ? 'Nos' : '');

    // wastage + rounding
    var withWaste = needed * (1 + wast / 100);
    if (mat.kind === 'sheet') {
      var sheetA = sheetAreaSqft(mat);
      out.orderQty = sheetA > 0 ? Math.ceil(withWaste / sheetA) : 0;
      out.unit = 'sheet';
      out.note = out.orderQty + ' sheet × ' + r1(sheetA) + ' sq.ft';
      out.cost = out.orderQty * (parseFloat(mat.rate) || 0);
    } else if (mat.kind === 'piece') {
      out.orderQty = Math.ceil(withWaste - 1e-9);
      out.cost = out.orderQty * (parseFloat(mat.rate) || 0);
      if (!out.note) out.note = note;
    } else if (mat.kind === 'liquid') {
      out.orderQty = r2(withWaste);
      out.cost = out.orderQty * (parseFloat(mat.rate) || 0);
      if (!out.note) out.note = note;
    } else {
      out.orderQty = r2(withWaste);
      out.cost = out.orderQty * (parseFloat(mat.rate) || 0);
      if (!out.note) out.note = note;
    }
    out.cost = r2(out.cost);
    out.usedAreaSqft = (dim === 'area') ? r2(needed) : 0;
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* ONE QUOTATION LINE                                                 */
  /* ------------------------------------------------------------------ */
  function evalLine(line, settings) {
    var db = window.DB.get();
    var pm = pieceMetrics(line);
    var st = (settings && settings.quoting) || db.settings.quoting;

    var res = {
      lineId: line.id, desc: line.desc || '', mode: line.mode || 'template',
      pieces: pm.pieces, metrics: pm, bom: [],
      materialCost: 0, labourCost: 0, cost: 0, extra: parseFloat(line.extra) || 0,
      margin: 0, amount: 0, rate: 0, warn: [], labourQty: 0, labourRate: 0, labourBasis: line.labourBasis || 'none'
    };

    /* ---- 1. amount-only / lump-sum line ---- */
    if (line.mode === 'lumpsum') {
      res.cost = 0;
      var amt = parseFloat(line.amount) || 0;
      var ld0 = parseFloat(line.disc);
      res.disc = (!isNaN(ld0) && ld0 > 0) ? ld0 : 0;
      res.grossAmount = r2(amt);
      res.grossRate = pm.pieces > 0 ? r2(amt / pm.pieces) : r2(amt);
      if (res.disc) amt = amt * (1 - res.disc / 100);
      res.amount = r2(amt);
      res.rate = pm.pieces > 0 ? r2(amt / pm.pieces) : r2(amt);
      res.lump = true;
      return res;
    }

    /* ---- 2. gather material requirement ---- */
    var recipe = null;
    if (line.mode === 'multi') {
      /* custom line: user ne khud multiple raw materials chune hain */
      var rows = (line.materials || []).filter(function (r) { return r && r.materialId; });
      if (!rows.length) res.warn.push('Is item me koi raw material add nahi kiya.');
      rows.forEach(function (rl) {
        var mat = window.DB.material(rl.materialId);
        var e = evalRecipeLine({
          materialId: rl.materialId, basis: rl.basis || 'area',
          factor: (rl.factor === '' || rl.factor === undefined) ? 1 : rl.factor,
          wastage: rl.wastage
        }, mat, pm);
        res.bom.push(e);
        res.materialCost += e.cost;
        if (e.warn) res.warn.push(e.warn);
      });
      res.recipeName = 'Custom materials';
    } else if (line.mode === 'template') {
      recipe = window.DB.recipe(line.templateId);
      if (recipe) {
        recipe.lines.forEach(function (rl) {
          var mat = window.DB.material(rl.materialId);
          var e = evalRecipeLine(rl, mat, pm);
          res.bom.push(e);
          res.materialCost += e.cost;
          if (e.warn) res.warn.push(e.warn);
        });
        res.recipeName = recipe.name;
      } else {
        res.warn.push('Template select nahi hua.');
      }
    } else {
      // material-only mode
      var mat = window.DB.material(line.materialId);
      if (mat) {
        var basis = line.basis || 'area';
        var factor = parseFloat(line.factor);
        if (isNaN(factor)) factor = 1;
        var pseudo = { materialId: mat.id, basis: basis, factor: factor, wastage: line.wastage };
        var e2 = evalRecipeLine(pseudo, mat, pm);
        res.bom.push(e2);
        res.materialCost += e2.cost;
        if (e2.warn) res.warn.push(e2.warn);
      } else {
        res.warn.push('Material select nahi hua.');
      }
    }
    res.materialCost = r2(res.materialCost);

    /* ---- 3. labour ---- */
    var lRate = (line.labourRate === '' || line.labourRate === undefined || line.labourRate === null)
      ? (recipe ? parseFloat(recipe.labourRate) || 0 : 0)
      : (parseFloat(line.labourRate) || 0);
    var lBasis = line.labourBasis || (recipe ? recipe.labourBasis : 'none') || 'none';
    res.labourBasis = lBasis;
    res.labourRate = lRate;
    var lq = 0;
    if (lBasis === 'sqft') lq = pm.totalAreaSqft;
    else if (lBasis === 'sqm') lq = pm.totalAreaSqft ? sqftToSqm(pm.totalAreaSqft) : 0;
    else if (lBasis === 'nos') lq = pm.pieces;
    else if (lBasis === 'lm') lq = pm.totalRunningM;
    else if (lBasis === 'lumpsum') lq = 1;
    res.labourQty = r2(lq);
    res.labourCost = r2(lq * lRate);

    /* ---- 4. cost + margin ---- */
    res.cost = r2(res.materialCost + res.labourCost);
    var m = (line.margin === '' || line.margin === undefined || line.margin === null)
      ? (parseFloat(st.margin) || 0) : (parseFloat(line.margin) || 0);
    res.margin = m;
    var autoAmount = r2(res.cost * (1 + m / 100) + res.extra);
    res.autoAmount = autoAmount;
    res.overridden = '';

    /* manual override — user apni marzi ka rate/amount daal sakta hai */
    var ro = parseFloat(line.rateOverride), ao = parseFloat(line.amountOverride);
    if (!isNaN(ro) && ro > 0) {
      res.amount = r2(ro * pm.pieces);
      res.overridden = 'rate';
    } else if (!isNaN(ao) && ao > 0) {
      res.amount = r2(ao);
      res.overridden = 'amount';
    } else {
      res.amount = autoAmount;
    }
    /* ---- per line discount (%) — DISC column ke liye ---- */
    var ld = parseFloat(line.disc);
    res.disc = (!isNaN(ld) && ld > 0) ? ld : 0;
    res.grossAmount = res.amount;
    res.grossRate = pm.pieces > 0 ? r2(res.amount / pm.pieces) : res.amount;
    if (res.disc) res.amount = r2(res.amount * (1 - res.disc / 100));

    res.rate = pm.pieces > 0
      ? r2(res.amount / pm.pieces)
      : res.amount;
    return res;
  }

  /* ------------------------------------------------------------------ */
  /* WHOLE QUOTATION                                                    */
  /* ------------------------------------------------------------------ */
  function evalQuote(q) {
    var db = window.DB.get();
    var st = db.settings.quoting;
    var out = { lines: [], materialCost: 0, labourCost: 0, linesAmount: 0, warnCount: 0 };

    (q.lines || []).forEach(function (l) {
      var e = evalLine(l, db.settings);
      out.lines.push(e);
      out.materialCost += e.materialCost;
      out.labourCost += e.labourCost;
      out.linesAmount += e.amount;
      out.warnCount += e.warn.length;
    });

    out.materialCost = r2(out.materialCost);
    out.labourCost = r2(out.labourCost);
    out.linesAmount = r2(out.linesAmount);

    var overheadPct = parseFloat(q.overhead);
    if (isNaN(overheadPct)) overheadPct = parseFloat(st.overhead) || 0;
    out.overheadPct = overheadPct;
    out.overhead = r2(out.linesAmount * overheadPct / 100);

    out.transport = r2(q.transport);
    out.subtotal = r2(out.linesAmount + out.overhead + out.transport);

    var dtype = q.discountType || '%';
    var dval = parseFloat(q.discount) || 0;
    out.discountType = dtype;
    out.discountValue = dval;
    out.discount = r2(dtype === '%' ? out.subtotal * dval / 100 : dval);

    out.taxable = r2(out.subtotal - out.discount);
    var vatPct = (q.vat === '' || q.vat === undefined || q.vat === null) ? (parseFloat(st.vat) || 0) : (parseFloat(q.vat) || 0);
    out.vatPct = vatPct;
    out.vat = r2(out.taxable * vatPct / 100);

    out.total = r2(out.taxable + out.vat);
    out.totalBeforeRound = out.total;

    // round-off
    var roundOn = (q.roundOff === undefined) ? !!st.roundOff : !!q.roundOff;
    out.roundOff = 0;
    if (roundOn) {
      var rounded = Math.round(out.total);
      out.roundOff = r2(rounded - out.total);
      out.total = r2(rounded);
    }
    out.profit = r2(out.taxable - out.materialCost - out.labourCost);
    out.profitPct = (out.materialCost + out.labourCost) > 0
      ? r2(out.profit / (out.materialCost + out.labourCost) * 100) : 0;
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* Consolidated material requisition for a quotation                  */
  /* ------------------------------------------------------------------ */
  function aggregateBOM(q) {
    var map = {};
    evalQuote(q).lines.forEach(function (L) {
      L.bom.forEach(function (b) {
        if (!b.materialId) return;
        if (!map[b.materialId]) {
          map[b.materialId] = { name: b.name, unit: b.unit, qty: 0, cost: 0, kind: b.kind };
        }
        map[b.materialId].qty += b.orderQty;
        map[b.materialId].cost += b.cost;
      });
    });
    return Object.keys(map).map(function (k) {
      var m = map[k]; m.qty = r2(m.qty); m.cost = r2(m.cost); return m;
    }).sort(function (a, b) { return b.cost - a.cost; });
  }

  /* ------------------------------------------------------------------ */
  /* Amount in words (AED / generic)                                    */
  /* ------------------------------------------------------------------ */
  var ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  var TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function below1000(n) {
    var s = '';
    if (n >= 100) { s += ONES[Math.floor(n / 100)] + ' Hundred'; n = n % 100; if (n) s += ' '; }
    if (n >= 20) { s += TENS[Math.floor(n / 10)]; if (n % 10) s += ' ' + ONES[n % 10]; }
    else if (n > 0) s += ONES[n];
    return s;
  }
  function toWords(n) {
    n = Math.floor(Math.abs(n));
    if (n === 0) return 'Zero';
    var parts = [];
    var crore = Math.floor(n / 10000000); n = n % 10000000;
    var lakh = Math.floor(n / 100000); n = n % 100000;
    var thousand = Math.floor(n / 1000); n = n % 1000;
    if (crore) parts.push(below1000(crore) + ' Crore');
    if (lakh) parts.push(below1000(lakh) + ' Lakh');
    if (thousand) parts.push(below1000(thousand) + ' Thousand');
    if (n) parts.push(below1000(n));
    return parts.join(' ');
  }
  function amountInWords(amount, currency) {
    var cur = currency || 'AED';
    var whole = Math.floor(Math.abs(amount));
    var fils = Math.round((Math.abs(amount) - whole) * 100);
    var mainName = 'UAE Dirhams', subName = 'Fils';
    if (cur === 'USD') { mainName = 'US Dollars'; subName = 'Cents'; }
    else if (cur === 'EUR') { mainName = 'Euros'; subName = 'Cents'; }
    else if (cur === 'GBP') { mainName = 'Pounds'; subName = 'Pence'; }
    else if (cur === 'INR') { mainName = 'Rupees'; subName = 'Paise'; }
    else if (cur === 'SAR') { mainName = 'Saudi Riyals'; subName = 'Halalas'; }
    var s = mainName + ' ' + toWords(whole);
    if (fils > 0) s += ' and ' + toWords(fils) + ' ' + subName;
    return s + ' Only';
  }

  return {
    toMM: toMM, sqftOf: sqftOf, sqftToSqm: sqftToSqm, sqmToSqft: sqmToSqft,
    sheetAreaSqft: sheetAreaSqft, materialUnit: materialUnit, kindDim: kindDim,
    pieceMetrics: pieceMetrics, evalRecipeLine: evalRecipeLine, evalLine: evalLine,
    evalQuote: evalQuote, aggregateBOM: aggregateBOM,
    amountInWords: amountInWords, r1: r1, r2: r2
  };
})();
