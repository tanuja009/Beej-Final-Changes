/**
 * BEEJ SANGH — STOCK ENTRY MODULE
 * One common Stock Entry page supporting 4 seed types with dynamic fields:
 *   Breeder Seed, Foundation Seed, Certified Seed, Hybrid Seed.
 * Plus a Stock Entry listing with filters. Reuses App.state.sm masters
 * (seasons/crops/varieties/subVarieties) and existing UI classes.
 */
'use strict';

// ═══════════════════════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════════════════════
if (!App.state.stockEntry) {
  App.state.stockEntry = {
    // Working form buffer (kept in state so re-renders preserve dropdowns)
    form: null,
    editId: null,
    confirmOpen: false,
    // Listing filters
    filter: { seedType: '', season: '', crop: '', variety: '', lot: '', location: '', quality: '', from: '', to: '', search: '' }
  };
}
if (!App.state.stockEntries) {
  App.state.stockEntries = [
    {
      id: 'SE-2026-001', seedType: 'Breeder Seed', season: 'Kharif', crop: 'Paddy', variety: 'IR-64', seedClass: 'Breeder', sourceType: 'Production', availableQty: 1000, addQty: 500, unit: 'Quintal',
      finYear: '2026-2027', prodYear: '2026', prodDate: '2026-06-15', receiptDate: '2026-06-20', storage: 'Cold Storage A', warehouse: 'Central Warehouse, Bhopal',
      rack: 'R-12', quality: 'Approved', certStatus: 'Certified', germination: 92, purity: 98, moisture: 11,
      lab: 'State Seed Testing Lab, Bhopal', reportNo: 'TR-2026-001', reportDate: '2026-06-18',
      specific: { institute: 'IARI, New Delhi', parentDetails: 'Nucleus seed', prodArea: '5 ha', prodYear: '2026', lot: 'BS-P-001' },
      documents: [{ name: 'Seed_Test_Report.pdf', type: 'Seed Test Report', date: '2026-06-18' }],
      remarks: 'Initial breeder seed production', status: 'Submitted', entryDate: '2026-06-20'
    },
    {
      id: 'SE-2026-002', seedType: 'Foundation Seed', season: 'Rabi', crop: 'Wheat', variety: 'GW-322',
      seedClass: 'Foundation I', sourceType: 'Procurement', availableQty: 800, addQty: 300, unit: 'Quintal',
      finYear: '2025-2026', prodYear: '2025', prodDate: '2025-11-10', receiptDate: '2025-11-20', storage: 'Godown B', warehouse: 'Divisional Store, Jabalpur',
      rack: 'R-05', quality: 'Tested', certStatus: 'Under Process', germination: 88, purity: 97, moisture: 12,
      lab: 'Regional Seed Lab, Jabalpur', reportNo: 'TR-2025-045', reportDate: '2025-11-15',
      specific: { parentLot: 'BS-W-010', agency: 'Rampur Krishi Samiti', prodArea: '10 ha', prodYear: '2025', lot: 'FS-W-001' },
      documents: [], remarks: '', status: 'Approved', entryDate: '2025-11-20'
    },
    {
      id: 'SE-2026-003', seedType: 'Certified Seed', season: 'Kharif', crop: 'Soybean', variety: 'JS-335',
      seedClass: 'Certified', sourceType: 'Production', availableQty: 500, addQty: 250, unit: 'Quintal',
      finYear: '2026-2027', prodYear: '2026', prodDate: '2026-05-20', receiptDate: '2026-05-28', storage: 'Godown C', warehouse: 'Regional Depot, Indore',
      rack: 'R-08', quality: 'Pending Testing', certStatus: 'Not Certified', germination: 0, purity: 0, moisture: 0,
      lab: '', reportNo: '', reportDate: '',
      specific: { foundationLot: 'FS-S-002', society: 'Sehora Kisan Sabha', certAgency: 'MP State Seed Cert Agency', certNo: 'CERT-2026-100', lot: 'CS-S-001' },
      documents: [], remarks: 'Awaiting lab results', status: 'Draft', entryDate: '2026-05-28'
    },
    {
      id: 'SE-2026-004', seedType: 'Breeder Seed', season: 'Kharif', crop: 'Soybean', variety: 'JS-335', seedClass: 'Breeder Seed', sourceType: 'Production', availableQty: 0, addQty: 600, unit: 'Quintal',
      finYear: '2026-2027', prodYear: '2026', prodDate: '2026-06-10', receiptDate: '2026-06-15', storage: 'Cold Storage A', warehouse: 'Central Warehouse, Bhopal',
      rack: 'R-14', quality: 'Approved', certStatus: 'Certified', germination: 90, purity: 98, moisture: 11,
      lab: 'State Seed Testing Lab, Bhopal', reportNo: 'TR-2026-004', reportDate: '2026-06-12', lot: 'BS-S-001',
      specific: { institute: 'IARI, New Delhi', parentDetails: 'Nucleus seed', prodArea: '6 ha', prodYear: '2026', lot: 'BS-S-001' },
      documents: [], remarks: '', status: 'Submitted', entryDate: '2026-06-15'
    },
    {
      id: 'SE-2026-005', seedType: 'Breeder Seed', season: 'Rabi', crop: 'Gram', variety: 'JG-315', seedClass: 'Breeder Seed', sourceType: 'Production', availableQty: 0, addQty: 300, unit: 'Quintal',
      finYear: '2026-2027', prodYear: '2026', prodDate: '2026-06-10', receiptDate: '2026-06-15', storage: 'Cold Storage A', warehouse: 'Central Warehouse, Bhopal',
      rack: 'R-15', quality: 'Approved', certStatus: 'Certified', germination: 90, purity: 98, moisture: 11,
      lab: 'State Seed Testing Lab, Bhopal', reportNo: 'TR-2026-005', reportDate: '2026-06-12', lot: 'BS-G-001',
      specific: { institute: 'IARI, New Delhi', parentDetails: 'Nucleus seed', prodArea: '4 ha', prodYear: '2026', lot: 'BS-G-001' },
      documents: [], remarks: '', status: 'Submitted', entryDate: '2026-06-15'
    },
    {
      id: 'SE-2026-006', seedType: 'Breeder Seed', season: 'Rabi', crop: 'Mustard', variety: 'Pusa Bold', seedClass: 'Breeder Seed', sourceType: 'Production', availableQty: 0, addQty: 200, unit: 'Quintal',
      finYear: '2026-2027', prodYear: '2026', prodDate: '2026-06-10', receiptDate: '2026-06-15', storage: 'Cold Storage A', warehouse: 'Central Warehouse, Bhopal',
      rack: 'R-16', quality: 'Approved', certStatus: 'Certified', germination: 90, purity: 98, moisture: 11,
      lab: 'State Seed Testing Lab, Bhopal', reportNo: 'TR-2026-006', reportDate: '2026-06-12', lot: 'BS-M-001',
      specific: { institute: 'IARI, New Delhi', parentDetails: 'Nucleus seed', prodArea: '3 ha', prodYear: '2026', lot: 'BS-M-001' },
      documents: [], remarks: '', status: 'Submitted', entryDate: '2026-06-15'
    },
    {
      id: 'SE-2026-007', seedType: 'Breeder Seed', season: 'Rabi', crop: 'Wheat', variety: 'HD-2967', seedClass: 'Breeder Seed', sourceType: 'Production', availableQty: 0, addQty: 400, unit: 'Quintal',
      finYear: '2026-2027', prodYear: '2026', prodDate: '2026-06-10', receiptDate: '2026-06-15', storage: 'Cold Storage A', warehouse: 'Central Warehouse, Bhopal',
      rack: 'R-17', quality: 'Approved', certStatus: 'Certified', germination: 90, purity: 98, moisture: 11,
      lab: 'State Seed Testing Lab, Bhopal', reportNo: 'TR-2026-007', reportDate: '2026-06-12', lot: 'BS-W-002',
      specific: { institute: 'IARI, New Delhi', parentDetails: 'Nucleus seed', prodArea: '5 ha', prodYear: '2026', lot: 'BS-W-002' },
      documents: [], remarks: '', status: 'Submitted', entryDate: '2026-06-15'
    },
    {
      id: 'SE-2026-008', seedType: 'Hybrid Seed', season: 'Kharif', crop: 'Maize', variety: 'DKC-9144', seedClass: 'Hybrid Seed', sourceType: 'University', availableQty: 0, addQty: 500, unit: 'Quintal',
      finYear: '2026-2027', prodYear: '2026', prodDate: '2026-06-05', receiptDate: '2026-06-12', storage: 'Cold Storage A', warehouse: 'Central Warehouse, Bhopal',
      rack: 'R-18', quality: 'Approved', certStatus: 'Certified', germination: 92, purity: 99, moisture: 10,
      lab: 'State Seed Testing Lab, Bhopal', reportNo: 'TR-2026-008', reportDate: '2026-06-09', lot: 'HS-M-001',
      specific: { parentalType: 'Male, Female', maleParent: 'DMRH-202', femaleParent: 'R-301', maleQty: 200, femaleQty: 300, lot: 'HS-M-001' },
      documents: [], remarks: '', status: 'Submitted', entryDate: '2026-06-12'
    }
  ];
}

// Seed-class options per seed type
App._seSeedClasses = function (seedType) {
  var map = {
    'Breeder Seed': ['Breeder Seed'],
    'Foundation Seed': ['Foundation Seed Stage-I', 'Foundation Seed Stage-II'],
    'Certified Seed': ['Certified Seed'],
    'Hybrid Seed': ['Hybrid Seed']
  };
  return map[seedType] || [];
};
App._seSeedTypes = ['Breeder Seed', 'Foundation Seed', 'Certified Seed', 'Hybrid Seed'];
// Hybrid Seed stock uses the fields of the Hybrid Seed allocation form.
App._seHybridSources = ['University', 'Research Institute'];
App._seIsHybrid = function (f) { return !!f && f.seedType === 'Hybrid Seed'; };
App._seHybridTypes = function (f) {
  var sp = (f && f.specific) || {};
  return String(sp.parentalType || '').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return x === 'Male' || x === 'Female'; });
};
// Parental Seed Variety multi-select changed: show only the ticked parent box(es).
App.seSetParentTypes = function (arr) {
  var f = App.state.stockEntry.form; if (!f) return;
  f.specific = f.specific || {};
  f.specific.parentalType = arr.join(', ');
  [['Male', 'se-male-wrap'], ['Female', 'se-female-wrap'], ['Male', 'se-maleqty-wrap'], ['Female', 'se-femaleqty-wrap']].forEach(function (x) {
    var w = document.getElementById(x[1]); if (w) w.style.display = arr.indexOf(x[0]) > -1 ? '' : 'none';
  });
  var nq = document.getElementById('se-noqty-wrap'); if (nq) nq.style.display = arr.length ? 'none' : '';
};
App._seSourceTypes = ['Production', 'Procurement', 'Return', 'Opening Stock', 'Transfer', 'Other'];
App._seUnits = ['Kg', 'Quintal'];
App._seWarehouses = ['Central Warehouse, Bhopal', 'Divisional Store, Jabalpur', 'Regional Depot, Indore', 'District Store, Chhindwara'];
App._seStorageLocations = ['Cold Storage A', 'Godown B', 'Godown C', 'Ambient Store', 'Reserve Store'];
App._seLabs = ['State Seed Testing Lab, Bhopal', 'Regional Seed Lab, Jabalpur', 'District Seed Lab, Indore'];

// Compute existing stock for a Seed Type + Season + Crop + Variety + Sub-Variety + Lot combination
// `variety` is optional: pass a specific variety when a form has several selected (defaults to f.variety).
App._seExistingStock = function (f, variety) {
  if (!f) return 0;
  var v = (variety !== undefined) ? variety : f.variety;
  return SEList().filter(function (e) {
    return e.id !== SE().editId
      && e.seedType === f.seedType && e.season === f.season && e.crop === f.crop
      && e.variety === v && (e.subVariety || '') === (f.subVariety || '')
      && e.lot === f.lot && e.lot;
  }).reduce(function (sum, e) { return sum + (Number(e.addQty) || 0); }, 0);
};

// Varieties chosen on the form: the multi-select list in add mode, the single record variety in edit mode.
App._seFormVarieties = function (f) {
  if (!f) return [];
  if (App._seIsHybrid(f)) return f.variety ? [String(f.variety).trim()] : [];
  if (SE().editId) return f.variety ? [f.variety] : [];
  return (f.varieties || []).slice();
};
// Display text for the stock fields: a number for one variety; a note when several varieties are selected.
App._seExistingLabel = function (f) {
  var vs = App._seFormVarieties(f);
  return vs.length > 1 ? 'Varies by variety' : App._seExistingStock(f);
};
App._seTotalLabel = function (f) {
  var vs = App._seFormVarieties(f);
  return vs.length > 1 ? 'Varies by variety' : App._seExistingStock(f) + (Number(f.addQty) || 0);
};

// Blank form buffer
App._seBlankForm = function () {
  return {
    seedType: '', season: '', crop: '', variety: '', varieties: [], seedClass: '', sourceType: '', addQty: '', unit: 'Quintal', finYear: '', prodDate: '',
    prodYear: '', receiptDate: '', warehouse: '', storage: '', rack: '',
    quality: '', certStatus: '', germination: '', purity: '', moisture: '', lab: '', reportNo: '', reportDate: '',
    specific: {}, documents: [], remarks: ''
  };
};

var SE = function () { return App.state.stockEntry; };
var SEList = function () { return App.state.stockEntries; };

App._seNextId = function () {
  var yr = new Date().getFullYear();
  var n = SEList().filter(function (e) { return String(e.id).indexOf('SE-' + yr) === 0; }).length + 1;
  // account for existing count regardless of year, keep unique
  var all = SEList().map(function (e) { return parseInt(String(e.id).replace(/\D/g, '').slice(-3), 10); }).filter(function (x) { return !isNaN(x); });
  var seq = (all.length ? Math.max.apply(null, all) : 0) + 1;
  return 'SE-' + yr + '-' + String(seq).padStart(3, '0');
};

App._seBadge = function (s) {
  var m = { Draft: 'badge-gray', Submitted: 'badge-info', Approved: 'badge-success', Rejected: 'badge-danger', 'Pending Testing': 'badge-warning', Tested: 'badge-info', Approved: 'badge-success', Rejected: 'badge-danger' };
  return '<span class="badge ' + (m[s] || 'badge-gray') + '">' + s + '</span>';
};

// Master dropdown helpers (reuse App.state.sm masters if present)
App._seSeasons = function () { return (App.state.sm ? App.state.sm.seasons : []).filter(function (s) { return s.status === 'Active'; }); };
App._seCrops = function (season) { return (App.state.sm ? App.state.sm.crops : []).filter(function (c) { return c.status === 'Active' && (!season || (c.seasons || []).indexOf(season) >= 0); }); };
App._seVarieties = function (crop, season) { return (App.state.sm ? App.state.sm.varieties : []).filter(function (v) { return v.status === 'Active' && (!crop || v.crop === crop) && (!season || v.season === season); }); };
App._seSubVarieties = function (variety) { return (App.state.sm ? App.state.sm.subVarieties : []).filter(function (sv) { return sv.status === 'Active' && (!variety || sv.variety === variety); }); };
App._seFinYears = function () { return (App.state.sm ? (App.state.sm.financialYears || []) : []).filter(function (fy) { return fy.status === 'Active'; }); };

// ═══════════════════════════════════════════════════════════
// SIDEBAR — add "Stock Entry" + "Stock Entry List" under Stock Management
// ═══════════════════════════════════════════════════════════
(function () {
  var _prev = App.renderAdminSidebar ? App.renderAdminSidebar.bind(App) : null;
  if (!_prev) return;
  App.renderAdminSidebar = function () {
    var html = _prev();
    var p = this.state.currentPage;
    var ni = function (icon, label, page) {
      var c = 'nav-item nav-sub-item' + (p === page ? ' active' : '');
      return '<div class="' + c + '" onclick="App.navigate(\'' + page + '\')"><span class="material-icons">' + icon + '</span><span>' + label + '</span></div>';
    };
    var items = ni('list', 'Stock Entry List', 'se-list') + ni('rule', 'Min / Max Demand Qty', 'dq-form');
    // Insert right after the "Stock Dashboard" item within Stock Management
    if (/App\.navigate\('sm-dashboard'\)/.test(html)) {
      return html.replace(/(<div class="nav-item[^"]*"[^>]*onclick="App\.navigate\('sm-dashboard'\)">.*?<\/div>)/,
        '$1' + items);
    }
    // Fallback: before the first Stock Management sub-item
    if (/App\.navigate\('sm-season'\)/.test(html)) {
      return html.replace(/(<div class="nav-item nav-sub-item[^"]*"[^>]*onclick="App\.navigate\('sm-season'\)">)/, items + '$1');
    }
    return html;
  };
})();

// ═══════════════════════════════════════════════════════════
// ROUTER
// ═══════════════════════════════════════════════════════════
(function () {
  var _prev = App.renderPage.bind(App);
  App.renderPage = function () {
    switch (this.state.currentPage) {
      case 'se-form': return App.seRenderForm();
      case 'se-list': return App.seRenderList();
      case 'se-view': return App.seRenderView();
      case 'dq-form': return App.dqRender();
      default: return _prev();
    }
  };
})();

// ═══════════════════════════════════════════════════════════
// HEADER TITLES
// ═══════════════════════════════════════════════════════════
(function () {
  var _prev = App.renderHeader.bind(App);
  var T = { 'se-form': 'Stock Entry', 'se-list': 'Stock Entry List', 'se-view': 'Stock Entry Details', 'dq-form': 'Min / Max Demand Quantity' };
  App.renderHeader = function () {
    var html = _prev();
    var t = T[this.state.currentPage];
    if (!t) return html;
    return html.replace(/<span class="header-title">.*?<\/span>/, '<span class="header-title">' + t + '</span>');
  };
})();

// ═══════════════════════════════════════════════════════════
// FORM FIELD HELPERS — every field writes back to SE().form and re-renders
// ═══════════════════════════════════════════════════════════
App.seSet = function (key, val) {
  var f = SE().form; if (!f) return;
  f[key] = val;
  // Reset dependent children when a parent changes
  if (key === 'seedType') { f.seedClass = ''; f.specific = {}; f.sourceType = ''; f.variety = ''; f.varieties = []; f.subVariety = ''; App.msReset('se-variety'); App.msReset('se-ptype'); }
  if (key === 'season' && f.seedType === 'Hybrid Seed') { App.render(); return; }
  if (key === 'season') { f.crop = ''; f.variety = ''; f.varieties = []; f.subVariety = ''; App.msReset('se-variety'); }
  if (key === 'crop') {
    f.variety = ''; f.varieties = []; f.subVariety = ''; App.msReset('se-variety');
    if (f.seedType === 'Hybrid Seed' && f.specific) {
      var vs = App.varietiesForCrop ? App.varietiesForCrop(val) : [];
      if (vs.indexOf(f.specific.maleParent) < 0) f.specific.maleParent = '';
      if (vs.indexOf(f.specific.femaleParent) < 0) f.specific.femaleParent = '';
    }
  }
  if (key === 'variety') { f.subVariety = ''; }
  App.render();
};
// Variety multi-select changed (add mode): keep the form buffer in sync without re-rendering the page.
// f.variety is set only when exactly one variety is selected (it drives Sub-Variety + stock lookup).
App.seSetVarieties = function (arr) {
  var f = SE().form; if (!f) return;
  f.varieties = arr.slice();
  f.variety = arr.length === 1 ? arr[0] : '';
  f.subVariety = '';
  var sub = document.getElementById('se-subvar');
  if (sub) {
    sub.innerHTML = '<option value="">' + (arr.length > 1 ? 'N/A (multiple varieties)' : arr.length === 1 ? 'Select Sub-Variety (optional)' : 'Select Variety first') + '</option>'
      + (arr.length === 1 ? App._seSubVarieties(arr[0]).map(function (sv) { return '<option value="' + sv.name + '">' + sv.name + '</option>'; }).join('') : '');
    sub.disabled = arr.length !== 1;
  }
  App.seRefreshSummary();
};
App.seSetSpecific = function (key, val) {
  var f = SE().form; if (!f) return;
  f.specific = f.specific || {}; f.specific[key] = val;
  App.render();
};
// live update for typed inputs (no full re-render to keep focus) — updates summary node
App.seLive = function (key, val) {
  var f = SE().form; if (!f) return;
  f[key] = val;
  App.seRefreshSummary();
};
App.seLiveSpecific = function (key, val) {
  var f = SE().form; if (!f) return;
  f.specific = f.specific || {}; f.specific[key] = val;
};

function seOpt(list, sel, placeholder) {
  return '<option value="">' + (placeholder || 'Select') + '</option>'
    + list.map(function (x) {
      var v = (typeof x === 'string') ? x : x.name;
      return '<option value="' + v + '"' + (sel === v ? ' selected' : '') + '>' + v + '</option>';
    }).join('');
}

// ═══════════════════════════════════════════════════════════
// STOCK ENTRY FORM
// ═══════════════════════════════════════════════════════════
App.seRenderForm = function () {
  var st = SE();
  if (!st.form) st.form = App._seBlankForm();
  var f = st.form;
  var mode = st.editId ? 'Edit' : 'New';

  var isEdit = !!SE().editId;
  // Procurement Year is auto-filled with the current year (an edited entry keeps its saved year).
  if (!f.finYear) f.finYear = App._lineFinYear ? App._lineFinYear() : '';
  var crops = App._seCrops(f.season);
  var varieties = App._seVarieties(f.crop, f.season);
  var varietyNames = varieties.map(function (v) { return v.name; });
  var subs = App._seSubVarieties(f.variety);
  var classes = App._seSeedClasses(f.seedType);
  var varietyNote = (f.crop && varieties.length === 0)
    ? '<div style="color:#E65100;font-size:0.78rem;margin-top:4px;">No variety configured for ' + f.crop + '. Please add one in Variety Master Mapping.</div>'
    : (!isEdit ? '<div style="font-size:0.72rem;color:#757575;margin-top:4px;">Select one or more varieties. The same Lot/Quantity apply to each; one stock entry is created per variety.</div>' : '');
  // Re-seed the multi-select from the form buffer (its state is cleared on page navigation).
  if (!isEdit && !App.state._ms['se-variety'] && f.varieties && f.varieties.length) App.msSetValues('se-variety', f.varieties);
  var varietyFieldHtml = isEdit
    ? '<select class="form-control" onchange="App.seSet(\'variety\',this.value)"' + (f.crop ? '' : ' disabled') + '>' + seOpt(varieties, f.variety, f.crop ? 'Select Variety' : 'Select Crop first') + '</select>'
    : App.msRender('se-variety', f.crop ? varietyNames : [], !f.crop, 'Select Crop first', App.seSetVarieties);

  var breadcrumb = '<div style="font-size:0.8rem;color:#757575;margin-bottom:6px;">Stock Management &rsaquo; Stock Entry</div>';

  // ── Section 4: seed-type-specific fields ──
  var sp = f.specific || {};
  function spField(label, key, req, ph) {
    return '<div class="form-group"><label>' + label + (req ? ' <span style="color:#F44336">*</span>' : '') + '</label>'
      + '<input class="form-control" value="' + (sp[key] || '') + '" placeholder="' + (ph || '') + '" oninput="App.seLiveSpecific(\'' + key + '\',this.value)">'
      + '<div class="se-err" id="err-sp-' + key + '"></div></div>';
  }
  var specificHtml = '';
  if (f.seedType === 'Breeder Seed') {
    specificHtml = spField('Breeder / Producing Institute', 'institute', true, 'e.g. IARI, New Delhi')
      + spField('Source / Parent Seed Details', 'parentDetails', false)
      + spField('Production Area', 'prodArea', false, 'e.g. 5 ha')
      + spField('Production Year', 'spProdYear', false, 'e.g. 2026')
      + spField('Breeder Seed Lot Number', 'lot', true);
  } else if (f.seedType === 'Foundation Seed') {
    specificHtml = spField('Parent Seed Lot Number', 'parentLot', true)
      + spField('Producing Agency / Farmer / Society', 'agency', true)
      + spField('Production Area', 'prodArea', false)
      + spField('Production Year', 'spProdYear', false)
      + spField('Foundation Seed Lot Number', 'lot', true);
  } else if (f.seedType === 'Certified Seed') {
    specificHtml = spField('Foundation Seed Lot Number', 'foundationLot', true)
      + spField('Producing Society / Agency', 'society', true)
      + spField('Certification Agency', 'certAgency', false)
      + spField('Certification Number', 'certNo', true)
      + spField('Certified Seed Lot Number', 'lot', true);
  } else if (f.seedType === 'Hybrid Seed') {
    specificHtml = spField('Parent Line Details', 'parentDetails', false)
      + spField('Male Parent Line', 'maleParent', false)
      + spField('Female Parent Line', 'femaleParent', false)
      + spField('Hybrid Type', 'hybridType', false)
      + spField('Producing Agency', 'agency', false)
      + spField('Hybrid Seed Lot Number', 'lot', true);
  }

  // ── Documents list ──
  var docsHtml = (f.documents && f.documents.length)
    ? '<div class="table-wrap"><table><thead><tr><th>Document Name</th><th>Type</th><th>Upload Date</th><th>Action</th></tr></thead><tbody>'
    + f.documents.map(function (d, i) {
      return '<tr><td>' + d.name + '</td><td>' + d.type + '</td><td>' + d.date + '</td>'
        + '<td><div class="action-btns"><button class="btn btn-outline btn-sm" onclick="App.showToast(\'Opening ' + d.name + '\')"><span class="material-icons" style="font-size:14px;">visibility</span></button>'
        + '<button class="btn btn-danger btn-sm" onclick="App.seRemoveDoc(' + i + ')"><span class="material-icons" style="font-size:14px;">delete</span></button></div></td></tr>';
    }).join('') + '</tbody></table></div>'
    : '<div style="color:#9E9E9E;font-size:0.82rem;padding:8px 0;">No documents uploaded yet.</div>';

  var isHybrid = App._seIsHybrid(f);
  var req = ' <span style="color:#F44336">*</span>';
  var hybridHtml = '';
  if (isHybrid) {
    var hTypes = App._seHybridTypes(f);
    if (!App.state._ms['se-ptype']) App.msSetValues('se-ptype', hTypes);
    hTypes = App.msValues('se-ptype');
    var esc = function (v) { return String(v == null ? '' : v).replace(/"/g, '&quot;'); };
    var parentBox = function (label, key, wrap, show) {
      return '<div class="form-group" id="' + wrap + '"' + (show ? '' : ' style="display:none;"') + '><label>' + label + req + '</label>'
        + '<select class="form-control" onchange="App.seLiveSpecific(\'' + key + '\',this.value)">' + App._hfVarietyOpts(f.crop, sp[key]) + '</select>'
        + '<div class="se-err" id="err-' + key + '"></div></div>';
    };
    hybridHtml = '<div class="form-group"><label>Hybrid Seed Variety' + req + '</label>'
      + '<select class="form-control" onchange="App.seLive(\'variety\',this.value)">' + App._hfVarietyOpts(f.crop, f.variety) + '</select><div class="se-err" id="err-variety"></div></div>'
      + '<div class="form-group"><label>Parental Seed Variety' + req + '</label>'
      + App.msRender('se-ptype', ['Male', 'Female'], false, '', App.seSetParentTypes, 'Parent')
      + '<div class="se-err" id="err-ptype"></div></div>'
      + parentBox('Male Parent Variety', 'maleParent', 'se-male-wrap', hTypes.indexOf('Male') > -1)
      + parentBox('Female Parent Variety', 'femaleParent', 'se-female-wrap', hTypes.indexOf('Female') > -1)
      + '<div class="form-group"><label>Source Type' + req + '</label><select class="form-control" onchange="App.seLive(\'sourceType\',this.value)">' + seOpt(App._seHybridSources, f.sourceType, 'Select...') + '</select><div class="se-err" id="err-hSource"></div></div>';
  }

  return breadcrumb
    + '<div class="page-header" style="display:flex;justify-content:space-between;align-items:center;">'
    + '<div><h1>Stock Entry</h1><p>' + mode + ' stock entry for all seed types</p></div>'
    + '<button class="btn btn-outline btn-sm" onclick="App.navigate(\'se-list\')"><span class="material-icons">list</span> Stock Entry List</button></div>'

    + '<div>'  // form wrapper (full width)

    // Section 1: Seed Information
    + '<div class="card" style="margin-bottom:16px;"><div class="card-header"><h3>1. Seed Information</h3></div><div class="card-body"><div class="form-grid">'
    + '<div class="form-group"><label>Seed Type <span style="color:#F44336">*</span></label><select class="form-control" onchange="App.seSet(\'seedType\',this.value)">' + seOpt(App._seSeedTypes, f.seedType, 'Select Seed Type') + '</select><div class="se-err" id="err-seedType"></div></div>'
    + '<div class="form-group"><label>Season <span style="color:#F44336">*</span></label><select class="form-control" onchange="App.seSet(\'season\',this.value)">' + seOpt(App._seSeasons(), f.season, 'Select Season') + '</select><div class="se-err" id="err-season"></div></div>'
    + (isHybrid
      ? '<div class="form-group"><label>Crop <span style="color:#F44336">*</span></label><select class="form-control" onchange="App.seSet(\'crop\',this.value)">' + seOpt(App._hfCrops(f.crop), f.crop, 'Select Crop') + '</select><div class="se-err" id="err-crop"></div></div>'
      : '<div class="form-group"><label>Crop <span style="color:#F44336">*</span></label><select class="form-control" onchange="App.seSet(\'crop\',this.value)"' + (f.season ? '' : ' disabled') + '>' + seOpt(crops, f.crop, f.season ? 'Select Crop' : 'Select Season first') + '</select><div class="se-err" id="err-crop"></div></div>')
    + (isHybrid ? hybridHtml : '<div class="form-group"><label>Variety <span style="color:#F44336">*</span></label>' + varietyFieldHtml + '<div class="se-err" id="err-variety"></div>' + varietyNote + '</div>'
      + '<div class="form-group"><label>Sub-Variety</label><select class="form-control" id="se-subvar" onchange="App.seSet(\'subVariety\',this.value)"' + (f.variety ? '' : ' disabled') + '>' + seOpt(subs, f.subVariety, f.variety ? 'Select Sub-Variety (optional)' : (App._seFormVarieties(f).length > 1 ? 'N/A (multiple varieties)' : (isEdit || f.crop ? 'Select Variety first' : 'Select Crop first'))) + '</select></div>')
    + '</div></div></div>'

    // Section 2: Stock Details
    + '<div class="card" style="margin-bottom:16px;"><div class="card-header"><h3>2. Stock Details</h3></div><div class="card-body"><div class="form-grid">'
    + '<div class="form-group"><label>Lot Number <span style="color:#F44336">*</span></label><input class="form-control" value="' + (f.lot || '') + '" placeholder="' + (isHybrid ? 'e.g. HS-M-002' : 'e.g. BS-P-002') + '" oninput="App.seLive(\'lot\',this.value)"><div class="se-err" id="err-lot"></div></div>'
    + (isHybrid
      ? (function () {
        var t = App.msValues('se-ptype');
        var q = function (label, key, wrap, show) {
          return '<div class="form-group" id="' + wrap + '"' + (show ? '' : ' style="display:none;"') + '><label>' + label + ' <span style="color:#F44336">*</span></label>'
            + '<input type="number" class="form-control" value="' + (sp[key] == null ? '' : sp[key]) + '" placeholder="Enter quantity" oninput="App.seLiveSpecific(\'' + key + '\',this.value)"><div class="se-err" id="err-' + key + '"></div></div>';
        };
        return q('Male Total Stock', 'maleQty', 'se-maleqty-wrap', t.indexOf('Male') > -1) + q('Female Total Stock', 'femaleQty', 'se-femaleqty-wrap', t.indexOf('Female') > -1)
          + ('<div class="form-group" id="se-noqty-wrap"' + (t.length ? ' style="display:none;"' : '') + '><label>Male / Female Total Stock</label><input class="form-control" value="Select Parental Seed Variety first" readonly style="background:#f5f5f5;color:#9E9E9E;"></div>');
      }())
      : '<div class="form-group"><label>Total Stock (Lot Quantity) <span style="color:#F44336">*</span></label><input type="number" class="form-control" value="' + (f.addQty || '') + '" placeholder="Enter total quantity of this lot" oninput="App.seLive(\'addQty\',this.value)"><div class="se-err" id="err-addQty"></div></div>')
    + '<div class="form-group"><label>Unit <span style="color:#F44336">*</span></label><select class="form-control" onchange="App.seLive(\'unit\',this.value)">' + seOpt(App._seUnits, f.unit, 'Select Unit') + '</select><div class="se-err" id="err-unit"></div></div>'
    + '<div class="form-group"><label>Procurement Year</label><input class="form-control" value="' + f.finYear + '" readonly style="background:#f5f5f5;color:#2E7D32;font-weight:600;"><div class="se-err" id="err-finYear"></div></div>'
    + '<div class="form-group"><label>Production Date</label><input type="date" class="form-control" value="' + (f.prodDate || '') + '" oninput="App.seLive(\'prodDate\',this.value)"><div class="se-err" id="err-prodDate"></div></div>'
    + '</div></div></div>'

    // Section 3: Remarks
    + '<div class="card" style="margin-bottom:16px;"><div class="card-header"><h3>3. Remarks</h3></div><div class="card-body">'
    + '<textarea class="form-control" rows="3" placeholder="Optional remarks" oninput="App.seLiveSpecific(\'__remarks\',this.value);App.state.stockEntry.form.remarks=this.value;">' + (f.remarks || '') + '</textarea></div></div>'

    // Buttons
    + '<div class="form-actions" style="justify-content:flex-end;gap:10px;">'
    + '<button class="btn btn-gray" onclick="App.seCancel()"><span class="material-icons">close</span> Cancel</button>'
    + '<button class="btn btn-outline" onclick="App.seReset()"><span class="material-icons">refresh</span> Reset</button>'
    + '<button class="btn btn-primary" onclick="App.seSubmit()"><span class="material-icons">check_circle</span> Submit Stock Entry</button>'
    + '</div>'

    + '</div>'  // end form wrapper

    + (st.confirmOpen ? App.seRenderConfirmModal() : '');
};

// Refresh the auto-computed Existing Stock + Total Stock fields during typing.
App.seRefreshSummary = function () {
  var f = SE().form || {};
  var existingInput = document.getElementById('se-existing');
  if (existingInput) existingInput.value = App._seExistingLabel(f);
  var totalInput = document.getElementById('se-total');
  if (totalInput) totalInput.value = App._seTotalLabel(f);
};

// ── Documents ──
App.seAddDoc = function () {
  var f = SE().form; if (!f) return;
  var typeEl = document.getElementById('se-doc-type');
  var fileEl = document.getElementById('se-doc-file');
  var type = typeEl ? typeEl.value : '';
  var file = fileEl && fileEl.files && fileEl.files[0];
  if (!type) { App.showToast('Select a document type.'); return; }
  if (!file) { App.showToast('Choose a file to upload.'); return; }
  if (!/\.(pdf|jpg|jpeg|png)$/i.test(file.name)) { App.showToast('Only PDF, JPG, JPEG, PNG allowed.'); return; }
  f.documents = f.documents || [];
  f.documents.push({ name: file.name, type: type, date: new Date().toISOString().split('T')[0] });
  App.showToast('Document added.');
  App.render();
};
App.seRemoveDoc = function (i) {
  var f = SE().form; if (!f || !f.documents) return;
  f.documents.splice(i, 1);
  App.render();
};

// ═══════════════════════════════════════════════════════════
// VALIDATION
// ═══════════════════════════════════════════════════════════
App._seClearErrors = function () {
  document.querySelectorAll('.se-err').forEach(function (e) { e.textContent = ''; e.style.display = 'none'; });
};
App._seShowError = function (id, msg) {
  var e = document.getElementById('err-' + id);
  if (e) { e.textContent = msg; e.style.display = 'block'; }
};
App._seValidate = function (draft) {
  var f = SE().form; var errs = {};
  // Minimum for draft: seedType + lot
  if (!f.seedType) errs.seedType = 'Seed Type is required.';
  if (draft) {
    if (!f.lot) errs.lot = 'Lot Number is required.';
    return errs;
  }
  // Full validation
  if (!f.season) errs.season = 'Season is required.';
  if (!String(f.crop || '').trim()) errs.crop = 'Crop is required.';
  if (!App._seFormVarieties(f).length) errs.variety = App._seIsHybrid(f) ? 'Hybrid seed variety is required.' : 'Variety is required.';
  if (App._seIsHybrid(f)) {
    var sp = f.specific || {}, types = App.msValues('se-ptype');
    sp.parentalType = types.join(', ');
    var male = types.indexOf('Male') > -1 ? String(sp.maleParent || '').trim() : '';
    var female = types.indexOf('Female') > -1 ? String(sp.femaleParent || '').trim() : '';
    if (!types.length) errs.ptype = 'Select Male, Female or both.';
    if (types.indexOf('Male') > -1 && !male) errs.maleParent = 'Male parent variety is required.';
    if (types.indexOf('Female') > -1 && !female) errs.femaleParent = 'Female parent variety is required.';
    else if (male && female && male.toLowerCase() === female.toLowerCase()) errs.femaleParent = 'Female parent must be different from the male parent.';
    if (!f.sourceType) errs.hSource = 'Source type is required.';
  }
  if (!f.lot) errs.lot = 'Lot Number is required.';
  if (App._seIsHybrid(f)) {
    var hq = f.specific || {}, hts = App.msValues('se-ptype');
    var mq = hts.indexOf('Male') > -1 ? Number(hq.maleQty) : 0, fq = hts.indexOf('Female') > -1 ? Number(hq.femaleQty) : 0;
    if (hts.indexOf('Male') > -1 && !(mq > 0)) errs.maleQty = 'Male total stock must be greater than 0.';
    if (hts.indexOf('Female') > -1 && !(fq > 0)) errs.femaleQty = 'Female total stock must be greater than 0.';
    f.addQty = hts.length ? String(Math.round(((mq || 0) + (fq || 0)) * 1000) / 1000) : '';
  }
  var qty = Number(f.addQty);
  if (!App._seIsHybrid(f) && (!f.addQty || isNaN(qty) || qty <= 0)) errs.addQty = 'Total stock of the lot must be greater than 0.';
  if (!f.unit) errs.unit = 'Unit is required.';
  if (!f.finYear) f.finYear = App._lineFinYear ? App._lineFinYear() : '';
  // Dates
  var today = new Date().toISOString().split('T')[0];
  if (f.prodDate && f.prodDate > today) errs.prodDate = 'Production Date cannot be in the future.';
  // Duplicate combination
  var dupVarieties = App._seFormVarieties(f).filter(function (variety) {
    return SEList().some(function (e) {
      return e.id !== SE().editId && e.seedType === f.seedType && e.season === f.season && e.crop === f.crop
        && e.variety === variety && (e.subVariety || '') === (f.subVariety || '') && e.lot === f.lot;
    });
  });
  if (dupVarieties.length) errs.lot = 'A stock entry already exists for this Seed Type + Season + Crop + Lot' + (App._seFormVarieties(f).length > 1 ? ' for: ' + dupVarieties.join(', ') : ' + Variety') + '.';
  return errs;
};
App._seRenderErrors = function (errs) {
  App._seClearErrors();
  Object.keys(errs).forEach(function (k) {
    var id = k.indexOf('sp-') === 0 ? 'sp-' + k.slice(3) : k;
    App._seShowError(id, errs[k]);
  });
};

// ═══════════════════════════════════════════════════════════
// SAVE / SUBMIT / DRAFT / RESET / CANCEL
// ═══════════════════════════════════════════════════════════
App.seSaveDraft = function () {
  var errs = App._seValidate(true);
  if (Object.keys(errs).length) { App.render(); setTimeout(function () { App._seRenderErrors(errs); }, 0); App.showToast('Enter at least Seed Type and Lot Number to save a draft.'); return; }
  App._sePersist('Draft');
  App.showToast('Stock entry saved as draft.');
  App.navigate('se-list');
};

App.seSubmit = function () {
  var errs = App._seValidate(false);
  if (Object.keys(errs).length) {
    App._seRenderErrors(errs);
    App.showToast('Please fix the highlighted fields before submitting.');
    return;
  }
  SE().confirmOpen = true;
  App.render();
};

App.seConfirmSubmit = function () {
  var rec = App._sePersist('Submitted');
  var n = SE().lastCreatedCount || 1;
  SE().confirmOpen = false;
  SE().lastSubmitted = rec;
  // Edit mode keeps lastCreatedCount from a previous add; only trust it for new entries.
  if (SE().editId) n = 1;
  if (n > 1) {
    // Several varieties were saved: show the list (all new entries are at the top).
    App.showToast('Stock entries successfully submitted for ' + n + ' varieties.');
    App.navigate('se-list');
  } else {
    App.showToast('Stock entry successfully submitted.');
    App.navigate('se-view');
  }
};

App.seCancelConfirm = function () { SE().confirmOpen = false; App.render(); };

App._sePersist = function (status) {
  var f = SE().form;
  if (App._seIsHybrid(f)) {
    f.crop = String(f.crop || '').trim();
    var hs = f.specific = f.specific || {}, ht = App.msValues('se-ptype');
    hs.parentalType = ht.join(', ');
    if (ht.indexOf('Male') < 0) hs.maleParent = '';
    if (ht.indexOf('Female') < 0) hs.femaleParent = '';
    hs.maleQty = ht.indexOf('Male') > -1 ? Number(hs.maleQty) || 0 : '';
    hs.femaleQty = ht.indexOf('Female') > -1 ? Number(hs.femaleQty) || 0 : '';
    f.addQty = Math.round(((Number(hs.maleQty) || 0) + (Number(hs.femaleQty) || 0)) * 1000) / 1000;
    f.variety = String(f.variety || '').trim();
    f.subVariety = '';
  }
  var today = new Date().toISOString().split('T')[0];
  if (SE().editId) {
    var r = SEList().find(function (e) { return e.id === SE().editId; });
    if (r) {
      Object.assign(r, {
        seedType: f.seedType, season: f.season, crop: f.crop, variety: f.variety, subVariety: f.subVariety,
        seedClass: f.seedClass, sourceType: f.sourceType, addQty: Number(f.addQty) || 0, unit: f.unit, lot: f.lot,
        finYear: f.finYear, prodYear: f.prodYear, prodDate: f.prodDate, receiptDate: f.receiptDate, warehouse: f.warehouse, storage: f.storage,
        rack: f.rack, quality: f.quality, certStatus: f.certStatus, germination: f.germination, purity: f.purity,
        moisture: f.moisture, lab: f.lab, reportNo: f.reportNo, reportDate: f.reportDate,
        specific: f.specific, documents: f.documents, remarks: f.remarks, status: status
      });
      return r;
    }
  }
  // New entry: one stock entry per selected variety (a draft with no variety yet saves a single blank-variety entry).
  var vs = App._seFormVarieties(f);
  if (!vs.length) vs = [''];
  var created = vs.map(function (variety) {
    var rec = {
      id: App._seNextId(), seedType: f.seedType, season: f.season, crop: f.crop, variety: variety, subVariety: vs.length === 1 ? f.subVariety : '',
      seedClass: f.seedClass, sourceType: f.sourceType, availableQty: 0, addQty: Number(f.addQty) || 0,
      unit: f.unit, lot: f.lot, finYear: f.finYear, prodYear: f.prodYear, prodDate: f.prodDate, receiptDate: f.receiptDate,
      warehouse: f.warehouse, storage: f.storage, rack: f.rack, quality: f.quality, certStatus: f.certStatus,
      germination: f.germination, purity: f.purity, moisture: f.moisture, lab: f.lab, reportNo: f.reportNo, reportDate: f.reportDate,
      specific: Object.assign({}, f.specific), documents: (f.documents || []).slice(), remarks: f.remarks, status: status, entryDate: today
    };
    SEList().unshift(rec);
    return rec;
  });
  App.state.stockEntry.lastCreatedCount = created.length;
  return created[0];
};

App.seReset = function () {
  SE().form = App._seBlankForm();
  App.render();
};
App.seCancel = function () {
  SE().form = null; SE().editId = null; SE().confirmOpen = false;
  App.navigate('se-list');
};

// ═══════════════════════════════════════════════════════════
// CONFIRMATION MODAL
// ═══════════════════════════════════════════════════════════
App.seRenderConfirmModal = function () {
  var f = SE().form || {};
  return '<div class="modal-overlay" style="position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;" onclick="if(event.target===this)App.seCancelConfirm()">'
    + '<div class="modal-box" style="background:#fff;border-radius:12px;max-width:460px;width:100%;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,0.3);">'
    + '<div style="background:linear-gradient(135deg,#1B5E20,#4CAF50);padding:16px 22px;display:flex;justify-content:space-between;align-items:center;">'
    + '<h3 style="margin:0;color:#fff;font-size:1.05rem;">Add Stock</h3>'
    + '<button onclick="App.seCancelConfirm()" style="background:none;border:none;color:#fff;font-size:1.2rem;cursor:pointer;">&times;</button></div>'
    + '<div style="padding:22px;">'
    + '<p style="margin:0 0 14px;font-size:0.92rem;color:#333;">Are you sure you want to add this stock?</p>'
    + '<div style="background:#F5F5F5;border-radius:8px;padding:14px;font-size:0.85rem;">'
    + '<div style="display:flex;justify-content:space-between;padding:4px 0;"><span style="color:#757575;">Seed Type</span><b>' + (f.seedType || '—') + '</b></div>'
    + '<div style="display:flex;justify-content:space-between;padding:4px 0;"><span style="color:#757575;">Crop</span><b>' + (f.crop || '—') + '</b></div>'
    + '<div style="display:flex;justify-content:space-between;padding:4px 0;"><span style="color:#757575;">Variety</span><b>' + (App._seFormVarieties(f).join(', ') || '—') + '</b></div>'
    + '<div style="display:flex;justify-content:space-between;padding:4px 0;"><span style="color:#757575;">Lot Number</span><b>' + (f.lot || '—') + '</b></div>'
    + '<div style="display:flex;justify-content:space-between;padding:4px 0;"><span style="color:#757575;">Total Stock (Lot)</span><b>' + (f.addQty || '—') + ' ' + (f.unit || '') + '</b></div>'
    + '</div></div>'
    + '<div style="padding:0 22px 22px;display:flex;justify-content:flex-end;gap:10px;">'
    + '<button class="btn btn-gray" onclick="App.seCancelConfirm()">Cancel</button>'
    + '<button class="btn btn-primary" onclick="App.seConfirmSubmit()"><span class="material-icons" style="font-size:16px;">check_circle</span> Confirm &amp; Submit</button>'
    + '</div></div></div>';
};

// ═══════════════════════════════════════════════════════════
// SUCCESS / VIEW PAGE
// ═══════════════════════════════════════════════════════════
App.seRenderView = function () {
  var rec = SE().lastSubmitted || (SE().editId ? SEList().find(function (e) { return e.id === SE().editId; }) : SEList()[0]);
  if (!rec) return App.seRenderList();
  function row(label, val) {
    return '<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f0f0f0;font-size:0.85rem;"><span style="color:#757575;">' + label + '</span><span style="font-weight:600;">' + (val || '—') + '</span></div>';
  }
  var justSubmitted = SE().lastSubmitted && SE().lastSubmitted.id === rec.id;
  var num = function (v) { return (v === undefined || v === null || v === '') ? '' : String(v); };
  var avail = Number(rec.availableQty) || 0, add = Number(rec.addQty) || 0;
  // Exactly the fields of the Stock Entry form, in the same order and sections.
  return '<div class="page-header"><h1>Stock Entry Details</h1></div>'
    + (justSubmitted ? '<div class="card" style="margin-bottom:16px;border-left:4px solid #4CAF50;"><div class="card-body" style="display:flex;align-items:center;gap:12px;">'
      + '<span class="material-icons" style="color:#2E7D32;font-size:32px;">check_circle</span>'
      + '<div style="font-weight:700;color:#1B5E20;">Stock entry successfully submitted.</div></div></div>' : '')
    + '<div class="card" style="margin-bottom:16px;"><div class="card-header"><h3>1. Seed Information</h3></div><div class="card-body">'
    + row('Seed Type', rec.seedType) + row('Season', rec.season) + row('Crop', rec.crop)
    + (rec.seedType === 'Hybrid Seed'
      ? row('Hybrid Seed Variety', rec.variety) + row('Parental Seed Variety', (rec.specific || {}).parentalType) + row('Male Parent Variety', (rec.specific || {}).maleParent)
      + row('Female Parent Variety', (rec.specific || {}).femaleParent) + row('Source Type', rec.sourceType)
      : row('Variety', rec.variety) + row('Sub-Variety', rec.subVariety)) + '</div></div>'
    + '<div class="card" style="margin-bottom:16px;"><div class="card-header"><h3>2. Stock Details</h3></div><div class="card-body">'
    + row('Lot Number', rec.lot)
    + (rec.seedType === 'Hybrid Seed'
      ? row('Male Total Stock', num((rec.specific || {}).maleQty)) + row('Female Total Stock', num((rec.specific || {}).femaleQty)) + row('Total Stock (Male + Female)', String(avail + add))
      : row('Total Stock (Lot Quantity)', String(avail + add))) + row('Unit', rec.unit) + row('Procurement Year', rec.finYear) + row('Production Date', rec.prodDate)
    + '</div></div>'
    + '<div class="card" style="margin-bottom:16px;"><div class="card-header"><h3>3. Remarks</h3></div><div class="card-body">'
    + row('Remarks', rec.remarks) + '</div></div>'
    + '<div class="form-actions" style="justify-content:flex-end;gap:10px;margin-top:16px;">'
    + '<button class="btn btn-outline" onclick="App.navigate(\'se-list\')"><span class="material-icons">list</span> Go to Stock Entry List</button>'
    + '<button class="btn btn-primary" onclick="App.state.stockEntry.form=null;App.state.stockEntry.editId=null;App.navigate(\'se-form\')"><span class="material-icons">add_box</span> New Stock Entry</button>'
    + '</div>';
};

// ═══════════════════════════════════════════════════════════
// STOCK ENTRY LIST
// ═══════════════════════════════════════════════════════════
App._seFiltered = function () {
  var f = SE().filter;
  return SEList().filter(function (e) {
    return (!f.seedType || e.seedType === f.seedType)
      && (!f.season || e.season === f.season)
      && (!f.crop || e.crop === f.crop)
      && (!f.variety || e.variety === f.variety)
      && (!f.lot || (e.lot || '').toLowerCase().indexOf(f.lot.toLowerCase()) >= 0)
      && (!f.location || e.storage === f.location || e.warehouse === f.location)
      && (!f.from || (e.entryDate && e.entryDate >= f.from))
      && (!f.to || (e.entryDate && e.entryDate <= f.to))
      && (!f.search || (e.id + ' ' + e.seedType + ' ' + e.crop + ' ' + e.variety + ' ' + e.lot).toLowerCase().indexOf(f.search.toLowerCase()) >= 0);
  });
};

App.seRenderList = function () {
  var f = SE().filter;
  var rows = App._seFiltered();
  var seasons = App._seSeasons();
  var breadcrumb = '<div style="font-size:0.8rem;color:#757575;margin-bottom:6px;">Stock Management &rsaquo; Stock Entry List</div>';
  return breadcrumb
    + '<div class="page-header" style="display:flex;justify-content:space-between;align-items:center;">'
    + '<div><h1>Stock Entry List</h1><p>All stock entries across seed types</p></div>'
    + '<button class="btn btn-primary" onclick="App.state.stockEntry.form=null;App.state.stockEntry.editId=null;App.navigate(\'se-form\')"><span class="material-icons">add_box</span> New Stock Entry</button></div>'

    // Filters
    + '<div class="search-bar" style="margin-bottom:16px;flex-wrap:wrap;">'
    + '<div class="search-field"><label>Search</label><input class="form-control" placeholder="ID, Crop, Lot…" value="' + (f.search || '') + '" oninput="App.state.stockEntry.filter.search=this.value;App.render()"></div>'
    + '<div class="search-field"><label>Seed Type</label><select class="form-control" onchange="App.state.stockEntry.filter.seedType=this.value;App.render()">' + seOpt(App._seSeedTypes, f.seedType, 'All') + '</select></div>'
    + '<div class="search-field"><label>Season</label><select class="form-control" onchange="App.state.stockEntry.filter.season=this.value;App.render()">' + seOpt(seasons, f.season, 'All') + '</select></div>'
    + '<div class="search-field"><label>Crop</label><select class="form-control" onchange="App.state.stockEntry.filter.crop=this.value;App.render()">' + seOpt(App._seCrops(f.season), f.crop, 'All') + '</select></div>'
    + '<div class="search-field"><label>From</label><input type="date" class="form-control" value="' + (f.from || '') + '" onchange="App.state.stockEntry.filter.from=this.value;App.render()"></div>'
    + '<div class="search-field"><label>To</label><input type="date" class="form-control" value="' + (f.to || '') + '" onchange="App.state.stockEntry.filter.to=this.value;App.render()"></div>'
    + '<div class="search-field"><label>&nbsp;</label><button class="btn btn-gray btn-sm" onclick="App.seResetFilter()"><span class="material-icons">clear</span> Reset</button></div>'
    + '</div>'

    + '<div class="card"><div class="card-header"><h3>Stock Entries <span style="color:#757575;font-weight:400;font-size:0.85rem;">(' + rows.length + ' records)</span></h3>'
    + '<div style="display:flex;gap:8px;"><button class="btn btn-success btn-sm" onclick="App.showToast(\'Exported to Excel\')"><span class="material-icons">table_chart</span> Export</button></div>'
    + '</div><div class="card-body" style="padding:0;"><div class="table-wrap"><table>'
    + '<thead><tr><th>Seed Type</th><th>Season</th><th>Crop</th><th>Variety</th><th>Qty</th><th>Unit</th><th>Entry Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>'
    + (rows.length === 0 ? '<tr><td colspan="9" style="text-align:center;padding:30px;color:#9E9E9E;">No stock entries found.</td></tr>'
      : rows.map(function (e) {
        return '<tr><td>' + e.seedType + '</td><td>' + e.season + '</td><td>' + e.crop + '</td><td>' + e.variety + '</td>'
          + '<td style="font-weight:700;color:#2E7D32;">' + e.addQty + '</td><td>' + e.unit + '</td>'
          + '<td style="font-size:0.78rem;">' + e.entryDate + '</td>'
          + '<td><span class="badge ' + ((e.activeStatus || 'Active') === 'Active' ? 'badge-success' : 'badge-danger') + '">' + (e.activeStatus || 'Active') + '</span></td>'
          + '<td><div class="action-btns">'
          + '<button class="btn btn-outline btn-sm" title="View" onclick="App.seViewEntry(\'' + e.id + '\')"><span class="material-icons" style="font-size:14px;">visibility</span></button>'
          + '<button class="btn btn-warning btn-sm" title="Edit" onclick="App.seEditEntry(\'' + e.id + '\')"><span class="material-icons" style="font-size:14px;">edit</span></button>'
          + '</div></td></tr>';
      }).join(''))
    + '</tbody></table></div></div></div>';
};

App.seResetFilter = function () {
  SE().filter = { seedType: '', season: '', crop: '', variety: '', lot: '', location: '', quality: '', from: '', to: '', search: '' };
  App.render();
};
App.seViewEntry = function (id) {
  SE().editId = id; SE().lastSubmitted = null; App.navigate('se-view');
};
App.seEditEntry = function (id) {
  var e = SEList().find(function (x) { return x.id === id; });
  if (!e) return;
  SE().editId = id;
  SE().form = {
    seedType: e.seedType, season: e.season, crop: e.crop, variety: e.variety, subVariety: e.subVariety,
    seedClass: e.seedClass, sourceType: e.sourceType, lot: e.lot, addQty: e.addQty, unit: e.unit,
    finYear: e.finYear, prodYear: e.prodYear, prodDate: e.prodDate, receiptDate: e.receiptDate, warehouse: e.warehouse, storage: e.storage,
    rack: e.rack, quality: e.quality, certStatus: e.certStatus, germination: e.germination, purity: e.purity,
    moisture: e.moisture, lab: e.lab, reportNo: e.reportNo, reportDate: e.reportDate,
    specific: Object.assign({}, e.specific), documents: (e.documents || []).slice(), remarks: e.remarks
  };
  App.navigate('se-form');
};
App.seToggleActive = function (id) {
  var e = SEList().find(function (x) { return x.id === id; });
  if (!e) return;
  e.activeStatus = (e.activeStatus || 'Active') === 'Active' ? 'Inactive' : 'Active';
  App.showToast('Stock entry marked ' + e.activeStatus + '.');
  App.render();
};
App.seDeleteEntry = function (id) {
  var e = SEList().find(function (x) { return x.id === id; });
  if (!e) return;
  if (!confirm('Delete stock entry ' + id + '?')) return;
  var idx = SEList().indexOf(e);
  if (idx >= 0) SEList().splice(idx, 1);
  App.showToast('Stock entry deleted.');
  App.render();
};

// ═══════════════════════════════════════════════════════════
// MIN / MAX DEMAND QUANTITY (separate admin tab under Stock Entry List)
// One limit per Procurement Year + Season + Crop. List first; the form opens from the Add button.
// ═══════════════════════════════════════════════════════════
if (!App.state.demandLimits) {
  App.state.demandLimits = [
    { id: 'DL-001', finYear: '2026-2027', season: 'Kharif', crop: 'Paddy', minQty: 50, minUnit: 'Quintal', maxQty: 300, maxUnit: 'Quintal', remarks: '' },
    { id: 'DL-002', finYear: '2025-2026', season: 'Rabi', crop: 'Wheat', minQty: 40, minUnit: 'Quintal', maxQty: 250, maxUnit: 'Quintal', remarks: '' },
    { id: 'DL-003', finYear: '2026-2027', season: 'Kharif', crop: 'Soybean', minQty: 30, minUnit: 'Quintal', maxQty: 180, maxUnit: 'Quintal', remarks: '' }
  ];
}
App.state.demandLimitForm = null;      // null => list view; object => form view
App.state.demandLimitEditId = null;

App._dqBlank = function () {
  return { finYear: '', season: '', crop: '', minQty: '', minUnit: 'Quintal', maxQty: '', maxUnit: 'Quintal', remarks: '' };
};
App._dqToKg = function (q, unit) { return (Number(q) || 0) * (unit === 'Quintal' ? 100 : 1); };

// Opening the tab from the sidebar always shows the list first.
(function () {
  var _nav = App.navigate.bind(App);
  App.navigate = function (page) {
    if (page === 'dq-form') { App.state.demandLimitForm = null; App.state.demandLimitEditId = null; }
    return _nav.apply(App, arguments);
  };
})();
App.dqOpenForm = function () { App.state.demandLimitEditId = null; App.state.demandLimitForm = App._dqBlank(); App.render(); };
App.dqCloseForm = function () { App.state.demandLimitEditId = null; App.state.demandLimitForm = null; App.render(); };
// Select changes re-render (Crop depends on Season); typed inputs only update the buffer.
App.dqSet = function (key, val) {
  var f = App.state.demandLimitForm; if (!f) return;
  f[key] = val;
  if (key === 'season') f.crop = '';
  App.render();
};
App.dqLive = function (key, val) { var f = App.state.demandLimitForm; if (f) f[key] = val; };
App.dqErr = function (id, msg) {
  var e = document.getElementById('err-dq-' + id);
  if (e) { e.textContent = msg; e.style.display = 'block'; }
};

App.dqSave = function () {
  var f = App.state.demandLimitForm; if (!f) return;
  var editId = App.state.demandLimitEditId;
  document.querySelectorAll('.se-err').forEach(function (e) { e.textContent = ''; e.style.display = 'none'; });
  var errs = {};
  if (!f.finYear) errs.finYear = 'Procurement Year is required.';
  if (!f.season) errs.season = 'Season is required.';
  if (!f.crop) errs.crop = 'Crop is required.';
  var minN = Number(f.minQty), maxN = Number(f.maxQty);
  if (f.minQty === '' || isNaN(minN) || minN <= 0) errs.minQty = 'Min Demand Quantity must be greater than 0.';
  if (f.maxQty === '' || isNaN(maxN) || maxN <= 0) errs.maxQty = 'Max Demand Quantity must be greater than 0.';
  if (!errs.minQty && !errs.maxQty && App._dqToKg(minN, f.minUnit) > App._dqToKg(maxN, f.maxUnit)) errs.maxQty = 'Max Demand Quantity cannot be less than Min Demand Quantity.';
  if (!errs.crop && App.state.demandLimits.some(function (r) { return r.id !== editId && r.finYear === f.finYear && r.season === f.season && r.crop === f.crop; })) {
    errs.crop = 'A limit already exists for this Procurement Year, Season and Crop. Edit it from the list.';
  }
  if (Object.keys(errs).length) {
    Object.keys(errs).forEach(function (k) { App.dqErr(k, errs[k]); });
    App.showToast('Please fix the highlighted fields.');
    return;
  }
  var list = App.state.demandLimits;
  var rec = { finYear: f.finYear, season: f.season, crop: f.crop, minQty: minN, minUnit: f.minUnit, maxQty: maxN, maxUnit: f.maxUnit, remarks: f.remarks };
  if (editId) {
    var r = list.find(function (x) { return x.id === editId; });
    if (r) Object.assign(r, rec);
    App.showToast('Min / Max demand quantity updated.');
  } else {
    var n = list.reduce(function (m, x) { return Math.max(m, parseInt(String(x.id).replace(/\D/g, ''), 10) || 0); }, 0) + 1;
    rec.id = 'DL-' + String(n).padStart(3, '0');
    list.unshift(rec);
    App.showToast('Min / Max demand quantity saved.');
  }
  App.state.demandLimitForm = null;
  App.state.demandLimitEditId = null;
  App.render();
};
App.dqEdit = function (id) {
  var r = App.state.demandLimits.find(function (x) { return x.id === id; });
  if (!r) return;
  App.state.demandLimitEditId = id;
  App.state.demandLimitForm = { finYear: r.finYear, season: r.season, crop: r.crop, minQty: r.minQty, minUnit: r.minUnit, maxQty: r.maxQty, maxUnit: r.maxUnit, remarks: r.remarks || '' };
  App.render();
};

App.dqRender = function () {
  var crumb = '<div style="font-size:0.8rem;color:#757575;margin-bottom:6px;">Stock Management &rsaquo; Min / Max Demand Quantity</div>';
  var f = App.state.demandLimitForm;

  // ── List view (default) ──
  if (!f) {
    var rows = App.state.demandLimits;
    return crumb
      + '<div class="page-header" style="display:flex;justify-content:space-between;align-items:center;">'
      + '<div><h1>Min / Max Demand Quantity</h1><p>Minimum and maximum quantity a society can demand, crop wise</p></div>'
      + '<button class="btn btn-primary" onclick="App.dqOpenForm()"><span class="material-icons">add</span> Add Min / Max Demand Quantity</button></div>'
      + '<div class="card"><div class="card-header"><h3>Demand Quantity Limits <span style="color:#757575;font-weight:400;font-size:0.85rem;">(' + rows.length + ' records)</span></h3></div>'
      + '<div class="card-body" style="padding:0;"><div class="table-wrap"><table><thead><tr><th>Procurement Year</th><th>Season</th><th>Crop</th><th>Min Demand Qty</th><th>Max Demand Qty</th><th>Actions</th></tr></thead><tbody>'
      + (rows.length ? rows.map(function (r) {
        return '<tr><td>' + r.finYear + '</td><td>' + r.season + '</td><td>' + r.crop + '</td>'
          + '<td style="font-weight:600;">' + r.minQty + ' ' + r.minUnit + '</td><td style="font-weight:600;">' + r.maxQty + ' ' + r.maxUnit + '</td>'
          + '<td><div class="action-btns"><button class="btn btn-warning btn-sm" title="Edit" onclick="App.dqEdit(\'' + r.id + '\')"><span class="material-icons" style="font-size:14px;">edit</span></button></div></td></tr>';
      }).join('') : '<tr><td colspan="6" style="text-align:center;padding:30px;color:#9E9E9E;">No limits added yet.</td></tr>')
      + '</tbody></table></div></div></div>';
  }

  // ── Form view ──
  var isEdit = !!App.state.demandLimitEditId;
  var req = ' <span style="color:#F44336">*</span>';
  var err = function (k) { return '<div class="se-err" id="err-dq-' + k + '"></div>'; };
  return crumb
    + '<div class="page-header" style="display:flex;justify-content:space-between;align-items:center;">'
    + '<div><h1>' + (isEdit ? 'Edit' : 'Add') + ' Min / Max Demand Quantity</h1><p>Set the limit for one crop</p></div>'
    + '<button class="btn btn-gray btn-sm" onclick="App.dqCloseForm()"><span class="material-icons">arrow_back</span> Back to List</button></div>'
    + '<div class="card" style="margin-bottom:16px;"><div class="card-body"><div class="form-grid">'
    + '<div class="form-group"><label>Procurement Year' + req + '</label><select class="form-control" onchange="App.dqSet(\'finYear\',this.value)">' + seOpt(App._seFinYears(), f.finYear, 'Select Procurement Year') + '</select>' + err('finYear') + '</div>'
    + '<div class="form-group"><label>Season' + req + '</label><select class="form-control" onchange="App.dqSet(\'season\',this.value)">' + seOpt(App._seSeasons(), f.season, 'Select Season') + '</select>' + err('season') + '</div>'
    + '<div class="form-group"><label>Crop' + req + '</label><select class="form-control" onchange="App.dqSet(\'crop\',this.value)"' + (f.season ? '' : ' disabled') + '>' + seOpt(App._seCrops(f.season), f.crop, f.season ? 'Select Crop' : 'Select Season first') + '</select>' + err('crop') + '</div>'
    + '<div class="form-group"><label>Min Demand Quantity' + req + '</label><input type="number" min="0" class="form-control" value="' + (f.minQty === '' ? '' : f.minQty) + '" placeholder="e.g. 50" oninput="App.dqLive(\'minQty\',this.value)">' + err('minQty') + '</div>'
    + '<div class="form-group"><label>Min Demand Quantity Unit' + req + '</label><select class="form-control" onchange="App.dqLive(\'minUnit\',this.value)">' + seOpt(App._seUnits, f.minUnit, 'Select Unit') + '</select></div>'
    + '<div class="form-group"><label>Max Demand Quantity' + req + '</label><input type="number" min="0" class="form-control" value="' + (f.maxQty === '' ? '' : f.maxQty) + '" placeholder="e.g. 500" oninput="App.dqLive(\'maxQty\',this.value)">' + err('maxQty') + '</div>'
    + '<div class="form-group"><label>Max Demand Quantity Unit' + req + '</label><select class="form-control" onchange="App.dqLive(\'maxUnit\',this.value)">' + seOpt(App._seUnits, f.maxUnit, 'Select Unit') + '</select></div>'
    + '<div class="form-group" style="grid-column:1/-1;"><label>Remarks</label><textarea class="form-control" rows="2" placeholder="Optional remarks" oninput="App.dqLive(\'remarks\',this.value)">' + (f.remarks || '') + '</textarea></div>'
    + '</div>'
    + '<div class="form-actions" style="justify-content:flex-end;gap:10px;margin-top:12px;">'
    + '<button class="btn btn-gray" onclick="App.dqCloseForm()"><span class="material-icons">close</span> Cancel</button>'
    + '<button class="btn btn-primary" onclick="App.dqSave()"><span class="material-icons">check_circle</span> ' + (isEdit ? 'Update' : 'Save') + '</button>'
    + '</div></div></div>';
};

console.log('[Stock Entry] module loaded');
