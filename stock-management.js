/**
 * BEEJ SANGH — STOCK MANAGEMENT MODULE
 * Complete functional module with demo/mock data.
 * Season → Crop → Variety → Sub-Variety hierarchy.
 * Pages: Dashboard, Inventory, Inward, Outward, Adjustment, Ledger,
 *        Variety Master Mapping, Sub-Variety Master, Reports.
 */
'use strict';

// ═══════════════════════════════════════════════════════════
// 1. MASTER DATA (in-memory demo)
// ═══════════════════════════════════════════════════════════
if (!App.state.sm) {
  App.state.sm = {
    seasons: [
      { id: 'SEA-01', name: 'Kharif', code: 'KH', desc: 'Monsoon crop season', status: 'Active', created: '2026-01-01' },
      { id: 'SEA-02', name: 'Rabi', code: 'RB', desc: 'Winter crop season', status: 'Active', created: '2025-10-01' },
      { id: 'SEA-03', name: 'Summer', code: 'SM', desc: 'Zaid crop season', status: 'Active', created: '2026-02-01' }
    ],
    crops: [
      { id: 'CRP-01', name: 'Paddy', code: 'PDY', seasons: ['Kharif'], desc: 'Rice crop', status: 'Active', created: '2026-01-05' },
      { id: 'CRP-02', name: 'Wheat', code: 'WHT', seasons: ['Rabi'], desc: 'Wheat crop', status: 'Active', created: '2026-01-05' },
      { id: 'CRP-03', name: 'Soybean', code: 'SYB', seasons: ['Kharif'], desc: 'Oilseed crop', status: 'Active', created: '2026-01-05' },
      { id: 'CRP-04', name: 'Gram', code: 'GRM', seasons: ['Rabi'], desc: 'Pulse crop', status: 'Active', created: '2026-01-05' },
      { id: 'CRP-05', name: 'Mustard', code: 'MST', seasons: ['Rabi'], desc: 'Oilseed crop', status: 'Active', created: '2026-01-05' },
      { id: 'CRP-06', name: 'Maize', code: 'MZE', seasons: ['Kharif', 'Summer'], desc: 'Cereal crop', status: 'Active', created: '2026-01-05' }
    ],
    varieties: [
      { id: 'VAR-001', name: 'IR-64', code: 'IR64', crop: 'Paddy', season: 'Kharif', desc: 'Medium-duration paddy', status: 'Active', created: '2026-01-10' },
      { id: 'VAR-002', name: 'MTU-7029', code: 'MTU7029', crop: 'Paddy', season: 'Kharif', desc: 'Swarna variety', status: 'Active', created: '2026-01-12' },
      { id: 'VAR-003', name: 'GW-322', code: 'GW322', crop: 'Wheat', season: 'Rabi', desc: 'High yield wheat', status: 'Active', created: '2026-01-15' },
      { id: 'VAR-004', name: 'HD-2967', code: 'HD2967', crop: 'Wheat', season: 'Rabi', desc: 'Bread wheat', status: 'Active', created: '2026-01-16' },
      { id: 'VAR-005', name: 'JS-335', code: 'JS335', crop: 'Soybean', season: 'Kharif', desc: 'Standard soybean', status: 'Active', created: '2026-01-18' },
      { id: 'VAR-006', name: 'JG-315', code: 'JG315', crop: 'Gram', season: 'Rabi', desc: 'Desi gram', status: 'Active', created: '2026-01-20' },
      { id: 'VAR-007', name: 'Pusa Bold', code: 'PBOLD', crop: 'Mustard', season: 'Rabi', desc: 'Popular mustard', status: 'Active', created: '2026-01-22' },
      { id: 'VAR-008', name: 'DMRH-202', code: 'DMRH202', crop: 'Maize', season: 'Kharif', desc: 'Maize parent line', status: 'Active', created: '2026-01-24' },
      { id: 'VAR-009', name: 'R-301', code: 'R301', crop: 'Maize', season: 'Kharif', desc: 'Maize parent line', status: 'Active', created: '2026-01-25' },
      { id: 'VAR-010', name: 'PAC-A1', code: 'PACA1', crop: 'Maize', season: 'Kharif', desc: 'Maize parent line', status: 'Active', created: '2026-01-26' },
      { id: 'VAR-011', name: 'PAC-B1', code: 'PACB1', crop: 'Maize', season: 'Kharif', desc: 'Maize parent line', status: 'Active', created: '2026-01-27' },
      { id: 'VAR-012', name: 'NK-M2', code: 'NKM2', crop: 'Maize', season: 'Kharif', desc: 'Maize parent line', status: 'Active', created: '2026-01-28' }
    ],
    subVarieties: [
      { id: 'SUB-001', name: 'IR-64 Premium', code: 'IR64-PR', variety: 'IR-64', crop: 'Paddy', season: 'Kharif', desc: 'Premium grade', status: 'Active', created: '2026-02-01' },
      { id: 'SUB-002', name: 'IR-64 Standard', code: 'IR64-ST', variety: 'IR-64', crop: 'Paddy', season: 'Kharif', desc: 'Standard grade', status: 'Active', created: '2026-02-02' },
      { id: 'SUB-003', name: 'GW-322 Bold', code: 'GW322-BD', variety: 'GW-322', crop: 'Wheat', season: 'Rabi', desc: 'Bold grain', status: 'Active', created: '2026-02-05' },
      { id: 'SUB-004', name: 'JS-335 Improved', code: 'JS335-IM', variety: 'JS-335', crop: 'Soybean', season: 'Kharif', desc: 'Improved yield', status: 'Active', created: '2026-02-08' }
    ],
    financialYears: [
      { id: 'FY-01', name: '2025-2026', code: 'FY2526', startDate: '2025-04-01', endDate: '2026-03-31', status: 'Active', created: '2025-04-01' },
      { id: 'FY-02', name: '2026-2027', code: 'FY2627', startDate: '2026-04-01', endDate: '2027-03-31', status: 'Active', created: '2026-04-01' },
      { id: 'FY-03', name: '2024-2025', code: 'FY2425', startDate: '2024-04-01', endDate: '2025-03-31', status: 'Active', created: '2024-04-01' }
    ],
    inventory: [
      { id: 'INV-001', season: 'Kharif', crop: 'Paddy', variety: 'IR-64', subVariety: 'IR-64 Premium', lot: 'LOT-P-001', opening: 1000, inward: 500, outward: 200, adjustment: 0, unit: 'KG', updated: '2026-03-01' },
      { id: 'INV-002', season: 'Rabi', crop: 'Wheat', variety: 'GW-322', subVariety: 'GW-322 Bold', lot: 'LOT-W-001', opening: 800, inward: 300, outward: 350, adjustment: -20, unit: 'KG', updated: '2026-03-02' },
      { id: 'INV-003', season: 'Kharif', crop: 'Soybean', variety: 'JS-335', subVariety: 'JS-335 Improved', lot: 'LOT-S-001', opening: 500, inward: 250, outward: 0, adjustment: 0, unit: 'KG', updated: '2026-03-03' },
      { id: 'INV-004', season: 'Rabi', crop: 'Gram', variety: 'JG-315', subVariety: '', lot: 'LOT-G-001', opening: 400, inward: 0, outward: 150, adjustment: 10, unit: 'KG', updated: '2026-03-04' },
      { id: 'INV-005', season: 'Rabi', crop: 'Mustard', variety: 'Pusa Bold', subVariety: '', lot: 'LOT-M-001', opening: 300, inward: 100, outward: 80, adjustment: 0, unit: 'KG', updated: '2026-03-05' }
    ],
    ledger: [
      { id: 'LG-001', date: '2026-03-01', type: 'Opening Stock', ref: 'OPEN-001', season: 'Kharif', crop: 'Paddy', variety: 'IR-64', subVariety: 'IR-64 Premium', lot: 'LOT-P-001', opening: 0, inward: 1000, outward: 0, adj: 0, closing: 1000, remarks: 'Season opening' },
      { id: 'LG-002', date: '2026-03-05', type: 'Inward', ref: 'IN-001', season: 'Kharif', crop: 'Paddy', variety: 'IR-64', subVariety: 'IR-64 Premium', lot: 'LOT-P-001', opening: 1000, inward: 500, outward: 0, adj: 0, closing: 1500, remarks: 'Received from supplier' },
      { id: 'LG-003', date: '2026-03-10', type: 'Outward', ref: 'OUT-001', season: 'Kharif', crop: 'Paddy', variety: 'IR-64', subVariety: 'IR-64 Premium', lot: 'LOT-P-001', opening: 1500, inward: 0, outward: 200, adj: 0, closing: 1300, remarks: 'Dispatched to society' },
      { id: 'LG-004', date: '2026-03-02', type: 'Opening Stock', ref: 'OPEN-002', season: 'Rabi', crop: 'Wheat', variety: 'GW-322', subVariety: 'GW-322 Bold', lot: 'LOT-W-001', opening: 0, inward: 800, outward: 0, adj: 0, closing: 800, remarks: 'Season opening' },
      { id: 'LG-005', date: '2026-03-08', type: 'Inward', ref: 'IN-002', season: 'Rabi', crop: 'Wheat', variety: 'GW-322', subVariety: 'GW-322 Bold', lot: 'LOT-W-001', opening: 800, inward: 300, outward: 0, adj: 0, closing: 1100, remarks: 'Received' },
      { id: 'LG-006', date: '2026-03-12', type: 'Outward', ref: 'OUT-002', season: 'Rabi', crop: 'Wheat', variety: 'GW-322', subVariety: 'GW-322 Bold', lot: 'LOT-W-001', opening: 1100, inward: 0, outward: 350, adj: 0, closing: 750, remarks: 'Dispatched' },
      { id: 'LG-007', date: '2026-03-15', type: 'Adjustment Decrease', ref: 'ADJ-001', season: 'Rabi', crop: 'Wheat', variety: 'GW-322', subVariety: 'GW-322 Bold', lot: 'LOT-W-001', opening: 750, inward: 0, outward: 0, adj: -20, closing: 730, remarks: 'Damaged write-off' }
    ],
    // UI state
    filter: { season: '', crop: '', variety: '', subVariety: '', status: '', search: '', type: '' },
    editId: null,
    formMode: null // 'add' | 'edit'
  };
}

// ── Helpers ──
var SM = App.state.sm;
App._smAvail = function (r) { return (r.opening || 0) + (r.inward || 0) - (r.outward || 0) + (r.adjustment || 0); };
App._smBdg = function (s) {
  var m = { Active: 'badge-success', Inactive: 'badge-gray', 'In Stock': 'badge-success', 'Low Stock': 'badge-warning', 'Out of Stock': 'badge-danger' };
  return '<span class="badge ' + (m[s] || 'badge-gray') + '">' + s + '</span>';
};
App._smNextId = function (arr, pfx) {
  var n = arr.map(function (r) { return parseInt(String(r.id).replace(/\D/g, ''), 10); }).filter(function (x) { return !isNaN(x); });
  return pfx + String((n.length ? Math.max.apply(null, n) : 0) + 1).padStart(3, '0');
};
App._smCropsForSeason = function (season) {
  return SM.crops.filter(function (c) { return c.status === 'Active' && (!season || c.seasons.indexOf(season) >= 0); });
};
App._smVarietiesForCrop = function (crop, season) {
  return SM.varieties.filter(function (v) { return v.status === 'Active' && (!crop || v.crop === crop) && (!season || v.season === season); });
};
App._smSubVForVariety = function (variety) {
  return SM.subVarieties.filter(function (sv) { return sv.status === 'Active' && (!variety || sv.variety === variety); });
};
App._smSeasonOpts = function (sel) { return SM.seasons.filter(function (s) { return s.status === 'Active'; }).map(function (s) { return '<option value="' + s.name + '"' + (sel === s.name ? ' selected' : '') + '>' + s.name + '</option>'; }).join(''); };
App._smFinYearOpts = function (sel) { return SM.financialYears.filter(function (fy) { return fy.status === 'Active'; }).map(function (fy) { return '<option value="' + fy.name + '"' + (sel === fy.name ? ' selected' : '') + '>' + fy.name + '</option>'; }).join(''); };
App._smCropOpts = function (season, sel) { return App._smCropsForSeason(season).map(function (c) { return '<option value="' + c.name + '"' + (sel === c.name ? ' selected' : '') + '>' + c.name + '</option>'; }).join(''); };
App._smCropCode = function (name) { var c = SM.crops.find(function (x) { return x.name === name; }); return c ? c.code : ''; };
// Crop Name dropdown options (common crops). Keeps the current value selected when editing.
App._smCropNameOpts = function (sel) {
  var names = ['Paddy', 'Wheat', 'Soybean', 'Gram', 'Mustard', 'Maize', 'Bajra', 'Jowar', 'Cotton', 'Groundnut', 'Lentil (Masoor)', 'Pigeon Pea (Arhar)'];
  if (sel && names.indexOf(sel) === -1) names.unshift(sel);
  return names.map(function (n) { return '<option' + (sel === n ? ' selected' : '') + '>' + n + '</option>'; }).join('');
};
// Variety Name dropdown options (common seed varieties). Keeps the current value selected when editing.
App._smVarietyNameOpts = function (sel) {
  var names = ['IR-64', 'MTU-7029', 'GW-322', 'HD-2967', 'JS-335', 'JG-315', 'Pusa Bold', 'Swarna', 'Pusa Basmati-1'];
  if (sel && names.indexOf(sel) === -1) names.unshift(sel);
  return names.map(function (n) { return '<option' + (sel === n ? ' selected' : '') + '>' + n + '</option>'; }).join('');
};
// Procurement Year options from 2021-2022 up to the current FY (Indian FY: Apr-Mar), newest first.
App._smFinYearRangeOpts = function (sel) {
  var now = new Date();
  // FY starting year: Jan-Mar belongs to the previous FY start.
  var startYear = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  var opts = '<option value="">Select Procurement Year</option>';
  var selected = false;
  for (var y = startYear; y >= 2021; y--) {
    var name = y + '-' + (y + 1);
    var isSel = sel === name;
    if (isSel) selected = true;
    opts += '<option value="' + name + '"' + (isSel ? ' selected' : '') + '>' + name + '</option>';
  }
  // If editing an existing FY outside the range, keep it available/selected.
  if (sel && !selected) opts += '<option value="' + sel + '" selected>' + sel + '</option>';
  return opts;
};
// Season name only (strip the trailing financial-year part, e.g. "Kharif 2026" -> "Kharif").
App._smSeasonName = function (season) { return String(season || '').replace(/\s*\d[\d\-\/]*\s*$/, '').trim(); };
App._smVarOpts = function (crop, season, sel) { return App._smVarietiesForCrop(crop, season).map(function (v) { return '<option value="' + v.name + '"' + (sel === v.name ? ' selected' : '') + '>' + v.name + '</option>'; }).join(''); };
App._smSubOpts = function (variety, sel) { return App._smSubVForVariety(variety).map(function (sv) { return '<option value="' + sv.name + '"' + (sel === sv.name ? ' selected' : '') + '>' + sv.name + '</option>'; }).join(''); };

// ── Variety multi-select helpers (checkbox dropdown, crop-wise) ──
// Variety names available for a crop (+ season, if chosen).
App._smVarNames = function (crop, season) { return App._smVarietiesForCrop(crop, season).map(function (v) { return v.name; }); };
// Multi-select control + hint. The same lot/quantity/etc. entered on the form applies to every selected variety.
App._smVarMs = function (key, crop, season, onChange) {
  return App.msRender(key, crop ? App._smVarNames(crop, season) : [], !crop, 'Select Crop first', onChange)
    + '<div style="font-size:0.72rem;color:#757575;margin-top:4px;">Select one or more varieties. Same values apply to each selected variety.</div>';
};
// Sub-Variety only makes sense for exactly one variety; refresh the select in place when the selection changes.
App._smSubRefresh = function (selectId, varieties) {
  var el = document.getElementById(selectId);
  if (!el) return;
  var multi = varieties.length > 1;
  el.innerHTML = '<option value="">' + (multi ? 'N/A (multiple varieties)' : 'Select Sub-Variety') + '</option>'
    + (varieties.length === 1 ? App._smSubOpts(varieties[0], '') : '');
  el.disabled = multi;
};

// ═══════════════════════════════════════════════════════════
// 2. SIDEBAR — inject Stock Management section
// ═══════════════════════════════════════════════════════════
(function () {
  var _prev = App.renderAdminSidebar ? App.renderAdminSidebar.bind(App) : null;
  if (!_prev) return;
  App.renderAdminSidebar = function () {
    var html = _prev();
    var p = this.state.currentPage;
    var ni = function (icon, label, page, sub, isActive) {
      var c = 'nav-item' + (sub ? ' nav-sub-item' : '') + ((isActive !== undefined ? isActive : p === page) ? ' active' : '');
      return '<div class="' + c + '" onclick="App.navigate(\'' + page + '\')"><span class="material-icons">' + icon + '</span><span>' + label + '</span></div>';
    };
    var section = '<div class="nav-section"><div class="nav-section-title">Stock Management</div>'
      + ni('dashboard', 'Stock Dashboard', 'sm-dashboard')
      + ni('event', 'Season Master', 'sm-season', true)
      + ni('grass', 'Crop Master Mapping', 'sm-crop', true)
      + ni('date_range', 'Procurement Year', 'sm-finyear', true)
      + ni('category', 'Variety Master Mapping', 'sm-variety', true)
      + ni('sell', 'Seeds Rate Management', 'admin-beej-price', true, /^admin-(beej-price|price-)/.test(p))
      + ni('swap_horiz', 'Seed Buying/Selling Line Management', 'admin-seed-lines', true)
      + ni('inventory_2', 'Seed Packaging Management', 'admin-packaging', true)
      + '</div>';
    if (/nav-section-title">Management</.test(html)) {
      return html.replace(/(<div class="nav-section"><div class="nav-section-title">Management<\/div>)/, section + '\n$1');
    }
    return html.replace(/(<div class="sidebar-footer)/, section + '\n$1');
  };
})();

// ═══════════════════════════════════════════════════════════
// 3. ROUTER
// ═══════════════════════════════════════════════════════════
(function () {
  var _prev = App.renderPage.bind(App);
  App.renderPage = function () {
    switch (this.state.currentPage) {
      case 'sm-dashboard': return App.smDashboard();
      case 'sm-inventory': return App.smInventory();
      case 'sm-inventory-form': return App.smInventoryForm();
      case 'sm-inward': return App.smInward();
      case 'sm-outward': return App.smOutward();
      case 'sm-adjust': return App.smAdjust();
      case 'sm-ledger': return App.smLedger();
      case 'sm-variety': return App.smVarietyList();
      case 'sm-variety-form': return App.smVarietyForm();
      case 'sm-subvariety': return App.smSubVarietyList();
      case 'sm-subvariety-form': return App.smSubVarietyForm();
      case 'sm-season': return App.smSeasonList();
      case 'sm-season-form': return App.smSeasonForm();
      case 'sm-crop': return App.smCropList();
      case 'sm-crop-form': return App.smCropForm();
      case 'sm-finyear': return App.smFinYearList();
      case 'sm-finyear-form': return App.smFinYearForm();
      case 'sm-reports': return App.smReports();
      default: return _prev();
    }
  };
})();

// ═══════════════════════════════════════════════════════════
// 4. HEADER TITLES
// ═══════════════════════════════════════════════════════════
(function () {
  var _prev = App.renderHeader.bind(App);
  var T = {
    'sm-dashboard': 'Stock Dashboard', 'sm-inventory': 'Stock Inventory',
    'sm-inventory-form': 'Add Inventory / Stock',
    'sm-inward': 'Stock Inward', 'sm-outward': 'Stock Outward',
    'sm-adjust': 'Stock Adjustment', 'sm-ledger': 'Stock Ledger',
    'sm-variety': 'Variety Master Mapping', 'sm-variety-form': 'Variety Master Mapping',
    'sm-subvariety': 'Sub-Variety Master', 'sm-subvariety-form': 'Sub-Variety Master',
    'sm-season': 'Season Master', 'sm-season-form': 'Season Master',
    'sm-crop': 'Crop Master Mapping', 'sm-crop-form': 'Crop Master Mapping',
    'sm-finyear': 'Procurement Year Master', 'sm-finyear-form': 'Procurement Year Master',
    'sm-reports': 'Stock Reports'
  };
  App.renderHeader = function () {
    var html = _prev();
    var t = T[this.state.currentPage];
    if (!t) return html;
    return html.replace(/<span class="header-title">.*?<\/span>/, '<span class="header-title">' + t + '</span>');
  };
})();

// ═══════════════════════════════════════════════════════════
// 5. STOCK DASHBOARD
// ═══════════════════════════════════════════════════════════
// Shared stock / demand figures (Quintal): used by the Stock Dashboard and the Admin Dashboard reports.
App.smStockData = function () {
  var qt = function (q, unit) { return (Number(q) || 0) / (unit === 'Kg' ? 100 : 1); };
  var r2 = function (n) { return Math.round((Number(n) || 0) * 100) / 100; };
  var st = App.state;

  // ── Demands of every society: admin list + the SOC-001 demands that are only on the society side ──
  var apprOf = function (d, adm) { return adm ? (adm.approvedQty || 0) : (d.approvedQty != null ? d.approvedQty : (d.approvalStatus === 'Approved' ? d.qty : 0)); };
  var demands = st.adminDemands.map(function (a) {
    var al = st.societyAllocations.find(function (x) { return x.demandId === a.id; });
    var ord = st.dispatchOrders.find(function (o) { return o.demandId === a.id || o.id === a.dispatchOrderId || (al && o.allocId === al.id); });
    return {
      socCode: a.socCode, crop: a.crop, variety: a.approvedVariety || a.variety, qty: a.requestedQty || 0, approved: a.approvedQty || 0, pending: a.pendingQty || 0,
      status: ord && (ord.status === 'Received' || ord.status === 'Dispatched') ? ord.status : a.approvalStatus
    };
  });
  st.demands.forEach(function (d) {
    if (st.adminDemands.some(function (a) { return a.id === d.id; })) return;
    var ap = apprOf(d, null);
    demands.push({
      socCode: 'SOC-001', status: App._demandStatus(d), crop: d.crop, variety: d.variety, qty: d.qty || 0, approved: ap,
      pending: d.pendingQty != null ? d.pendingQty : (d.approvalStatus === 'Approved' ? 0 : d.qty || 0)
    });
  });

  // ── Seed movements from dispatch orders: Dispatched = on the way, Received = confirmed by the society ──
  var byCV = function (o) { return o.crop + '|' + o.variety; };
  var dispatched = {}, received = {}, socDisp = {}, socRecv = {};
  st.dispatchOrders.forEach(function (o) {
    var q = Number(o.qty) || 0;
    if (o.status === 'Dispatched') { dispatched[byCV(o)] = (dispatched[byCV(o)] || 0) + q; socDisp[o.society] = (socDisp[o.society] || 0) + q; }
    if (o.status === 'Received') { received[byCV(o)] = (received[byCV(o)] || 0) + q; socRecv[o.society] = (socRecv[o.society] || 0) + q; }
  });
  // When each society received its seed: dispatch order -> society's received-stock record (date it was marked Received).
  var recvLog = {};   // society -> [{date, qty}]
  st.dispatchOrders.filter(function (o) { return o.status === 'Received'; }).forEach(function (o) {
    var rs = (st.receivedStock || []).find(function (r) { return r.dispatchOrderId === o.id; })
      || (st.receivedStock || []).find(function (r) { return !r.dispatchOrderId && r.crop === o.crop && r.variety === o.variety && Number(r.allocatedQty) === Number(o.qty); });
    (recvLog[o.society] = recvLog[o.society] || []).push({ date: o.receivedDate || (rs && rs.receivedDate) || '', qty: Number(o.qty) || 0 });
  });
  // Hybrid seed goes straight from Admin to the society (no demand): Allocated until the society marks it Received.
  var hybAlloc = {}, hybRecv = {};
  (st.hybridAllocs || []).filter(function (h) { return h.status === 'Allocated'; }).forEach(function (h) {
    var q = Number(h.allocQty) || 0;
    if (h.received) hybRecv[h.variety] = (hybRecv[h.variety] || 0) + q; else hybAlloc[h.variety] = (hybAlloc[h.variety] || 0) + q;
  });
  // Allocated = approved quantity that has not been dispatched yet.
  var approvedCV = {};
  demands.forEach(function (d) { var k = d.crop + '|' + d.variety; approvedCV[k] = (approvedCV[k] || 0) + d.approved; });
  var allocated = {};
  Object.keys(approvedCV).forEach(function (k) { allocated[k] = Math.max(0, approvedCV[k] - (dispatched[k] || 0) - (received[k] || 0)); });

  // ── Stock from Stock Entry (drafts are not stock) ──
  var groups = {}, order = [];
  (st.stockEntries || []).filter(function (e) { return e.status !== 'Draft'; }).forEach(function (e) {
    var k = [e.seedType, e.finYear, e.season, e.crop, e.variety].join('|');
    if (!groups[k]) { groups[k] = { seedType: e.seedType, finYear: e.finYear, season: e.season, crop: e.crop, variety: e.variety, total: 0 }; order.push(k); }
    groups[k].total += qt(e.addQty, e.unit);
  });
  var used = {};   // movements belong to Breeder seed and are counted once per crop + variety
  var rows = order.map(function (k) {
    var g = groups[k], cv = g.crop + '|' + g.variety, mv = (g.seedType === 'Breeder Seed' && !used[cv]);
    if (mv) used[cv] = true;
    var hk = 'H|' + g.variety, hv = (g.seedType === 'Hybrid Seed' && !used[hk]);
    if (hv) used[hk] = true;
    // Dispatched = everything sent out (on the way + already received), so it is never less than Received.
    g.allocated = mv ? (allocated[cv] || 0) : (hv ? (hybAlloc[g.variety] || 0) : 0);
    g.transit = mv ? (dispatched[cv] || 0) : 0;
    g.received = mv ? (received[cv] || 0) : (hv ? (hybRecv[g.variety] || 0) : 0);
    g.dispatched = g.transit + g.received;
    g.total = r2(g.total);
    g.available = r2(Math.max(0, g.total - g.allocated - g.dispatched));
    return g;
  });
  var sum = function (key) { return r2(rows.reduce(function (s, r) { return s + r[key]; }, 0)); };
  var totals = { total: sum('total'), allocated: sum('allocated'), dispatched: sum('dispatched'), transit: sum('transit'), received: sum('received'), available: sum('available') };
  return { qt: qt, r2: r2, demands: demands, rows: rows, totals: totals, socDisp: socDisp, socRecv: socRecv, recvLog: recvLog };
};

App.smDashboard = function () {
  var D = App.smStockData(), qt = D.qt, r2 = D.r2, st = App.state;
  var demands = D.demands, rows = D.rows, totals = D.totals, socDisp = D.socDisp, socRecv = D.socRecv, recvLog = D.recvLog;
  var fd = function (d) { return d ? (App.fmtDate ? App.fmtDate(d) : d) : 'date not recorded'; };

  var card = function (cls, icon, v, label, page) {
    return '<div class="stat-card ' + cls + ' sm-stat-sm"' + (page ? ' style="cursor:pointer;" title="Click to view report" onclick="App.openReport(\'' + page + '\')"' : '') + '><div class="stat-icon"><span class="material-icons">' + icon + '</span></div><div class="stat-info"><div class="value">' + v.toLocaleString() + ' Quintal</div><div class="label">' + label + '</div></div></div>';
  };

  // ── Society wise demand report ──
  var socRows = (st.societies || []).map(function (s) {
    var mine = demands.filter(function (d) { return d.socCode === s.code; });
    var add = function (k) { return r2(mine.reduce(function (t2, d) { return t2 + d[k]; }, 0)); };
    return {
      name: s.name, district: s.district, count: mine.length, demanded: add('qty'), approved: add('approved'), pending: add('pending'),
      dispatched: r2((socDisp[s.name] || 0) + (socRecv[s.name] || 0)), received: r2(socRecv[s.name] || 0), transit: r2(socDisp[s.name] || 0),
      log: (recvLog[s.name] || []).slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); })
    };
  });
  var sTot = function (k) { return r2(socRows.reduce(function (t2, r) { return t2 + r[k]; }, 0)); };
  var socHead = ['Society', 'District', 'Demands Raised', 'Demanded Qty (Qt)', 'Approved Qty (Qt)', 'Pending Qty (Qt)', 'Dispatched Qty (Qt)', 'Received On'];
  // "Received On": every receipt as "date (qty)"; seed still on the way is listed too.
  var recvText = function (r) {
    var parts = r.log.map(function (x) { return fd(x.date) + ' (' + x.qty + ' Qt)'; });
    if (r.transit) parts.push('on the way (' + r.transit + ' Qt)');
    return parts.length ? parts.join(', ') : '—';
  };
  var socMatrix = socRows.map(function (r) { return [r.name, r.district, r.count, r.demanded, r.approved, r.pending, r.dispatched, recvText(r)]; });
  var socFoot = [['Total', '', sTot('count'), sTot('demanded'), sTot('approved'), sTot('pending'), sTot('dispatched'), '']];
  App._reportData = App._reportData || {};
  App._reportData['sm-society-demand'] = { title: 'Society Wise Demand Report', subtitle: 'Demands raised by each society', head: socHead, rows: socMatrix, foot: socFoot };
  var btns = typeof App.reportButtons === 'function' ? App.reportButtons('sm-society-demand') : '';
  // ── Charts: demand, stock, society ──
  var palette = ['#4CAF50', '#2196F3', '#FB8C00', '#9C27B0', '#F44336', '#00ACC1', '#8D6E63'];
  var stColor = { 'Approved': '#4CAF50', 'Partially Approved': '#2196F3', 'Pending': '#FB8C00', 'Under Review': '#FFB300', 'Hold': '#9C27B0', 'Rejected': '#F44336', 'Dispatched': '#00ACC1', 'Received': '#2E7D32' };
  var stCount = {};
  demands.forEach(function (d) { stCount[d.status] = (stCount[d.status] || 0) + 1; });
  var statusItems = Object.keys(stCount).map(function (k, i) { return { label: k, value: stCount[k], color: stColor[k] || palette[i % palette.length] }; });
  // ── ONE stock chart: Total stock, Breeder seed and Hybrid seed, each split by stage (stacked) ──
  var typeRows = function (type) { return rows.filter(function (r) { return r.seedType === type; }); };
  var stage = function (list, k) { return r2(list.reduce(function (s, r) { return s + r[k]; }, 0)); };
  var stockCols = [['Total Stock', rows], ['Breeder Seed', typeRows('Breeder Seed')], ['Hybrid Seed', typeRows('Hybrid Seed')]].map(function (x) {
    return {
      label: x[0], total: stage(x[1], 'total'), segs: [
        { name: 'Received', color: '#FB8C00', v: stage(x[1], 'received') }, { name: 'In Transit', color: '#00ACC1', v: stage(x[1], 'transit') },
        { name: 'Allocated', color: '#2196F3', v: stage(x[1], 'allocated') }, { name: 'Available', color: '#4CAF50', v: stage(x[1], 'available') }]
    };
  });
  var stockChart = (function () {
    var W = 360, H = 250, L = 42, B = 32, T = 22, pw = W - L - 10, ph = H - B - T;
    var max = Math.max(1, Math.max.apply(null, stockCols.map(function (c) { return c.total; })));
    var step = Math.pow(10, Math.floor(Math.log10(max))), top = Math.ceil(max / step) * step;
    var y = function (v) { return T + ph - (v / top) * ph; };
    var g = '';
    for (var k = 0; k <= 4; k++) { var v = top / 4 * k; g += '<line x1="' + L + '" y1="' + y(v) + '" x2="' + (W - 10) + '" y2="' + y(v) + '" stroke="#E0E0E0"/><text x="' + (L - 5) + '" y="' + (y(v) + 3) + '" text-anchor="end" font-size="9" fill="#9E9E9E">' + Math.round(v) + '</text>'; }
    var grp = pw / stockCols.length, bw = Math.min(54, grp * 0.5);
    stockCols.forEach(function (c, i) {
      var cx = L + grp * i + grp / 2, acc = 0;
      c.segs.forEach(function (s) {
        if (!s.v) return;
        var y0 = y(acc), y1 = y(acc + s.v);
        g += '<rect x="' + (cx - bw / 2) + '" y="' + y1 + '" width="' + bw + '" height="' + Math.max(0, y0 - y1) + '" fill="' + s.color + '" stroke="#fff" stroke-width="1"><title>' + c.label + ' - ' + s.name + ': ' + s.v + ' Qt</title></rect>';
        if (y0 - y1 > 13) g += '<text x="' + cx + '" y="' + ((y0 + y1) / 2 + 3) + '" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">' + s.v + '</text>';
        acc += s.v;
      });
      g += '<text x="' + cx + '" y="' + (y(acc) - 5) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#333">' + c.total + '</text>';
      g += '<text x="' + cx + '" y="' + (H - B + 15) + '" text-anchor="middle" font-size="10.5" fill="#333">' + c.label + '</text>';
    });
    var leg = ['Available', 'Allocated', 'In Transit', 'Received'].map(function (n) {
      var col = stockCols[0].segs.filter(function (s) { return s.name === n; })[0].color;
      return '<span style="display:inline-flex;align-items:center;gap:5px;margin:0 8px 3px 0;font-size:0.76rem;color:#444;"><span style="width:11px;height:11px;border-radius:2px;background:' + col + ';"></span>' + n + '</span>';
    }).join('');
    return App._chartCard('Stock', 'Total stock, Breeder seed and Hybrid seed by stage (Quintal)', '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Stock chart">' + g + '</svg><div style="text-align:center;margin-top:4px;">' + leg + '</div>');
  })();

  // ── ONE society chart: demanded, approved, dispatched, with the date each society received its seed ──
  var socChart = (function () {
    var W = 360, H = 270, L = 38, B = 70, T = 20, pw = W - L - 8, ph = H - B - T;
    var max = Math.max(1, Math.max.apply(null, socRows.map(function (r) { return Math.max(r.demanded, r.approved, r.dispatched); })));
    var step = Math.pow(10, Math.floor(Math.log10(max))), top = Math.ceil(max / step) * step;
    var y = function (v) { return T + ph - (v / top) * ph; };
    var g = '';
    for (var k = 0; k <= 4; k++) { var v = top / 4 * k; g += '<line x1="' + L + '" y1="' + y(v) + '" x2="' + (W - 8) + '" y2="' + y(v) + '" stroke="#E0E0E0"/><text x="' + (L - 4) + '" y="' + (y(v) + 3) + '" text-anchor="end" font-size="9" fill="#9E9E9E">' + Math.round(v) + '</text>'; }
    var series = [['Demanded', '#FB8C00', 'demanded'], ['Approved', '#4CAF50', 'approved'], ['Dispatched', '#00ACC1', 'dispatched']];
    var grp = pw / socRows.length, bw = Math.min(20, grp * 0.24);
    socRows.forEach(function (r, i) {
      var cx = L + grp * i + grp / 2, x0 = cx - bw * 1.5;
      series.forEach(function (s, j) {
        var h = (r[s[2]] / top) * ph, x = x0 + bw * j;
        var tip = s[0] + ' - ' + r.name + ': ' + r[s[2]] + ' Qt' + (s[2] === 'dispatched' ? ' | ' + recvText(r) : '');
        g += '<rect x="' + x + '" y="' + (T + ph - h) + '" width="' + (bw - 2) + '" height="' + Math.max(h, r[s[2]] > 0 ? 1 : 0) + '" rx="2" fill="' + s[1] + '"><title>' + tip + '</title></rect>';
        g += '<text x="' + (x + (bw - 2) / 2) + '" y="' + (T + ph - h - 3) + '" text-anchor="middle" font-size="8.5" font-weight="700" fill="#444">' + r[s[2]] + '</text>';
      });
      var base = H - B + 14;
      g += '<text x="' + cx + '" y="' + base + '" text-anchor="middle" font-size="10" font-weight="600" fill="#333">' + String(r.name).split(' ')[0] + '</text>';
      // when the dispatched seed was received (one line per receipt) + seed still on the way
      var lines = r.log.map(function (x) { return 'Recd ' + fd(x.date); });
      if (r.transit) lines.push(r.transit + ' Qt on the way');
      if (!lines.length) lines = ['-'];
      lines.slice(0, 3).forEach(function (ln, m) { g += '<text x="' + cx + '" y="' + (base + 12 + m * 10) + '" text-anchor="middle" font-size="7.5" fill="' + (/way/.test(ln) ? '#E65100' : '#1565C0') + '">' + ln + '</text>'; });
    });
    var leg = series.map(function (s) { return '<span style="display:inline-flex;align-items:center;gap:5px;margin:0 8px 3px 0;font-size:0.76rem;color:#444;"><span style="width:11px;height:11px;border-radius:2px;background:' + s[1] + ';"></span>' + s[0] + '</span>'; }).join('');
    return App._chartCard('Society Wise Demand', 'Demanded, approved and dispatched quantity (Qt). Blue text under a society = date the dispatched seed was received', '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Society wise demand chart">' + g + '</svg><div style="text-align:center;margin-top:4px;">' + leg + '</div>');
  })();

  var charts = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:20px;margin-top:20px;">'
    + App._pieChart('Demands by Status', 'All societies, status wise', statusItems, true)
    + stockChart
    + socChart
    + '</div>';

  var num = function (v, c) { return '<td style="font-weight:600;' + (c ? 'color:' + c + ';' : '') + '">' + v + '</td>'; };

  return '<div class="page-header"><h1>Stock Dashboard</h1><p>Stock position and demands raised by societies</p></div>'
    + '<div class="stats-grid sm-stats-compact">'
    + card('', 'warehouse', totals.total, 'Total Stock', 'st-total')
    + card('', 'inventory', totals.available, 'Available Stock', 'st-available')
    + card('blue', 'lock', totals.allocated, 'Allocated Stock', 'st-allocated')
    + card('teal', 'local_shipping', totals.dispatched, 'Dispatched Stock', 'st-dispatched')
    + card('orange', 'inventory_2', totals.received, 'Total Received Stock', 'st-received')
    + '</div>'

    + charts

    // Society wise demand report
    + '<div class="card" style="margin-top:20px;"><div class="card-header" style="display:flex;justify-content:space-between;align-items:center;"><h3>Society Wise Demand Report</h3>' + btns + '</div>'
    + '<div class="card-body" style="padding:0;"><div class="table-wrap"><table>'
    + '<thead><tr>' + socHead.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>'
    + socRows.map(function (r) {
      return '<tr><td><b>' + r.name + '</b></td><td>' + r.district + '</td>' + num(r.count) + num(r.demanded + ' Qt') + num(r.approved ? r.approved + ' Qt' : '—', '#2E7D32')
        + num(r.pending ? r.pending + ' Qt' : '—', '#E65100') + num(r.dispatched ? r.dispatched + ' Qt' : '—', '#00838F') + '<td style="font-size:0.8rem;color:#1565C0;">' + recvText(r) + '</td></tr>';
    }).join('')
    + '<tr style="background:#F1F8E9;font-weight:700;"><td colspan="2">Total</td><td>' + sTot('count') + '</td><td>' + sTot('demanded') + ' Qt</td><td style="color:#2E7D32;">' + sTot('approved') + ' Qt</td><td style="color:#E65100;">' + sTot('pending') + ' Qt</td><td>' + sTot('dispatched') + ' Qt</td><td></td></tr>'
    + '</tbody></table></div></div></div>';
};

// ═══════════════════════════════════════════════════════════
// 6. STOCK INVENTORY
// ═══════════════════════════════════════════════════════════
App.smInventory = function () {
  var inv = SM.inventory;
  return '<div class="page-header"><h1>Stock Inventory</h1><p>Complete inventory listing</p></div>'
    + '<div class="card"><div class="card-header"><h3>Inventory (' + inv.length + ' items)</h3>'
    + '<button class="btn btn-primary btn-sm" onclick="App.state.sm.editId=null;App.state.sm.formMode=\'add\';App.state.sm.filter={season:\'\',crop:\'\',variety:\'\',subVariety:\'\',status:\'\',search:\'\',type:\'\'};App.navigate(\'sm-inventory-form\')"><span class="material-icons">add</span> Add Inventory / Stock</button>'
    + '</div><div class="card-body" style="padding:0;"><div class="table-wrap"><table>'
    + '<thead><tr><th>Sr.</th><th>Season</th><th>Crop</th><th>Variety</th><th>Sub-Variety</th><th>Lot/Batch</th><th>Available</th><th>Unit</th><th>Status</th><th>Updated</th><th>Action</th></tr></thead><tbody>'
    + (inv.length === 0 ? '<tr><td colspan="11" style="text-align:center;padding:30px;color:#9E9E9E;">No inventory records. Click "Add Inventory / Stock" to create one.</td></tr>' : inv.map(function (r, i) {
      var a = App._smAvail(r);
      var st = a <= 0 ? 'Out of Stock' : a < 100 ? 'Low Stock' : 'In Stock';
      return '<tr><td>' + (i + 1) + '</td><td>' + r.season + '</td><td><b>' + r.crop + '</b></td><td>' + r.variety + '</td><td>' + (r.subVariety || '—') + '</td>'
        + '<td>' + r.lot + '</td>'
        + '<td style="font-weight:700;color:' + (a > 0 ? '#2E7D32' : '#C62828') + ';">' + a + '</td><td>' + r.unit + '</td>'
        + '<td>' + App._smBdg(st) + '</td><td style="font-size:0.78rem;">' + r.updated + '</td>'
        + '<td><button class="btn btn-outline btn-sm" title="Edit" onclick="App.state.sm.editId=\'' + r.id + '\';App.state.sm.formMode=\'edit\';App.navigate(\'sm-inventory-form\')"><span class="material-icons" style="font-size:14px;">edit</span></button></td></tr>';
    }).join(''))
    + '</tbody></table></div></div></div>';
};

// ── Add / Edit Inventory (stock for a crop) ──
App.smInventoryForm = function () {
  var mode = SM.formMode || 'add';
  var r = mode === 'edit' ? SM.inventory.find(function (x) { return x.id === SM.editId; }) : null;
  var f = SM.filter;
  var season = r ? r.season : f.season;
  var crop = r ? r.crop : f.crop;
  var variety = r ? r.variety : f.variety;
  return '<div class="page-header"><h1>' + (mode === 'edit' ? 'Edit' : 'Add') + ' Inventory / Stock</h1><p>Add stock for a crop into inventory</p></div>'
    + '<div class="card"><div class="card-body">'
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">inventory_2</span> Stock Classification</div>'
    + '<div class="form-grid">'
    + '<div class="form-group"><label>Procurement Year <span style="color:#F44336">*</span></label><select class="form-control" id="if-finyear"><option value="">Select Procurement Year</option>' + App._smFinYearOpts(r ? r.finYear : '') + '</select></div>'
    + '<div class="form-group"><label>Season <span style="color:#F44336">*</span></label><select class="form-control" id="if-season" onchange="App.state.sm.filter.season=this.value;App.state.sm.filter.crop=\'\';App.state.sm.filter.variety=\'\';App.render()"><option value="">Select Season</option>' + App._smSeasonOpts(season) + '</select></div>'
    + '<div class="form-group"><label>Crop <span style="color:#F44336">*</span></label><select class="form-control" id="if-crop" onchange="App.state.sm.filter.crop=this.value;App.state.sm.filter.variety=\'\';App.render()"><option value="">Select Crop</option>' + App._smCropOpts(season, crop) + '</select></div>'
    + '<div class="form-group"><label>Variety <span style="color:#F44336">*</span></label>' + (mode === 'edit'
      ? '<select class="form-control" id="if-variety" onchange="App.state.sm.filter.variety=this.value;App.render()"><option value="">Select Variety</option>' + App._smVarOpts(crop, season, variety) + '</select>'
      : App._smVarMs('if-variety', crop, season)) + '</div>'
    + '</div></div>'
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">scale</span> Lot &amp; Quantity</div>'
    + '<div class="form-grid">'
    + '<div class="form-group"><label>Lot/Batch No. <span style="color:#F44336">*</span></label><input class="form-control" id="if-lot" value="' + (r ? r.lot : '') + '" placeholder="e.g. LOT-P-002"></div>'
    + '<div class="form-group"><label>Opening Quantity <span style="color:#F44336">*</span></label><input type="number" class="form-control" id="if-opening" value="' + (r ? r.opening : '') + '" placeholder="Opening stock"></div>'
    + '<div class="form-group"><label>Unit <span style="color:#F44336">*</span></label><select class="form-control" id="if-unit"><option' + (r && r.unit === 'Kg' ? ' selected' : '') + '>Kg</option><option' + (r && r.unit === 'Quintal' ? ' selected' : '') + '>Quintal</option></select></div>'
    + '<div class="form-group"><label>Inward Quantity</label><input type="number" class="form-control" id="if-inward" value="' + (r ? r.inward : '0') + '" placeholder="0"></div>'
    + '</div></div>'
    + '<div class="form-actions"><button class="btn btn-gray" onclick="App.navigate(\'sm-inventory\')"><span class="material-icons">close</span> Cancel</button>'
    + '<button class="btn btn-primary" onclick="App.smSaveInventory()"><span class="material-icons">save</span> Save Inventory</button></div>'
    + '</div></div>';
};

App.smSaveInventory = function () {
  var g = function (id) { var e = document.getElementById(id); return e ? String(e.value).trim() : ''; };
  var finYear = g('if-finyear'), season = g('if-season'), crop = g('if-crop'), lot = g('if-lot');
  // Add mode: one or more varieties (multi-select). Edit mode: the single variety of the record.
  var isEdit = SM.formMode === 'edit';
  var varieties = isEdit ? [g('if-variety')].filter(Boolean) : App.msValues('if-variety');
  var opening = parseFloat(g('if-opening'));
  if (!finYear || !season || !crop || !varieties.length || !lot || isNaN(opening) || opening < 0) {
    alert('Please fill Procurement Year, Season, Crop, Variety, Lot/Batch and a valid Opening Quantity.'); return;
  }
  var unit = g('if-unit') || 'KG', inward = parseFloat(g('if-inward')) || 0;
  var existingRec = isEdit ? SM.inventory.find(function (x) { return x.id === SM.editId; }) : null;
  var subVar = existingRec ? (existingRec.subVariety || '') : '';
  // Prevent duplicate lot for the same crop+variety (except the row being edited). Check ALL varieties first.
  var dups = varieties.filter(function (variety) {
    return SM.inventory.some(function (x) { return x.id !== SM.editId && x.lot === lot && x.crop === crop && x.variety === variety; });
  });
  if (dups.length) { alert('Inventory for Lot "' + lot + '" under ' + crop + ' / ' + dups.join(', ') + ' already exists.'); return; }
  var today = new Date().toISOString().split('T')[0];
  if (isEdit) {
    var variety = varieties[0];
    var r = SM.inventory.find(function (x) { return x.id === SM.editId; });
    if (r) { r.finYear = finYear; r.season = season; r.crop = crop; r.variety = variety; r.subVariety = subVar; r.lot = lot; r.opening = opening; r.inward = inward; r.unit = unit; r.updated = today; }
    App.showToast('Inventory updated successfully.');
  } else {
    // One inventory record (and opening ledger entry) per selected variety, same lot/quantity for each.
    varieties.forEach(function (variety) {
      SM.inventory.push({ id: App._smNextId(SM.inventory, 'INV-'), finYear: finYear, season: season, crop: crop, variety: variety, subVariety: subVar, lot: lot, opening: opening, inward: inward, outward: 0, adjustment: 0, unit: unit, updated: today });
      // Opening ledger entry so the ledger stays consistent
      SM.ledger.push({ id: App._smNextId(SM.ledger, 'LG-'), date: today, type: 'Opening Stock', ref: App._smNextId(SM.ledger, 'OPEN-'), season: season, crop: crop, variety: variety, subVariety: subVar, lot: lot, opening: 0, inward: opening + inward, outward: 0, adj: 0, closing: opening + inward, remarks: 'Inventory added' });
    });
    App.showToast(varieties.length > 1 ? 'Inventory added for ' + varieties.length + ' varieties.' : 'Inventory / stock added successfully.');
  }
  App.navigate('sm-inventory');
};

// ═══════════════════════════════════════════════════════════
// 7. STOCK INWARD
// ═══════════════════════════════════════════════════════════
App.smInward = function () {
  var f = SM.filter;
  // Variety multi-select; Sub-Variety is only available when exactly one variety is selected.
  var varMs = App._smVarMs('si-variety', f.crop, f.season, function (sel) { App._smSubRefresh('si-subvar', sel); });
  var vSel = App.msValues('si-variety');
  var subDisabled = vSel.length > 1;
  return '<div class="page-header"><h1>Stock Inward</h1><p>Add new stock inward entry</p></div>'
    + '<div class="card"><div class="card-body">'
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">login</span> Inward Details</div>'
    + '<div class="form-grid">'
    + '<div class="form-group"><label>Season <span style="color:#F44336">*</span></label><select class="form-control" id="si-season" onchange="App.state.sm.filter.season=this.value;App.render()"><option value="">Select Season</option>' + App._smSeasonOpts(f.season) + '</select></div>'
    + '<div class="form-group"><label>Crop <span style="color:#F44336">*</span></label><select class="form-control" id="si-crop" onchange="App.state.sm.filter.crop=this.value;App.render()"><option value="">Select Crop</option>' + App._smCropOpts(f.season, f.crop) + '</select></div>'
    + '<div class="form-group"><label>Variety <span style="color:#F44336">*</span></label>' + varMs + '</div>'
    + '<div class="form-group"><label>Sub-Variety</label><select class="form-control" id="si-subvar"' + (subDisabled ? ' disabled' : '') + '><option value="">' + (subDisabled ? 'N/A (multiple varieties)' : 'Select Sub-Variety') + '</option>' + (vSel.length === 1 ? App._smSubOpts(vSel[0], '') : '') + '</select></div>'
    + '<div class="form-group"><label>Lot/Batch No. <span style="color:#F44336">*</span></label><input class="form-control" id="si-lot" placeholder="e.g. LOT-P-002"></div>'
    + '<div class="form-group"><label>Inward Date <span style="color:#F44336">*</span></label><input type="date" class="form-control" id="si-date" value="' + new Date().toISOString().split('T')[0] + '"></div>'
    + '<div class="form-group"><label>Quantity <span style="color:#F44336">*</span></label><input type="number" class="form-control" id="si-qty" placeholder="Enter quantity"></div>'
    + '<div class="form-group"><label>Unit</label><select class="form-control" id="si-unit"><option>Kg</option><option>Quintal</option></select></div>'
    + '<div class="form-group"><label>Source/Supplier</label><input class="form-control" id="si-source" placeholder="Supplier name"></div>'
    + '<div class="form-group"><label>Reference No.</label><input class="form-control" id="si-ref" placeholder="e.g. GRN-001"></div>'
    + '<div class="form-group" style="grid-column:1/-1;"><label>Remarks</label><textarea class="form-control" id="si-remarks" rows="2" placeholder="Optional remarks"></textarea></div>'
    + '</div></div>'
    + '<div class="form-actions"><button class="btn btn-gray" onclick="App.navigate(\'sm-inventory\')"><span class="material-icons">close</span> Cancel</button>'
    + '<button class="btn btn-primary" onclick="App.smSaveInward()"><span class="material-icons">save</span> Save Inward</button></div>'
    + '</div></div>';
};
App.smSaveInward = function () {
  var g = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
  var season = g('si-season'), crop = g('si-crop'), varieties = App.msValues('si-variety'), lot = g('si-lot'), qty = parseFloat(g('si-qty'));
  if (!season || !crop || !varieties.length || !lot || !qty || qty <= 0) { alert('Please fill all required fields with valid data.'); return; }
  // Sub-Variety applies only when a single variety is selected.
  var subVar = varieties.length === 1 ? g('si-subvar') : '';
  var unit = g('si-unit'), source = g('si-source'), refIn = g('si-ref'), remarks = g('si-remarks');
  // One inward entry per selected variety; the same lot/quantity applies to each.
  varieties.forEach(function (variety) {
    var ref = refIn || App._smNextId(SM.ledger, 'IN-');
    // Find or create inventory row
    var inv = SM.inventory.find(function (r) { return r.lot === lot && r.crop === crop && r.variety === variety; });
    if (inv) {
      inv.inward += qty; inv.updated = new Date().toISOString().split('T')[0];
    } else {
      SM.inventory.push({ id: App._smNextId(SM.inventory, 'INV-'), season: season, crop: crop, variety: variety, subVariety: subVar, lot: lot, opening: 0, inward: qty, outward: 0, adjustment: 0, unit: unit, updated: new Date().toISOString().split('T')[0] });
      inv = SM.inventory[SM.inventory.length - 1];
    }
    var closing = App._smAvail(inv);
    SM.ledger.push({ id: App._smNextId(SM.ledger, 'LG-'), date: g('si-date') || new Date().toISOString().split('T')[0], type: 'Inward', ref: ref, season: season, crop: crop, variety: variety, subVariety: subVar, lot: lot, opening: closing - qty, inward: qty, outward: 0, adj: 0, closing: closing, remarks: remarks || 'Stock inward — ' + source });
  });
  App.showToast(varieties.length > 1 ? 'Stock inward recorded for ' + varieties.length + ' varieties.' : 'Stock inward recorded successfully.');
  App.navigate('sm-inventory');
};

// ═══════════════════════════════════════════════════════════
// 8. STOCK OUTWARD
// ═══════════════════════════════════════════════════════════
App.smOutward = function () {
  var f = SM.filter;
  var varMs = App._smVarMs('so-variety', f.crop, f.season, function (sel) { App._smSubRefresh('so-subvar', sel); });
  var vSel = App.msValues('so-variety');
  var subDisabled = vSel.length > 1;
  return '<div class="page-header"><h1>Stock Outward</h1><p>Record stock dispatched / outward</p></div>'
    + '<div class="card"><div class="card-body">'
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">logout</span> Outward Details</div>'
    + '<div class="form-grid">'
    + '<div class="form-group"><label>Season <span style="color:#F44336">*</span></label><select class="form-control" id="so-season" onchange="App.state.sm.filter.season=this.value;App.render()"><option value="">Select</option>' + App._smSeasonOpts(f.season) + '</select></div>'
    + '<div class="form-group"><label>Crop <span style="color:#F44336">*</span></label><select class="form-control" id="so-crop" onchange="App.state.sm.filter.crop=this.value;App.render()"><option value="">Select</option>' + App._smCropOpts(f.season, f.crop) + '</select></div>'
    + '<div class="form-group"><label>Variety <span style="color:#F44336">*</span></label>' + varMs + '</div>'
    + '<div class="form-group"><label>Sub-Variety</label><select class="form-control" id="so-subvar"' + (subDisabled ? ' disabled' : '') + '><option value="">' + (subDisabled ? 'N/A (multiple varieties)' : 'Select') + '</option>' + (vSel.length === 1 ? App._smSubOpts(vSel[0], '') : '') + '</select></div>'
    + '<div class="form-group"><label>Lot/Batch No. <span style="color:#F44336">*</span></label><input class="form-control" id="so-lot" placeholder="LOT-P-001"></div>'
    + '<div class="form-group"><label>Outward Date <span style="color:#F44336">*</span></label><input type="date" class="form-control" id="so-date" value="' + new Date().toISOString().split('T')[0] + '"></div>'
    + '<div class="form-group"><label>Quantity <span style="color:#F44336">*</span></label><input type="number" class="form-control" id="so-qty" placeholder="Quantity"></div>'
    + '<div class="form-group"><label>Destination</label><input class="form-control" id="so-dest" placeholder="Society / warehouse"></div>'
    + '<div class="form-group"><label>Reference No.</label><input class="form-control" id="so-ref" placeholder="DO-001"></div>'
    + '<div class="form-group" style="grid-column:1/-1;"><label>Remarks</label><textarea class="form-control" id="so-remarks" rows="2"></textarea></div>'
    + '</div></div>'
    + '<div class="form-actions"><button class="btn btn-gray" onclick="App.navigate(\'sm-inventory\')"><span class="material-icons">close</span> Cancel</button>'
    + '<button class="btn btn-primary" onclick="App.smSaveOutward()"><span class="material-icons">save</span> Save Outward</button></div>'
    + '</div></div>';
};
App.smSaveOutward = function () {
  var g = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
  var crop = g('so-crop'), varieties = App.msValues('so-variety'), lot = g('so-lot'), qty = parseFloat(g('so-qty'));
  if (!crop || !varieties.length || !lot || !qty || qty <= 0) { alert('Please fill all required fields.'); return; }
  // Validate EVERY selected variety first (inventory exists for this lot + enough stock); save nothing if any fails.
  var rows = [], problems = [];
  varieties.forEach(function (variety) {
    var inv = SM.inventory.find(function (r) { return r.lot === lot && r.crop === crop && r.variety === variety; });
    if (!inv) { problems.push(variety + ': no inventory found for Lot "' + lot + '"'); return; }
    var avail = App._smAvail(inv);
    if (qty > avail) { problems.push(variety + ': insufficient stock (available ' + avail + ' ' + inv.unit + ')'); return; }
    rows.push({ variety: variety, inv: inv });
  });
  if (problems.length) { alert('Outward not saved:\n' + problems.join('\n')); return; }
  var subVar = varieties.length === 1 ? g('so-subvar') : '';
  var refIn = g('so-ref');
  rows.forEach(function (row) {
    var inv = row.inv;
    inv.outward += qty; inv.updated = new Date().toISOString().split('T')[0];
    var closing = App._smAvail(inv);
    SM.ledger.push({ id: App._smNextId(SM.ledger, 'LG-'), date: g('so-date') || new Date().toISOString().split('T')[0], type: 'Outward', ref: refIn || App._smNextId(SM.ledger, 'OUT-'), season: g('so-season'), crop: crop, variety: row.variety, subVariety: subVar, lot: lot, opening: closing + qty, inward: 0, outward: qty, adj: 0, closing: closing, remarks: g('so-remarks') || 'Dispatched to ' + g('so-dest') });
  });
  App.showToast(varieties.length > 1 ? 'Stock outward recorded for ' + varieties.length + ' varieties.' : 'Stock outward recorded successfully.');
  App.navigate('sm-inventory');
};

// ═══════════════════════════════════════════════════════════
// 9. STOCK ADJUSTMENT
// ═══════════════════════════════════════════════════════════
App.smAdjust = function () {
  var f = SM.filter;
  var varMs = App._smVarMs('sa-variety', f.crop, f.season);
  return '<div class="page-header"><h1>Stock Adjustment</h1><p>Correct stock differences</p></div>'
    + '<div class="card"><div class="card-body">'
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">tune</span> Adjustment Details</div>'
    + '<div class="form-grid">'
    + '<div class="form-group"><label>Season</label><select class="form-control" id="sa-season" onchange="App.state.sm.filter.season=this.value;App.render()"><option value="">Select</option>' + App._smSeasonOpts(f.season) + '</select></div>'
    + '<div class="form-group"><label>Crop <span style="color:#F44336">*</span></label><select class="form-control" id="sa-crop" onchange="App.state.sm.filter.crop=this.value;App.render()"><option value="">Select</option>' + App._smCropOpts(f.season, f.crop) + '</select></div>'
    + '<div class="form-group"><label>Variety <span style="color:#F44336">*</span></label>' + varMs + '</div>'
    + '<div class="form-group"><label>Lot/Batch <span style="color:#F44336">*</span></label><input class="form-control" id="sa-lot" placeholder="LOT-P-001"></div>'
    + '<div class="form-group"><label>Adjustment Type <span style="color:#F44336">*</span></label><select class="form-control" id="sa-type"><option value="">Select</option><option value="increase">Increase</option><option value="decrease">Decrease</option></select></div>'
    + '<div class="form-group"><label>Quantity <span style="color:#F44336">*</span></label><input type="number" class="form-control" id="sa-qty" placeholder="Quantity"></div>'
    + '<div class="form-group"><label>Reason <span style="color:#F44336">*</span></label><input class="form-control" id="sa-reason" placeholder="Reason for adjustment"></div>'
    + '<div class="form-group"><label>Adjustment Date</label><input type="date" class="form-control" id="sa-date" value="' + new Date().toISOString().split('T')[0] + '"></div>'
    + '<div class="form-group" style="grid-column:1/-1;"><label>Remarks</label><textarea class="form-control" id="sa-remarks" rows="2"></textarea></div>'
    + '</div></div>'
    + '<div class="form-actions"><button class="btn btn-gray" onclick="App.navigate(\'sm-inventory\')"><span class="material-icons">close</span> Cancel</button>'
    + '<button class="btn btn-warning" onclick="App.smSaveAdjust()"><span class="material-icons">save</span> Save Adjustment</button></div>'
    + '</div></div>';
};
App.smSaveAdjust = function () {
  var g = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
  var crop = g('sa-crop'), varieties = App.msValues('sa-variety'), lot = g('sa-lot'), qty = parseFloat(g('sa-qty')), type = g('sa-type'), reason = g('sa-reason');
  if (!crop || !varieties.length || !lot || !qty || !type || !reason) { alert('Please fill all required fields.'); return; }
  var delta = type === 'increase' ? qty : -qty;
  // Validate EVERY selected variety first; save nothing if any fails.
  var rows = [], problems = [];
  varieties.forEach(function (variety) {
    var inv = SM.inventory.find(function (r) { return r.lot === lot && r.crop === crop && r.variety === variety; });
    if (!inv) { problems.push(variety + ': no inventory found for Lot "' + lot + '"'); return; }
    if (type === 'decrease' && App._smAvail(inv) < qty) { problems.push(variety + ': insufficient stock for decrease (available ' + App._smAvail(inv) + ' ' + inv.unit + ')'); return; }
    rows.push({ variety: variety, inv: inv });
  });
  if (problems.length) { alert('Adjustment not saved:\n' + problems.join('\n')); return; }
  if (!confirm('Confirm stock adjustment: ' + type + ' ' + qty + ' ' + rows[0].inv.unit + ' for ' + varieties.join(', ') + '?\nReason: ' + reason)) return;
  rows.forEach(function (row) {
    var inv = row.inv;
    inv.adjustment += delta; inv.updated = new Date().toISOString().split('T')[0];
    var closing = App._smAvail(inv);
    SM.ledger.push({ id: App._smNextId(SM.ledger, 'LG-'), date: g('sa-date') || new Date().toISOString().split('T')[0], type: type === 'increase' ? 'Adjustment Increase' : 'Adjustment Decrease', ref: App._smNextId(SM.ledger, 'ADJ-'), season: g('sa-season'), crop: crop, variety: row.variety, subVariety: '', lot: lot, opening: closing - delta, inward: 0, outward: 0, adj: delta, closing: closing, remarks: reason + (g('sa-remarks') ? ' — ' + g('sa-remarks') : '') });
  });
  App.showToast(varieties.length > 1 ? 'Stock adjustment saved for ' + varieties.length + ' varieties.' : 'Stock adjustment saved successfully.');
  App.navigate('sm-inventory');
};

// ═══════════════════════════════════════════════════════════
// 10. STOCK LEDGER
// ═══════════════════════════════════════════════════════════
App.smLedger = function () {
  var rows = SM.ledger;
  return '<div class="page-header"><h1>Stock Ledger</h1><p>Complete transaction history</p></div>'
    + '<div class="card"><div class="card-header"><h3>Ledger Entries (' + rows.length + ')</h3>'
    + '<div style="display:flex;gap:8px;"><button class="btn btn-success btn-sm" onclick="App.showToast(\'Excel exported\')"><span class="material-icons">table_chart</span> Excel</button>'
    + '<button class="btn btn-danger btn-sm" onclick="App.showToast(\'PDF exported\')"><span class="material-icons">picture_as_pdf</span> PDF</button></div>'
    + '</div><div class="card-body" style="padding:0;"><div class="table-wrap"><table>'
    + '<thead><tr><th>Date</th><th>Type</th><th>Ref</th><th>Season</th><th>Crop</th><th>Variety</th><th>Sub-Variety</th><th>Lot</th><th>Opening</th><th>Inward</th><th>Outward</th><th>Adj</th><th>Closing</th><th>Remarks</th></tr></thead><tbody>'
    + rows.map(function (r) {
      return '<tr><td style="font-size:0.78rem;">' + r.date + '</td><td>' + App._smBdg(r.type === 'Inward' ? 'Active' : r.type === 'Outward' ? 'Out of Stock' : 'Low Stock').replace(/>.*?</, '>' + r.type + '<') + '</td>'
        + '<td>' + r.ref + '</td><td>' + r.season + '</td><td><b>' + r.crop + '</b></td><td>' + r.variety + '</td><td>' + (r.subVariety || '—') + '</td><td>' + r.lot + '</td>'
        + '<td>' + r.opening + '</td><td style="color:#2E7D32;">' + (r.inward || '') + '</td><td style="color:#C62828;">' + (r.outward || '') + '</td>'
        + '<td style="color:' + ((r.adj || 0) < 0 ? '#C62828' : '#2E7D32') + ';">' + (r.adj || '') + '</td>'
        + '<td style="font-weight:700;">' + r.closing + '</td><td style="font-size:0.78rem;max-width:150px;">' + (r.remarks || '') + '</td></tr>';
    }).join('')
    + '</tbody></table></div></div></div>';
};

// ═══════════════════════════════════════════════════════════
// 11. VARIETY MASTER — List + Form + Save
// ═══════════════════════════════════════════════════════════
App.smVarietyList = function () {
  var rows = SM.varieties;
  return '<div class="page-header"><h1>Variety Master Mapping</h1><p>Manage seed varieties</p></div>'
    + '<div class="card"><div class="card-header"><h3>Varieties (' + rows.length + ')</h3>'
    + '<button class="btn btn-primary btn-sm" onclick="App.state.sm.editId=null;App.state.sm.formMode=\'add\';App.state.sm.vfDraft=null;App.navigate(\'sm-variety-form\')"><span class="material-icons">add</span> Create Variety</button>'
    + '</div><div class="card-body" style="padding:0;"><div class="table-wrap"><table>'
    + '<thead><tr><th>Sr.</th><th>Seed Type</th><th>Season</th><th>Crop Code</th><th>Crop Name</th><th>Variety Code</th><th>Variety Name</th><th>Description</th><th>Status</th><th>Created</th><th>Action</th></tr></thead><tbody>'
    + rows.map(function (r, i) {
      var hy = r.seedType === 'Hybrid Seed';
      return '<tr><td>' + (i + 1) + '</td><td><span class="badge ' + (hy ? 'badge-purple' : 'badge-info') + '">' + (r.seedType || 'Breeder Seed') + '</span></td><td>' + App._smSeasonName(r.season) + '</td><td>' + App._smCropCode(r.crop) + '</td><td>' + r.crop + '</td><td>' + r.code + '</td><td><b>' + r.name + '</b>'
        + (hy ? '<div style="font-size:.72rem;color:#757575;">' + [r.maleParent ? 'Male: ' + r.maleParent : '', r.femaleParent ? 'Female: ' + r.femaleParent : ''].filter(Boolean).join(' | ') + '</div>' : '') + '</td><td style="font-size:0.78rem;max-width:150px;">' + (r.desc || '') + '</td>'
        + '<td>' + App._smBdg(r.status) + '</td><td style="font-size:0.78rem;">' + r.created + '</td>'
        + '<td><div class="action-btns">'
        + '<button class="btn btn-outline btn-sm" title="Edit" onclick="App.state.sm.editId=\'' + r.id + '\';App.state.sm.formMode=\'edit\';App.state.sm.vfDraft=null;App.navigate(\'sm-variety-form\')"><span class="material-icons" style="font-size:14px;">edit</span></button>'
        + '<button class="btn ' + (r.status === 'Active' ? 'btn-danger' : 'btn-success') + ' btn-sm" onclick="App.smToggleVariety(\'' + r.id + '\')">' + (r.status === 'Active' ? 'Deactivate' : 'Activate') + '</button>'
        + '</div></td></tr>';
    }).join('')
    + '</tbody></table></div></div></div>';
};
App.smToggleVariety = function (id) {
  var r = SM.varieties.find(function (v) { return v.id === id; });
  if (r) { r.status = r.status === 'Active' ? 'Inactive' : 'Active'; App.showToast('Variety status updated.'); App.render(); }
};
App.smVarietyForm = function () {
  var mode = SM.formMode || 'add';
  var r = mode === 'edit' ? SM.varieties.find(function (v) { return v.id === SM.editId; }) : null;
  // Draft keeps typed values when the Seed Type is switched (the form is re-rendered).
  var dft = SM.vfDraft || {};
  var seedType = dft.seedType || (r && r.seedType) || 'Breeder Seed';
  var isHy = seedType === 'Hybrid Seed';
  var val = function (k, def) { return dft[k] !== undefined ? dft[k] : (r && r[k] != null ? r[k] : (def || '')); };
  var esc = function (x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); };
  var req = ' <span style="color:#F44336">*</span>';
  var errDiv = function (id) { return '<div id="vferr-' + id + '" style="display:none;color:#C62828;font-size:.78rem;margin-top:4px;"></div>'; };
  // Crops of the chosen seed type (Crop Master); the saved crop stays selectable.
  var crops = App._smCropsForSeason('').filter(function (c) { return (c.seedType || 'Breeder Seed') === seedType; }).map(function (c) { return c.name; });
  if (isHy) ['Maize', 'Paddy', 'Bajra', 'Jowar', 'Cotton', 'Sunflower', 'Mustard', 'Tomato', 'Chilli'].forEach(function (c) { if (crops.indexOf(c) < 0) crops.push(c); });
  var selCrop = val('crop');
  if (selCrop && crops.indexOf(selCrop) < 0) crops.push(selCrop);
  var cropOpts = crops.map(function (c) { return '<option value="' + esc(c) + '"' + (c === selCrop ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('');

  var varietyHtml;
  if (isHy) {
    var types = App.msValues('vf-ptype');
    if (!App.state._ms['vf-ptype']) { types = String(val('parentalType')).split(',').map(function (x) { return x.trim(); }).filter(Boolean); App.msSetValues('vf-ptype', types); }
    var parent = function (label, id, key, show) {
      return '<div class="form-group" id="' + id + '-wrap"' + (show ? '' : ' style="display:none;"') + '><label>' + label + req + '</label>'
        + '<input class="form-control" id="' + id + '" value="' + esc(val(key)) + '" placeholder="Enter ' + label.toLowerCase() + '">' + errDiv(id) + '</div>';
    };
    varietyHtml = '<div class="form-group"><label>Hybrid Seed Variety' + req + '</label><input class="form-control" id="vf-hname" value="' + esc(val('name')) + '" placeholder="Enter hybrid seed variety" oninput="App._vfHybridCode()">' + errDiv('vf-hname') + '</div>'
      + '<div class="form-group"><label>Variety Code</label><input class="form-control" id="vf-code" readonly value="' + esc(r && !dft.name ? r.code : App._vfCode(val('name'))) + '" placeholder="Auto-generated" style="background:#f5f5f5;"></div>'
      + '<div class="form-group"><label>Parental Seed Variety' + req + '</label>' + App.msRender('vf-ptype', ['Male', 'Female'], false, '', App._vfParentTypes, 'Parent') + errDiv('vf-ptype') + '</div>'
      + parent('Male Parent Variety', 'vf-male', 'maleParent', types.indexOf('Male') > -1)
      + parent('Female Parent Variety', 'vf-female', 'femaleParent', types.indexOf('Female') > -1);
  } else if (mode === 'edit') {
    varietyHtml = '<div class="form-group"><label>Variety Name' + req + '</label><select class="form-control" id="vf-name"><option value="">Select Variety</option>' + App._smVarietyNameOpts(r ? r.name : '') + '</select></div>'
      + '<div class="form-group"><label>Variety Code' + req + '</label><input class="form-control" id="vf-code" value="' + (r ? r.code : '') + '" placeholder="e.g. IR64" style="text-transform:uppercase;"></div>';
  } else {
    varietyHtml = '<div class="form-group"><label>Variety Name' + req + '</label>' + App._vfVarietyMs(selCrop) + App.msHint() + '</div>'
      + '<div class="form-group"><label>Variety Code</label><input class="form-control" id="vf-code" readonly placeholder="Auto-generated" style="background:#f5f5f5;">'
      + '<div style="font-size:0.72rem;color:#757575;margin-top:4px;">Generated from each variety name (e.g. IR-64 → IR64).</div></div>';
  }
  var status = val('status', 'Active');
  var role = val('varietyRole') || '';
  var roleHtml = '<div class="form-group"><label>Variety Role</label><select class="form-control" id="vf-role">'
    + [['', 'Normal'], ['HYBRID_PRODUCT', 'Hybrid Product'], ['PARENT_LINE', 'Parent Line']].map(function (o) {
      return '<option value="' + o[0] + '"' + (role === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('') + '</select></div>';
  return '<div class="page-header"><h1>' + (mode === 'edit' ? 'Edit' : 'Create') + ' Variety</h1></div>'
    + '<div class="card"><div class="card-body">'
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">category</span> Variety Details</div>'
    + '<div class="form-grid">'
    + '<div class="form-group"><label>Seed Type' + req + '</label><select class="form-control" id="vf-seedtype" onchange="App.onVfSeedType(this.value)">'
    + ['Breeder Seed', 'Hybrid Seed'].map(function (t) { return '<option' + (t === seedType ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>'
    + '<div class="form-group"><label>Season' + req + '</label><select class="form-control" id="vf-season"><option value="">Select</option>' + App._smSeasonOpts(val('season')) + '</select></div>'
    + '<div class="form-group"><label>Crop' + req + '</label><select class="form-control" id="vf-crop"' + (mode === 'edit' || isHy ? '' : ' onchange="App.onVfCropChange()"') + '><option value="">' + (crops.length ? 'Select' : 'No ' + seedType + ' crop in Crop Master') + '</option>' + cropOpts + '</select></div>'
    + varietyHtml
    + roleHtml
    + '<div class="form-group" style="grid-column:1/-1;"><label>Description</label><textarea class="form-control" id="vf-desc" rows="2">' + esc(val('desc')) + '</textarea></div>'
    + '<div class="form-group"><label>Status</label><select class="form-control" id="vf-status"><option value="Active"' + (status === 'Active' ? ' selected' : '') + '>Active</option><option value="Inactive"' + (status === 'Inactive' ? ' selected' : '') + '>Inactive</option></select></div>'
    + '</div></div>'
    + '<div class="form-actions"><button class="btn btn-gray" onclick="App.state.sm.vfDraft=null;App.navigate(\'sm-variety\')"><span class="material-icons">close</span> Cancel</button>'
    + '<button class="btn btn-primary" onclick="App.smSaveVariety()"><span class="material-icons">save</span> Save</button></div>'
    + '</div></div>';
};
// Seed Type changed: keep season / description / status, reset the crop and variety part.
App.onVfSeedType = function (t) {
  var g = function (id) { var e = document.getElementById(id); return e ? e.value : ''; };
  SM.vfDraft = { seedType: t, season: g('vf-season'), desc: g('vf-desc'), status: g('vf-status'), varietyRole: g('vf-role'), crop: '', name: '', maleParent: '', femaleParent: '', parentalType: '' };
  App.msReset('vf-name'); App.msReset('vf-ptype');
  App.render();
};
App._vfHybridCode = function () {
  var n = document.getElementById('vf-hname'), c = document.getElementById('vf-code');
  if (n && c) c.value = App._vfCode(n.value);
};
// Parental Seed Variety (Male / Female multi-select): show the ticked parent text box(es).
App._vfParentTypes = function (arr) {
  [['Male', 'vf-male-wrap'], ['Female', 'vf-female-wrap']].forEach(function (x) {
    var w = document.getElementById(x[1]); if (w) w.style.display = arr.indexOf(x[0]) > -1 ? '' : 'none';
  });
};
// Hybrid variety save (one record).
App._vfSaveHybrid = function () {
  var g = function (id) { var e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; };
  var err = function (id, m) { var e = document.getElementById('vferr-' + id); if (e) { e.textContent = m || ''; e.style.display = m ? 'block' : 'none'; } };
  ['vf-hname', 'vf-ptype', 'vf-male', 'vf-female'].forEach(function (id) { err(id, ''); });
  var season = g('vf-season'), crop = g('vf-crop'), name = g('vf-hname'), types = App.msValues('vf-ptype');
  var hasM = types.indexOf('Male') > -1, hasF = types.indexOf('Female') > -1;
  var male = hasM ? g('vf-male') : '', female = hasF ? g('vf-female') : '';
  var editId = SM.formMode === 'edit' ? SM.editId : null;
  var others = SM.varieties.filter(function (v) { return v.id !== editId; });
  name = name || 'Hybrid Variety';
  var base = App._vfCode(name) || 'VAR', code = base, k = 2;
  var taken = others.map(function (v) { return v.code; });
  while (taken.indexOf(code) !== -1) code = base + '-' + (k++);
  var data = { seedType: 'Hybrid Seed', varietyRole: g('vf-role') || null, name: name, code: code, crop: crop, season: season, parentalType: types.join(', '), maleParent: male, femaleParent: female, desc: g('vf-desc'), status: g('vf-status') || 'Active' };
  if (editId) {
    Object.assign(SM.varieties.find(function (v) { return v.id === editId; }), data);
    App.showToast('Variety updated successfully.');
  } else {
    SM.varieties.push(Object.assign({ id: App._smNextId(SM.varieties, 'VAR-'), created: new Date().toISOString().split('T')[0] }, data));
    App.showToast('Hybrid variety created successfully.');
  }
  App.msReset('vf-ptype'); SM.vfDraft = null;
  App.navigate('sm-variety');
};
// ── Create Variety: crop-wise multi-select of variety names ──
// Code generated from a name: "IR-64" → "IR64", "Pusa Bold" → "PUSABOLD".
App._vfCode = function (name) { return String(name || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); };
// Varieties of the crop that are not yet in the Variety Master for that crop.
App._vfVarietyNames = function (crop) {
  if (!crop) return [];
  var have = SM.varieties.filter(function (v) { return v.crop === crop; }).map(function (v) { return v.name; });
  return App.varietiesForCrop(crop).filter(function (n) { return have.indexOf(n) === -1; });
};
App._vfVarietyMs = function (crop) {
  return App.msRender('vf-name', App._vfVarietyNames(crop), !crop, 'Select Crop first', App._vfShowCodes);
};
App._vfShowCodes = function () {
  var el = document.getElementById('vf-code');
  if (el) el.value = App.msValues('vf-name').map(App._vfCode).join(', ');
};
App.onVfCropChange = function () {
  var crop = document.getElementById('vf-crop') ? document.getElementById('vf-crop').value : '';
  App._vfVarietyMs(crop);
  App._msRefresh('vf-name');
  App._vfShowCodes();
};

App.smSaveVariety = function () {
  var g = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
  if (g('vf-seedtype') === 'Hybrid Seed') return App._vfSaveHybrid();
  SM.vfDraft = null;
  if (SM.formMode !== 'edit') {
    // Add: one Variety Master record per selected variety, same season / crop / description / status.
    var s = g('vf-season'), c = g('vf-crop'), names = App.msValues('vf-name');
    var taken = SM.varieties.map(function (v) { return v.code; });
    var today = new Date().toISOString().split('T')[0];
    names.forEach(function (n) {
      // Keep codes unique: add a number if the generated code is already used.
      var base = App._vfCode(n) || 'VAR', code = base, k = 2;
      while (taken.indexOf(code) !== -1) code = base + '-' + (k++);
      taken.push(code);
      SM.varieties.push({ id: App._smNextId(SM.varieties, 'VAR-'), seedType: 'Breeder Seed', varietyRole: g('vf-role') || null, name: n, code: code, crop: c, season: s, desc: g('vf-desc'), status: g('vf-status') || 'Active', created: today });
    });
    App.msReset('vf-name');
    App.showToast(names.length > 1 ? names.length + ' varieties created successfully.' : 'Variety saved successfully.');
    App.navigate('sm-variety');
    return;
  }
  var season = g('vf-season'), crop = g('vf-crop'), name = g('vf-name'), code = g('vf-code').toUpperCase();

  if (SM.formMode === 'edit') {
    var r = SM.varieties.find(function (v) { return v.id === SM.editId; });
    if (r) { r.seedType = 'Breeder Seed'; r.varietyRole = g('vf-role') || null; r.parentalType = ''; r.maleParent = ''; r.femaleParent = ''; r.season = season; r.crop = crop; r.name = name; r.code = code; r.desc = g('vf-desc'); r.status = g('vf-status'); }
    App.showToast('Variety updated successfully.');
  } else {
    SM.varieties.push({ id: App._smNextId(SM.varieties, 'VAR-'), name: name, code: code, crop: crop, season: season, desc: g('vf-desc'), status: g('vf-status') || 'Active', created: new Date().toISOString().split('T')[0] });
    App.showToast('Variety created successfully.');
  }
  App.navigate('sm-variety');
};

// ═══════════════════════════════════════════════════════════
// 12. SUB-VARIETY MASTER — List + Form + Save
// ═══════════════════════════════════════════════════════════
App.smSubVarietyList = function () {
  var rows = SM.subVarieties;
  return '<div class="page-header"><h1>Sub-Variety Master</h1><p>Manage sub-varieties under each variety</p></div>'
    + '<div class="card"><div class="card-header"><h3>Sub-Varieties (' + rows.length + ')</h3>'
    + '<button class="btn btn-primary btn-sm" onclick="App.state.sm.editId=null;App.state.sm.formMode=\'add\';App.navigate(\'sm-subvariety-form\')"><span class="material-icons">add</span> Create Sub-Variety</button>'
    + '</div><div class="card-body" style="padding:0;"><div class="table-wrap"><table>'
    + '<thead><tr><th>Sr.</th><th>Sub-Variety</th><th>Code</th><th>Season</th><th>Crop</th><th>Variety</th><th>Description</th><th>Status</th><th>Created</th><th>Action</th></tr></thead><tbody>'
    + rows.map(function (r, i) {
      return '<tr><td>' + (i + 1) + '</td><td><b>' + r.name + '</b></td><td>' + r.code + '</td><td>' + r.season + '</td><td>' + r.crop + '</td><td>' + r.variety + '</td><td style="font-size:0.78rem;">' + (r.desc || '') + '</td>'
        + '<td>' + App._smBdg(r.status) + '</td><td style="font-size:0.78rem;">' + r.created + '</td>'
        + '<td><div class="action-btns">'
        + '<button class="btn btn-outline btn-sm" title="Edit" onclick="App.state.sm.editId=\'' + r.id + '\';App.state.sm.formMode=\'edit\';App.navigate(\'sm-subvariety-form\')"><span class="material-icons" style="font-size:14px;">edit</span></button>'
        + '<button class="btn ' + (r.status === 'Active' ? 'btn-danger' : 'btn-success') + ' btn-sm" onclick="App.smToggleSubVariety(\'' + r.id + '\')">' + (r.status === 'Active' ? 'Deactivate' : 'Activate') + '</button>'
        + '</div></td></tr>';
    }).join('')
    + '</tbody></table></div></div></div>';
};
App.smToggleSubVariety = function (id) {
  var r = SM.subVarieties.find(function (sv) { return sv.id === id; });
  if (r) { r.status = r.status === 'Active' ? 'Inactive' : 'Active'; App.showToast('Sub-Variety status updated.'); App.render(); }
};
App.smSubVarietyForm = function () {
  var mode = SM.formMode || 'add';
  var r = mode === 'edit' ? SM.subVarieties.find(function (sv) { return sv.id === SM.editId; }) : null;
  var f = SM.filter;
  return '<div class="page-header"><h1>' + (mode === 'edit' ? 'Edit' : 'Create') + ' Sub-Variety</h1></div>'
    + '<div class="card"><div class="card-body">'
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">account_tree</span> Sub-Variety Details</div>'
    + '<div class="form-grid">'
    + '<div class="form-group"><label>Season <span style="color:#F44336">*</span></label><select class="form-control" id="sf-season" onchange="App.state.sm.filter.season=this.value;App.render()"><option value="">Select</option>' + App._smSeasonOpts(r ? r.season : f.season) + '</select></div>'
    + '<div class="form-group"><label>Crop <span style="color:#F44336">*</span></label><select class="form-control" id="sf-crop" onchange="App.state.sm.filter.crop=this.value;App.render()"><option value="">Select</option>' + App._smCropOpts(r ? r.season : f.season, r ? r.crop : f.crop) + '</select></div>'
    + '<div class="form-group"><label>Variety <span style="color:#F44336">*</span></label><select class="form-control" id="sf-variety" onchange="App.state.sm.filter.variety=this.value;App.render()"><option value="">Select</option>' + App._smVarOpts(r ? r.crop : f.crop, r ? r.season : f.season, r ? r.variety : f.variety) + '</select></div>'
    + '<div class="form-group"><label>Sub-Variety Name <span style="color:#F44336">*</span></label><input class="form-control" id="sf-name" value="' + (r ? r.name : '') + '" placeholder="e.g. IR-64 Premium"></div>'
    + '<div class="form-group"><label>Sub-Variety Code <span style="color:#F44336">*</span></label><input class="form-control" id="sf-code" value="' + (r ? r.code : '') + '" placeholder="e.g. IR64-PR" style="text-transform:uppercase;"></div>'
    + '<div class="form-group" style="grid-column:1/-1;"><label>Description</label><textarea class="form-control" id="sf-desc" rows="2">' + (r ? r.desc : '') + '</textarea></div>'
    + '<div class="form-group"><label>Status</label><select class="form-control" id="sf-status"><option value="Active"' + (r && r.status === 'Active' ? ' selected' : '') + '>Active</option><option value="Inactive"' + (r && r.status === 'Inactive' ? ' selected' : '') + '>Inactive</option></select></div>'
    + '</div></div>'
    + '<div class="form-actions"><button class="btn btn-gray" onclick="App.navigate(\'sm-subvariety\')"><span class="material-icons">close</span> Cancel</button>'
    + '<button class="btn btn-primary" onclick="App.smSaveSubVariety()"><span class="material-icons">save</span> Save</button></div>'
    + '</div></div>';
};
App.smSaveSubVariety = function () {
  var g = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
  var season = g('sf-season'), crop = g('sf-crop'), variety = g('sf-variety'), name = g('sf-name'), code = g('sf-code').toUpperCase();
  if (!season || !crop || !variety || !name || !code) { alert('Please fill all required fields.'); return; }
  var existing = SM.subVarieties.filter(function (sv) { return sv.id !== SM.editId; });
  if (existing.some(function (sv) { return sv.code === code; })) { alert('Sub-Variety Code "' + code + '" already exists.'); return; }
  if (existing.some(function (sv) { return sv.name === name && sv.variety === variety; })) { alert('Sub-Variety "' + name + '" already exists under ' + variety + '.'); return; }
  if (SM.formMode === 'edit') {
    var r = SM.subVarieties.find(function (sv) { return sv.id === SM.editId; });
    if (r) { r.season = season; r.crop = crop; r.variety = variety; r.name = name; r.code = code; r.desc = g('sf-desc'); r.status = g('sf-status'); }
    App.showToast('Sub-Variety updated successfully.');
  } else {
    SM.subVarieties.push({ id: App._smNextId(SM.subVarieties, 'SUB-'), name: name, code: code, variety: variety, crop: crop, season: season, desc: g('sf-desc'), status: g('sf-status') || 'Active', created: new Date().toISOString().split('T')[0] });
    App.showToast('Sub-Variety created successfully.');
  }
  App.navigate('sm-subvariety');
};

// ═══════════════════════════════════════════════════════════
// 13. STOCK REPORTS
// ═══════════════════════════════════════════════════════════
App.smReports = function () {
  var inv = SM.inventory;
  var reports = [
    { name: 'Season-wise Stock', desc: 'Stock grouped by season' },
    { name: 'Crop-wise Stock', desc: 'Stock grouped by crop' },
    { name: 'Variety-wise Stock', desc: 'Stock grouped by variety' },
    { name: 'Sub-Variety-wise Stock', desc: 'Stock grouped by sub-variety' },
    { name: 'Lot-wise Stock', desc: 'Stock grouped by lot/batch' },
    { name: 'Stock Inward Report', desc: 'All inward transactions' },
    { name: 'Stock Outward Report', desc: 'All outward transactions' },
    { name: 'Stock Ledger Report', desc: 'Complete ledger export' }
  ];
  return '<div class="page-header"><h1>Stock Reports</h1><p>Generate and export reports</p></div>'
    + '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;">'
    + reports.map(function (rp) {
      return '<div class="card"><div class="card-body" style="text-align:center;padding:24px;">'
        + '<span class="material-icons" style="font-size:36px;color:#2E7D32;">description</span>'
        + '<h3 style="margin:10px 0 6px;">' + rp.name + '</h3>'
        + '<p style="font-size:0.82rem;color:#757575;margin-bottom:16px;">' + rp.desc + '</p>'
        + '<div style="display:flex;gap:8px;justify-content:center;">'
        + '<button class="btn btn-success btn-sm" onclick="App.showToast(\'' + rp.name + ' exported to Excel\')"><span class="material-icons">table_chart</span> Excel</button>'
        + '<button class="btn btn-danger btn-sm" onclick="App.showToast(\'' + rp.name + ' exported to PDF\')"><span class="material-icons">picture_as_pdf</span> PDF</button>'
        + '</div></div></div>';
    }).join('')
    + '</div>';
};

// ═══════════════════════════════════════════════════════════
// 14. SEASON MASTER — List + Form + Save + Toggle
// ═══════════════════════════════════════════════════════════
App.smSeasonList = function () {
  var rows = SM.seasons;
  return '<div class="page-header"><h1>Season Master</h1><p>Manage crop seasons</p></div>'
    + '<div class="card"><div class="card-header"><h3>Seasons (' + rows.length + ')</h3>'
    + '</div><div class="card-body" style="padding:0;"><div class="table-wrap"><table>'
    + '<thead><tr><th>Sr.</th><th>Season Name</th><th>Code</th><th>Description</th><th>Status</th><th>Created</th><th>Action</th></tr></thead><tbody>'
    + rows.map(function (r, i) {
      return '<tr><td>' + (i + 1) + '</td><td><b>' + r.name + '</b></td><td>' + (r.code || '—') + '</td><td style="font-size:0.78rem;">' + (r.desc || '') + '</td>'
        + '<td>' + App._smBdg(r.status) + '</td><td style="font-size:0.78rem;">' + (r.created || '') + '</td>'
        + '<td><div class="action-btns">'
        + '<button class="btn btn-outline btn-sm" title="Edit" onclick="App.state.sm.editId=\'' + r.id + '\';App.state.sm.formMode=\'edit\';App.navigate(\'sm-season-form\')"><span class="material-icons" style="font-size:14px;">edit</span></button>'
        + '<button class="btn ' + (r.status === 'Active' ? 'btn-danger' : 'btn-success') + ' btn-sm" onclick="App.smToggleSeason(\'' + r.id + '\')">' + (r.status === 'Active' ? 'Deactivate' : 'Activate') + '</button>'
        + '</div></td></tr>';
    }).join('')
    + '</tbody></table></div></div></div>';
};
App.smToggleSeason = function (id) {
  var r = SM.seasons.find(function (s) { return s.id === id; });
  if (r) { r.status = r.status === 'Active' ? 'Inactive' : 'Active'; App.showToast('Season status updated.'); App.render(); }
};
App.smSeasonForm = function () {
  var mode = SM.formMode || 'add';
  var r = mode === 'edit' ? SM.seasons.find(function (s) { return s.id === SM.editId; }) : null;
  return '<div class="page-header"><h1>' + (mode === 'edit' ? 'Edit' : 'Create') + ' Season</h1></div>'
    + '<div class="card"><div class="card-body">'
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">event</span> Season Details</div>'
    + '<div class="form-grid">'
    + '<div class="form-group"><label>Season Name <span style="color:#F44336">*</span></label><select class="form-control" id="ss-name"><option value="">Select Season</option>' + ['Kharif', 'Rabi', 'Summer'].map(function (n) { return '<option' + (r && r.name === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div>'
    + '<div class="form-group"><label>Season Code <span style="color:#F44336">*</span></label><input class="form-control" id="ss-code" value="' + (r ? r.code : '') + '" placeholder="e.g. KH" style="text-transform:uppercase;"></div>'
    + '<div class="form-group" style="grid-column:1/-1;"><label>Description</label><textarea class="form-control" id="ss-desc" rows="2">' + (r ? (r.desc || '') : '') + '</textarea></div>'
    + '<div class="form-group"><label>Status</label><select class="form-control" id="ss-status"><option value="Active"' + (r && r.status === 'Active' ? ' selected' : '') + '>Active</option><option value="Inactive"' + (r && r.status === 'Inactive' ? ' selected' : '') + '>Inactive</option></select></div>'
    + '</div></div>'
    + '<div class="form-actions"><button class="btn btn-gray" onclick="App.navigate(\'sm-season\')"><span class="material-icons">close</span> Cancel</button>'
    + '<button class="btn btn-primary" onclick="App.smSaveSeason()"><span class="material-icons">save</span> Save</button></div>'
    + '</div></div>';
};
App.smSaveSeason = function () {
  var g = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
  var name = g('ss-name'), code = g('ss-code').toUpperCase();
  if (!name || !code) { alert('Please fill Season Name and Code.'); return; }
  var existing = SM.seasons.filter(function (s) { return s.id !== SM.editId; });
  if (existing.some(function (s) { return (s.code || '').toUpperCase() === code; })) { alert('Season Code "' + code + '" already exists.'); return; }
  if (existing.some(function (s) { return s.name.toLowerCase() === name.toLowerCase(); })) { alert('Season "' + name + '" already exists.'); return; }
  if (SM.formMode === 'edit') {
    var r = SM.seasons.find(function (s) { return s.id === SM.editId; });
    if (r) { r.seedType = seedType; r.name = name; r.code = code; r.desc = g('ss-desc'); r.status = g('ss-status'); }
    App.showToast('Season updated successfully.');
  } else {
    SM.seasons.push({ id: App._smNextId(SM.seasons, 'SEA-'), name: name, code: code, desc: g('ss-desc'), status: g('ss-status') || 'Active', created: new Date().toISOString().split('T')[0] });
    App.showToast('Season created successfully.');
  }
  App.navigate('sm-season');
};

// ═══════════════════════════════════════════════════════════
// 15. CROP MASTER — List + Form + Save + Toggle
// ═══════════════════════════════════════════════════════════
App.smCropList = function () {
  var rows = SM.crops;
  return '<div class="page-header"><h1>Crop Master Mapping</h1><p>Manage crops and their seasons</p></div>'
    + '<div class="card"><div class="card-header"><h3>Crops (' + rows.length + ')</h3>'
    + '<button class="btn btn-primary btn-sm" onclick="App.state.sm.editId=null;App.state.sm.formMode=\'add\';App.navigate(\'sm-crop-form\')"><span class="material-icons">add</span> Create Crop</button>'
    + '</div><div class="card-body" style="padding:0;"><div class="table-wrap"><table>'
    + '<thead><tr><th>Sr.</th><th>Seed Type</th><th>Crop Name</th><th>Code</th><th>Season</th><th>Description</th><th>Status</th><th>Created</th><th>Action</th></tr></thead><tbody>'
    + rows.map(function (r, i) {
      return '<tr><td>' + (i + 1) + '</td><td><span class="badge ' + ((r.seedType || 'Breeder Seed') === 'Hybrid Seed' ? 'badge-purple' : 'badge-info') + '">' + (r.seedType || 'Breeder Seed') + '</span></td><td><b>' + r.name + '</b></td><td>' + (r.code || '—') + '</td><td style="font-size:0.8rem;">' + (r.seasons || []).join(', ') + '</td><td style="font-size:0.78rem;">' + (r.desc || '') + '</td>'
        + '<td>' + App._smBdg(r.status) + '</td><td style="font-size:0.78rem;">' + (r.created || '') + '</td>'
        + '<td><div class="action-btns">'
        + '<button class="btn btn-outline btn-sm" title="Edit" onclick="App.state.sm.editId=\'' + r.id + '\';App.state.sm.formMode=\'edit\';App.navigate(\'sm-crop-form\')"><span class="material-icons" style="font-size:14px;">edit</span></button>'
        + '<button class="btn ' + (r.status === 'Active' ? 'btn-danger' : 'btn-success') + ' btn-sm" onclick="App.smToggleCrop(\'' + r.id + '\')">' + (r.status === 'Active' ? 'Deactivate' : 'Activate') + '</button>'
        + '</div></td></tr>';
    }).join('')
    + '</tbody></table></div></div></div>';
};
App.smToggleCrop = function (id) {
  var r = SM.crops.find(function (c) { return c.id === id; });
  if (r) { r.status = r.status === 'Active' ? 'Inactive' : 'Active'; App.showToast('Crop status updated.'); App.render(); }
};
// Crop Name field for the chosen Seed Type: Breeder Seed = crop dropdown, Hybrid Seed = typed crop name.
App._smCropNameField = function (seedType, val) {
  var esc = function (x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); };
  return seedType === 'Hybrid Seed'
    ? '<input class="form-control" id="cf-name" value="' + esc(val) + '" placeholder="Enter crop name">'
    : '<select class="form-control" id="cf-name"><option value="">Select Crop</option>' + App._smCropNameOpts(val || '') + '</select>';
};
App.smCropSeedType = function (seedType) {
  var w = document.getElementById('cf-name-wrap'); if (!w) return;
  w.innerHTML = App._smCropNameField(seedType, '');
};
App.smCropForm = function () {
  var mode = SM.formMode || 'add';
  var r = mode === 'edit' ? SM.crops.find(function (c) { return c.id === SM.editId; }) : null;
  var selSeasons = r ? (r.seasons || []) : [];
  var seasonChecks = SM.seasons.filter(function (s) { return s.status === 'Active'; }).map(function (s) {
    var chk = selSeasons.indexOf(s.name) >= 0 ? ' checked' : '';
    return '<label style="display:flex;align-items:center;gap:6px;font-size:0.85rem;cursor:pointer;margin-right:16px;">'
      + '<input type="checkbox" class="cf-season-chk" value="' + s.name + '"' + chk + '> ' + s.name + '</label>';
  }).join('');
  return '<div class="page-header"><h1>' + (mode === 'edit' ? 'Edit' : 'Create') + ' Crop</h1></div>'
    + '<div class="card"><div class="card-body">'
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">grass</span> Crop Details</div>'
    + '<div class="form-grid">'
    + '<div class="form-group"><label>Seed Type <span style="color:#F44336">*</span></label><select class="form-control" id="cf-seedtype" onchange="App.smCropSeedType(this.value)">'
    + ['Breeder Seed', 'Hybrid Seed'].map(function (t) { return '<option' + (((r && r.seedType) || 'Breeder Seed') === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>'
    + '<div class="form-group"><label>Crop Name <span style="color:#F44336">*</span></label><div id="cf-name-wrap">' + App._smCropNameField((r && r.seedType) || 'Breeder Seed', r ? r.name : '') + '</div></div>'
    + '<div class="form-group"><label>Crop Code <span style="color:#F44336">*</span></label><input class="form-control" id="cf-code" value="' + (r ? r.code : '') + '" placeholder="e.g. PDY" style="text-transform:uppercase;"></div>'
    + '<div class="form-group" style="grid-column:1/-1;"><label>Season</label><div style="display:flex;flex-wrap:wrap;gap:8px;padding:8px 0;">' + (seasonChecks || '<span style="color:#9E9E9E;font-size:0.82rem;">No active seasons</span>') + '</div></div>'
    + '<div class="form-group" style="grid-column:1/-1;"><label>Description</label><textarea class="form-control" id="cf-desc" rows="2">' + (r ? (r.desc || '') : '') + '</textarea></div>'
    + '<div class="form-group"><label>Status</label><select class="form-control" id="cf-status"><option value="Active"' + (r && r.status === 'Active' ? ' selected' : '') + '>Active</option><option value="Inactive"' + (r && r.status === 'Inactive' ? ' selected' : '') + '>Inactive</option></select></div>'
    + '</div></div>'
    + '<div class="form-actions"><button class="btn btn-gray" onclick="App.navigate(\'sm-crop\')"><span class="material-icons">close</span> Cancel</button>'
    + '<button class="btn btn-primary" onclick="App.smSaveCrop()"><span class="material-icons">save</span> Save</button></div>'
    + '</div></div>';
};
App.smSaveCrop = function () {
  var g = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
  var name = g('cf-name'), code = g('cf-code').toUpperCase(), seedType = g('cf-seedtype') || 'Breeder Seed';
  if (!name || !code) { alert('Please fill Crop Name and Code.'); return; }
  var seasons = [];
  var chks = document.querySelectorAll('.cf-season-chk');
  for (var i = 0; i < chks.length; i++) { if (chks[i].checked) seasons.push(chks[i].value); }
  var existing = SM.crops.filter(function (c) { return c.id !== SM.editId; });
  if (existing.some(function (c) { return (c.code || '').toUpperCase() === code; })) { alert('Crop Code "' + code + '" already exists.'); return; }
  if (existing.some(function (c) { return c.name.toLowerCase() === name.toLowerCase() && (c.seedType || 'Breeder Seed') === seedType; })) { alert('Crop "' + name + '" already exists for ' + seedType + '.'); return; }
  if (SM.formMode === 'edit') {
    var r = SM.crops.find(function (c) { return c.id === SM.editId; });
    if (r) { r.name = name; r.code = code; r.seasons = seasons; r.desc = g('cf-desc'); r.status = g('cf-status'); }
    App.showToast('Crop updated successfully.');
  } else {
    SM.crops.push({ id: App._smNextId(SM.crops, 'CRP-'), seedType: seedType, name: name, code: code, seasons: seasons, desc: g('cf-desc'), status: g('cf-status') || 'Active', created: new Date().toISOString().split('T')[0] });
    App.showToast('Crop created successfully.');
  }
  App.navigate('sm-crop');
};

// ═══════════════════════════════════════════════════════════
// 16. FINANCIAL YEAR MASTER — List + Form + Save + Toggle
// ═══════════════════════════════════════════════════════════
App.smFinYearList = function () {
  var rows = SM.financialYears;
  return '<div class="page-header"><h1>Procurement Year Master</h1><p>Manage procurement years</p></div>'
    + '<div class="card"><div class="card-header"><h3>Procurement Years (' + rows.length + ')</h3>'
    + '<button class="btn btn-primary btn-sm" onclick="App.state.sm.editId=null;App.state.sm.formMode=\'add\';App.navigate(\'sm-finyear-form\')"><span class="material-icons">add</span> Create Procurement Year</button>'
    + '</div><div class="card-body" style="padding:0;"><div class="table-wrap"><table>'
    + '<thead><tr><th>Sr.</th><th>Procurement Year</th><th>Code</th><th>Start Date</th><th>End Date</th><th>Status</th><th>Created</th><th>Action</th></tr></thead><tbody>'
    + rows.map(function (r, i) {
      return '<tr><td>' + (i + 1) + '</td><td><b>' + r.name + '</b></td><td>' + (r.code || '—') + '</td><td style="font-size:0.8rem;">' + (r.startDate || '') + '</td><td style="font-size:0.8rem;">' + (r.endDate || '') + '</td>'
        + '<td>' + App._smBdg(r.status) + '</td><td style="font-size:0.78rem;">' + (r.created || '') + '</td>'
        + '<td><div class="action-btns">'
        + '<button class="btn btn-outline btn-sm" title="Edit" onclick="App.state.sm.editId=\'' + r.id + '\';App.state.sm.formMode=\'edit\';App.navigate(\'sm-finyear-form\')"><span class="material-icons" style="font-size:14px;">edit</span></button>'
        + '<button class="btn ' + (r.status === 'Active' ? 'btn-danger' : 'btn-success') + ' btn-sm" onclick="App.smToggleFinYear(\'' + r.id + '\')">' + (r.status === 'Active' ? 'Deactivate' : 'Activate') + '</button>'
        + '</div></td></tr>';
    }).join('')
    + '</tbody></table></div></div></div>';
};
App.smToggleFinYear = function (id) {
  var r = SM.financialYears.find(function (fy) { return fy.id === id; });
  if (r) { r.status = r.status === 'Active' ? 'Inactive' : 'Active'; App.showToast('Procurement Year status updated.'); App.render(); }
};
App.smFinYearForm = function () {
  var mode = SM.formMode || 'add';
  var r = mode === 'edit' ? SM.financialYears.find(function (fy) { return fy.id === SM.editId; }) : null;
  return '<div class="page-header"><h1>' + (mode === 'edit' ? 'Edit' : 'Create') + ' Procurement Year</h1></div>'
    + '<div class="card"><div class="card-body">'
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">date_range</span> Procurement Year Details</div>'
    + '<div class="form-grid">'
    + '<div class="form-group"><label>Procurement Year <span style="color:#F44336">*</span></label><select class="form-control" id="fy-name">' + App._smFinYearRangeOpts(r ? r.name : '') + '</select></div>'
    + '<div class="form-group"><label>Code <span style="color:#F44336">*</span></label><input class="form-control" id="fy-code" value="' + (r ? r.code : '') + '" placeholder="e.g. FY2627" style="text-transform:uppercase;"></div>'
    + '<div class="form-group"><label>Start Date <span style="color:#F44336">*</span></label><input type="date" class="form-control" id="fy-start" value="' + (r ? r.startDate : '') + '"></div>'
    + '<div class="form-group"><label>End Date <span style="color:#F44336">*</span></label><input type="date" class="form-control" id="fy-end" value="' + (r ? r.endDate : '') + '"></div>'
    + '<div class="form-group"><label>Status</label><select class="form-control" id="fy-status"><option value="Active"' + (r && r.status === 'Active' ? ' selected' : '') + '>Active</option><option value="Inactive"' + (r && r.status === 'Inactive' ? ' selected' : '') + '>Inactive</option></select></div>'
    + '</div></div>'
    + '<div class="form-actions"><button class="btn btn-gray" onclick="App.navigate(\'sm-finyear\')"><span class="material-icons">close</span> Cancel</button>'
    + '<button class="btn btn-primary" onclick="App.smSaveFinYear()"><span class="material-icons">save</span> Save</button></div>'
    + '</div></div>';
};
App.smSaveFinYear = function () {
  var g = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
  var name = g('fy-name'), code = g('fy-code').toUpperCase(), start = g('fy-start'), end = g('fy-end');
  if (!name || !code || !start || !end) { alert('Please fill all required fields.'); return; }
  if (new Date(end) <= new Date(start)) { alert('End Date must be after Start Date.'); return; }
  var existing = SM.financialYears.filter(function (fy) { return fy.id !== SM.editId; });
  if (existing.some(function (fy) { return (fy.code || '').toUpperCase() === code; })) { alert('Procurement Year Code "' + code + '" already exists.'); return; }
  if (existing.some(function (fy) { return fy.name.toLowerCase() === name.toLowerCase(); })) { alert('Procurement Year "' + name + '" already exists.'); return; }
  if (SM.formMode === 'edit') {
    var r = SM.financialYears.find(function (fy) { return fy.id === SM.editId; });
    if (r) { r.name = name; r.code = code; r.startDate = start; r.endDate = end; r.status = g('fy-status'); }
    App.showToast('Procurement Year updated successfully.');
  } else {
    SM.financialYears.push({ id: App._smNextId(SM.financialYears, 'FY-'), name: name, code: code, startDate: start, endDate: end, status: g('fy-status') || 'Active', created: new Date().toISOString().split('T')[0] });
    App.showToast('Procurement Year created successfully.');
  }
  App.navigate('sm-finyear');
};

console.log('[Stock Management] Complete module loaded with demo data');
