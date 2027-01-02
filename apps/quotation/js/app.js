/* ==========================================================================
   AL BOWRY — SMART QUOTATION APP
   app.js — UI, builder, print, exports
   ========================================================================== */
window.App = (function () {
  'use strict';

  var S = window.DB, C = window.Calc;
  var app = document.getElementById('appRoot');
  var state = {
    view: 'dashboard',
    draft: null,
    quoteSearch: '',
    matSearch: '',
    matCat: ''
  };

  /* ================================================================== */
  /* helpers                                                            */
  /* ================================================================== */
  function esc(s) { return S.esc(s); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function money(v) { return S.money(v); }
  function ccy() { return S.get().settings.quoting.currency + ' '; }
  function toast(msg, type) {
    var d = document.createElement('div');
    d.className = 'toast ' + (type || '');
    d.textContent = msg;
    document.getElementById('toasts').appendChild(d);
    setTimeout(function () { d.remove(); }, 2600);
  }
  function modal(title, bodyHtml, footHtml, wide) {
    var back = document.createElement('div');
    back.className = 'modal-back';
    back.innerHTML = '<div class="modal ' + (wide ? 'wide' : '') + '">' +
      '<div class="modal-head"><h3>' + esc(title) + '</h3><button class="x" data-close>&times;</button></div>' +
      '<div class="modal-body">' + bodyHtml + '</div>' +
      (footHtml ? '<div class="modal-foot">' + footHtml + '</div>' : '') + '</div>';
    document.body.appendChild(back);
    back.addEventListener('click', function (e) {
      if (e.target === back || e.target.hasAttribute('data-close')) back.remove();
    });
    return back;
  }
  function closeModal(el) { if (el && el.remove) el.remove(); }

  var KIND_LABEL = {
    sheet: 'Sheet', area: 'Area rate', length: 'Length rate', piece: 'Per piece', liquid: 'Weight/Volume'
  };
  function matLabel(m) {
    if (!m) return '';
    return m.name + (m.kind === 'sheet' && m.sheetL ? '  ·  ' + m.sheetL + '×' + m.sheetW + 'mm' : '');
  }

  /* ================================================================== */
  /* DRAFT QUOTATION                                                    */
  /* ================================================================== */
  function newDraft() {
    var st = S.get().settings;
    return {
      id: '', no: S.nextQuoteNo(), date: S.today(),
      validTill: S.addDays(S.today(), st.quoting.validityDays),
      status: 'Draft',
      customer: { name: '', company: '', attn: '', phone: '', email: '', trn: '', address: '', project: '' },
      lines: [], transport: '', discount: '', discountType: '%', overhead: '', vat: '', roundOff: true,
      notes: '', preparedBy: (st.quoting && st.quoting.preparedBy) || '', ref: '',
      terms: st.quoting.terms, paymentTerms: st.quoting.paymentTerms, delivery: st.quoting.delivery,
      currency: st.quoting.currency, createdAt: new Date().toISOString(),
      /* PDF / print options */
      docStyle: st.quoting.docStyle || 'letterhead',
      showMaterial: !!st.quoting.showMaterialOnPrint,
      showLogo: st.quoting.showLogo !== false,
      showTerms: st.quoting.showTerms !== false,
      showPayment: true, showDelivery: true,
      /* watermark */
      wmAuto: st.quoting.wmAuto !== false,
      wmText: '', wmCustom: '',
      wmSize: st.quoting.wmSize || 20,
      wmOpacity: (st.quoting.wmOpacity === undefined ? 9 : st.quoting.wmOpacity),
      wmAngle: (st.quoting.wmAngle === undefined ? -30 : st.quoting.wmAngle),
      wmColor: st.quoting.wmColor || '#0B2545'
    };
  }

  function newLine(mode) {
    var st = S.get().settings, recs = S.get().recipes;
    mode = mode || 'template';
    var l = {
      id: S.uid('L'), desc: '', mode: mode,
      templateId: '', materialId: '', basis: 'area', factor: '', wastage: '',
      materials: [],                       /* multi-material mode ke liye */
      L: '', W: '', unit: st.sizeUnit || 'mm', qty: 1,
      labourBasis: '', labourRate: '', margin: '', extra: '', amount: '', disc: '',
      rateOverride: '', amountOverride: ''
    };
    if (mode === 'template' && recs.length) {
      l.templateId = recs[0].id;
      l.desc = recs[0].name;
    }
    if (mode === 'material') l.basis = 'area';
    if (mode === 'multi') {
      l.labourBasis = 'sqft';
      l.materials = [{ materialId: '', basis: 'area', factor: 1, wastage: '' }];
    }
    return l;
  }

  /* material chunne par "Calculate by" apne aap uski nature par set ho jaye
     (sheet/area -> Area, length -> Perimeter/Running, piece/liquid -> Per piece) */
  function naturalBasis(mat, current) {
    if (!mat) return current || 'area';
    var dim = C.kindDim(mat.kind);                       // area | length | nos
    var curDim = ({ area: 'area', perimeter: 'length', length: 'length', nos: 'nos', fixed: 'nos' })[current] || '';
    if (curDim === dim) return current;                  // pehle se sahi hai
    if (dim === 'area') return 'area';
    if (dim === 'length') return (current === 'length') ? 'length' : 'perimeter';
    return 'nos';
  }

  /* template ki material lines ko custom (editable) multi-material line me badalna */
  function lineFromTemplate(tplId) {
    var st = S.get().settings, r = S.recipe(tplId);
    var l = newLine('multi');
    if (r) {
      l.desc = r.name;
      l.labourBasis = r.labourBasis || 'sqft';
      l.labourRate = r.labourRate || '';
      l.materials = r.lines.map(function (x) {
        return { materialId: x.materialId, basis: x.basis, factor: x.factor, wastage: x.wastage };
      });
    }
    return l;
  }

  /* ================================================================== */
  /* ROUTER                                                             */
  /* ================================================================== */
  function nav(view) {
    state.view = view;
    $$('#nav button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.view === view);
    });
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function render() {
    var v = state.view;
    if (v === 'dashboard') app.innerHTML = viewDashboard();
    else if (v === 'builder') app.innerHTML = viewBuilder();
    else if (v === 'quotes') app.innerHTML = viewQuotes();
    else if (v === 'materials') app.innerHTML = viewMaterials();
    else if (v === 'templates') app.innerHTML = viewTemplates();
    else if (v === 'settings') app.innerHTML = viewSettings();
    var active = $('#nav button.active');
    if (active) active.classList.add('active');
    bind();
  }

  /* ================================================================== */
  /* DASHBOARD                                                          */
  /* ================================================================== */
  function viewDashboard() {
    var db = S.get();
    var quotes = db.quotes.slice();
    var approved = quotes.filter(function (q) { return q.status === 'Approved'; });
    var totApproved = approved.reduce(function (a, q) { return a + (C.evalQuote(q).total || 0); }, 0);
    var totAll = quotes.reduce(function (a, q) { return a + (C.evalQuote(q).total || 0); }, 0);
    var conf = db.settings.company;

    var rows = quotes.slice(0, 6).map(function (q) {
      var t = C.evalQuote(q);
      return '<tr><td><b>' + esc(q.no) + '</b><div class="hint">' + esc(q.customer.name || '—') + '</div></td>' +
        '<td>' + S.dmy(q.date) + '</td>' +
        '<td><span class="pill ' + statusClass(q.status) + '">' + esc(q.status) + '</span></td>' +
        '<td class="n">' + money(t.total) + '</td>' +
        '<td class="actions"><button class="btn btn-ghost btn-sm" data-open="' + q.id + '">Open</button></td></tr>';
    }).join('');

    return '<div class="page-head"><div><h1>Dashboard</h1><p>' + esc(conf.name) + ' · ' + esc(conf.address) + '</p></div></div>' +
      '<div class="kpis">' +
        '<div class="kpi"><span>Quotations</span><b>' + quotes.length + '</b><small>' + approved.length + ' approved</small></div>' +
        '<div class="kpi"><span>Approved Value</span><b>' + money(totApproved) + '</b><small>' + ccy() + '</small></div>' +
        '<div class="kpi"><span>Total Quoted</span><b>' + money(totAll) + '</b><small>' + ccy() + '</small></div>' +
        '<div class="kpi"><span>Raw Materials</span><b>' + db.materials.length + '</b><small>' + db.recipes.length + ' product templates</small></div>' +
      '</div>' +
      '<div class="quick" style="margin-top:14px">' +
        '<button data-newquote><b>＋ Naya Quotation banao</b><small>Customer ki size + material daalein — baaki app karega</small></button>' +
        '<button data-goto="materials"><b>🧱 Raw Materials &amp; Rates</b><small>Material, price aur wastage % update karein</small></button>' +
        '<button data-goto="templates"><b>🧩 Product Templates</b><small>Door / wardrobe / cabinet ka material formula</small></button>' +
      '</div>' +
      '<div class="card" style="margin-top:14px">' +
        '<div class="card-head"><h3>Recent Quotations</h3><div class="spacer"></div><button class="btn btn-ghost btn-sm" data-goto="quotes">View all</button></div>' +
        '<div class="table-wrap">' + (rows ? '<table class="data"><thead><tr><th>Quote No</th><th>Date</th><th>Status</th><th class="n">Total</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>'
          : '<div class="empty"><div class="big">📄</div>Abhi koi quotation nahi hai. “New Quotation” se shuru karein.</div>') + '</div>' +
      '</div>';
  }

  function statusClass(s) {
    s = (s || '').toLowerCase();
    if (s === 'approved') return 'green';
    if (s === 'rejected') return 'red';
    if (s === 'sent') return 'blue';
    return 'grey';
  }

  /* ================================================================== */
  /* BUILDER                                                            */
  /* ================================================================== */
  function viewBuilder() {
    if (!state.draft) state.draft = newDraft();
    var d = state.draft;
    var st = S.get().settings;
    var recs = S.get().recipes, mats = S.get().materials;

    var head = '<div class="page-head">' +
      '<div><h1>New Quotation</h1><p>Customer ki requirement (size) + material chunein — rate, wastage aur total apne aap ban jayega.</p></div>' +
      '<div class="spacer"></div>' +
      '<div class="inline">' +
        '<div class="pill gold">Quote No: ' + esc(d.no) + '</div>' +
        '<select id="qStatus" class="sm" style="width:auto">' +
          ['Draft', 'Sent', 'Approved', 'Rejected'].map(function (s) {
            return '<option ' + (d.status === s ? 'selected' : '') + '>' + s + '</option>';
          }).join('') +
        '</select>' +
        '<button class="btn btn-ghost" id="btnReset">↺ Naya</button>' +
      '</div></div>';

    /* ---- customer + details ---- */
    var cust = '<div class="card"><div class="card-head"><h3>1 · Customer &amp; Quote Details</h3>' +
      '<div class="spacer"></div><span class="hint">client ki detail</span></div><div class="card-body">' +
      '<div class="grid g3">' +
        fld('Customer Name *', inp('cust.name', d.customer.name, 'text', 'e.g. Mr. Ahmed Ali')) +
        fld('Company', inp('cust.company', d.customer.company, 'text', 'e.g. Gulf Interiors LLC')) +
        fld('Project / Site', inp('cust.project', d.customer.project, 'text', 'e.g. Villa 12, Al Barsha')) +
        fld('Contact No', inp('cust.phone', d.customer.phone, 'text', '+971 50 ...')) +
        fld('Email', inp('cust.email', d.customer.email, 'text', 'client@email.com')) +
        fld('TRN (optional)', inp('cust.trn', d.customer.trn, 'text', '100...')) +
      '</div>' +
      '<div class="grid g4" style="margin-top:12px">' +
        fld('Quote Date', inp('q.date', d.date, 'date')) +
        fld('Validity (days)', inp('q.validityDays', validityDays(d), 'number')) +
        fld('Valid Till', inp('q.validTill', d.validTill, 'date')) +
        fld('Your Ref.', inp('q.ref', d.ref, 'text', 'optional')) +
      '</div>' +
      '<div style="margin-top:12px">' + fld('Site Address', inp('cust.address', d.customer.address, 'text', 'full address')) + '</div>' +
      '</div></div>';

    /* ---- lines ---- */
    var linesHtml = d.lines.map(function (l, i) { return lineCard(l, i, recs, mats); }).join('');
    if (!d.lines.length) {
      linesHtml = '<div class="card"><div class="empty"><div class="big">🧰</div>' +
        'Koi item nahi. Neeche se <b>Product Template</b> ya <b>Single Material</b> add karein.</div></div>';
    }

    var linesCard = '<div class="card" style="margin-top:14px"><div class="card-head"><h3>2 · Requirement / Items</h3>' +
      '<div class="spacer"></div>' +
      '<button class="btn btn-soft btn-sm" data-add="template">＋ Product (template)</button>' +
      '<button class="btn btn-soft btn-sm" data-add="multi">＋ Multiple materials</button>' +
      '<button class="btn btn-soft btn-sm" data-add="material">＋ Single material</button>' +
      '<button class="btn btn-soft btn-sm" data-add="lumpsum">＋ Service / Lump sum</button>' +
      '</div><div class="card-body">' + linesHtml + '</div></div>';

    /* ---- charges + terms ---- */
    var charges = '<div class="card" style="margin-top:14px"><div class="card-head"><h3>3 · Charges, Tax &amp; Terms</h3></div><div class="card-body">' +
      '<div class="grid g4">' +
        fld('Transport / Delivery (' + esc(d.currency) + ')', inp('q.transport', d.transport, 'number', '0')) +
        fld('Discount', '<div class="inline">' + inp('q.discount', d.discount, 'number', '0') +
          '<select class="sm" data-q="discountType" style="width:74px"><option ' + (d.discountType === '%' ? 'selected' : '') + '>%</option><option ' + (d.discountType === 'amt' ? 'selected' : '') + '>AED</option></select></div>') +
        fld('Overhead %', inp('q.overhead', d.overhead, 'number', st.quoting.overhead || 0)) +
        fld('VAT %', inp('q.vat', d.vat, 'number', st.quoting.vat)) +
      '</div>' +
      '<div class="grid g2" style="margin-top:12px">' +
        fld('Payment Terms', '<textarea data-q="paymentTerms">' + esc(d.paymentTerms) + '</textarea>') +
        fld('Delivery / Completion', '<textarea data-q="delivery">' + esc(d.delivery) + '</textarea>') +
      '</div>' +
      '<div style="margin-top:12px">' + fld('Terms &amp; Conditions', '<textarea data-q="terms" rows="5">' + esc(d.terms) + '</textarea>') + '</div>' +
      '<div class="grid g2" style="margin-top:12px">' +
        fld('Prepared By (signature me aayega)', inp('q.preparedBy', d.preparedBy, 'text', 'e.g. Sales Team')) +
        fld('Internal Notes (print nahi hote)', inp('q.notes', d.notes, 'text', 'sirf aapke liye')) +
      '</div>' +
      '</div></div>';

    return head + '<div class="builder"><div>' + cust + linesCard + charges + docStyleCard() + '</div>' +
      '<div class="sticky">' + totalsCardHtml() + '</div></div>';
  }

  function validityDays(d) {
    var a = new Date(d.date + 'T00:00:00'), b = new Date(d.validTill + 'T00:00:00');
    var n = Math.round((b - a) / 86400000);
    return isNaN(n) ? 15 : n;
  }
  function fld(label, inner) {
    return '<div class="field"><label>' + label + '</label>' + inner + '</div>';
  }
  function inp(attr, val, type, ph) {
    var dataAttr = attr.indexOf('cust.') === 0 ? 'data-c="' + attr.slice(5) + '"' : 'data-q="' + attr.slice(2) + '"';
    var t = type || 'text';
    if (t === 'number') {
      return '<input type="number" step="any" ' + dataAttr + ' value="' + esc(val === undefined ? '' : val) + '" placeholder="' + esc(ph || '') + '">';
    }
    return '<input type="' + t + '" ' + dataAttr + ' value="' + esc(val === undefined ? '' : val) + '" placeholder="' + esc(ph || '') + '">';
  }

  /* ---------------- one requirement line ---------------- */
  function lineCard(l, i, recs, mats) {
    var e = C.evalLine(l, S.get().settings);
    var head = '<div class="line-head">' +
      '<div class="idx">' + (i + 1) + '</div>' +
      '<input data-l="desc" value="' + esc(l.desc) + '" placeholder="Item description (e.g. Main door shutter)" style="max-width:420px">' +
      '<select data-l="mode" class="sm" style="width:auto">' +
        '<option value="template" ' + (l.mode === 'template' ? 'selected' : '') + '>Product template</option>' +
        '<option value="multi" ' + (l.mode === 'multi' ? 'selected' : '') + '>Multiple materials</option>' +
        '<option value="material" ' + (l.mode === 'material' ? 'selected' : '') + '>Single material</option>' +
        '<option value="lumpsum" ' + (l.mode === 'lumpsum' ? 'selected' : '') + '>Lump sum</option>' +
      '</select>' +
      '<div class="amt" data-amt>' + ccy() + money(e.amount) + '</div>' +
      '<button class="mini" data-dup title="Duplicate">⧉</button>' +
      '<button class="mini danger" data-del title="Delete">🗑</button>' +
      '</div>';

    var body = '<div class="line-body"><div class="fgrid">';

    if (l.mode === 'template') {
      body += '<div class="field wide"><label>Product Template</label><select data-l="templateId">' +
        recs.map(function (r) {
          return '<option value="' + r.id + '" ' + (l.templateId === r.id ? 'selected' : '') + '>' + esc(r.name) + '</option>';
        }).join('') + '</select></div>' +
        '<div class="field" style="flex:0 0 170px"><label>&nbsp;</label>' +
        '<button class="btn btn-ghost btn-sm" data-convert title="Template ke saare material khud edit karne ke liye khol dein">✎ Materials edit karein</button></div>';
    } else if (l.mode === 'material') {
      body += '<div class="field wide"><label>Raw Material</label><select data-l="materialId">' +
        '<option value="">— select material —</option>' +
        mats.map(function (m) {
          return '<option value="' + m.id + '" ' + (l.materialId === m.id ? 'selected' : '') + '>' + esc(matLabel(m)) + '  [' + money(m.rate) + '/' + C.materialUnit(m) + ']</option>';
        }).join('') + '</select></div>';
    }

    if (l.mode === 'lumpsum') {
      body += '<div class="field"><label>Amount (' + esc(state.draft.currency) + ')</label>' +
        '<input type="number" step="any" data-l="amount" value="' + esc(l.amount) + '" placeholder="0"></div>' +
        '<div class="field"><label>Qty (optional)</label><input type="number" step="any" data-l="qty" value="' + esc(l.qty) + '"></div>' +
        '<div class="field" style="flex:0 0 84px"><label>Disc %</label><input type="number" step="any" data-l="disc" value="' + esc(l.disc) + '" placeholder="0"></div>' +
        '<div class="field wide"><label>Note (client ko dikhega)</label><input data-l="desc2" value="' + esc(l.note || '') + '" placeholder="optional"></div>';
    } else {
      body += '<div class="field"><label>Length</label><input type="number" step="any" data-l="L" value="' + esc(l.L) + '" placeholder="2100"></div>' +
        '<div class="field"><label>Width / Height</label><input type="number" step="any" data-l="W" value="' + esc(l.W) + '" placeholder="900"></div>' +
        '<div class="field" style="flex:0 0 84px"><label>Unit</label><select data-l="unit">' +
          ['mm', 'cm', 'in', 'ft'].map(function (u) { return '<option ' + (l.unit === u ? 'selected' : '') + '>' + u + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="field" style="flex:0 0 84px"><label>Qty</label><input type="number" step="any" data-l="qty" value="' + esc(l.qty) + '"></div>';
    }

    if (l.mode === 'material') {
      body += '<div class="field"><label>Calculate by</label><select data-l="basis">' +
        [['area', 'Area (L × W)'], ['perimeter', 'Perimeter 2(L+W)'], ['length', 'Running length'], ['nos', 'Per piece count'], ['fixed', 'Fixed qty']]
          .map(function (o) { return '<option value="' + o[0] + '" ' + (l.basis === o[0] ? 'selected' : '') + '>' + o[1] + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="field" style="flex:0 0 92px"><label>Factor</label><input type="number" step="any" data-l="factor" value="' + esc(l.factor) + '" placeholder="1"></div>' +
        '<div class="field" style="flex:0 0 100px"><label>Wastage %</label><input type="number" step="any" data-l="wastage" value="' + esc(l.wastage) + '" placeholder="auto"></div>';
    }

    if (l.mode !== 'lumpsum') {
      var rec = l.mode === 'template' ? S.recipe(l.templateId) : null;
      body += '<div class="field"><label>Labour basis</label><select data-l="labourBasis">' +
        [['', 'auto / template'], ['none', 'no labour'], ['sqft', 'per sq.ft'], ['sqm', 'per sq.m'], ['nos', 'per piece'], ['lm', 'per l.m'], ['lumpsum', 'lump sum']]
          .map(function (o) { return '<option value="' + o[0] + '" ' + ((l.labourBasis || '') === o[0] ? 'selected' : '') + '>' + o[1] + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="field" style="flex:0 0 110px"><label>Labour rate</label><input type="number" step="any" data-l="labourRate" value="' + esc(l.labourRate) + '" placeholder="' + (rec ? rec.labourRate : '0') + '"></div>' +
        '<div class="field" style="flex:0 0 92px"><label>Margin %</label><input type="number" step="any" data-l="margin" value="' + esc(l.margin) + '" placeholder="' + (S.get().settings.quoting.margin) + '"></div>' +
        '<div class="field" style="flex:0 0 110px"><label>Extra charge</label><input type="number" step="any" data-l="extra" value="' + esc(l.extra) + '" placeholder="0"></div>' +
        '<div class="field" style="flex:0 0 84px"><label>Disc %</label><input type="number" step="any" data-l="disc" value="' + esc(l.disc) + '" placeholder="0"></div>' +
        '<div class="field" style="flex:0 0 130px"><label title="Client ko is rate par dikhana hai (khali = auto)">Final rate ✎</label><input type="number" step="any" data-l="rateOverride" value="' + esc(l.rateOverride) + '" placeholder="auto"></div>' +
        '<div class="field" style="flex:0 0 130px"><label title="Seedha amount likhna hai (khali = auto)">Final amount ✎</label><input type="number" step="any" data-l="amountOverride" value="' + esc(l.amountOverride) + '" placeholder="auto"></div>';
    }

    body += '</div>';

    /* ---- multiple raw materials table ---- */
    if (l.mode === 'multi') {
      var rows = (l.materials || []);
      var rh = rows.map(function (mr, mi) {
        return '<div class="mrow" data-mrow="' + mi + '">' +
          '<div class="field wide"><label>' + (mi === 0 ? 'Raw Material' : '') + '</label>' +
            '<select data-mf="materialId">' +
              '<option value="">— select material —</option>' +
              mats.map(function (m) {
                return '<option value="' + m.id + '" ' + (mr.materialId === m.id ? 'selected' : '') + '>' + esc(matLabel(m)) + '  [' + money(m.rate) + '/' + C.materialUnit(m) + ']</option>';
              }).join('') +
            '</select></div>' +
          '<div class="field" style="flex:0 0 150px"><label>' + (mi === 0 ? 'Calculate by' : '') + '</label><select data-mf="basis">' +
            [['area', 'Area (L × W)'], ['perimeter', 'Perimeter 2(L+W)'], ['length', 'Running length'], ['nos', 'Per piece'], ['fixed', 'Fixed qty']]
              .map(function (o) { return '<option value="' + o[0] + '" ' + ((mr.basis || 'area') === o[0] ? 'selected' : '') + '>' + o[1] + '</option>'; }).join('') +
          '</select></div>' +
          '<div class="field" style="flex:0 0 90px"><label>' + (mi === 0 ? 'Factor' : '') + '</label><input type="number" step="any" data-mf="factor" value="' + esc(mr.factor) + '" placeholder="1"></div>' +
          '<div class="field" style="flex:0 0 100px"><label>' + (mi === 0 ? 'Wastage %' : '') + '</label><input type="number" step="any" data-mf="wastage" value="' + esc(mr.wastage) + '" placeholder="auto"></div>' +
          '<button class="mini danger" data-rmmrow="' + mi + '" title="Remove">🗑</button>' +
          '</div>';
      }).join('');
      body += '<div class="multi-box"><div class="multi-head">Raw materials of this item<span>' + rows.length + ' material</span></div>' +
        (rh || '<div class="hint" style="padding:8px 2px">Koi material nahi — neeche se add karein.</div>') +
        '<button class="btn btn-soft btn-sm" data-addmrow>＋ Material add karein</button>' +
        '<div class="hint" style="margin-top:6px">Factor: 1 = ek piece ka pura area · 2 = dono side · 0.5 = aadha · Fixed qty = per piece fix quantity (jaise 3 hinge).</div>' +
        '</div>';
    }

    body += '</div>';
    return '<div class="line-card" data-id="' + l.id + '">' + head + body +
      '<div data-calc>' + calcStripHtml(e) + bomHtml(e) + '</div></div>';
  }

  function calcStripHtml(e) {
    var parts = [];
    if (e.overridden === 'rate') parts.push('<span class="pill amber">✎ rate manual</span>');
    if (e.overridden === 'amount') parts.push('<span class="pill amber">✎ amount manual</span>');
    if (e.bom && e.bom.length) parts.push('<span style="opacity:.75">' + e.bom.length + ' material</span>');
    parts.push('<span>Material <b>' + money(e.materialCost) + '</b></span>');
    if (e.labourCost) parts.push('<span>Labour <b>' + money(e.labourCost) + '</b>' + (e.labourQty ? ' <span style="opacity:.7">(' + e.labourQty + ' × ' + money(e.labourRate) + ')</span>' : '') + '</span>');
    if (e.mode !== 'lumpsum') parts.push('<span>Cost <b>' + money(e.cost) + '</b></span>');
    if (e.extra) parts.push('<span>Extra <b>' + money(e.extra) + '</b></span>');
    if (e.lump) parts.push('<span>Lump sum</span>');
    else parts.push('<span>Margin <b>' + e.margin + '%</b></span>');
    if (e.overridden && e.autoAmount !== e.amount) {
      parts.push('<span style="opacity:.6;text-decoration:line-through">auto ' + money(e.autoAmount) + '</span>');
    }
    if (e.disc) parts.push('<span class="pill amber">Disc ' + e.disc + '%</span>');
    parts.push('<span>Amount <b>' + money(e.amount) + '</b></span>');
    if (e.metrics && e.metrics.pieces && e.metrics.areaSqft) {
      parts.push('<span style="opacity:.75">' + C.r2(e.metrics.areaSqft) + ' sq.ft / pc</span>');
    }
    e.warn.forEach(function (w) { parts.push('<span class="warn">' + esc(w) + '</span>'); });
    parts.push('<button class="detail-toggle" data-detail>▾ material detail</button>');
    return '<div class="calc-strip">' + parts.join('') + '</div>';
  }

  function bomHtml(e) {
    if (!e.bom || !e.bom.length) return '';
    var rows = e.bom.map(function (b) {
      return '<tr><td>' + esc(b.name) + (b.warn ? '<div class="hint" style="color:#d93025">' + esc(b.warn) + '</div>' : '') + '</td>' +
        '<td class="n">' + C.r2(b.needed) + ' <span style="opacity:.6">' + esc(b.needUnit || '') + '</span></td>' +
        '<td class="n">' + b.wastage + '%</td>' +
        '<td class="n">' + b.orderQty + ' ' + esc(b.unit) + '</td>' +
        '<td class="n">' + money(b.rate) + '</td>' +
        '<td class="n">' + money(b.cost) + '</td></tr>';
    }).join('');
    return '<div class="bom" style="display:none"><table><thead><tr><th>Material</th><th class="n">Required</th><th class="n">Wastage</th><th class="n">Buy</th><th class="n">Rate</th><th class="n">Cost</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>';
  }

  /* ---------------- totals panel ---------------- */
  function totalsCardHtml() {
    var d = state.draft;
    var t = C.evalQuote(d);
    return '<div class="totals-card">' +
      '<div class="totals-head"><span>Grand Total</span><b>' + ccy() + money(t.total) + '</b></div>' +
      '<div class="totals-body">' +
        '<div class="trow"><span>Items (' + d.lines.length + ')</span><b>' + money(t.linesAmount) + '</b></div>' +
        (t.overhead ? '<div class="trow"><span>Overhead ' + t.overheadPct + '%</span><b>' + money(t.overhead) + '</b></div>' : '') +
        (t.transport ? '<div class="trow"><span>Transport</span><b>' + money(t.transport) + '</b></div>' : '') +
        '<div class="trow"><span>Subtotal</span><b>' + money(t.subtotal) + '</b></div>' +
        (t.discount ? '<div class="trow"><span>Discount' + (t.discountType === '%' ? ' ' + t.discountValue + '%' : '') + '</span><b>− ' + money(t.discount) + '</b></div>' : '') +
        '<div class="trow"><span>VAT ' + t.vatPct + '%</span><b>' + money(t.vat) + '</b></div>' +
        (t.roundOff ? '<div class="trow"><span>Round off</span><b>' + (t.roundOff > 0 ? '+' : '') + money(t.roundOff) + '</b></div>' : '') +
        '<div class="trow grand"><span>Total</span><b>' + money(t.total) + '</b></div>' +
        '<div class="words"><b>In words:</b> ' + esc(C.amountInWords(t.total, d.currency)) + '</div>' +
        '<div class="cost-note">Aapki cost: material ' + money(t.materialCost) + ' + labour ' + money(t.labourCost) +
          ' · Profit approx ' + money(t.profit) + ' (' + t.profitPct + '%)</div>' +
      '</div>' +
      '<div class="totals-actions">' +
        '<button class="btn btn-primary" id="btnSave">💾 Save Quotation</button>' +
        '<button class="btn btn-ghost" id="btnPreview">👁️ Preview</button>' +
        '<button class="btn btn-gold" id="btnPrint">🖨️ Print / PDF</button>' +
        '<div class="inline">' +
          '<button class="btn btn-ghost btn-sm" id="btnCSV" style="flex:1">⬇ Excel (CSV)</button>' +
          '<button class="btn btn-ghost btn-sm" id="btnReq" style="flex:1">🧾 Material list</button>' +
        '</div>' +
      '</div></div>';
  }

  /* ---------------- PDF style, watermark & print options ---------------- */
  function docStyleCard() {
    var d = state.draft;
    var styles = [
      ['letterhead', 'Letterhead — official Al Bowry (recommended)'],
      ['classic', 'Classic — navy heading'],
      ['modern', 'Modern — blue band'],
      ['minimal', 'Minimal — no colour'],
      ['bold', 'Bold — bada total']
    ];
    var wmPresets = [
      ['', '— koi watermark nahi —'], ['DRAFT', 'DRAFT'], ['CANCELLED', 'CANCELLED'],
      ['QUOTATION', 'QUOTATION'], ['APPROVED', 'APPROVED'], ['PAID', 'PAID'],
      ['CONFIDENTIAL', 'CONFIDENTIAL'], ['__custom', 'Custom text…']
    ];
    function chk(key, label) {
      return '<label class="chk"><input type="checkbox" data-qb="' + key + '" ' + (d[key] ? 'checked' : '') + '> ' + label + '</label>';
    }
    function rng(key, min, max, step, label, suffix) {
      var v = d[key] === '' || d[key] === undefined ? 0 : d[key];
      return '<div class="field"><label>' + label + ' <span class="rng-val" data-for="' + key + '">' + v + (suffix || '') + '</span></label>' +
        '<input type="range" min="' + min + '" max="' + max + '" step="' + step + '" data-q="' + key + '" value="' + esc(v) + '"></div>';
    }

    return '<div class="card" style="margin-top:14px"><div class="card-head"><h3>4 · PDF Style, Watermark &amp; Print Options</h3>' +
      '<div class="spacer"></div><span class="hint">client ko kya dikhega — aap decide karein</span></div><div class="card-body">' +

      '<div class="grid g2">' +
        fld('PDF Style', '<select data-q="docStyle">' + styles.map(function (x) {
          return '<option value="' + x[0] + '" ' + (d.docStyle === x[0] ? 'selected' : '') + '>' + esc(x[1]) + '</option>';
        }).join('') + '</select>') +
        '<div class="field"><label>Print me dikhayein</label><div class="chk-row">' +
          chk('showLogo', 'Company logo') +
          chk('showMaterial', 'Raw material description') +
          chk('showTerms', 'Terms &amp; conditions') +
          chk('showPayment', 'Payment terms') +
          chk('showDelivery', 'Delivery note') +
        '</div></div>' +
      '</div>' +

      /* ---------- watermark ---------- */
      '<div class="wm-box">' +
        '<div class="wm-box-head">💧 Watermark ' +
          '<span class="hint">client ko dikhne wala background text (DRAFT / CANCELLED / QUOTATION…)</span></div>' +
        '<div class="grid g3">' +
          fld('Watermark text', '<select data-q="wmText">' + wmPresets.map(function (o) {
            return '<option value="' + o[0] + '" ' + ((d.wmText || '') === o[0] ? 'selected' : '') + '>' + esc(o[1]) + '</option>';
          }).join('') + '</select>') +
          fld('Custom text', '<input data-q="wmCustom" value="' + esc(d.wmCustom || '') + '" placeholder="apna text likhein">') +
          fld('Colour', '<select data-q="wmColor">' +
            [['#0B2545', 'Navy'], ['#d93025', 'Red'], ['#6A7A91', 'Grey'], ['#0f9d58', 'Green'], ['#C6A15B', 'Gold']]
              .map(function (o) { return '<option value="' + o[0] + '" ' + (d.wmColor === o[0] ? 'selected' : '') + '>' + o[1] + '</option>'; }).join('') +
          '</select>') +
        '</div>' +
        '<div class="grid g4" style="margin-top:10px">' +
          rng('wmSize', 6, 70, 1, 'Size', '') +
          rng('wmOpacity', 2, 60, 1, 'Opacity', '%') +
          rng('wmAngle', -60, 60, 5, 'Angle', '°') +
          '<div class="field"><label>Auto (status se)</label><div class="chk-row" style="padding-top:6px">' +
            '<label class="chk"><input type="checkbox" data-qb="wmAuto" ' + (d.wmAuto ? 'checked' : '') + '> Status se auto</label>' +
          '</div></div>' +
        '</div>' +
        '<div class="hint" id="wmHint" style="margin-top:6px"><b>Abhi print me:</b> ' +
          (watermarkText(d) ? '“' + esc(watermarkText(d)) + '”' : 'koi watermark nahi') +
          ' · Size 20 = default, 40 = bada, 10 = chhota · Custom text likhte hi "Status se auto" khud off ho jata hai.</div>' +
      '</div>' +

      '<div class="inline" style="margin-top:12px">' +
        '<button class="btn btn-ghost btn-sm" data-preview>👁️ Preview karein</button>' +
        '<span class="hint">Preview me final quotation dikhegi — phir Print / PDF karein.</span>' +
      '</div>' +
      '</div></div>';
  }

  /* ---------------- watermark helpers ---------------- */
  var WM_AUTO = { draft: 'DRAFT', rejected: 'CANCELLED', sent: 'QUOTATION', approved: 'APPROVED', expired: 'EXPIRED' };
  function watermarkText(q) {
    if (q.wmAuto) return WM_AUTO[String(q.status || 'Draft').toLowerCase()] || 'QUOTATION';
    if (q.wmText === '__custom') return (q.wmCustom || '').trim();
    return (q.wmText || '').trim();
  }
  /* "Abhi print me: …" line ko live update karta hai (poora re-render nahi) */
  function updateWmHint(d) {
    var el = document.getElementById('wmHint');
    if (!el) return;
    var t = watermarkText(d);
    el.innerHTML = '<b>Abhi print me:</b> ' + (t ? '“' + esc(t) + '”' : 'koi watermark nahi') +
      ' · Size 20 = default, 40 = bada, 10 = chhota · Custom text likhte hi "Status se auto" khud off ho jata hai.';
  }
  function watermarkHtml(q) {
    var t = watermarkText(q);
    if (!t) return '';
    var size = Number(q.wmSize) || 20;                 // 1 unit = 2mm
    var op = (q.wmOpacity === '' || q.wmOpacity === undefined) ? 9 : Number(q.wmOpacity);
    var ang = (q.wmAngle === '' || q.wmAngle === undefined) ? -30 : Number(q.wmAngle);
    var col = q.wmColor || '#0B2545';
    return '<div class="wm" aria-hidden="true"><span style="font-size:' + (size * 2) + 'mm;opacity:' + (op / 100) +
      ';transform:rotate(' + ang + 'deg);color:' + esc(col) + '">' + esc(t) + '</span></div>';
  }

  var CUR_NAMES = { AED: 'Dirhams', USD: 'US Dollars', EUR: 'Euros', GBP: 'Pounds', INR: 'Rupees', SAR: 'Saudi Riyals' };

  /* ---------------- OFFICIAL LETTERHEAD DOCUMENT (Al Bowry) ---------------- */
  function buildLetterheadDoc(q) {
    var db = S.get();
    var c = db.settings.company;
    var t = C.evalQuote(q);
    var cur = q.currency || db.settings.quoting.currency;
    var curLabel = esc(cur) + ' — ' + esc(CUR_NAMES[cur] || '');
    var showTerms = q.showTerms !== false;
    var showPayment = q.showPayment !== false;
    var showDelivery = q.showDelivery !== false;

    var rows = (q.lines || []).map(function (l, i) {
      var e = t.lines[i];
      var sub = [];
      if (l.L || l.W) sub.push('Size: ' + l.L + ' × ' + l.W + ' ' + (l.unit || 'mm'));
      if (q.showMaterial) {
        var names = (e.bom || []).map(function (b) { return b.name; });
        var uniq = names.filter(function (v, k) { return names.indexOf(v) === k; });
        if (uniq.length) sub.push(uniq.join(', '));
      }
      if (l.note) sub.push(l.note);
      return '<tr>' +
        '<td class="c">' + (i + 1) + '</td>' +
        '<td><b>' + esc(l.desc || '—') + '</b>' + (sub.length ? '<div class="desc-sub">' + esc(sub.join('  ·  ')) + '</div>' : '') + '</td>' +
        '<td class="c">' + (l.mode === 'lumpsum' ? 'L.S.' : 'Nos') + '</td>' +
        '<td class="c">' + esc(e.pieces || '') + '</td>' +
        '<td class="r">' + money(e.disc ? (e.grossRate || e.rate) : e.rate) + '</td>' +
        '<td class="c">' + (e.disc ? e.disc + '%' : '—') + '</td>' +
        '<td class="r"><b>' + money(e.amount) + '</b></td>' +
        '</tr>';
    }).join('');

    var tot = '';
    tot += '<tr><td>Subtotal</td><td>' + money(t.linesAmount) + '</td></tr>';
    if (t.overhead) tot += '<tr><td>Overhead (' + t.overheadPct + '%)</td><td>' + money(t.overhead) + '</td></tr>';
    if (t.transport) tot += '<tr><td>Transport / Delivery</td><td>' + money(t.transport) + '</td></tr>';
    if (t.discount) tot += '<tr><td>Discount' + (t.discountType === '%' ? ' (' + t.discountValue + '%)' : '') + '</td><td>− ' + money(t.discount) + '</td></tr>';
    tot += '<tr><td>Taxable Value</td><td>' + money(t.taxable) + '</td></tr>';
    tot += '<tr><td>VAT ' + t.vatPct + '%</td><td>' + money(t.vat) + '</td></tr>';
    if (t.roundOff) tot += '<tr><td>Round off</td><td>' + (t.roundOff > 0 ? '+' : '') + money(t.roundOff) + '</td></tr>';
    tot += '<tr class="g"><td>GRAND TOTAL</td><td>' + esc(cur) + ' ' + money(t.total) + '</td></tr>';

    return '<div class="doc doc-style-letterhead">' + watermarkHtml(q) +
      '<img class="lh-header" src="assets/letterhead-header.png" alt="Al Bowry" width="1574" height="257">' +

      '<h2 class="lh-title">QUOTATION</h2>' +
      '<div class="lh-sub">Estimate for Carpentry &amp; Fit-Out Works · Carpentry • Joinery • Fit-out • Exhibition</div>' +

      '<table class="lh-meta"><tr>' +
        '<td><span>QUOTATION NO.</span><b>' + esc(q.no) + '</b></td>' +
        '<td><span>DATE</span><b>' + S.dmy(q.date) + '</b></td>' +
        '<td><span>VALID TILL</span><b>' + S.dmy(q.validTill) + '</b></td>' +
        '<td><span>CURRENCY</span><b>' + curLabel + '</b></td>' +
      '</tr></table>' +

      '<div class="lh-two">' +
        '<div class="lh-box"><h4>QUOTED TO (CLIENT)</h4>' +
          '<b>' + esc(q.customer.name || '—') + '</b>' +
          (q.customer.company ? '<div>' + esc(q.customer.company) + '</div>' : '') +
          (q.customer.phone ? '<div>Mob: ' + esc(q.customer.phone) + '</div>' : '') +
          (q.customer.email ? '<div>Email: ' + esc(q.customer.email) + '</div>' : '') +
          (q.customer.address ? '<div>' + esc(q.customer.address) + '</div>' : '') +
          (q.customer.trn ? '<div>TRN: ' + esc(q.customer.trn) + '</div>' : '') +
        '</div>' +
        '<div class="lh-box"><h4>PROJECT / SITE</h4>' +
          '<b>' + esc(q.customer.project || '—') + '</b>' +
          (q.ref ? '<div>Your Ref: ' + esc(q.ref) + '</div>' : '') +
          '<div style="margin-top:6px">Prepared by: ' + esc(q.preparedBy || db.settings.quoting.preparedBy || c.name) + '</div>' +
          '<div>Status: ' + esc(q.status || 'Draft') + '</div>' +
        '</div>' +
      '</div>' +

      '<table class="lh-items"><thead><tr>' +
        '<th class="c" style="width:34px">S.NO</th><th>DESCRIPTION</th>' +
        '<th class="c" style="width:42px">UNIT</th><th class="c" style="width:38px">QTY</th>' +
        '<th class="r" style="width:74px">RATE</th><th class="c" style="width:42px">DISC</th>' +
        '<th class="r" style="width:84px">AMOUNT</th></tr></thead><tbody>' + rows + '</tbody></table>' +

      /* lh-fill: agar content ek page se kam hai to ye khaali jagah bhar deta hai,
         jisse totals/signature/footer A4 ke neeche chipak jayein (page khali na dikhe) */
      '<div class="lh-fill"></div>' +
      '<div class="lh-tail">' +
      '<div class="lh-bottom">' +
        '<div class="lh-words"><h5>AMOUNT IN WORDS</h5><b>' + esc(C.amountInWords(t.total, cur)) + '</b></div>' +
        '<table class="lh-tot">' + tot + '</table>' +
      '</div>' +

      (showPayment && q.paymentTerms ? '<div class="lh-band">PAYMENT TERMS</div><div class="lh-text">' + esc(q.paymentTerms) + '</div>' : '') +
      (showDelivery && q.delivery ? '<div class="lh-band alt">DELIVERY / COMPLETION</div><div class="lh-text">' + esc(q.delivery) + '</div>' : '') +
      (showTerms && q.terms ? '<div class="lh-band">TERMS &amp; CONDITIONS</div><div class="lh-text">' + esc(q.terms) + '</div>' : '') +

      '<div class="lh-sign">' +
        '<div><span>Prepared By</span><b>' + esc(q.preparedBy || db.settings.quoting.preparedBy || '—') + '</b></div>' +
        '<div><span>Client Acceptance</span><b>' + esc(q.customer.name || '—') + '</b></div>' +
        '<div><span>' + esc(c.name) + '</span><b>Authorized Signatory</b></div>' +
      '</div>' +

      /* pagefoot line hata di — ye letterhead footer image (email/web/address) ko
         duplicate kar rahi thi, is liye ab sirf footer image dikhti hai */
      '<img class="lh-footer" src="assets/letterhead-footer.png" alt="footer" width="1574" height="166">' +
      '</div>' +          /* /lh-tail */
      '</div>';
  }

  /* ================================================================== */
  /* QUOTATIONS LIST                                                    */
  /* ================================================================== */
  function viewQuotes() {
    var qs = S.get().quotes.slice();
    var s = (state.quoteSearch || '').toLowerCase();
    if (s) {
      qs = qs.filter(function (q) {
        return (q.no + ' ' + (q.customer.name || '') + ' ' + (q.customer.company || '') + ' ' + (q.customer.project || '')).toLowerCase().indexOf(s) >= 0;
      });
    }
    var rows = qs.map(function (q) {
      var t = C.evalQuote(q);
      return '<tr>' +
        '<td><b>' + esc(q.no) + '</b><div class="hint">' + S.dmy(q.date) + '</div></td>' +
        '<td>' + esc(q.customer.name || '—') + '<div class="hint">' + esc(q.customer.project || q.customer.company || '') + '</div></td>' +
        '<td class="n">' + money(t.total) + '<div class="hint">' + q.lines.length + ' items</div></td>' +
        '<td><span class="pill ' + statusClass(q.status) + '">' + esc(q.status) + '</span></td>' +
        '<td class="actions">' +
          '<button class="mini" data-open="' + q.id + '" title="Edit">✎</button>' +
          '<button class="mini" data-pdf="' + q.id + '" title="Print / PDF">🖨</button>' +
          '<button class="mini" data-dupq="' + q.id + '" title="Duplicate">⧉</button>' +
          '<button class="mini danger" data-delq="' + q.id + '" title="Delete">🗑</button>' +
        '</td></tr>';
    }).join('');

    return '<div class="page-head"><div><h1>Quotations</h1><p>' + qs.length + ' quotations</p></div>' +
      '<div class="spacer"></div><button class="btn btn-primary" data-newquote>＋ New Quotation</button></div>' +
      '<div class="card"><div class="card-head"><input id="qSearch" placeholder="Search quote no / customer / project…" value="' + esc(state.quoteSearch) + '" style="max-width:340px"></div>' +
      '<div class="table-wrap">' + (rows ? '<table class="data"><thead><tr><th>Quote</th><th>Customer</th><th class="n">Total</th><th>Status</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>'
        : '<div class="empty"><div class="big">📄</div>Koi quotation nahi mila.</div>') + '</div></div>';
  }

  /* ================================================================== */
  /* MATERIALS                                                          */
  /* ================================================================== */
  function viewMaterials() {
    var mats = S.get().materials.slice();
    var s = (state.matSearch || '').toLowerCase();
    if (s) mats = mats.filter(function (m) { return (m.name + ' ' + m.code + ' ' + m.category).toLowerCase().indexOf(s) >= 0; });
    if (state.matCat) mats = mats.filter(function (m) { return m.category === state.matCat; });

    var rows = mats.map(function (m) {
      return '<tr>' +
        '<td><b>' + esc(m.name) + '</b><div class="hint">' + esc(m.code || '—') + ' · ' + esc(m.category) + '</div></td>' +
        '<td><span class="pill grey">' + KIND_LABEL[m.kind] + '</span>' + (m.kind === 'sheet' && m.sheetL ? '<div class="hint">' + m.sheetL + '×' + m.sheetW + ' mm · ' + C.r1(C.sheetAreaSqft(m)) + ' sq.ft</div>' : '') + '</td>' +
        '<td class="n">' + money(m.rate) + '<div class="hint">per ' + C.materialUnit(m) + '</div></td>' +
        '<td class="n"><span class="pill ' + (Number(m.wastage) > 10 ? 'amber' : 'blue') + '">' + m.wastage + '%</span></td>' +
        '<td class="actions"><button class="mini" data-editmat="' + m.id + '">✎</button><button class="mini danger" data-delmat="' + m.id + '">🗑</button></td>' +
        '</tr>';
    }).join('');

    return '<div class="page-head"><div><h1>Raw Materials &amp; Rates</h1><p>Material ka rate + wastage % ek baar feed karein — har quotation me automatic use hoga.</p></div>' +
      '<div class="spacer"></div>' +
      '<button class="btn btn-ghost" id="btnMatImport">⬆ Import CSV</button>' +
      '<button class="btn btn-ghost" id="btnMatCSV">⬇ Export</button>' +
      '<button class="btn btn-primary" id="btnAddMat">＋ Add Material</button>' +
      '<input type="file" id="matFile" accept=".csv,.json,text/csv,application/json" style="display:none"></div>' +
      '<div class="card"><div class="card-head">' +
        '<input id="matSearch" placeholder="Search material…" value="' + esc(state.matSearch) + '" style="max-width:260px">' +
        '<select id="matCat" style="max-width:200px"><option value="">All categories</option>' +
          S.CATEGORIES.map(function (c) { return '<option ' + (state.matCat === c ? 'selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select>' +
        '<div class="spacer"></div><span class="hint">' + mats.length + ' materials</span>' +
      '</div><div class="table-wrap">' + (rows ? '<table class="data"><thead><tr><th>Material</th><th>Type</th><th class="n">Rate</th><th class="n">Wastage</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>'
        : '<div class="empty"><div class="big">🧱</div>Koi material nahi mila.</div>') + '</div></div>';
  }

  function materialModal(id) {
    var m = id ? S.material(id) : { id: '', code: '', name: '', category: S.CATEGORIES[0], kind: 'sheet', rate: '', wastage: 8, sheetL: 2440, sheetW: 1220, unit: 'sheet', supplier: '', notes: '' };
    var kindOpts = S.MATERIAL_KINDS.map(function (k) { return '<option value="' + k.id + '" ' + (m.kind === k.id ? 'selected' : '') + '>' + esc(k.name) + '</option>'; }).join('');
    var body = '<div class="grid g2">' +
      fld('Material Name *', '<input id="mName" value="' + esc(m.name) + '" placeholder="e.g. Plywood 18mm 8×4">') +
      fld('Code / Short name', '<input id="mCode" value="' + esc(m.code) + '" placeholder="PLY18">') +
      fld('Category', '<select id="mCat">' + S.CATEGORIES.map(function (c) { return '<option ' + (m.category === c ? 'selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select>') +
      fld('How is it bought?', '<select id="mKind">' + kindOpts + '</select>') +
      fld('Rate (' + (S.get().settings.quoting.currency) + ')', '<input type="number" step="any" id="mRate" value="' + esc(m.rate) + '" placeholder="95">') +
      fld('Wastage %', '<input type="number" step="any" id="mWaste" value="' + esc(m.wastage) + '" placeholder="8">') +
      '</div>' +
      '<div class="grid g3" id="sheetRow" style="margin-top:12px">' +
      fld('Sheet Length (mm)', '<input type="number" step="any" id="mSheetL" value="' + esc(m.sheetL) + '" placeholder="2440">') +
      fld('Sheet Width (mm)', '<input type="number" step="any" id="mSheetW" value="' + esc(m.sheetW) + '" placeholder="1220">') +
      fld('Unit label', '<input id="mUnit" value="' + esc(m.unit) + '" placeholder="sheet / sqft / lm / kg">') +
      '</div>' +
      '<div class="grid g2" style="margin-top:12px">' +
      fld('Supplier', '<input id="mSupplier" value="' + esc(m.supplier) + '">') +
      fld('Notes', '<input id="mNotes" value="' + esc(m.notes) + '">') +
      '</div>' +
      '<div class="hint" style="margin-top:12px">Sheet type me app pehle required area (sq.ft) nikaalta hai, wastage % add karta hai, phir kitni poori sheet lagegi wo count karta hai.</div>';
    var back = modal(id ? 'Edit Material' : 'Add Material', body,
      '<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" id="mSave">Save Material</button>');
    var kindSel = $('#mKind', back);
    function toggleSheet() {
      var isSheet = kindSel.value === 'sheet';
      $('#sheetRow', back).style.display = isSheet ? 'grid' : 'none';
    }
    kindSel.addEventListener('change', toggleSheet); toggleSheet();

    $('#mSave', back).addEventListener('click', function () {
      var name = $('#mName', back).value.trim();
      if (!name) { toast('Material ka naam daalein', 'err'); return; }
      var obj = {
        id: m.id, code: $('#mCode', back).value.trim(), name: name,
        category: $('#mCat', back).value, kind: kindSel.value,
        rate: S.num($('#mRate', back).value), wastage: S.num($('#mWaste', back).value),
        sheetL: S.num($('#mSheetL', back).value), sheetW: S.num($('#mSheetW', back).value),
        unit: $('#mUnit', back).value.trim(), supplier: $('#mSupplier', back).value.trim(), notes: $('#mNotes', back).value.trim()
      };
      S.saveMaterial(obj); closeModal(back); render(); toast('Material saved', 'ok');
    });
  }

  /* ================================================================== */
  /* TEMPLATES                                                          */
  /* ================================================================== */
  function viewTemplates() {
    var recs = S.get().recipes;
    var cards = recs.map(function (r) {
      var lines = r.lines.map(function (l) {
        var m = S.material(l.materialId);
        return '<div class="hint">• ' + esc(m ? m.name : '⚠ missing') + ' — <b>' + esc(basisText(l.basis)) + '</b> × ' + l.factor + (l.wastage !== '' && l.wastage !== undefined ? ' (wastage ' + l.wastage + '%)' : '') + '</div>';
      }).join('');
      return '<div class="card" style="margin-bottom:12px"><div class="card-head">' +
        '<h3>' + esc(r.name) + '</h3><div class="spacer"></div>' +
        '<span class="pill blue">Labour ' + r.labourRate + ' / ' + r.labourBasis + '</span>' +
        '<button class="mini" data-edittpl="' + r.id + '">✎</button>' +
        '<button class="mini danger" data-deltpl="' + r.id + '">🗑</button></div>' +
        '<div class="card-body tight">' + lines + (r.notes ? '<div class="hint" style="margin-top:6px">📝 ' + esc(r.notes) + '</div>' : '') + '</div></div>';
    }).join('');

    return '<div class="page-head"><div><h1>Product Templates</h1><p>Ek product (door, wardrobe, cabinet) me kaun-kaun se material aur kitna lagega — yahi formula quotation me use hota hai.</p></div>' +
      '<div class="spacer"></div><button class="btn btn-primary" id="btnAddTpl">＋ New Template</button></div>' +
      (cards || '<div class="card"><div class="empty">Koi template nahi.</div></div>');
  }

  function basisText(b) {
    return ({
      area: 'Area (L×W)', perimeter: 'Perimeter 2(L+W)', length: 'Running length',
      nos: 'Per piece', fixed: 'Fixed qty'
    })[b] || b;
  }

  function templateModal(id) {
    var r = id ? S.recipe(id) : { id: '', name: '', category: 'Doors', sizeBasis: 'area', labourBasis: 'sqft', labourRate: 20, lines: [{ materialId: '', basis: 'area', factor: 1, wastage: '' }], notes: '' };
    r = JSON.parse(JSON.stringify(r));
    var mats = S.get().materials;

    function lineRow(l, i) {
      return '<div class="fgrid tpl-line" style="margin-bottom:8px;align-items:flex-end">' +
        '<div class="field wide"><label>Material</label><select data-f="materialId">' +
          '<option value="">— select —</option>' +
          mats.map(function (m) { return '<option value="' + m.id + '" ' + (l.materialId === m.id ? 'selected' : '') + '>' + esc(m.name) + ' [' + C.materialUnit(m) + ']</option>'; }).join('') +
        '</select></div>' +
        '<div class="field" style="flex:1 1 130px"><label>Basis</label><select data-f="basis">' +
          [['area', 'Area'], ['perimeter', 'Perimeter'], ['length', 'Running length'], ['nos', 'Per piece'], ['fixed', 'Fixed qty']]
            .map(function (o) { return '<option value="' + o[0] + '" ' + (l.basis === o[0] ? 'selected' : '') + '>' + o[1] + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="field" style="flex:0 0 84px"><label>Factor</label><input type="number" step="any" data-f="factor" value="' + esc(l.factor) + '"></div>' +
        '<div class="field" style="flex:0 0 100px"><label>Wastage %</label><input type="number" step="any" data-f="wastage" value="' + esc(l.wastage) + '" placeholder="auto"></div>' +
        '<button class="mini danger" data-rmline="' + i + '">🗑</button>' +
        '</div>';
    }

    var body = '<div class="grid g2">' +
      fld('Template Name *', '<input id="tName" value="' + esc(r.name) + '" placeholder="e.g. Door — Panel">') +
      fld('Category', '<input id="tCat" value="' + esc(r.category) + '" placeholder="Doors">') +
      fld('Labour Basis', '<select id="tLabourBasis">' +
        [['sqft', 'per sq.ft'], ['sqm', 'per sq.m'], ['nos', 'per piece'], ['lm', 'per l.m'], ['lumpsum', 'lump sum']]
          .map(function (o) { return '<option value="' + o[0] + '" ' + (r.labourBasis === o[0] ? 'selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>') +
      fld('Labour Rate', '<input type="number" step="any" id="tLabourRate" value="' + esc(r.labourRate) + '">') +
      '</div>' +
      '<h4 style="margin:16px 0 8px;font-size:12px;color:#0B2545;text-transform:uppercase;letter-spacing:.6px">Material Formula</h4>' +
      '<div id="tLines">' + r.lines.map(lineRow).join('') + '</div>' +
      '<button class="btn btn-soft btn-sm" id="tAddLine">＋ Material line add karein</button>' +
      '<div class="grid" style="margin-top:12px">' + fld('Notes', '<input id="tNotes" value="' + esc(r.notes) + '">') + '</div>' +
      '<div class="hint" style="margin-top:10px">Factor ka matlab: 1 = ek piece ka pura area/length; 2 = dono side laminate; 2.4 = 2.4 guna board (carcass + shutters).</div>';

    var back = modal(id ? 'Edit Template' : 'New Template', body,
      '<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" id="tSave">Save Template</button>', true);

    function collectLines() {
      return $$('.tpl-line', back).map(function (row) {
        return {
          materialId: $('[data-f=materialId]', row).value,
          basis: $('[data-f=basis]', row).value,
          factor: S.num($('[data-f=factor]', row).value, 1),
          wastage: $('[data-f=wastage]', row).value
        };
      }).filter(function (l) { return l.materialId; });
    }
    function rerenderLines() {
      $('#tLines', back).innerHTML = r.lines.map(lineRow).join('');
      bindLineBtns();
      bindAutoBasis();
    }
    function bindAutoBasis() {
      $$('.tpl-line', back).forEach(function (row) {
        var mSel = $('[data-f=materialId]', row), bSel = $('[data-f=basis]', row);
        if (!mSel || !bSel) return;
        mSel.onchange = function () {
          bSel.value = naturalBasis(S.material(mSel.value), bSel.value);
        };
      });
    }
    bindAutoBasis();

    function bindLineBtns() {
      $$('[data-rmline]', back).forEach(function (b) {
        b.onclick = function () {
          r.lines = collectLines();
          r.lines.splice(Number(b.dataset.rmline), 1);
          rerenderLines();
        };
      });
    }
    bindLineBtns();

    $('#tAddLine', back).onclick = function () {
      r.lines = collectLines();
      r.lines.push({ materialId: '', basis: 'area', factor: 1, wastage: '' });
      rerenderLines();
    };

    $('#tSave', back).onclick = function () {
      var name = $('#tName', back).value.trim();
      if (!name) { toast('Template ka naam daalein', 'err'); return; }
      var lines = collectLines();
      if (!lines.length) { toast('Kam se kam ek material line chahiye', 'err'); return; }
      S.saveRecipe({
        id: r.id, name: name, category: $('#tCat', back).value.trim(),
        sizeBasis: r.sizeBasis, labourBasis: $('#tLabourBasis', back).value,
        labourRate: S.num($('#tLabourRate', back).value), lines: lines,
        notes: $('#tNotes', back).value.trim()
      });
      closeModal(back); render(); toast('Template saved', 'ok');
    };
  }

  /* ================================================================== */
  /* SETTINGS                                                           */
  /* ================================================================== */
  function viewSettings() {
    var st = S.get().settings, c = st.company, q = st.quoting;
    return '<div class="page-head"><div><h1>Settings</h1><p>Company detail, default margin, VAT aur backup.</p></div></div>' +
      '<div class="card"><div class="card-head"><h3>Company</h3></div><div class="card-body"><div class="grid g2">' +
        fld('Company Name', '<input data-s="name" value="' + esc(c.name) + '">') +
        fld('Tagline', '<input data-s="tagline" value="' + esc(c.tagline) + '">') +
        fld('Address', '<input data-s="address" value="' + esc(c.address) + '">') +
        fld('Phone', '<input data-s="phone" value="' + esc(c.phone) + '">') +
        fld('Mobile', '<input data-s="mobile" value="' + esc(c.mobile) + '">') +
        fld('TRN', '<input data-s="trn" value="' + esc(c.trn) + '">') +
        fld('Email', '<input data-s="email" value="' + esc(c.email) + '">') +
        fld('Website', '<input data-s="website" value="' + esc(c.website) + '">') +
      '</div></div></div>' +
      '<div class="card"><div class="card-head"><h3>Quotation Defaults</h3></div><div class="card-body"><div class="grid g4">' +
        fld('Currency', '<input data-q2="currency" value="' + esc(q.currency) + '">') +
        fld('Quote Prefix', '<input data-q2="prefix" value="' + esc(q.prefix) + '">') +
        fld('Next Number', '<input type="number" data-q2="nextNo" value="' + esc(q.nextNo) + '">') +
        fld('Validity (days)', '<input type="number" data-q2="validityDays" value="' + esc(q.validityDays) + '">') +
        fld('Default Prepared By (signature)', '<input data-q2="preparedBy" value="' + esc(q.preparedBy || '') + '" placeholder="e.g. Mayank Naglina">') +
        fld('Default Margin %', '<input type="number" step="any" data-q2="margin" value="' + esc(q.margin) + '">') +
        fld('Default Overhead %', '<input type="number" step="any" data-q2="overhead" value="' + esc(q.overhead) + '">') +
        fld('VAT %', '<input type="number" step="any" data-q2="vat" value="' + esc(q.vat) + '">') +
        fld('Default PDF Style', '<select data-q2="docStyle">' +
          [['classic', 'Classic'], ['modern', 'Modern'], ['minimal', 'Minimal'], ['bold', 'Bold']].map(function (o) {
            return '<option value="' + o[0] + '" ' + (q.docStyle === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
          }).join('') + '</select>') +
        fld('Print me material dikhayein?', '<select data-q2b="showMaterialOnPrint"><option value="0" ' + (!q.showMaterialOnPrint ? 'selected' : '') + '>Nahi (recommended)</option><option value="1" ' + (q.showMaterialOnPrint ? 'selected' : '') + '>Haan</option></select>') +
        fld('Print me logo dikhayein?', '<select data-q2b="showLogo"><option value="1" ' + (q.showLogo !== false ? 'selected' : '') + '>Haan</option><option value="0" ' + (q.showLogo === false ? 'selected' : '') + '>Nahi</option></select>') +
        fld('Size Unit', '<select data-q2="sizeUnit"><option ' + (q.sizeUnit === 'mm' ? 'selected' : '') + '>mm</option><option ' + (q.sizeUnit === 'cm' ? 'selected' : '') + '>cm</option><option ' + (q.sizeUnit === 'in' ? 'selected' : '') + '>in</option><option ' + (q.sizeUnit === 'ft' ? 'selected' : '') + '>ft</option></select>') +
        '</div><div class="grid g2" style="margin-top:12px">' +
        fld('Default Payment Terms', '<textarea data-q2="paymentTerms">' + esc(q.paymentTerms) + '</textarea>') +
        fld('Default Delivery', '<textarea data-q2="delivery">' + esc(q.delivery) + '</textarea>') +
        '</div><div style="margin-top:12px">' + fld('Default Terms &amp; Conditions', '<textarea data-q2="terms" rows="5">' + esc(q.terms) + '</textarea>') + '</div>' +
      '</div></div>' +
      '<div class="card"><div class="card-head"><h3>Data &amp; Backup</h3><div class="spacer"></div><span class="hint">Data isi browser me save hota hai</span></div>' +
      '<div class="card-body"><div class="inline" style="flex-wrap:wrap">' +
        '<button class="btn btn-ghost" id="btnBackup">⬇ Backup (.json)</button>' +
        '<button class="btn btn-ghost" id="btnRestore">⬆ Restore Backup</button>' +
        '<button class="btn btn-danger" id="btnReset">Reset All Data</button>' +
        '<input type="file" id="fileRestore" accept="application/json" style="display:none">' +
      '</div><div class="hint" style="margin-top:10px">Backup file ko phone/PC/laptop me safe rakhein. Naye device par Restore se pura data wapas aa jayega.</div>' +
      '</div></div>';
  }

  /* ================================================================== */
  /* BINDINGS                                                           */
  /* ================================================================== */
  function bind() {
    /* nav */
    $$('#nav button').forEach(function (b) {
      b.onclick = function () { nav(b.dataset.view); };
    });
    var help = $('#btnHelp');
    if (help) help.onclick = showHelp;

    if (state.view === 'dashboard') bindDashboard();
    if (state.view === 'builder') bindBuilder();
    if (state.view === 'quotes') bindQuotes();
    if (state.view === 'materials') bindMaterials();
    if (state.view === 'templates') bindTemplates();
    if (state.view === 'settings') bindSettings();
  }

  function bindDashboard() {
    $$('[data-newquote]').forEach(function (b) { b.onclick = function () { state.draft = newDraft(); nav('builder'); }; });
    $$('[data-goto]').forEach(function (b) { b.onclick = function () { nav(b.dataset.goto); }; });
    $$('[data-open]').forEach(function (b) { b.onclick = function () { openQuote(b.dataset.open); }; });
  }

  function bindQuotes() {
    var s = $('#qSearch');
    if (s) s.oninput = function () { state.quoteSearch = s.value; render(); var el = $('#qSearch'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } };
    $$('[data-newquote]').forEach(function (b) { b.onclick = function () { state.draft = newDraft(); nav('builder'); }; });
    $$('[data-open]').forEach(function (b) { b.onclick = function () { openQuote(b.dataset.open); }; });
    $$('[data-pdf]').forEach(function (b) { b.onclick = function () { printQuote(S.quote(b.dataset.pdf)); }; });
    $$('[data-dupq]').forEach(function (b) {
      b.onclick = function () {
        var q = JSON.parse(JSON.stringify(S.quote(b.dataset.dupq)));
        q.id = ''; q.no = S.nextQuoteNo(); q.date = S.today(); q.status = 'Draft';
        S.saveQuote(q); S.bumpQuoteNo(); render(); toast('Quotation duplicate ho gayi', 'ok');
      };
    });
    $$('[data-delq]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm('Ye quotation delete karni hai?')) return;
        S.deleteQuote(b.dataset.delq); render(); toast('Deleted');
      };
    });
  }

  function bindMaterials() {
    var s = $('#matSearch');
    if (s) s.oninput = function () { state.matSearch = s.value; var pos = s.value.length; render(); var el = $('#matSearch'); if (el) { el.focus(); el.setSelectionRange(pos, pos); } };
    var cat = $('#matCat');
    if (cat) cat.onchange = function () { state.matCat = cat.value; render(); };
    $('#btnAddMat').onclick = function () { materialModal(null); };
    $$('[data-editmat]').forEach(function (b) { b.onclick = function () { materialModal(b.dataset.editmat); }; });
    $$('[data-delmat]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm('Material delete karein? Templates me jo lines ise use karti hain wo kaam nahi karengi.')) return;
        S.deleteMaterial(b.dataset.delmat); render(); toast('Material deleted');
      };
    });
    $('#btnMatCSV').onclick = function () { exportMaterialsCSV(); };
    $('#btnMatImport').onclick = function () { $('#matFile').click(); };
    $('#matFile').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var n = importMaterials(String(rd.result), f.name);
          render(); toast(n + ' material import ho gaye', 'ok');
        } catch (err) { toast('Import fail: ' + err.message, 'err'); }
      };
      rd.readAsText(f);
      e.target.value = '';
    };
  }

  /* ---------------- material import (CSV / JSON) ---------------- */
  function parseCSV(text) {
    var rows = [], row = [], cur = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) {
        if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += ch;
      } else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cur); cur = ''; }
      else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (ch === '\r') { /* skip */ }
      else cur += ch;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return r.join('').trim() !== ''; });
  }

  var KIND_MAP = {
    sheet: 'sheet', 'sheet / board': 'sheet', board: 'sheet',
    area: 'area', 'area rate': 'area', sqft: 'area', 'per sqft': 'area',
    length: 'length', 'length rate': 'length', lm: 'length',
    piece: 'piece', 'per piece': 'piece', nos: 'piece',
    liquid: 'liquid', kg: 'liquid', ltr: 'liquid', 'weight/volume': 'liquid'
  };

  function importMaterials(text, fileName) {
    var list = [];
    if (/\.json$/i.test(fileName) || text.trim().charAt(0) === '{' || text.trim().charAt(0) === '[') {
      var obj = JSON.parse(text);
      list = Array.isArray(obj) ? obj : (obj.materials || []);
    } else {
      var rows = parseCSV(text);
      if (!rows.length) throw new Error('file khali hai');
      var start = 0;
      if (/name|material/i.test(rows[0].join(' '))) start = 1;   // header row
      for (var i = start; i < rows.length; i++) {
        var r = rows[i];
        if (!r[1] && !r[0]) continue;
        var kindRaw = String(r[3] || 'area').toLowerCase().trim();
        list.push({
          code: r[0], name: r[1] || r[0], category: r[2] || 'Other',
          kind: KIND_MAP[kindRaw] || 'area',
          rate: S.num(r[4]), unit: r[5] || '',
          wastage: S.num(r[6], 8), sheetL: S.num(r[7]), sheetW: S.num(r[8]), supplier: r[9] || ''
        });
      }
    }
    var added = 0;
    var mats = S.get().materials;
    list.forEach(function (m) {
      if (!m || !m.name) return;
      var kind = KIND_MAP[String(m.kind || '').toLowerCase()] || 'area';
      var existing = null;
      for (var j = 0; j < mats.length; j++) {
        if ((m.code && mats[j].code && mats[j].code.toLowerCase() === String(m.code).toLowerCase()) ||
            mats[j].name.toLowerCase() === String(m.name).toLowerCase()) { existing = mats[j]; break; }
      }
      var obj = {
        id: existing ? existing.id : '',
        code: m.code || '', name: m.name, category: m.category || 'Other', kind: kind,
        rate: S.num(m.rate), wastage: S.num(m.wastage, 8),
        sheetL: S.num(m.sheetL), sheetW: S.num(m.sheetW),
        unit: m.unit || '', supplier: m.supplier || '', notes: m.notes || ''
      };
      S.saveMaterial(obj);
      added++;
    });
    return added;
  }

  function bindTemplates() {
    $('#btnAddTpl').onclick = function () { templateModal(null); };
    $$('[data-edittpl]').forEach(function (b) { b.onclick = function () { templateModal(b.dataset.edittpl); }; });
    $$('[data-deltpl]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm('Template delete karein?')) return;
        S.deleteRecipe(b.dataset.deltpl); render(); toast('Template deleted');
      };
    });
  }

  function bindSettings() {
    $$('[data-s]').forEach(function (el) {
      el.onchange = el.oninput = function () {
        S.get().settings.company[el.dataset.s] = el.value; S.save();
      };
    });
    $$('[data-q2]').forEach(function (el) {
      el.onchange = el.oninput = function () {
        var k = el.dataset.q2;
        S.get().settings.quoting[k] = (el.type === 'number') ? S.num(el.value) : el.value;
        S.save();
      };
    });
    $$('[data-q2b]').forEach(function (el) {
      el.onchange = function () {
        S.get().settings.quoting[el.dataset.q2b] = (el.value === '1');
        S.save();
      };
    });
    $('#btnBackup').onclick = function () { download('albowry-quotation-backup-' + S.today() + '.json', S.exportJSON(), 'application/json'); };
    $('#btnRestore').onclick = function () { $('#fileRestore').click(); };
    $('#fileRestore').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try { S.importJSON(rd.result); state.draft = null; render(); toast('Backup restore ho gaya', 'ok'); }
        catch (err) { toast('File galat hai: ' + err.message, 'err'); }
      };
      rd.readAsText(f);
    };
    $('#btnReset').onclick = function () {
      if (!confirm('Sab kuch (quotations, materials, templates) reset ho jayega. Sure?')) return;
      S.resetAll(); state.draft = null; render(); toast('Fresh data load ho gaya', 'ok');
    };
  }

  /* ---------------- builder bindings ---------------- */
  function bindBuilder() {
    var d = state.draft;

    /* quote level inputs */
    $$('[data-q]').forEach(function (el) {
      var k = el.dataset.q;
      el.oninput = function () {
        if (k === 'validityDays') {
          d.validTill = S.addDays(d.date, S.num(el.value));
          var vt = $('[data-q="validTill"]'); if (vt) vt.value = d.validTill;
          return;
        }
        if (k === 'transport' || k === 'discount' || k === 'overhead' || k === 'vat') d[k] = el.value;
        else d[k] = el.value;

        /* --- watermark: custom text likhne par wo apne aap select ho + auto off --- */
        if (k === 'wmCustom' && String(el.value || '').trim()) {
          d.wmText = '__custom';
          if (d.wmAuto) {
            d.wmAuto = false;
            var cbA = $('[data-qb="wmAuto"]'); if (cbA) cbA.checked = false;
          }
          var selC = $('[data-q="wmText"]'); if (selC) selC.value = '__custom';
        }
        if (k === 'wmText' || k === 'wmCustom' || k === 'wmColor') {
          if (k === 'wmText' && el.value && el.value !== '__custom' && d.wmAuto) {
            /* preset chunne par bhi auto off, taaki jo chuna hai wahi print ho */
            d.wmAuto = false;
            var cbB = $('[data-qb="wmAuto"]'); if (cbB) cbB.checked = false;
          }
          if (k === 'wmText' && el.value === '__custom') {
            var ci = $('[data-q="wmCustom"]'); if (ci) ci.focus();
          }
          updateWmHint(d);
        }
        /* slider ke saath value label update */
        var lbl = $('[data-for="' + k + '"]');
        if (lbl) {
          var sfx = (k === 'wmOpacity') ? '%' : (k === 'wmAngle' ? '°' : '');
          lbl.textContent = el.value + sfx;
        }
        if (k === 'date') { var vd = $('[data-q="validityDays"]'); if (vd) d.validTill = S.addDays(el.value, S.num(vd.value)); var vt2 = $('[data-q="validTill"]'); if (vt2) vt2.value = d.validTill; }
        refreshTotals();
      };
    });
    $$('[data-c]').forEach(function (el) {
      var k = el.dataset.c;
      el.oninput = function () { d.customer[k] = el.value; };
    });
    $$('[data-qb]').forEach(function (el) {
      el.onchange = function () {
        d[el.dataset.qb] = el.checked;
        if (el.dataset.qb === 'wmAuto') render();   // watermark select enable/disable refresh
      };
    });
    $$('[data-preview]').forEach(function (b) { b.onclick = function () { previewQuote(d); }; });
    var st = $('#qStatus'); if (st) st.onchange = function () { d.status = st.value; };

    /* add / reset */
    $$('[data-add]').forEach(function (b) {
      b.onclick = function () {
        var l = newLine(b.dataset.add);
        d.lines.push(l);
        render();
        setTimeout(function () { window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }, 30);
      };
    });
    var reset = $('#btnReset'); if (reset) reset.onclick = function () { if (confirm('Naya blank quotation?')) { state.draft = newDraft(); render(); } };

    /* per line */
    $$('.line-card').forEach(function (card) {
      bindLine(card, d);
    });

  }

  function bindLine(card, d) {
    var id = card.dataset.id;
    var line = d.lines.filter(function (x) { return x.id === id; })[0];
    if (!line) return;

    $$('[data-l]', card).forEach(function (el) {
      var f = el.dataset.l;
      el.onchange = el.oninput = function () {
        var structural = (f === 'mode' || f === 'templateId' || f === 'materialId' || f === 'unit' || f === 'basis');
        if (f === 'qty' || f === 'L' || f === 'W' || f === 'factor' || f === 'wastage' || f === 'labourRate' || f === 'margin' || f === 'extra' || f === 'amount' || f === 'disc') {
          line[f] = el.value === '' ? '' : el.value;
        } else {
          line[f] = el.value;
        }
        if (f === 'templateId') {
          var r = S.recipe(el.value);
          if (r && (!line.desc || d.lines.some(function (x) { return x.desc === (S.recipe(x.templateId) || {}).name; }))) {
            line.desc = r.name;
            var de = $('[data-l="desc"]', card); if (de) de.value = r.name;
          }
        }
        if (f === 'desc2') { line.note = el.value; return; }
        if (f === 'materialId' && line.mode === 'material') {
          line.basis = naturalBasis(S.material(line.materialId), line.basis);
        }
        if (structural) { render(); return; }
        updateLine(card, line);
        refreshTotals();
      };
    });

    /* ---- multiple material rows ---- */
    $$('.mrow', card).forEach(function (row) {
      var mi = Number(row.dataset.mrow);
      $$('[data-mf]', row).forEach(function (el) {
        el.onchange = el.oninput = function () {
          if (!line.materials) line.materials = [];
          var mr = line.materials[mi] || { materialId: '', basis: 'area', factor: 1, wastage: '' };
          var f = el.dataset.mf;
          mr[f] = (f === 'materialId' || f === 'basis') ? el.value : (el.value === '' ? '' : el.value);
          if (f === 'materialId') {
            /* material badla -> basis apne aap uski nature par */
            mr.basis = naturalBasis(S.material(mr.materialId), mr.basis);
          }
          line.materials[mi] = mr;
          if (f === 'materialId') { render(); return; }   /* basis dropdown refresh ho jaye */
          updateLine(card, line);
          refreshTotals();
        };
      });
    });
    var addRow = $('[data-addmrow]', card);
    if (addRow) addRow.onclick = function () {
      if (!line.materials) line.materials = [];
      line.materials.push({ materialId: '', basis: 'area', factor: 1, wastage: '' });
      render();
    };
    $$('[data-rmmrow]', card).forEach(function (b) {
      b.onclick = function () {
        line.materials.splice(Number(b.dataset.rmmrow), 1);
        if (!line.materials.length) line.materials.push({ materialId: '', basis: 'area', factor: 1, wastage: '' });
        render();
      };
    });
    var conv = $('[data-convert]', card);
    if (conv) conv.onclick = function () {
      var r = S.recipe(line.templateId);
      if (!r) { toast('Pehle template select karein', 'err'); return; }
      line.mode = 'multi';
      line.materials = r.lines.map(function (x) {
        return { materialId: x.materialId, basis: x.basis, factor: x.factor, wastage: x.wastage };
      });
      if (!line.labourBasis) line.labourBasis = r.labourBasis || 'sqft';
      if (line.labourRate === '' || line.labourRate === undefined) line.labourRate = r.labourRate || '';
      render();
      toast('Ab har material khud edit kar sakte hain', 'ok');
    };

    var det = $('[data-detail]', card);
    if (det) det.onclick = function () {
      var bom = $('.bom', card);
      if (!bom) return;
      var open = bom.style.display !== 'none';
      bom.style.display = open ? 'none' : 'block';
      det.textContent = open ? '▾ material detail' : '▴ material detail';
    };
    var dup = $('[data-dup]', card);
    if (dup) dup.onclick = function () {
      var copy = JSON.parse(JSON.stringify(line)); copy.id = S.uid('L');
      d.lines.splice(d.lines.indexOf(line) + 1, 0, copy);
      render();
    };
    var del = $('[data-del]', card);
    if (del) del.onclick = function () {
      d.lines = d.lines.filter(function (x) { return x.id !== line.id; });
      render();
    };
  }

  function updateLine(card, line) {
    var e = C.evalLine(line, S.get().settings);
    var amt = $('[data-amt]', card);
    if (amt) amt.textContent = ccy() + money(e.amount);
    var calc = $('[data-calc]', card);
    if (calc) calc.innerHTML = calcStripHtml(e) + bomHtml(e);
    // rebind detail toggle
    var det = $('[data-detail]', card);
    if (det) det.onclick = function () {
      var bom = $('.bom', card); if (!bom) return;
      var open = bom.style.display !== 'none';
      bom.style.display = open ? 'none' : 'block';
      det.textContent = open ? '▾ material detail' : '▴ material detail';
    };
  }

  function refreshTotals() {
    var host = $('.sticky');
    if (host) host.innerHTML = totalsCardHtml();
  }

  function saveDraft() {
    var d = state.draft;
    if (!d.customer.name.trim()) { toast('Customer ka naam daalein', 'err'); return; }
    if (!d.lines.length) { toast('Kam se kam ek item add karein', 'err'); return; }
    var isNew = !d.id;
    if (isNew) d.no = S.nextQuoteNo();
    var payload = JSON.parse(JSON.stringify(d));
    S.saveQuote(payload);
    d.id = payload.id;
    if (isNew) S.bumpQuoteNo();
    toast('Quotation ' + d.no + ' save ho gayi', 'ok');
  }

  function openQuote(id) {
    var q = S.quote(id);
    if (!q) return;
    var d = JSON.parse(JSON.stringify(q));
    var base = newDraft();                 /* naye fields ke defaults */
    Object.keys(base).forEach(function (k) {
      if (d[k] === undefined) d[k] = base[k];
    });
    d.customer = Object.assign({}, base.customer, d.customer || {});
    (d.lines || []).forEach(function (l) {
      if (!l.materials) l.materials = [];
      if (l.rateOverride === undefined) l.rateOverride = '';
      if (l.amountOverride === undefined) l.amountOverride = '';
    });
    state.draft = d;
    nav('builder');
  }

  /* ================================================================== */
  /* HELP                                                               */
  /* ================================================================== */
  function showHelp() {
    modal('Kaise use karein — 3 step', `
      <div style="line-height:1.7">
        <p><b>Step 1 — Raw Materials:</b> har material ka <b>rate</b> aur <b>wastage %</b> ek baar daal dein.
        Sheet type me sheet ka size (2440×1220) bhi hota hai, app khud hisaab karta hai kitni sheet lagegi.</p>
        <p><b>Step 2 — Product Templates:</b> door / wardrobe / cabinet ke liye formula banayein —
        kaunsa material, kitna (factor), aur labour rate. Ye optional hai; aap seedha material bhi use kar sakte hain.</p>
        <p><b>Step 3 — New Quotation:</b> customer ki detail + item ki <b>size (L × W)</b> + <b>Qty</b> daalein.
        App material cost + wastage + labour + margin jod kar total nikaal deta hai.</p>
        <p><b>Ek item me multiple raw material:</b> “＋ Multiple materials” chunein — jitne material chahiye utne add karein
        (har ek ka basis + factor + wastage). Template wali line par <b>“✎ Materials edit karein”</b> dabane se
        template ke saare material khud edit karne ke liye khul jate hain.</p>
        <p><b>Rate/Amount manual:</b> har line me <b>Final rate</b> ya <b>Final amount</b> likh dein — app wahi final price lega
        (bargain / round figure ke liye).</p>
        <p><b>Client ko material nahi dikhana?</b> “4 · PDF Style &amp; Print Options” me raw material description
        <b>off</b> rakhein (default off hai) — print me sirf item + size jayega. Wahin se <b>PDF style</b> (Classic / Modern /
        Minimal / Bold) bhi badal sakte hain aur <b>Preview</b> dekh sakte hain.</p>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:12px 0">
        <p><b>Formula:</b> Required Area = (L × W) ÷ 92903 sq.ft · Buy Qty = Required × (1 + wastage%) ÷ sheet area (rounded up) ·
        Cost = Buy Qty × rate · + Labour · + Margin% = Client Rate.</p>
        <p><b>Tip:</b> har line ke “material detail” par click karein — poora hisaab (kitni sheet, kitne hinge) dikh jayega.
        “Material list” button se site ke liye purchase list print kar sakte hain.</p>
      </div>`, '<button class="btn btn-primary" data-close>Samajh gaya</button>');
  }

  /* ================================================================== */
  /* PRINT — A4 QUOTATION                                               */
  /* ================================================================== */
  /* ---------------- letterhead ko page ke neeche tak bharna ----------------
     Content ek page se kam ho to .lh-fill ko itni height de dete hain ki totals +
     signature + footer A4 ke bottom par aa jayein (page aadha khali na dikhe).
     Content bada ho (multi-page) to fill 0 rehta hai — normal flow.               */
  var LH_PRINT_MM = 283;            /* A4 297mm − 7mm top − 7mm bottom */
  var LH_SAFE_MM = 12;              /* neeche itni jagah chhodte hain (kabhi overflow na ho) */

  /* ek scope ka letterhead measure karke {h, pageH, mm} deta hai (190mm width par) */
  function lhMeasure(scope) {
    var probe = document.getElementById('lhProbe');
    if (!probe) {
      probe = document.createElement('div');
      probe.id = 'lhProbe';
      probe.style.cssText = 'position:fixed;left:-12000px;top:0;width:190mm;' +
        'visibility:hidden;pointer-events:none;z-index:-1';
      document.body.appendChild(probe);
    }
    probe.innerHTML = scope.innerHTML;
    var pdoc = probe.querySelector('.doc-style-letterhead');
    if (!pdoc) { probe.innerHTML = ''; return null; }
    var pfill = pdoc.querySelector('.lh-fill');
    if (pfill) pfill.style.height = '0px';
    var mm = probe.getBoundingClientRect().width / 190;
    var out = { h: pdoc.getBoundingClientRect().height, pageH: LH_PRINT_MM * mm, mm: mm };
    probe.innerHTML = '';
    return out;
  }

  /* letterhead ko page ke neeche tak bharna:
     - content ek page me fit -> filler lagao (totals/signature/footer A4 ke bottom par)
     - thoda zyada hai (≤30%) -> "compact" mode, phir bhi ek page
     - bahut zyada hai -> normal flow (multi-page), filler 0                        */
  function fitLetterhead(scope) {
    try {
      if (!scope) return null;
      var doc = scope.querySelector('.doc-style-letterhead');
      if (!doc) return null;
      var fill = doc.querySelector('.lh-fill');
      if (!fill) return null;

      doc.classList.remove('lh-compact');
      doc.classList.remove('lh-compact2');
      fill.style.height = '0px';
      var m = lhMeasure(scope);
      if (!m) return null;
      var compacted = 0;

      /* thoda zyada content: 2 level compact karke ek page par lane ki koshish */
      var levels = [['lh-compact', 1.34], ['lh-compact2', 1.62]];
      for (var li = 0; li < levels.length; li++) {
        if (m.h <= m.pageH) break;                       /* pehle se fit hai */
        if (m.h > m.pageH * levels[li][1]) break;        /* bahut zyada — compact bekaar */
        doc.classList.add(levels[li][0]);
        var mt = lhMeasure(scope);
        if (mt && mt.h <= mt.pageH) { m = mt; compacted = li + 1; break; }
        /* is level par bhi fit nahi — agla try karein */
        if (li === levels.length - 1 || m.h > m.pageH * levels[li + 1][1]) {
          doc.classList.remove(levels[li][0]);
          m = lhMeasure(scope) || m;
          break;
        }
      }

      var pages = Math.max(1, Math.ceil((m.h - 1) / m.pageH));
      var result = {
        pageH: Math.round(m.pageH), h: Math.round(m.h), hmm: Math.round(m.h / m.mm),
        pages: pages, compact: compacted, add: 0
      };
      /* sirf single-page doc me bharte hain — multi-page me flow natural rehne dein */
      if (pages === 1) {
        var add = m.pageH - m.h - LH_SAFE_MM * m.mm;
        if (add > 6 * m.mm) {
          fill.style.height = Math.round(add) + 'px';
          result.add = Math.round(add);
        }
      }
      window.__lastFit = result;
      return result;
    } catch (e) { return null; }
  }

  function printQuote(q, draftOnly) {
    if (!q) return;
    var wasDraft = state.draft;
    if (draftOnly) { /* save silently first */ }
    var html = buildDocHtml(q);
    var pr = document.getElementById('printRoot');
    pr.innerHTML = html;
    fitLetterhead(pr);
    setTimeout(function () {
      window.print();
      setTimeout(function () { pr.innerHTML = ''; }, 400);
    }, 120);
    state.draft = wasDraft;
  }

  function buildDocHtml(q) {
    var db = S.get();
    var c = db.settings.company;
    var t = C.evalQuote(q);
    var cur = q.currency || db.settings.quoting.currency;
    var style = q.docStyle || db.settings.quoting.docStyle || 'letterhead';
    if (style === 'letterhead') return buildLetterheadDoc(q);
    var showMat = !!q.showMaterial;
    var showLogo = q.showLogo !== false;
    var showTerms = q.showTerms !== false;
    var showPayment = q.showPayment !== false;
    var showDelivery = q.showDelivery !== false;

    var rows = (q.lines || []).map(function (l, i) {
      var e = t.lines[i];
      var sub = [];
      if (l.L || l.W) sub.push('Size: ' + l.L + ' × ' + l.W + ' ' + (l.unit || 'mm'));
      /* material description sirf tab jab user chahe (default: nahi) */
      if (showMat) {
        var names = (e.bom || []).map(function (b) { return b.name; });
        var uniq = names.filter(function (v, k) { return names.indexOf(v) === k; });
        if (uniq.length) sub.push(uniq.join(', '));
      }
      if (l.note) sub.push(l.note);
      var unitLabel = l.mode === 'lumpsum' ? 'L.S.' : 'Nos';
      return '<tr>' +
        '<td class="n" style="width:26px">' + (i + 1) + '</td>' +
        '<td><b>' + esc(l.desc || '—') + '</b>' + (sub.length ? '<div class="desc-sub">' + esc(sub.join('  ·  ')) + '</div>' : '') + '</td>' +
        '<td class="n" style="width:46px">' + esc(e.pieces || '') + '</td>' +
        '<td class="n" style="width:52px">' + unitLabel + '</td>' +
        '<td class="n" style="width:74px">' + money(e.rate) + '</td>' +
        '<td class="n" style="width:86px"><b>' + money(e.amount) + '</b></td>' +
        '</tr>';
    }).join('');

    var totalsRows = '';
    totalsRows += '<tr><td>Subtotal</td><td>' + money(t.subtotal) + '</td></tr>';
    if (t.discount) totalsRows += '<tr><td>Discount' + (t.discountType === '%' ? ' (' + t.discountValue + '%)' : '') + '</td><td>− ' + money(t.discount) + '</td></tr>';
    totalsRows += '<tr><td>VAT ' + t.vatPct + '%</td><td>' + money(t.vat) + '</td></tr>';
    if (t.roundOff) totalsRows += '<tr><td>Round off</td><td>' + (t.roundOff > 0 ? '+' : '') + money(t.roundOff) + '</td></tr>';
    totalsRows += '<tr class="g"><td>Grand Total (' + esc(cur) + ')</td><td>' + money(t.total) + '</td></tr>';

    return '<div class="doc doc-style-' + esc(style) + '">' + watermarkHtml(q) +
      '<div class="dh">' +
        (showLogo ? '<img src="' + esc(c.logo || 'assets/logo.png') + '" alt="logo">' : '') +
        '<div style="flex:1">' +
          '<div class="cname">' + esc(c.name) + '</div>' +
          '<div class="cmeta">' + esc(c.tagline) + '</div>' +
          '<div class="cmeta">' + esc(c.address) + '</div>' +
          '<div class="cmeta">Tel: ' + esc(c.phone) + ' · Mob: ' + esc(c.mobile) + ' · Email: ' + esc(c.email) + '</div>' +
          '<div class="cmeta">TRN: ' + esc(c.trn) + ' · ' + esc(c.website) + '</div>' +
        '</div>' +
      '</div>' +
      '<h2 class="title">Quotation</h2>' +
      '<div class="meta">' +
        '<div class="box"><h4>To</h4>' +
          '<div class="row"><span>Name</span><span>' + esc(q.customer.name || '—') + '</span></div>' +
          (q.customer.company ? '<div class="row"><span>Company</span><span>' + esc(q.customer.company) + '</span></div>' : '') +
          (q.customer.project ? '<div class="row"><span>Project</span><span>' + esc(q.customer.project) + '</span></div>' : '') +
          (q.customer.phone ? '<div class="row"><span>Mobile</span><span>' + esc(q.customer.phone) + '</span></div>' : '') +
          (q.customer.email ? '<div class="row"><span>Email</span><span>' + esc(q.customer.email) + '</span></div>' : '') +
          (q.customer.address ? '<div class="row"><span>Site</span><span>' + esc(q.customer.address) + '</span></div>' : '') +
        '</div>' +
        '<div class="box"><h4>Quotation Details</h4>' +
          '<div class="row"><span>Quote No.</span><span>' + esc(q.no) + '</span></div>' +
          '<div class="row"><span>Date</span><span>' + S.dmy(q.date) + '</span></div>' +
          '<div class="row"><span>Valid Till</span><span>' + S.dmy(q.validTill) + '</span></div>' +
          (q.ref ? '<div class="row"><span>Your Ref.</span><span>' + esc(q.ref) + '</span></div>' : '') +
          '<div class="row"><span>Currency</span><span>' + esc(cur) + '</span></div>' +
          '<div class="row"><span>Prepared By</span><span>' + esc(q.preparedBy || '—') + '</span></div>' +
        '</div>' +
      '</div>' +
      '<table class="items"><thead><tr><th class="n">#</th><th>Description</th><th class="n">Qty</th><th class="n">Unit</th><th class="n">Rate</th><th class="n">Amount</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table>' +
      '<div class="totals"><table>' + totalsRows + '</table></div>' +
      '<div class="words"><b>Amount in words:</b> ' + esc(C.amountInWords(t.total, cur)) + '</div>' +
      '<div class="terms">' +
        (showPayment && q.paymentTerms ? '<div><h5>Payment Terms</h5><p>' + esc(q.paymentTerms) + '</p></div>' : '') +
        (showDelivery && q.delivery ? '<div><h5>Delivery</h5><p>' + esc(q.delivery) + '</p></div>' : '') +
      '</div>' +
      (showTerms && q.terms ? '<div class="terms"><div><h5>Terms &amp; Conditions</h5><p>' + esc(q.terms) + '</p></div></div>' : '') +
      '<div class="sign">' +
        '<div>Client Acceptance</div><div>For ' + esc(c.name) + '</div>' +
      '</div>' +
      '<div class="foot">' + esc(c.name) + ' · ' + esc(c.address) + ' · ' + esc(c.website) + ' · Thank you for your enquiry</div>' +
      '</div>';
  }

  /* ---------------- live preview (print se pehle dekh lein) ---------------- */
  function previewQuote(q) {
    if (!q) return;
    var back = modal('Quotation Preview — ' + (q.no || 'Draft'),
      '<div style="background:#eef2f7;padding:14px;border-radius:10px">' +
        '<div class="preview-paper">' + buildDocHtml(q) + '</div>' +
      '</div>',
      '<button class="btn btn-ghost" data-close>Close</button>' +
      '<button class="btn btn-primary" id="pvSave">💾 Save</button>' +
      '<button class="btn btn-gold" id="pvPrint">🖨️ Print / PDF</button>', true);
    var paper = $('.preview-paper', back);
    if (paper) fitLetterhead(paper);
    $('#pvPrint', back).onclick = function () {
      closeModal(back);
      printQuote(q, true);
    };
    $('#pvSave', back).onclick = function () { closeModal(back); saveDraft(); };
  }

  /* ---------------- material requisition ---------------- */
  function showRequisition(q) {
    var bom = C.aggregateBOM(q);
    if (!bom.length) { toast('Koi material line nahi hai', 'err'); return; }
    var rows = bom.map(function (b, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + esc(b.name) + '</td><td class="n">' + b.qty + '</td><td>' + esc(b.unit) + '</td><td class="n">' + money(b.cost) + '</td></tr>';
    }).join('');
    var total = bom.reduce(function (a, b) { return a + b.cost; }, 0);
    var body = '<div class="hint" style="margin-bottom:10px">Is quotation ke liye total material requirement (wastage ke saath). Site / purchase ke liye print kar sakte hain.</div>' +
      '<table class="data" style="min-width:0"><thead><tr><th>#</th><th>Material</th><th class="n">Qty</th><th>Unit</th><th class="n">Cost</th></tr></thead><tbody>' + rows +
      '<tr><td></td><td><b>Total</b></td><td></td><td></td><td class="n"><b>' + money(total) + '</b></td></tr></tbody></table>';
    var back = modal('Material Requisition — ' + (q.no || 'Draft'), body,
      '<button class="btn btn-ghost" data-close>Close</button><button class="btn btn-primary" id="reqPrint">🖨️ Print list</button>', true);
    $('#reqPrint', back).onclick = function () {
      var doc = '<div class="doc"><div class="dh"><img src="' + esc(S.get().settings.company.logo) + '"><div style="flex:1"><div class="cname">' + esc(S.get().settings.company.name) + '</div><div class="cmeta">Material Requisition / Purchase List</div></div></div>' +
        '<h2 class="title">Material Requisition</h2>' +
        '<div class="meta"><div class="box"><h4>Reference</h4><div class="row"><span>Quote</span><span>' + esc(q.no) + '</span></div><div class="row"><span>Customer</span><span>' + esc(q.customer.name || '—') + '</span></div><div class="row"><span>Date</span><span>' + S.dmy(S.today()) + '</span></div></div></div>' +
        '<table class="items"><thead><tr><th class="n">#</th><th>Material</th><th class="n">Qty</th><th>Unit</th><th class="n">Est. Cost</th></tr></thead><tbody>' +
        bom.map(function (b, i) { return '<tr><td class="n">' + (i + 1) + '</td><td>' + esc(b.name) + '</td><td class="n">' + b.qty + '</td><td>' + esc(b.unit) + '</td><td class="n">' + money(b.cost) + '</td></tr>'; }).join('') +
        '<tr><td></td><td><b>Total</b></td><td></td><td></td><td class="n"><b>' + money(total) + '</b></td></tr></tbody></table>' +
        '<div class="sign"><div>Store In-charge</div><div>Approved By</div></div></div>';
      var pr = document.getElementById('printRoot');
      pr.innerHTML = doc;
      setTimeout(function () { window.print(); setTimeout(function () { pr.innerHTML = ''; }, 400); }, 100);
    };
  }

  /* ================================================================== */
  /* EXPORTS                                                            */
  /* ================================================================== */
  function download(name, content, mime) {
    var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function csvCell(v) {
    var s = String(v == null ? '' : v);
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function exportQuoteCSV(q) {
    var t = C.evalQuote(q);
    var rows = [['Sr', 'Description', 'Size', 'Unit', 'Qty', 'Rate', 'Amount', 'Material Cost', 'Labour Cost']];
    (q.lines || []).forEach(function (l, i) {
      var e = t.lines[i];
      rows.push([i + 1, l.desc, (l.L && l.W) ? (l.L + ' x ' + l.W + ' ' + (l.unit || 'mm')) : '', 'Nos',
        e.pieces, e.rate, e.amount, e.materialCost, e.labourCost]);
    });
    rows.push([]);
    rows.push(['', 'Subtotal', '', '', '', '', t.subtotal]);
    if (t.discount) rows.push(['', 'Discount', '', '', '', '', -t.discount]);
    rows.push(['', 'VAT ' + t.vatPct + '%', '', '', '', '', t.vat]);
    rows.push(['', 'GRAND TOTAL', '', '', '', '', t.total]);
    download('quotation-' + (q.no || 'draft') + '.csv',
      rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n'), 'text/csv;charset=utf-8');
    toast('CSV download ho gayi', 'ok');
  }
  function exportMaterialsCSV() {
    var rows = [['Code', 'Name', 'Category', 'Type', 'Rate', 'Unit', 'Wastage %', 'Sheet L', 'Sheet W', 'Supplier']];
    S.get().materials.forEach(function (m) {
      rows.push([m.code, m.name, m.category, KIND_LABEL[m.kind], m.rate, C.materialUnit(m), m.wastage, m.sheetL, m.sheetW, m.supplier]);
    });
    download('albowry-materials-' + S.today() + '.csv',
      rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n'), 'text/csv;charset=utf-8');
  }

  /* ================================================================== */
  /* GLOBAL CLICK DELEGATION (totals buttons kabhi miss na hon)          */
  /* ================================================================== */
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('button') : null;
    if (!t) return;
    if (t.id === 'btnSave') { saveDraft(); }
    else if (t.id === 'btnPreview') { previewQuote(state.draft); }
    else if (t.id === 'btnPrint') { printQuote(state.draft, true); }
    else if (t.id === 'btnCSV') { exportQuoteCSV(state.draft); }
    else if (t.id === 'btnReq') { showRequisition(state.draft); }
  });

  /* ================================================================== */
  /* BOOT                                                               */
  /* ================================================================== */
  S.load();
  nav('dashboard');
  window.App = {
    nav: nav, toast: toast, state: state,
    newDraft: newDraft, printQuote: printQuote,
    render: render
  };
  return window.App;
})();
