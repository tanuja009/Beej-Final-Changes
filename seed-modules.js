/* seed-modules.js — Beej Sangh Portal
   Module 1: Hybrid Seed Management (Admin)
   Module 2: Foundation & Certified Seed (Society Head)
   No existing files are modified except index.html (already done).
*/
'use strict';

// ══════════════════════════════════════════════
// 1. STATE
// ══════════════════════════════════════════════
(function () {
  App.state.hybridAllocs = [
    {
      id: 'HSA-001', finYear: '2024-2025', season: 'Kharif', variety: 'DKC-9144',
      parentVariety: 'DMRH-202', society: 'Rampur Krishi Samiti',
      socCode: 'SOC-001', allocQty: 120, expectedProd: 480,
      allocDate: '2024-05-10',
      remarks: 'Priority allocation', status: 'Allocated',
      createdBy: 'Admin Sharma', createdAt: '2024-05-10', updatedAt: '2024-05-10'
    },
    {
      id: 'HSA-002', finYear: '2024-2025', season: 'Rabi', variety: 'PAC-749',
      parentVariety: '', society: 'Sehora Kisan Sabha',
      socCode: 'SOC-002', allocQty: 80, expectedProd: 320,
      allocDate: '2024-10-15',
      remarks: '', status: 'Draft',
      createdBy: 'Admin Sharma', createdAt: '2024-10-15', updatedAt: '2024-10-15'
    },
    {
      id: 'HSA-003', finYear: '2024-2025', season: 'Rabi', variety: 'NK-6240',
      parentVariety: 'R-301', society: 'Bargaon Beej Samiti',
      socCode: 'SOC-003', allocQty: 60, expectedProd: 240,
      allocDate: '2024-11-01',
      remarks: '', status: 'Draft',
      createdBy: 'Admin Sharma', createdAt: '2024-11-01', updatedAt: '2024-11-01'
    },
  ];

  // ── Hybrid allocation money calculation (Rs): seed price x qty, + 10% handling charges ──
  App._hfCalc = function (qty, price) {
    var q = Number(qty) || 0, p = Number(price) || 0, r = function (n) { return Math.round(n * 100) / 100; };
    var seed = r(q * p), handling = r(seed * 0.10);
    return { seed: seed, handling: handling, total: r(seed + handling) };
  };
  // Male + female: each qty x its own price; handling = 10% of (male + female) amount. Unit is Quintal.
  App._hfCalc2 = function (mq, mp, fq, fp) {
    var r = function (n) { return Math.round(n * 100) / 100; };
    var m = r((Number(mq) || 0) * (Number(mp) || 0)), f = r((Number(fq) || 0) * (Number(fp) || 0));
    var seed = r(m + f), handling = r(seed * 0.10);
    return { male: m, female: f, seed: seed, handling: handling, total: r(seed + handling), qty: r((Number(mq) || 0) + (Number(fq) || 0)) };
  };
  // Older records (one quantity + one price): split into male / female quantity with the same price.
  App._hfMigrate = function () {
    (App.state.hybridAllocs || []).forEach(function (h) {
      if (h.maleQty !== undefined || h.femaleQty !== undefined) return;
      var t = App._hfTypesOf ? App._hfTypesOf(h) : [];
      var hasM = t.indexOf('Male') > -1, hasF = t.indexOf('Female') > -1, q = Number(h.allocQty) || 0, p = Number(h.seedPrice) || 0;
      if (hasM && hasF) { h.maleQty = Math.round(q * 0.4 * 100) / 100; h.femaleQty = Math.round((q - h.maleQty) * 100) / 100; }
      else if (hasM) { h.maleQty = q; h.femaleQty = 0; } else { h.maleQty = 0; h.femaleQty = q; }
      h.malePrice = hasM ? p : 0; h.femalePrice = hasF || !hasM ? p : 0;
      var c = App._hfCalc2(h.maleQty, h.malePrice, h.femaleQty, h.femalePrice);
      Object.assign(h, { maleAmount: c.male, femaleAmount: c.female, seedAmount: c.seed, handlingCharges: c.handling, totalAmount: c.total, allocQty: c.qty, unit: 'Quintal' });
    });
  };
  [{ crop: 'Maize', area: 25, male: 'DMRH-202', female: 'R-301', src: 'University', price: 3500, mobile: '9876543210' },
  { crop: 'Maize', area: 15, male: 'PAC-A1', female: 'PAC-B1', src: 'Research Institute', price: 3200, mobile: '9823401234' },
  { crop: 'Maize', area: 10, male: 'NK-M2', female: 'R-301', src: 'Research Institute', price: 3300, mobile: '9765432109' }].forEach(function (d, i) {
    var h = App.state.hybridAllocs[i]; if (!h) return;
    var c = App._hfCalc(h.allocQty, d.price);
    Object.assign(h, {
      crop: d.crop, area: d.area, maleParent: d.male, femaleParent: d.female, parentVariety: d.male + ' x ' + d.female, sourceType: d.src,
      seedPrice: d.price, seedAmount: c.seed, handlingCharges: c.handling, totalAmount: c.total, societyMobile: d.mobile
    });
  });

  App.state.fcSeedStock = [
    {
      id: 'FCS-001', memberId: 'MBR-001', memberName: 'Ramesh Kumar', seedType: 'Foundation', finYear: '2024-2025', season: 'Kharif',
      crop: 'Soybean', variety: 'JS-335', allocDate: '2024-06-20', procDate: '2024-10-25', unit: 'Quintal', allocQty: 2.5, produceQty: 18,
      activeStatus: 'Active', createdBy: 'Ramesh Verma', createdAt: '2024-06-20', updatedAt: '2024-10-25'
    },
    {
      id: 'FCS-002', memberId: 'MBR-002', memberName: 'Sunita Devi', seedType: 'Certified', finYear: '2024-2025', season: 'Rabi',
      crop: 'Wheat', variety: 'GW-322', allocDate: '2024-10-18', procDate: '2025-03-28', unit: 'Quintal', allocQty: 1.5, produceQty: 12,
      activeStatus: 'Active', createdBy: 'Ramesh Verma', createdAt: '2024-10-18', updatedAt: '2025-03-28'
    },
    {
      id: 'FCS-003', memberId: 'MBR-003', memberName: 'Dinesh Patel', seedType: 'Foundation', finYear: '2024-2025', season: 'Rabi',
      crop: 'Gram (Chickpea)', variety: 'JG-315', allocDate: '2024-11-05', procDate: '', unit: 'Kg', allocQty: 80, produceQty: null,
      activeStatus: 'Active', createdBy: 'Ramesh Verma', createdAt: '2024-11-05', updatedAt: '2024-11-05'
    },
  ];

  App.state.hybridSelId = null;
  App.state.hybridFilter = { season: '', society: '', status: '', search: '' };
  App.state.fcSelId = null;
  App.state.fcFilter = { season: '', seedType: '', search: '' };
}());

// ══════════════════════════════════════════════
// 2. ADMIN SIDEBAR — full rebuild + Hybrid menu
// ══════════════════════════════════════════════
(function () {
  App.renderAdminSidebar = function () {
    var p = this.state.currentPage;
    var ni = function (icon, label, page, sub) {
      var c = 'nav-item' + (sub ? ' nav-sub-item' : '') + (p === page ? ' active' : '');
      return '<div class="' + c + '" onclick="App.navigate(\'' + page + '\')">'
        + '<span class="material-icons">' + icon + '</span><span>' + label + '</span></div>';
    };
    return [
      '<nav class="sidebar">',
      '<div class="sidebar-logo">',
      '<div class="logo-icon">\uD83C\uDFDB\uFE0F</div>',
      '<div class="logo-text"><h3>Beej Sangh Admin</h3><p>Admin Module</p></div>',
      '</div>',
      '<div class="sidebar-nav">',

      '<div class="nav-section">' + ni('dashboard', 'Dashboard', 'admin-dashboard') + '</div>',


      '<div class="nav-section"><div class="nav-section-title">Management</div>',
      ni('groups', 'Society Members', 'admin-societies'),
      ni('receipt_long', 'Demand Management', 'admin-demands'),
      '</div>',



      // REMOVED: Registration section commented out
      // '<div class="nav-section"><div class="nav-section-title">Registration</div>',
      // ni('app_registration', 'Society Registration', 'admin-soc-reg'),
      // ni('list_alt', 'Registration List', 'admin-soc-reg-list', true),
      // ni('add_circle', 'New Registration', 'admin-soc-reg-add', true),
      // '</div>',

      '<div class="nav-section"><div class="nav-section-title">Hybrid Seeds</div>',
      ni('grass', 'Hybrid Seed Management', 'admin-hybrid-list'),
      ni('add_circle', 'New Allocation', 'admin-hybrid-add', true),
      '</div>',

      '<div class="nav-section"><div class="nav-section-title">Reports</div>',
      ni('bar_chart', 'Reports', 'admin-reports'),
      '</div>',

      '</div>',
      '</nav>'
    ].join('');
  };
}());

// ══════════════════════════════════════════════
// 3. SOCIETY SIDEBAR — full rebuild + FC menu
// ══════════════════════════════════════════════
(function () {
  App.renderSocietySidebar = function () {
    var p = this.state.currentPage;
    var ni = function (icon, label, page, sub) {
      var c = 'nav-item' + (sub ? ' nav-sub' : '') + (p === page ? ' active' : '');
      return '<div class="' + c + '" onclick="App.navigate(\'' + page + '\')">'
        + '<span class="material-icons">' + icon + '</span><span>' + label + '</span></div>';
    };
    return [
      '<nav class="sidebar">',
      '<div class="sidebar-logo">',
      '<div class="logo-icon">\uD83C\uDF3E</div>',
      '<div class="logo-text"><h3>Beej Sangh Portal</h3><p>Society Module</p></div>',
      '</div>',
      '<div class="sidebar-nav">',

      '<div class="nav-section">' + ni('dashboard', 'Dashboard', 'dashboard') + '</div>',

      '<div class="nav-section"><div class="nav-section-title">Member Management</div>',
      ni('person_add', 'Society Member Onboarding', 'add-member'),
      ni('group', 'Society Member List', 'member-list'),
      '</div>',

      '<div class="nav-section"><div class="nav-section-title">Demand Management</div>',
      ni('add_shopping_cart', 'Breeder Seed Demand', 'raise-demand'),
      '</div>',

      '<div class="nav-section"><div class="nav-section-title">Seed Distribution</div>',
      ni('inventory_2', 'Available Stock', 'soc-available-stock'),
      ni('how_to_reg', 'Breeder Seeds Distribution to Member', 'soc-member-distribution'),
      '</div>',

      '<div class="nav-section"><div class="nav-section-title">Seed Stock</div>',
      (function () { var on = ['soc-fc-list', 'soc-fc-add', 'soc-fc-edit', 'soc-fc-view', 'soc-fc-sathi'].indexOf(p) > -1; return '<div class="nav-item' + (on ? ' active' : '') + '" onclick="App.navigate(\'soc-fc-list\')"><span class="material-icons">inventory_2</span><span>Foundation &amp; Certified Seed</span></div>'; }()),
      (function () { var on = p === 'soc-hybrid' || p === 'soc-hybrid-view'; return '<div class="nav-item' + (on ? ' active' : '') + '" onclick="App.navigate(\'soc-hybrid\')"><span class="material-icons">grass</span><span>Hybrid Seed Management</span></div>'; }()),
      '</div>',

      '<div class="nav-section"><div class="nav-section-title">Reports</div>',
      ni('bar_chart', 'Society Reports', 'society-reports'),
      '</div>',

      '<div class="nav-section">' + ni('account_circle', 'My Profile', 'profile') + '</div>',

      '</div>',
      '<div class="sidebar-footer" onclick="App.logout()">',
      '<span class="material-icons">logout</span><span>Logout</span>',
      '</div></nav>'
    ].join('');
  };
}());

// ══════════════════════════════════════════════
// 4. ROUTER PATCH
// ══════════════════════════════════════════════
(function () {
  var _prev = App.renderPage.bind(App);
  App.renderPage = function () {
    switch (this.state.currentPage) {
      case 'admin-hybrid-list': return App.smRenderHybridList();
      case 'admin-hybrid-add': return App.smRenderHybridForm('add');
      case 'admin-hybrid-edit': return App.smRenderHybridForm('edit');
      case 'admin-hybrid-view': return App.smRenderHybridView();
      case 'soc-fc-list': return App.smRenderFCList();
      case 'soc-fc-add': return App.smRenderFCForm('add');
      case 'soc-fc-edit': return App.smRenderFCForm('edit');
      case 'soc-fc-view': return App.smRenderFCView();
      case 'admin-seed-lines': return App.renderSeedLines();
      case 'admin-packaging': return App.renderPackaging();
      default: return _prev();
    }
  };
}());

// ══════════════════════════════════════════════
// 5. HEADER TITLES PATCH
// ══════════════════════════════════════════════
(function () {
  var _prev = App.renderHeader.bind(App);
  var T = {
    'admin-hybrid-list': 'Hybrid Seed Management',
    'admin-hybrid-add': 'New Hybrid Seed Allocation',
    'admin-hybrid-edit': 'Edit Hybrid Seed Allocation',
    'admin-hybrid-view': 'Hybrid Seed Allocation Details',
    'soc-fc-list': 'Foundation & Certified Seed Management',
    'soc-fc-add': 'New Foundation and Certified Seed Entry',
    'soc-fc-edit': 'Edit Foundation and Certified Seed Entry',
    'soc-fc-view': 'Foundation & Certified Seed Details',
    'admin-seed-lines': 'Seed Buying/Selling Line Management',
    'admin-packaging': 'Seed Packaging Management',
  };
  App.renderHeader = function () {
    var html = _prev();
    var title = T[this.state.currentPage];
    if (!title) return html;
    return html.replace(/<span class="header-title">.*?<\/span>/,
      '<span class="header-title">' + title + '</span>');
  };
}());

// ══════════════════════════════════════════════
// 6. SHARED HELPERS
// ══════════════════════════════════════════════
App._smBadge = function (s) {
  var m = {
    Allocated: 'badge-success', Draft: 'badge-gray', Cancelled: 'badge-danger',
    Passed: 'badge-success', Failed: 'badge-danger', Pending: 'badge-warning',
    Foundation: 'badge-info', Certified: 'badge-success'
  };
  return '<span class="badge ' + (m[s] || 'badge-gray') + '">' + s + '</span>';
};

App._smGet = function (id) {
  var el = document.getElementById(id);
  return el ? (el.value || '').trim() : '';
};

App._smErr = function (id, msg) {
  var el = document.getElementById('smerr-' + id);
  var inp = document.getElementById(id);
  if (el) { el.textContent = msg; el.style.display = msg ? 'block' : 'none'; }
  if (inp) { inp.style.borderColor = msg ? '#F44336' : ''; }
};

App._smClearErr = function (ids) {
  ids.forEach(function (id) { App._smErr(id, ''); });
};

App._smNextId = function (list, prefix) {
  var nums = list.map(function (r) {
    return parseInt((r.id || '').replace(/\D/g, ''), 10);
  }).filter(function (n) { return !isNaN(n); });
  return prefix + String((nums.length ? Math.max.apply(null, nums) : 0) + 1).padStart(3, '0');
};

App._smToast = function (msg, err) {
  var t = document.createElement('div');
  t.style.cssText = 'position:fixed;bottom:24px;right:24px;padding:12px 20px;'
    + 'background:' + (err ? '#c62828' : '#2E7D32') + ';color:#fff;border-radius:8px;'
    + 'font-size:.9rem;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,.2);';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(function () { t.remove(); }, 3000);
};

/* Build a form-group row */
App._smFld = function (label, id, type, opts, val, req, ph, extra) {
  var star = req ? ' <span style="color:#F44336">*</span>' : '';
  var inp = '';
  if (type === 'select') {
    inp = '<select id="' + id + '" class="form-control"' + (extra || '') + '>'
      + '<option value="">Select...</option>'
      + (opts || []).map(function (o) {
        return '<option value="' + o + '"' + (val === o ? ' selected' : '') + '>' + o + '</option>';
      }).join('')
      + '</select>';
  } else if (type === 'textarea') {
    inp = '<textarea id="' + id + '" class="form-control" rows="2" placeholder="' + (ph || '') + '">'
      + (val || '') + '</textarea>';
  } else {
    inp = '<input type="' + type + '" id="' + id + '" class="form-control"'
      + ' value="' + (val || '') + '" placeholder="' + (ph || '') + '"' + (extra || '') + '/>';
  }
  return '<div class="form-group"><label>' + label + star + '</label>'
    + inp
    + '<div id="smerr-' + id + '" style="display:none;color:#C62828;font-size:.78rem;margin-top:4px;"></div>'
    + '</div>';
};

// ══════════════════════════════════════════════
// 7. HYBRID SEED MANAGEMENT — LIST
// ══════════════════════════════════════════════
// All fields of a hybrid seed allocation, in form order. The View page shows every one of them (the list shows only the key columns).
App._hfFields = [
  ['Procurement Year', function (r) { return r.finYear; }],
  ['Season', function (r) { return r.season; }],
  ['Crop Name', function (r) { return r.crop; }],
  ['Hybrid Seed Variety', function (r) { return r.variety; }],
  ['Parental Seed Variety', function (r) { return r.parentalType; }],
  ['Male Parent Variety', function (r) { return r.maleParent; }],
  ['Female Parent Variety', function (r) { return r.femaleParent; }],
  ['Area (Hectare)', function (r) { return r.area; }],
  ['Society Name', function (r) { return r.society; }],
  ['Society Mobile Number', function (r) { return r.societyMobile; }],
  ['Source Type', function (r) { return r.sourceType; }],
  ['Unit', function () { return 'Quintal'; }],
  ['Male Allocated Quantity (Qt)', function (r) { return r.maleQty ? r.maleQty : ''; }],
  ['Female Allocated Quantity (Qt)', function (r) { return r.femaleQty ? r.femaleQty : ''; }],
  ['Total Allocated Quantity (Qt)', function (r) { return r.allocQty; }],
  ['Expected Production Qty (Qt)', function (r) { return r.expectedProd; }],
  ['Allocation Date', function (r) { return r.allocDate; }],
  ['Male Seed Price (\u20B9 / Quintal)', function (r) { return r.maleQty ? App._hfMoney(r.malePrice) : ''; }],
  ['Male Seed Amount', function (r) { return r.maleQty ? App._hfMoney(r.maleAmount) : ''; }],
  ['Female Seed Price (\u20B9 / Quintal)', function (r) { return r.femaleQty ? App._hfMoney(r.femalePrice) : ''; }],
  ['Female Seed Amount', function (r) { return r.femaleQty ? App._hfMoney(r.femaleAmount) : ''; }],
  ['Total Seed Amount (Male + Female)', function (r) { return r.seedAmount == null ? '' : App._hfMoney(r.seedAmount); }],
  ['Handling Charges (10%)', function (r) { return r.handlingCharges == null ? '' : App._hfMoney(r.handlingCharges); }],
  ['Total Amount', function (r) { return r.totalAmount == null ? '' : '<b style="color:#1B5E20;">' + App._hfMoney(r.totalAmount) + '</b>'; }],
  ['Remarks', function (r) { return r.remarks; }]
];

App.smRenderHybridList = function () {
  var f = this.state.hybridFilter;
  var all = this.state.hybridAllocs;
  var rows = all.filter(function (r) {
    return (!f.season || r.season === f.season)
      && (!f.status || r.status === f.status)
      && (!f.society || r.society.toLowerCase().indexOf(f.society.toLowerCase()) > -1)
      && (!f.search || r.id.toLowerCase().indexOf(f.search.toLowerCase()) > -1
        || [r.variety, r.society, r.crop, r.maleParent, r.femaleParent, r.societyMobile, r.sourceType].join(' ').toLowerCase().indexOf(f.search.toLowerCase()) > -1);
  });

  var seasons = ['Kharif', 'Rabi', 'Summer'];
  var statuses = ['Allocated', 'Draft', 'Cancelled'];

  var html = '<div class="page-header"><h1>Hybrid Seed Management</h1>'
    + '<p>Manage hybrid seed allocations across registered societies</p></div>';

  /* Stats */

  /* Filter bar */
  html += '<div class="search-bar" style="margin-bottom:16px;">'
    + '<div class="search-field"><label>Search</label>'
    + '<input class="form-control" placeholder="Crop, Variety, Society..." value="' + (f.search || '') + '" oninput="App.state.hybridFilter.search=this.value;App.render()"/></div>'
    + '<div class="search-field"><label>Season</label>'
    + '<select class="form-control" onchange="App.state.hybridFilter.season=this.value;App.render()">'
    + '<option value="">All Seasons</option>'
    + seasons.map(function (s) { return '<option' + (f.season === s ? ' selected' : '') + '>' + s + '</option>'; }).join('')
    + '</select></div>'
    + '<div class="search-field"><label>Status</label>'
    + '<select class="form-control" onchange="App.state.hybridFilter.status=this.value;App.render()">'
    + '<option value="">All Status</option>'
    + statuses.map(function (s) { return '<option' + (f.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('')
    + '</select></div>'
    + '<div class="search-field" style="align-self:flex-end;">'
    + '<button class="btn btn-gray btn-sm" onclick="App.state.hybridFilter={season:\'\',society:\'\',status:\'\',search:\'\'};App.render()">'
    + '<span class="material-icons">clear</span> Reset</button></div>'
    + '<div style="margin-left:auto;align-self:flex-end;">'
    + '<button class="btn btn-primary" onclick="App.navigate(\'admin-hybrid-add\')">'
    + '<span class="material-icons">add</span> Create New Allocation</button></div>'
    + '</div>';

  /* Table */
  html += '<div class="card"><div class="card-header">'
    + '<h3>Hybrid Seed Allocations <span style="color:#757575;font-weight:400;font-size:.85rem;">(' + rows.length + ' records)</span></h3>'
    + '<div style="display:flex;gap:8px;">'
    + '<button class="btn btn-success btn-sm"><span class="material-icons">table_chart</span> Export</button>'
    + '<button class="btn btn-danger btn-sm"><span class="material-icons">picture_as_pdf</span> PDF</button>'
    + '</div></div>'
    + '<div class="card-body" style="padding:0;"><div class="table-wrap"><table>'
    + '<thead><tr><th>Proc. Year</th><th>Season</th><th>Crop</th><th>Hybrid Variety</th><th>Society</th>'
    + '<th>Alloc Qty</th><th>Total Amount</th><th>Alloc Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>';

  if (rows.length === 0) {
    html += '<tr><td colspan="10" style="text-align:center;padding:40px;color:#9E9E9E;">No records found.</td></tr>';
  } else {
    rows.forEach(function (r) {
      var act = (r.activeStatus || 'Active');
      html += '<tr>'
        + '<td>' + (r.finYear || '—') + '</td>'
        + '<td>' + r.season + '</td>'
        + '<td>' + (r.crop || '—') + '</td>'
        + '<td><div style="font-weight:500;">' + r.variety + '</div>'
        + (r.maleParent || r.femaleParent ? '<div style="font-size:.72rem;color:#9E9E9E;">' + (r.maleParent || '—') + ' x ' + (r.femaleParent || '—') + '</div>' : '') + '</td>'
        + '<td>' + r.society + '</td>'
        + '<td style="font-weight:600;color:#2E7D32;">' + r.allocQty + ' Qt</td>'
        + '<td style="font-weight:700;color:#1B5E20;">' + (r.totalAmount == null ? '—' : App._hfMoney(r.totalAmount)) + '</td>'
        + '<td style="font-size:.82rem;">' + r.allocDate + '</td>'
        + '<td><span class="badge ' + (act === 'Active' ? 'badge-success' : 'badge-danger') + '">' + act + '</span>'
        + (App._hfRespBadge ? '<div style="margin-top:4px;">' + App._hfRespBadge(r) + '</div>' : '') + '</td>'
        + '<td><div class="action-btns">'
        + '<button class="btn btn-info btn-sm" title="View" onclick="App.state.hybridSelId=\'' + r.id + '\';App.navigate(\'admin-hybrid-view\')">'
        + '<span class="material-icons" style="font-size:14px;">visibility</span></button>'
        + '<button class="btn btn-warning btn-sm" title="Edit" onclick="App.state.hybridSelId=\'' + r.id + '\';App.navigate(\'admin-hybrid-edit\')">'
        + '<span class="material-icons" style="font-size:14px;">edit</span></button>'
        + '<button class="btn ' + (act === 'Active' ? 'btn-danger' : 'btn-success') + ' btn-sm" onclick="App.smHybridToggleActive(\'' + r.id + '\')">' + (act === 'Active' ? 'Deactivate' : 'Activate') + '</button>'
        + '</div></td></tr>';
    });
  }
  html += '</tbody></table></div>'
    + '<div style="padding:12px 16px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid #E0E0E0;">'
    + '<span style="font-size:.82rem;color:#757575;">Showing ' + rows.length + ' of ' + all.length + ' records</span>'
    + '<div style="display:flex;gap:6px;">'
    + '<button class="btn btn-gray btn-sm">&#8249; Prev</button>'
    + '<button class="btn btn-primary btn-sm">1</button>'
    + '<button class="btn btn-gray btn-sm">Next &#8250;</button>'
    + '</div></div></div></div>';

  return html;
};

// ══════════════════════════════════════════════
// 8. HYBRID SEED — FORM (Add / Edit)
// ══════════════════════════════════════════════
// Male / Female parent variety text boxes: filled from Hybrid Seed Variety when Male / Female is selected (or typed).
// Shown only when its type (Male / Female) is ticked in "Parental Seed Variety".
App._hfParentField = function (label, id, show, val, crop) {
  return '<div class="form-group" id="' + id + '-wrap"' + (show ? '' : ' style="display:none;"') + '><label>' + label + ' <span style="color:#F44336">*</span></label>'
    + '<select id="' + id + '" class="form-control">' + App._hfVarietyOpts(crop, val) + '</select>'
    + '<div id="smerr-' + id + '" style="display:none;color:#C62828;font-size:.78rem;margin-top:4px;"></div></div>';
};
// Crops for the hybrid form: active Crop Master entries (fallback: standard crop list).
App._hfCrops = function (current) {
  var crops = ((App.state.sm && App.state.sm.crops) || []).filter(function (c) { return c.status === 'Active'; }).map(function (c) { return c.name; });
  if (!crops.length) crops = (App._fcCrops || []).slice();
  if (current && crops.indexOf(current) < 0) crops.push(current);
  return crops;
};
// <option>s of the crop's varieties (Variety Master + standard list); a saved value stays selectable.
App._hfVarietyOpts = function (crop, sel) {
  var list = crop && App.varietiesForCrop ? App.varietiesForCrop(crop).slice() : [];
  if (sel && list.indexOf(sel) < 0) list.unshift(sel);
  var esc = function (x) { return String(x).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); };
  return '<option value="">' + (!crop ? 'Select Crop first' : list.length ? 'Select...' : 'No variety for this crop') + '</option>'
    + list.map(function (v) { return '<option value="' + esc(v) + '"' + (v === sel ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join('');
};
App.smHybridCropChange = function () {
  var crop = App._smGet('hf-crop');
  ['hf-variety', 'hf-male', 'hf-female'].forEach(function (id) {
    var el = document.getElementById(id); if (!el) return;
    var cur = el.value;
    var ok = crop && App.varietiesForCrop(crop).indexOf(cur) > -1;
    el.innerHTML = App._hfVarietyOpts(crop, ok ? cur : '');
    el.value = ok ? cur : '';
  });
};
App._hfMoney = function (n) { return '\u20B9 ' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
App._hfAuto = function (label, id, val, strong) {
  return '<div class="form-group"><label>' + label + '</label><input type="text" id="' + id + '" class="form-control" readonly value="' + App._hfMoney(val) + '" style="background:#f5f5f5;color:#1B5E20;font-weight:' + (strong ? '700' : '600') + ';"/></div>';
};
// "Parental Seed Variety" multi-select (Male / Female): show only the parent text box(es) that are ticked.
App.smHybridParentType = function (sel) {
  sel = sel || App.msValues('hf-ptype');
  [['Male', 'hf-male'], ['Female', 'hf-female'], ['Male', 'hf-mqty'], ['Female', 'hf-fqty'], ['Male', 'hf-mprice'], ['Female', 'hf-fprice'], ['Male', 'hf-mamt'], ['Female', 'hf-famt']].forEach(function (x) {
    var w = document.getElementById(x[1] + '-wrap');
    if (w) w.style.display = sel.indexOf(x[0]) > -1 ? '' : 'none';
  });
  if (sel.length) App._smErr('hf-ptype', '');
  App.smHybridCalc();
};
// Number input / read-only money box that can be hidden with its parent type.
App._hfNum = function (label, id, val, show, ph) {
  return '<div class="form-group" id="' + id + '-wrap"' + (show ? '' : ' style="display:none;"') + '><label>' + label + ' <span style="color:#F44336">*</span></label>'
    + '<input type="number" id="' + id + '" class="form-control" value="' + (val === undefined || val === null || val === 0 && !show ? '' : val) + '" placeholder="' + (ph || '') + '" oninput="App.smHybridCalc()"/>'
    + '<div id="smerr-' + id + '" style="display:none;color:#C62828;font-size:.78rem;margin-top:4px;"></div></div>';
};
App._hfAutoW = function (label, id, val, show) {
  return App._hfAuto(label, id, val).replace('<div class="form-group">', '<div class="form-group" id="' + id + '-wrap"' + (show ? '' : ' style="display:none;"') + '>');
};
App._hfFormCalc = function () {
  var t = App.msValues('hf-ptype'), g = function (id) { return App._smGet(id); };
  var hasM = t.indexOf('Male') > -1, hasF = t.indexOf('Female') > -1;
  return App._hfCalc2(hasM ? g('hf-mqty') : 0, hasM ? g('hf-mprice') : 0, hasF ? g('hf-fqty') : 0, hasF ? g('hf-fprice') : 0);
};
// Saved types for a record ("Male, Female" or older single values / parents present).
App._hfTypesOf = function (rec) {
  if (!rec) return [];
  var t = String(rec.parentalType || '').split(',').map(function (s) { return s.trim(); }).filter(function (s) { return s === 'Male' || s === 'Female'; });
  if (rec.maleParent && t.indexOf('Male') < 0) t.push('Male');
  if (rec.femaleParent && t.indexOf('Female') < 0) t.push('Female');
  return ['Male', 'Female'].filter(function (s) { return t.indexOf(s) > -1; });
};
// Society chosen: fetch its mobile number from the society registration.
App.smHybridSocietyChange = function () {
  var name = App._smGet('hf-society');
  var reg = (App.state.regSocieties || []).find(function (r) { return !r.deleted && r.societyName === name; });
  var el = document.getElementById('hf-mobile');
  if (el) el.value = reg && reg.mobileNumber ? reg.mobileNumber : '';
};
// Quantity or price typed: refresh Seed Amount, Handling Charges and Total.
App.smHybridCalc = function () {
  var c = App._hfFormCalc();
  var q = document.getElementById('hf-allocqty'); if (q) q.value = String(c.qty);
  [['hf-mamt', c.male], ['hf-famt', c.female], ['hf-seedamt', c.seed], ['hf-handling', c.handling], ['hf-total', c.total]].forEach(function (x) {
    var el = document.getElementById(x[0]); if (el) el.value = App._hfMoney(x[1]);
  });
};

App.smRenderHybridForm = function (mode) {
  var isEdit = mode === 'edit';
  var rec = isEdit ? this.state.hybridAllocs.find(function (r) { return r.id === App.state.hybridSelId; }) : null;
  var v = function (f, def) { return rec ? (rec[f] !== undefined ? String(rec[f]) : '') : (def || ''); };

  var seasons = ['Kharif', 'Rabi', 'Summer'];
  var societies = ['Rampur Krishi Samiti', 'Sehora Kisan Sabha', 'Bargaon Beej Samiti', 'Patan Krishi Vikas Samiti'];
  var sources = ['University', 'Research Institute'];
  var crops = App._hfCrops(rec && rec.crop);
  var RS = '\u20B9';
  if (rec) App._hfMigrate();
  // Procurement Year is auto-filled: current FY for a new allocation, the saved FY (or current, if none) when editing.
  var finYear = (rec && rec.finYear) || App._lineFinYear();
  // Parental Seed Variety multi-select: on first render of an edit, tick the saved types.
  if (!App.state._ms['hf-ptype']) App.msSetValues('hf-ptype', App._hfTypesOf(rec));
  var ptypes = App.msValues('hf-ptype');
  var sM = ptypes.indexOf('Male') > -1, sF = ptypes.indexOf('Female') > -1;
  var calc = App._hfCalc2(sM && rec ? rec.maleQty : 0, sM && rec ? rec.malePrice : 0, sF && rec ? rec.femaleQty : 0, sF && rec ? rec.femalePrice : 0);
  var nz = function (x) { return x ? x : ''; };

  return '<div class="page-header"><h1>' + (isEdit ? 'Edit' : 'New') + ' Hybrid Seed Allocation</h1>'
    + '<p>' + (isEdit ? 'Update allocation details.' : 'Create a new hybrid seed allocation for a society.') + '</p></div>'
    + (isEdit && App._hfReturnBanner ? App._hfReturnBanner(rec) : '')
    + '<div class="card"><div class="card-body">'

    /* Section 1 */
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">grass</span> Allocation Details</div>'
    + '<div class="form-grid">'
    + '<div class="form-group"><label>Procurement Year</label>'
    + '<input type="text" id="hf-finyear" class="form-control" value="' + finYear + '" readonly style="background:#f5f5f5;color:#2E7D32;font-weight:600;"/></div>'
    + App._smFld('Season', 'hf-season', 'select', seasons, v('season'), true)
    + App._smFld('Crop Name', 'hf-crop', 'select', crops, v('crop'), true, '', ' onchange="App.smHybridCropChange()"')
    + '<div class="form-group"><label>Hybrid Seed Variety <span style="color:#F44336">*</span></label>'
    + '<select id="hf-variety" class="form-control">' + App._hfVarietyOpts(v('crop'), v('variety')) + '</select>'
    + '<div id="smerr-hf-variety" style="display:none;color:#C62828;font-size:.78rem;margin-top:4px;"></div></div>'
    + '<div class="form-group"><label>Parental Seed Variety <span style="color:#F44336">*</span></label>'
    + App.msRender('hf-ptype', ['Male', 'Female'], false, '', App.smHybridParentType, 'Parent')
    + '<div id="smerr-hf-ptype" style="display:none;color:#C62828;font-size:.78rem;margin-top:4px;"></div></div>'
    + App._hfParentField('Male Parent Variety', 'hf-male', ptypes.indexOf('Male') > -1, v('maleParent'), v('crop'))
    + App._hfParentField('Female Parent Variety', 'hf-female', ptypes.indexOf('Female') > -1, v('femaleParent'), v('crop'))
    + App._smFld('Area (Hectare)', 'hf-area', 'number', null, v('area'), true, 'e.g. 25')
    + App._smFld('Society Name', 'hf-society', 'select', societies, v('society'), true, '', ' onchange="App.smHybridSocietyChange()"')
    + App._smFld('Society Mobile Number', 'hf-mobile', 'text', null, v('societyMobile'), false, 'Fetched from society', ' readonly style="background:#f5f5f5;color:#1B5E20;font-weight:600;"')
    + App._smFld('Source Type', 'hf-source', 'select', sources, v('sourceType'), true)
    + '</div></div>'

    /* Section 2 */
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">scale</span> Quantity &amp; Dates</div>'
    + '<div class="form-grid">'
    + '<div class="form-group"><label>Unit</label><input type="text" class="form-control" value="Quintal" readonly style="background:#f5f5f5;font-weight:600;"/></div>'
    + App._hfNum('Male Allocated Quantity (Qt)', 'hf-mqty', rec ? nz(rec.maleQty) : '', sM, 'Quintals')
    + App._hfNum('Female Allocated Quantity (Qt)', 'hf-fqty', rec ? nz(rec.femaleQty) : '', sF, 'Quintals')
    + '<div class="form-group"><label>Total Allocated Quantity (Qt)</label><input type="text" id="hf-allocqty" class="form-control" value="' + calc.qty + '" readonly style="background:#f5f5f5;color:#1B5E20;font-weight:700;"/>'
    + '<div id="smerr-hf-allocqty" style="display:none;color:#C62828;font-size:.78rem;margin-top:4px;"></div></div>'
    + App._smFld('Expected Production Qty (Qt)', 'hf-expprod', 'number', null, v('expectedProd'), true, 'Quintals')
    + App._smFld('Allocation Date', 'hf-allocdate', 'date', null, v('allocDate'), true)
    + '</div></div>'

    /* Section 2b: price and charges */
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">payments</span> Seed Price &amp; Charges</div>'
    + '<div class="form-grid">'
    + App._hfNum('Male Seed Price (' + RS + ' / Quintal)', 'hf-mprice', rec && rec.maleQty ? rec.malePrice : '', sM, 'e.g. 3500')
    + App._hfAutoW('Male Seed Amount (Qty x Price)', 'hf-mamt', calc.male, sM)
    + App._hfNum('Female Seed Price (' + RS + ' / Quintal)', 'hf-fprice', rec && rec.femaleQty ? rec.femalePrice : '', sF, 'e.g. 3200')
    + App._hfAutoW('Female Seed Amount (Qty x Price)', 'hf-famt', calc.female, sF)
    + App._hfAuto('Total Seed Amount (Male + Female)', 'hf-seedamt', calc.seed)
    + App._hfAuto('Handling Charges (10% of Total)', 'hf-handling', calc.handling)
    + App._hfAuto('Total Amount', 'hf-total', calc.total, true)
    + '</div>'
    + '<div style="font-size:.75rem;color:#757575;margin-top:6px;">Unit is Quintal for both. Total Amount = Male Seed Amount + Female Seed Amount + 10% Handling Charges.</div></div>'

    /* Section 3 */
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">tune</span> Remarks</div>'
    + '<div class="form-group"><label>Remarks</label>'
    + '<textarea id="hf-remarks" class="form-control" rows="2" placeholder="Optional notes">' + v('remarks') + '</textarea>'
    + '</div></div>'

    /* Actions */
    + '<div class="form-actions">'
    + '<button class="btn btn-gray" onclick="App.navigate(\'admin-hybrid-list\')">'
    + '<span class="material-icons">close</span> Cancel</button>'
    + '<button class="btn btn-primary" onclick="App.smHybridSave(\'' + mode + '\')">'
    + '<span class="material-icons">' + (isEdit ? 'save' : 'add_circle') + '</span> '
    + (isEdit ? 'Update Entry' : 'Save Entry') + '</button>'
    + '</div>'
    + '</div></div>';
};

// ══════════════════════════════════════════════
// 9. HYBRID SEED — VIEW
// ══════════════════════════════════════════════
App.smRenderHybridView = function () {
  var r = this.state.hybridAllocs.find(function (x) { return x.id === App.state.hybridSelId; });
  if (!r) return '<div class="page-header"><h1>Not Found</h1></div>';
  var row = function (l, v) { return '<div class="invoice-row"><span class="label">' + l + '</span><span class="value">' + (v || '—') + '</span></div>'; };
  return '<div class="page-header"><h1>Hybrid Seed Allocation Details</h1></div>'
    + '<div class="card" style="max-width:700px;">'
    + '<div class="card-body">'
    + App._hfFields.map(function (f) { return row(f[0], f[1](r)); }).join('')
    + '</div>'
    + '<div class="card-header" style="border-top:1px solid #E0E0E0;border-bottom:none;justify-content:flex-end;">'
    + '<div style="display:flex;gap:8px;">'
    + '<button class="btn btn-gray" onclick="App.navigate(\'admin-hybrid-list\')"><span class="material-icons">arrow_back</span> Back</button>'
    + '<button class="btn btn-warning" onclick="App.state.hybridSelId=\'' + r.id + '\';App.navigate(\'admin-hybrid-edit\')"><span class="material-icons">edit</span> Edit</button>'
    + '</div></div></div>';
};

// ══════════════════════════════════════════════
// 10. HYBRID SEED — SAVE / DELETE
// ══════════════════════════════════════════════
App.smHybridSave = function (mode) {
  var isEdit = mode === 'edit';
  var errIds = ['hf-season', 'hf-crop', 'hf-variety', 'hf-ptype', 'hf-male', 'hf-female', 'hf-area', 'hf-society', 'hf-source', 'hf-allocqty', 'hf-expprod', 'hf-allocdate', 'hf-mqty', 'hf-fqty', 'hf-mprice', 'hf-fprice'];
  App._smClearErr(errIds);
  var ptypes = App.msValues('hf-ptype');
  var hasMale = ptypes.indexOf('Male') > -1, hasFemale = ptypes.indexOf('Female') > -1;
  // Only the ticked parent box(es) are read; a hidden box is ignored.
  var crop = App._smGet('hf-crop'), male = hasMale ? App._smGet('hf-male') : '', female = hasFemale ? App._smGet('hf-female') : '', source = App._smGet('hf-source');
  var area = parseFloat(App._smGet('hf-area')) || 0, price = parseFloat(App._smGet('hf-price')) || 0;
  var season = App._smGet('hf-season');
  var variety = App._smGet('hf-variety');
  var society = App._smGet('hf-society');
  var allocQty = parseFloat(App._smGet('hf-allocqty')) || 0;
  var expProd = parseFloat(App._smGet('hf-expprod')) || 0;
  var aDate = App._smGet('hf-allocdate');
  var finYear = App._smGet('hf-finyear') || App._lineFinYear();
  var ok = true;
  if (!crop) { App._smErr('hf-crop', 'Crop is required.'); ok = false; }
  if (!season) { App._smErr('hf-season', 'Season is required.'); ok = false; }
  if (!variety) { App._smErr('hf-variety', 'Variety is required.'); ok = false; }
  if (!ptypes.length) { App._smErr('hf-ptype', 'Select Male, Female or both.'); ok = false; }
  if (hasMale && !male) { App._smErr('hf-male', 'Male parent variety is required.'); ok = false; }
  if (hasFemale && !female) { App._smErr('hf-female', 'Female parent variety is required.'); ok = false; }
  else if (male && female && male.toLowerCase() === female.toLowerCase()) { App._smErr('hf-female', 'Female parent must be different from the male parent.'); ok = false; }
  if (!area || area <= 0) { App._smErr('hf-area', 'Area must be greater than 0.'); ok = false; }
  if (!society) { App._smErr('hf-society', 'Society is required.'); ok = false; }
  if (!source) { App._smErr('hf-source', 'Source type is required.'); ok = false; }
  var num = function (id) { return parseFloat(App._smGet(id)) || 0; };
  var mq = hasMale ? num('hf-mqty') : 0, mp = hasMale ? num('hf-mprice') : 0, fq = hasFemale ? num('hf-fqty') : 0, fp = hasFemale ? num('hf-fprice') : 0;
  if (hasMale && mq <= 0) { App._smErr('hf-mqty', 'Male allocated quantity is required.'); ok = false; }
  if (hasMale && (App._smGet('hf-mprice') === '' || mp < 0)) { App._smErr('hf-mprice', 'Male seed price per quintal is required (0 or more).'); ok = false; }
  if (hasFemale && fq <= 0) { App._smErr('hf-fqty', 'Female allocated quantity is required.'); ok = false; }
  if (hasFemale && (App._smGet('hf-fprice') === '' || fp < 0)) { App._smErr('hf-fprice', 'Female seed price per quintal is required (0 or more).'); ok = false; }
  var c2 = App._hfCalc2(mq, mp, fq, fp);
  allocQty = c2.qty;
  if (!expProd) { App._smErr('hf-expprod', 'Expected production required.'); ok = false; }
  if (!aDate) { App._smErr('hf-allocdate', 'Allocation date is required.'); ok = false; }
  if (!ok) return;
  var calcRec = c2;
  var now = new Date().toISOString().slice(0, 10);
  var existing = isEdit ? App.state.hybridAllocs.find(function (r) { return r.id === App.state.hybridSelId; }) : null;
  var rec = {
    id: isEdit ? App.state.hybridSelId : App._smNextId(App.state.hybridAllocs, 'HSA-'),
    finYear: finYear, crop: crop, season: season, variety: variety, maleParent: male, femaleParent: female, parentalType: ptypes.join(', '), parentVariety: [male, female].filter(Boolean).join(' x '), area: area, sourceType: source,
    unit: 'Quintal', maleQty: mq, femaleQty: fq, malePrice: mp, femalePrice: fp, maleAmount: c2.male, femaleAmount: c2.female,
    seedPrice: allocQty ? Math.round(c2.seed / allocQty * 100) / 100 : 0, seedAmount: calcRec.seed, handlingCharges: calcRec.handling, totalAmount: calcRec.total, societyMobile: App._smGet('hf-mobile'),
    society: society, socCode: 'SOC-XXX', allocQty: allocQty, expectedProd: expProd,
    allocDate: aDate, remarks: App._smGet('hf-remarks'),
    // No status field on the form: a saved allocation is 'Allocated' (an existing Cancelled one stays Cancelled).
    status: (existing && existing.status === 'Cancelled') ? 'Cancelled' : 'Allocated',
    createdBy: (App.state.currentUser && App.state.currentUser.name) || 'Admin',
    createdAt: existing ? existing.createdAt : now,
    updatedAt: now
  };
  if (isEdit) {
    var idx = App.state.hybridAllocs.findIndex(function (r) { return r.id === App.state.hybridSelId; });
    if (idx > -1) App.state.hybridAllocs[idx] = Object.assign({}, App.state.hybridAllocs[idx], rec);
    App._smToast('Allocation updated successfully!');
  } else {
    App.state.hybridAllocs.unshift(rec);
    App._smToast('Allocation created successfully!');
  }
  App.state.hybridSelId = null;
  App.navigate('admin-hybrid-list');
};

App.smHybridDelete = function (id) {
  if (!confirm('Delete allocation ' + id + '? This cannot be undone.')) return;
  App.state.hybridAllocs = App.state.hybridAllocs.filter(function (r) { return r.id !== id; });
  App._smToast('Allocation deleted.');
  App.render();
};

App.smHybridToggleActive = function (id) {
  var r = (App.state.hybridAllocs || []).find(function (x) { return x.id === id; });
  if (!r) return;
  r.activeStatus = (r.activeStatus || 'Active') === 'Active' ? 'Inactive' : 'Active';
  App._smToast('Allocation marked ' + r.activeStatus + '.');
  App.render();
};

// ══════════════════════════════════════════════
// 11. FOUNDATION & CERTIFIED SEED — one combined page
//     List (with "New Allocation") + Add/Edit form + View.
//     A record = seed allocated to a member for one crop variety, plus the
//     produce procured back from that member. One Unit applies to both quantities.
// ══════════════════════════════════════════════
// Demo: more breeder seed given to members, so the F&C Variety list has data for several crops.
(function () {
  var d = App.state.distributionRecords || (App.state.distributionRecords = []);
  [
    { receiptNo: 'RCP-003', memberId: 'MBR-001', memberName: 'Ramesh Kumar', mobile: '9876543210', village: 'Rampur', finYear: '2024-2025', season: 'Rabi', seedType: 'Breeder', crop: 'Mustard', variety: 'Pusa Bold', qty: 0.5, unit: 'Quintal', date: '2024-10-22', status: 'Completed' },
    { receiptNo: 'RCP-004', memberId: 'MBR-001', memberName: 'Ramesh Kumar', mobile: '9876543210', village: 'Rampur', finYear: '2024-2025', season: 'Rabi', seedType: 'Breeder', crop: 'Mustard', variety: 'RH-30', qty: 40, unit: 'Kg', date: '2024-10-22', status: 'Completed' },
    { receiptNo: 'RCP-005', memberId: 'MBR-002', memberName: 'Sunita Devi', mobile: '9876543211', village: 'Sehora', finYear: '2024-2025', season: 'Rabi', seedType: 'Breeder', crop: 'Wheat', variety: 'GW-322', qty: 1.5, unit: 'Quintal', date: '2024-10-15', status: 'Completed' },
    { receiptNo: 'RCP-006', memberId: 'MBR-003', memberName: 'Dinesh Patel', mobile: '9876543212', village: 'Bargaon', finYear: '2024-2025', season: 'Rabi', seedType: 'Breeder', crop: 'Gram (Chickpea)', variety: 'JG-315', qty: 80, unit: 'Kg', date: '2024-11-02', status: 'Completed' }
  ].forEach(function (r) { if (!d.some(function (x) { return x.receiptNo === r.receiptNo; })) d.push(r); });
}());
App._fcSeedTypes = ['Foundation', 'Certified'];
App._fcSeasons = ['Kharif', 'Rabi', 'Summer'];
App._fcCrops = ['Wheat', 'Paddy (Rice)', 'Maize', 'Bajra (Pearl Millet)', 'Jowar (Sorghum)', 'Gram (Chickpea)', 'Pigeon Pea (Arhar)', 'Soybean', 'Groundnut', 'Mustard', 'Sunflower', 'Cotton', 'Sugarcane', 'Moong (Green Gram)', 'Urad (Black Gram)', 'Lentil (Masoor)', 'Barley', 'Oat'];
// Units follow the project-wide rule: Kg and Quintal only.
App._fcUnits = function () { return App._seUnits || ['Kg', 'Quintal']; };

// "2.5 Quintal", or "—" when nothing is recorded yet.
App._fcQtyText = function (qty, unit) {
  return (qty === null || qty === undefined || qty === '') ? '—' : qty + ' ' + (unit || '');
};

// Crop-wise variety names (keeps the record's current variety selectable when editing).
App._fcVarietyNames = function (crop, current) {
  var names = App.varietiesForCrop(crop);
  if (current && names.indexOf(current) === -1) names.unshift(current);
  return names;
};

// Crop changed on the form → rebuild the Variety control (single select when editing, multi-select when adding).
// ── Earlier seed given to the selected member (shown on the F&C form as soon as a member is picked) ──
// Everything given to a member before: distributions (Breeder Seeds Distribution to Member) + earlier F&C allocations.
App._fcMemberHistory = function (memberId, excludeId) {
  var rows = [];
  var add = function (r, date) {
    var qty = Number(r.qty !== undefined ? r.qty : r.allocQty) || 0;
    rows.push({ finYear: r.finYear, season: r.season, seedType: r.seedType, crop: r.crop, variety: r.variety, qty: qty, unit: r.unit || 'Quintal', date: date || '' });
  };
  (App.state.distributionRecords || []).forEach(function (r) { if (r.memberId === memberId) add(r, r.date); });
  (App.state.fcSeedStock || []).forEach(function (r) { if (r.memberId === memberId && r.id !== excludeId) add(r, r.allocDate); });
  rows.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  return rows;
};
App._fcMemberHistoryHtml = function (memberId, excludeId) {
  if (!memberId) return '';
  var rows = App._fcMemberHistory(memberId, excludeId);
  var m = (App.state.members || []).filter(function (x) { return x.id === memberId; })[0];
  var title = '<div style="font-weight:600;color:#2E7D32;margin-bottom:8px;font-size:.88rem;"><span class="material-icons" style="font-size:18px;vertical-align:middle;margin-right:4px;">history</span>Seed given earlier to ' + (m ? m.name : memberId) + '</div>';
  if (!rows.length) return '<div style="background:#F1F8E9;border:1px solid #C5E1A5;border-radius:8px;padding:12px 14px;">' + title + '<div style="color:#757575;font-size:.85rem;">No seed has been given to this member earlier.</div></div>';
  var fmt = function (n) { return String(Math.round(n * 10) / 10); };
  var body = rows.map(function (r) {
    return '<tr><td>' + r.finYear + '</td><td>' + r.season + '</td><td>' + r.seedType + '</td><td>' + r.crop + '</td><td>' + r.variety + '</td>'
      + '<td style="font-weight:600;">' + fmt(r.qty) + ' ' + r.unit + '</td></tr>';
  }).join('');
  return '<div style="background:#F1F8E9;border:1px solid #C5E1A5;border-radius:8px;padding:12px 14px;">' + title
    + '<div class="table-wrap"><table><thead><tr><th>Proc. Year</th><th>Season</th><th>Seed Type</th><th>Crop</th><th>Variety</th><th>Quantity</th></tr></thead><tbody>' + body + '</tbody></table></div></div>';
};
// Member picked / changed → show that member's earlier seed in the panel under the member fields.
// Crops of the breeder seed given to a member (Breeder Seeds Distribution to Member).
App._fcBreederCrops = function (memberId) {
  var out = [];
  if (!memberId) return out;
  (App.state.distributionRecords || []).forEach(function (r) {
    if (r.memberId === memberId && (!r.seedType || r.seedType === 'Breeder') && r.crop && out.indexOf(r.crop) < 0) out.push(r.crop);
  });
  return out;
};
App._fcCropOptions = function (memberId, sel) {
  var crops = App._fcBreederCrops(memberId);
  if (sel && crops.indexOf(sel) < 0) crops.unshift(sel);   // keep a saved record's crop when editing
  var ph = !memberId ? 'Select Member first' : crops.length ? 'Select...' : 'No breeder seed given to this member';
  return '<option value="">' + ph + '</option>' + crops.map(function (c) { return '<option value="' + c + '"' + (c === sel ? ' selected' : '') + '>' + c + '</option>'; }).join('');
};
App.onFCMemberChange = function () {
  // Crop list = crops of the breeder seed given to this member; keep the chosen crop if it is still in the list.
  var mem = document.getElementById('fc-member'), crop = document.getElementById('fc-crop');
  if (crop) {
    var memberId = mem ? mem.value : '', cur = crop.value;
    if (App._fcBreederCrops(memberId).indexOf(cur) < 0) cur = '';
    crop.innerHTML = App._fcCropOptions(memberId, cur);
    crop.value = cur;
  }
  App.onFCCropChange();   // variety list = breeder varieties given to this member for the crop
};

// Breeder seed varieties given to a member for a crop (Breeder Seeds Distribution to Member), one entry per variety with the total quantity.
App._fcBreederVarieties = function (memberId, crop) {
  if (!memberId || !crop) return [];
  var key = App._cropKey(crop), map = {}, out = [];
  (App.state.distributionRecords || []).forEach(function (r) {
    if (r.memberId !== memberId || (r.seedType && r.seedType !== 'Breeder') || App._cropKey(r.crop) !== key) return;
    var unit = r.unit === 'Kg' ? 'Kg' : 'Quintal';
    var k = r.variety + '|' + unit;
    if (!map[k]) { map[k] = { variety: r.variety, qty: 0, unit: unit, given: [] }; out.push(map[k]); }
    map[k].qty = Math.round((map[k].qty + (Number(r.qty) || 0)) * 100) / 100;
    map[k].given.push(r.season + ' ' + r.finYear);
  });
  return out;
};
App._fcBreederNames = function (memberId, crop) {
  var names = [];
  App._fcBreederVarieties(memberId, crop).forEach(function (b) { if (names.indexOf(b.variety) < 0) names.push(b.variety); });
  return names;
};
App._fcVarietyPlaceholder = function (memberId, crop) {
  return !memberId ? 'Select Member first' : !crop ? 'Select Crop first' : 'No breeder seed of this crop given to this member';
};
// Line under the Variety field: which breeder varieties of this crop the member received.
App._fcBreederInfoHtml = function (memberId, crop) {
  if (!memberId || !crop) return '';
  var list = App._fcBreederVarieties(memberId, crop);
  var m = (App.state.members || []).filter(function (x) { return x.id === memberId; })[0];
  var who = m ? m.name : memberId;
  if (!list.length) return '<div style="font-size:.76rem;color:#E65100;margin-top:4px;">No breeder seed of ' + crop + ' has been given to ' + who + '.</div>';
  return '';
};
// Selected varieties -> breeder quantity allotted to the member for each (shown in "Breeder Seed Qty Allotted").
App._fcSelectedVarieties = function () {
  var el = document.getElementById('fc-variety');
  if (el && el.tagName === 'SELECT') return el.value ? [el.value] : [];
  return App.msValues('fc-variety');
};
App._fcBreederQtyHtml = function (memberId, crop, selected) {
  var list = App._fcBreederVarieties(memberId, crop).filter(function (b) { return selected.indexOf(b.variety) > -1; });
  if (!selected.length) return '<span style="color:#9E9E9E;font-weight:400;">Select a variety</span>';
  if (!list.length) return '<span style="color:#9E9E9E;font-weight:400;">No breeder seed allotted</span>';
  return list.map(function (b) { return '<div>' + b.variety + ': <b>' + b.qty + ' ' + b.unit + '</b></div>'; }).join('');
};
App._fcRefreshBreederQty = function () {
  var box = document.getElementById('fc-breeder-qty'); if (!box) return;
  var g = function (id) { var e = document.getElementById(id); return e ? e.value : ''; };
  box.innerHTML = App._fcBreederQtyHtml(g('fc-member'), g('fc-crop'), App._fcSelectedVarieties());
};

App.onFCCropChange = function () {
  var crop = document.getElementById('fc-crop') ? document.getElementById('fc-crop').value : '';
  var memEl = document.getElementById('fc-member'), memberId = memEl ? memEl.value : '';
  var names = App._fcBreederNames(memberId, crop);
  var info = document.getElementById('fc-breeder-info');
  if (info) info.innerHTML = App._fcBreederInfoHtml(memberId, crop);
  var el = document.getElementById('fc-variety');
  if (el && el.tagName === 'SELECT') {
    var cur = el.value;
    el.innerHTML = '<option value="">' + (names.length ? 'Select Variety' : App._fcVarietyPlaceholder(memberId, crop)) + '</option>'
      + names.map(function (o) { return '<option value="' + o + '"' + (o === cur ? ' selected' : '') + '>' + o + '</option>'; }).join('');
    App._fcRefreshBreederQty();
    return;
  }
  App.msRender('fc-variety', names, !names.length, App._fcVarietyPlaceholder(memberId, crop), App._fcVarietiesChanged);
  App._msRefresh('fc-variety');
  App._fcVarietiesChanged();
};
// A variety was picked: clear the "Variety is required" error.
App._fcVarietiesChanged = function () {
  var err = document.getElementById('smerr-fc-variety');
  if (err) err.style.display = 'none';
  App._fcRefreshBreederQty();
};

App.smRenderFCList = function () {
  var f = this.state.fcFilter;
  var all = this.state.fcSeedStock;
  var q = (f.search || '').toLowerCase();
  var rows = all.filter(function (r) {
    return (!f.season || r.season === f.season)
      && (!f.seedType || r.seedType === f.seedType)
      && (!q || (r.memberName + ' ' + r.crop + ' ' + r.variety).toLowerCase().indexOf(q) > -1);
  });
  var opt = function (list, sel) { return list.map(function (s) { return '<option' + (sel === s ? ' selected' : '') + '>' + s + '</option>'; }).join(''); };

  var html = '<div class="page-header" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">'
    + '<div><h1>Foundation &amp; Certified Seed Management</h1>'
    + '<p>Allocate foundation and certified seed to members and track the produce procured</p></div>'
    + '<div style="display:flex;gap:10px;flex-wrap:wrap;">'
    + '<button class="btn btn-info" onclick="App.navigate(\'soc-fc-sathi\')"><span class="material-icons">cloud_sync</span> SATHI Portal Data</button>'
    + '<button class="btn btn-primary" onclick="App.navigate(\'soc-fc-add\')"><span class="material-icons">add</span> New Foundation and Certified Seed Entry</button>'
    + '</div></div>';

  /* Filter bar */
  html += '<div class="search-bar" style="margin-bottom:16px;">'
    + '<div class="search-field"><label>Search</label>'
    + '<input class="form-control" placeholder="Member, Crop, Variety..." value="' + (f.search || '') + '" oninput="App.state.fcFilter.search=this.value;App.render()"/></div>'
    + '<div class="search-field"><label>Season</label>'
    + '<select class="form-control" onchange="App.state.fcFilter.season=this.value;App.render()"><option value="">All Seasons</option>' + opt(App._fcSeasons, f.season) + '</select></div>'
    + '<div class="search-field"><label>Seed Type</label>'
    + '<select class="form-control" onchange="App.state.fcFilter.seedType=this.value;App.render()"><option value="">All</option>' + opt(App._fcSeedTypes, f.seedType) + '</select></div>'
    + '<div class="search-field" style="align-self:flex-end;">'
    + '<button class="btn btn-gray btn-sm" onclick="App.state.fcFilter={season:\'\',seedType:\'\',search:\'\'};App.render()"><span class="material-icons">clear</span> Reset</button></div>'
    + '</div>';

  /* Table */
  html += '<div class="card"><div class="card-header">'
    + '<h3>Entries <span style="color:#757575;font-weight:400;font-size:.85rem;">(' + rows.length + ' records)</span></h3></div>'
    + '<div class="card-body" style="padding:0;"><div class="table-wrap"><table>'
    + '<thead><tr><th>Member Name</th><th>Seed Type</th><th>Proc. Year</th><th>Season</th><th>Crop</th><th>Variety</th>'
    + '<th>Allocated Date</th><th>Procurement Date</th><th>Allocated Qty</th><th>Produce Qty</th><th>Status</th><th>Actions</th></tr></thead><tbody>';

  if (rows.length === 0) {
    html += '<tr><td colspan="12" style="text-align:center;padding:40px;color:#9E9E9E;">No records found.</td></tr>';
  } else {
    rows.forEach(function (r) {
      var act = r.activeStatus || 'Active';
      html += '<tr>'
        + '<td><div style="font-weight:500;">' + r.memberName + '</div><div style="font-size:.72rem;color:#9E9E9E;">' + r.memberId + '</div></td>'
        + '<td><span class="badge ' + (r.seedType === 'Foundation' ? 'badge-info' : 'badge-success') + '">' + r.seedType + '</span></td>'
        + '<td>' + (r.finYear || '—') + '</td>'
        + '<td>' + r.season + '</td>'
        + '<td>' + r.crop + '</td>'
        + '<td>' + r.variety + '</td>'
        + '<td style="font-size:.82rem;">' + (r.allocDate || '—') + '</td>'
        + '<td style="font-size:.82rem;">' + (r.procDate || '—') + '</td>'
        + '<td style="font-weight:600;color:#1565C0;">' + App._fcQtyText(r.allocQty, r.unit) + '</td>'
        + '<td style="font-weight:600;color:#2E7D32;">' + App._fcQtyText(r.produceQty, r.unit) + '</td>'
        + '<td><span class="badge ' + (act === 'Active' ? 'badge-success' : 'badge-danger') + '">' + act + '</span></td>'
        + '<td><div class="action-btns">'
        + '<button class="btn btn-info btn-sm" title="View" onclick="App.state.fcSelId=\'' + r.id + '\';App.navigate(\'soc-fc-view\')"><span class="material-icons" style="font-size:14px;">visibility</span></button>'
        + '<button class="btn btn-warning btn-sm" title="Edit" onclick="App.state.fcSelId=\'' + r.id + '\';App.navigate(\'soc-fc-edit\')"><span class="material-icons" style="font-size:14px;">edit</span></button>'
        + '<button class="btn ' + (act === 'Active' ? 'btn-danger' : 'btn-success') + ' btn-sm" onclick="App.smFCToggleActive(\'' + r.id + '\')">' + (act === 'Active' ? 'Deactivate' : 'Activate') + '</button>'
        + '</div></td></tr>';
    });
  }
  html += '</tbody></table></div></div></div>';
  return html;
};

// ══════════════════════════════════════════════
// 12. FOUNDATION & CERTIFIED SEED — ADD / EDIT FORM
// ══════════════════════════════════════════════
App.smRenderFCForm = function (mode) {
  var isEdit = mode === 'edit';
  var rec = isEdit ? this.state.fcSeedStock.find(function (r) { return r.id === App.state.fcSelId; }) : null;
  if (isEdit && !rec) return '<div class="page-header"><h1>Not Found</h1></div>';
  var v = function (f, def) { return rec ? (rec[f] !== undefined && rec[f] !== null ? String(rec[f]) : '') : (def || ''); };
  var today = new Date().toISOString().slice(0, 10);
  var finYear = (rec && rec.finYear) || App._lineFinYear();   // auto-filled, read-only

  // Member dropdown (value = member id). Keep the record's member selectable even if now inactive.
  var members = (this.state.members || []).filter(function (m) { return m.status === 'Active'; }).map(function (m) { return { id: m.id, name: m.name }; });
  if (rec && !members.some(function (m) { return m.id === rec.memberId; })) members.unshift({ id: rec.memberId, name: rec.memberName });
  var memberField = '<div class="form-group"><label>Member Name <span style="color:#F44336">*</span></label>'
    + '<select id="fc-member" class="form-control" onchange="App.onFCMemberChange()"><option value="">Select Member</option>'
    + members.map(function (m) { return '<option value="' + m.id + '"' + (v('memberId') === m.id ? ' selected' : '') + '>' + m.name + ' (' + m.id + ')</option>'; }).join('')
    + '</select><div id="smerr-fc-member" style="display:none;color:#C62828;font-size:.78rem;margin-top:4px;"></div></div>';

  // Variety: single select when editing one record, crop-wise multi-select when adding (one record per variety).
  // Options = breeder varieties given to the selected member for the selected crop.
  var bNames = App._fcBreederNames(v('memberId'), v('crop'));
  if (isEdit && v('variety') && bNames.indexOf(v('variety')) < 0) bNames.unshift(v('variety'));
  var varietyField = '<div class="form-group"><label>Variety (Breeder Seed Given) <span style="color:#F44336">*</span></label>'
    + (isEdit
      ? '<select id="fc-variety" class="form-control" onchange="App._fcVarietiesChanged()"><option value="">' + (bNames.length ? 'Select Variety' : App._fcVarietyPlaceholder(v('memberId'), v('crop'))) + '</option>'
      + bNames.map(function (o) { return '<option value="' + o + '"' + (v('variety') === o ? ' selected' : '') + '>' + o + '</option>'; }).join('')
      + '</select>'
      : App.msRender('fc-variety', bNames, !bNames.length, App._fcVarietyPlaceholder(v('memberId'), v('crop')), App._fcVarietiesChanged)
      + App.msHint('Only breeder varieties given to this member for the selected crop are listed. One record is created per variety.'))
    + '<div id="fc-breeder-info">' + App._fcBreederInfoHtml(v('memberId'), v('crop')) + '</div>'
    + '<div id="smerr-fc-variety" style="display:none;color:#C62828;font-size:.78rem;margin-top:4px;"></div></div>';

  // Crop: only the crops of the breeder seed given to the selected member.
  var cropField = '<div class="form-group"><label>Crop <span style="color:#F44336">*</span></label>'
    + '<select id="fc-crop" class="form-control" onchange="App.onFCCropChange()">' + App._fcCropOptions(v('memberId'), v('crop')) + '</select>'
    + '<div id="smerr-fc-crop" style="display:none;color:#C62828;font-size:.78rem;margin-top:4px;"></div></div>';

  return '<div class="page-header"><h1>' + (isEdit ? 'Edit' : 'New') + ' Foundation and Certified Seed Entry</h1>'
    + '<p>' + (isEdit ? 'Update the seed entry and produce details.' : 'Record foundation or certified seed given to a member and the produce procured.') + '</p></div>'
    + '<div class="card"><div class="card-body">'

    /* Section 1 */
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">category</span> Member &amp; Seed Details</div>'
    + '<div class="form-grid">'
    + memberField
    + App._smFld('Seed Type', 'fc-seedtype', 'select', App._fcSeedTypes, v('seedType'), true)
    + '<div class="form-group"><label>Procurement Year</label>'
    + '<input type="text" id="fc-finyear" class="form-control" value="' + finYear + '" readonly style="background:#f5f5f5;color:#2E7D32;font-weight:600;"/></div>'
    + App._smFld('Season', 'fc-season', 'select', App._fcSeasons, v('season'), true)
    + cropField
    + varietyField
    + '<div class="form-group"><label>Breeder Seed Qty Allotted</label>'
    + '<div id="fc-breeder-qty" class="form-control" style="background:#f5f5f5;color:#1B5E20;font-weight:600;height:auto;min-height:38px;">'
    + App._fcBreederQtyHtml(v('memberId'), v('crop'), isEdit ? (v('variety') ? [v('variety')] : []) : App.msValues('fc-variety')) + '</div>'
    + '<div style="font-size:.72rem;color:#757575;margin-top:4px;">Breeder seed given to this member for the selected variety.</div></div>'
    + '</div></div>'

    /* Section 2 */
    + '<div class="form-section"><div class="form-section-title"><span class="material-icons">scale</span> Dates &amp; Quantity</div>'
    + '<div class="form-grid">'
    + App._smFld('Allocated Date', 'fc-allocdate', 'date', null, v('allocDate', today), true)
    + App._smFld('Procurement Date', 'fc-procdate', 'date', null, v('procDate'), false)
    + App._smFld('Unit (for Produce Quantity)', 'fc-unit', 'select', App._fcUnits(), v('unit', 'Quintal'), true)
    + App._smFld('Produce Quantity', 'fc-prodqty', 'number', null, v('produceQty'), false, 'e.g. 18')
    + '</div>'
    + '<div style="font-size:.75rem;color:#757575;margin-top:6px;">Procurement Date and Produce Quantity can be left blank until the produce is procured.</div></div>'

    /* Actions */
    + '<div class="form-actions">'
    + '<button class="btn btn-gray" onclick="App.msReset(\'fc-variety\');App.navigate(\'soc-fc-list\')"><span class="material-icons">close</span> Cancel</button>'
    + '<button class="btn btn-primary" onclick="App.smFCSave(\'' + mode + '\')"><span class="material-icons">' + (isEdit ? 'update' : 'check_circle') + '</span> ' + (isEdit ? 'Update Entry' : 'Save Entry') + '</button>'
    + '</div>'
    + '</div></div>';
};

// ══════════════════════════════════════════════
// 13. FOUNDATION & CERTIFIED SEED — VIEW
// ══════════════════════════════════════════════
App.smRenderFCView = function () {
  var r = this.state.fcSeedStock.find(function (x) { return x.id === App.state.fcSelId; });
  if (!r) return '<div class="page-header"><h1>Not Found</h1><p>The record could not be found.</p></div>';
  var row = function (l, val) { return '<div class="invoice-row"><span class="label">' + l + '</span><span class="value">' + (val || '—') + '</span></div>'; };
  return '<div class="page-header"><h1>Foundation &amp; Certified Seed Details</h1></div>'
    + '<div class="card" style="max-width:700px;">'
    + '<div class="card-body">'
    + row('Member Name', r.memberName + ' (' + r.memberId + ')')
    + row('Seed Type', r.seedType)
    + row('Procurement Year', r.finYear)
    + row('Season', r.season)
    + row('Crop', r.crop)
    + row('Variety', r.variety)
    + row('Allocated Date', r.allocDate)
    + row('Procurement Date', r.procDate)
    + row('Unit (for Allocated & Produce Quantity)', r.unit)
    + row('Allocated Quantity', r.allocQty)
    + row('Produce Quantity', r.produceQty == null ? '' : String(r.produceQty))
    + '</div>'
    + '<div class="card-header" style="border-top:1px solid #E0E0E0;border-bottom:none;justify-content:flex-end;">'
    + '<div style="display:flex;gap:8px;">'
    + '<button class="btn btn-gray" onclick="App.navigate(\'soc-fc-list\')"><span class="material-icons">arrow_back</span> Back</button>'
    + '<button class="btn btn-warning" onclick="App.state.fcSelId=\'' + r.id + '\';App.navigate(\'soc-fc-edit\')"><span class="material-icons">edit</span> Edit</button>'
    + '</div></div></div>';
};

// ══════════════════════════════════════════════
// 14. FOUNDATION & CERTIFIED SEED — SAVE / ACTIVATE
// ══════════════════════════════════════════════
App.smFCSave = function (mode) {
  var isEdit = mode === 'edit';
  App._smClearErr(['fc-member', 'fc-seedtype', 'fc-season', 'fc-crop', 'fc-variety', 'fc-allocdate', 'fc-procdate', 'fc-unit', 'fc-prodqty']);

  var memberId = App._smGet('fc-member');
  var seedType = App._smGet('fc-seedtype');
  var finYear = App._smGet('fc-finyear') || App._lineFinYear();
  var season = App._smGet('fc-season');
  var crop = App._smGet('fc-crop');
  // Add: one or more varieties from the multi-select. Edit: the record's single variety.
  var varieties = isEdit ? [App._smGet('fc-variety')].filter(Boolean) : App.msValues('fc-variety');
  var allocDate = App._smGet('fc-allocdate');
  var procDate = App._smGet('fc-procdate');
  var unit = App._smGet('fc-unit');
  // Allocated quantity is not entered: it is the breeder seed given to the member for the variety, in the chosen unit.
  var allocFor = function (variety) {
    var q = null;
    App._fcBreederVarieties(memberId, crop).forEach(function (b) {
      if (b.variety !== variety) return;
      var inUnit = b.unit === unit ? b.qty : (unit === 'Kg' ? b.qty * 100 : b.qty / 100);
      q = Math.round(((q || 0) + inUnit) * 1000) / 1000;
    });
    return q;
  };
  var prodRaw = App._smGet('fc-prodqty');
  var produceQty = prodRaw === '' ? null : parseFloat(prodRaw);

  var existing = isEdit ? App.state.fcSeedStock.find(function (r) { return r.id === App.state.fcSelId; }) : null;
  var member = (App.state.members || []).find(function (m) { return m.id === memberId; });
  var memberName = member ? member.name : (existing && existing.memberId === memberId ? existing.memberName : '');

  var ok = true;
  if (!memberId || !memberName) { App._smErr('fc-member', 'Member is required.'); ok = false; }
  if (!seedType) { App._smErr('fc-seedtype', 'Seed type is required.'); ok = false; }
  if (!season) { App._smErr('fc-season', 'Season is required.'); ok = false; }
  if (!crop) { App._smErr('fc-crop', 'Crop is required.'); ok = false; }
  if (!varieties.length) { App._smErr('fc-variety', 'Variety is required.'); ok = false; }
  if (!allocDate) { App._smErr('fc-allocdate', 'Allocated date is required.'); ok = false; }
  if (!unit) { App._smErr('fc-unit', 'Unit is required.'); ok = false; }
  if (produceQty !== null && (isNaN(produceQty) || produceQty < 0)) { App._smErr('fc-prodqty', 'Produce quantity must be 0 or more.'); ok = false; }
  if (procDate && allocDate && procDate < allocDate) { App._smErr('fc-procdate', 'Procurement date cannot be before the allocated date.'); ok = false; }
  if (!ok) return;

  var now = new Date().toISOString().slice(0, 10);
  var by = (App.state.currentUser && App.state.currentUser.name) || 'Society Head';
  var list = App.state.fcSeedStock;
  if (isEdit) {
    if (!existing) return;
    Object.assign(existing, {
      memberId: memberId, memberName: memberName, seedType: seedType, finYear: finYear, season: season, crop: crop, variety: varieties[0],
      allocDate: allocDate, procDate: procDate, unit: unit, produceQty: produceQty, updatedAt: now,
      // keep the saved quantity (converted to the unit) when no breeder record exists for an older entry
      allocQty: allocFor(varieties[0]) != null ? allocFor(varieties[0]) : (existing.unit === unit || existing.allocQty == null ? existing.allocQty : (unit === 'Kg' ? existing.allocQty * 100 : existing.allocQty / 100))
    });
    App._smToast('Entry updated successfully!');
  } else {
    // One record per selected variety; every other detail is shared.
    varieties.forEach(function (variety) {
      list.unshift({
        id: App._smNextId(list, 'FCS-'), memberId: memberId, memberName: memberName, seedType: seedType, finYear: finYear, season: season,
        crop: crop, variety: variety, allocDate: allocDate, procDate: procDate, unit: unit, allocQty: allocFor(variety), produceQty: produceQty,
        activeStatus: 'Active', createdBy: by, createdAt: now, updatedAt: now
      });
    });
    App._smToast(varieties.length > 1 ? varieties.length + ' entries created successfully!' : 'Entry created successfully!');
  }
  App.msReset('fc-variety');
  App.state.fcSelId = null;
  App.navigate('soc-fc-list');
};

App.smFCToggleActive = function (id) {
  var r = (App.state.fcSeedStock || []).find(function (x) { return x.id === id; });
  if (!r) return;
  r.activeStatus = (r.activeStatus || 'Active') === 'Active' ? 'Inactive' : 'Active';
  App._smToast('Record marked ' + r.activeStatus + '.');
  App.render();
};

// ════════════════════════════════════════════════════════════
// MODULE — SEED BUYING / SELLING LINE MANAGEMENT (Admin)
// A "line" is an open window during which the portal buys seed from
// or sells seed to societies for a given seed type / season / crop / variety.
// ════════════════════════════════════════════════════════════
(function () {
  // ── State ──
  App.state.seedLines = [
    { id: 'LINE-001', lineType: 'Buying', seedType: 'Breeder', finYear: '2024-2025', season: 'Kharif', crop: 'Soybean', variety: 'JS-335', startDate: '2024-06-01', endDate: '2024-07-31' },
    { id: 'LINE-002', lineType: 'Buying/Selling', seedType: 'Certified', finYear: '2024-2025', season: 'Rabi', crop: 'Wheat', variety: 'GW-322', startDate: '2024-10-01', endDate: '2024-11-30' },
    { id: 'LINE-003', lineType: 'Buying/Selling', seedType: 'Foundation', finYear: '2024-2025', season: 'Rabi', crop: 'Gram', variety: 'JG-315', startDate: '2024-10-15', endDate: '2024-12-15' },
  ];
  App.state.showSeedLineForm = false;

  // ── Current Indian financial year (Apr–Mar), e.g. "2024-2025". ──
  App._lineFinYear = function () {
    var now = new Date();
    var y = now.getFullYear();
    var startY = now.getMonth() >= 3 ? y : y - 1;
    return startY + '-' + (startY + 1);
  };

  // ── A line's status, derived from today's date vs its window. ──
  App._lineStatus = function (line) {
    var today = new Date().toISOString().split('T')[0];
    if (line.endDate && today > line.endDate) return 'Closed';
    if (line.startDate && today < line.startDate) return 'Scheduled';
    return 'Open';
  };
  App._lineStatusBadge = function (s) {
    var c = s === 'Open' ? 'badge-success' : s === 'Scheduled' ? 'badge-info' : 'badge-gray';
    return '<span class="badge ' + c + '">' + s + '</span>';
  };

  // ── Dropdown option helpers (reuse stock-management option builders where present). ──
  App._lineCropOpts = function (sel) {
    if (App._smCropNameOpts) return App._smCropNameOpts(sel);
    var names = ['Paddy', 'Wheat', 'Soybean', 'Gram', 'Mustard', 'Maize'];
    return names.map(function (n) { return '<option value="' + n + '"' + (n === sel ? ' selected' : '') + '>' + n + '</option>'; }).join('');
  };
  // Line Type drives Seed Type:
  //   Buying             -> Breeder Seed
  //   Buying/Selling     -> Breeder, Foundation, Certified and Hybrid
  App._lineTypeList = [
    { value: 'Buying', label: 'Buying (Breeder Seed)', seedTypes: ['Breeder'] },
    { value: 'Buying/Selling', label: 'Buying/Selling (Foundation and Certified)', seedTypes: ['Breeder', 'Foundation', 'Certified', 'Hybrid'] }
  ];
  App._lineSeedTypesFor = function (lineType) {
    var lt = App._lineTypeList.filter(function (x) { return x.value === lineType; })[0];
    return lt ? lt.seedTypes : [];
  };
  App._lineTypeOpts = function (sel) {
    return App._lineTypeList.map(function (x) {
      return '<option value="' + x.value + '"' + (x.value === sel ? ' selected' : '') + '>' + x.label + '</option>';
    }).join('');
  };
  App._lineSeedTypeOpts = function (lineType, sel) {
    return App._lineSeedTypesFor(lineType).map(function (s) {
      return '<option' + (s === sel ? ' selected' : '') + '>' + s + '</option>';
    }).join('');
  };
  // Line Type changed → rebuild the Seed Type options (keeps the current choice when still allowed).
  App.onLineTypeChange = function () {
    var lt = document.getElementById('sl-type'), st = document.getElementById('sl-seedtype');
    if (!st || !lt) return;
    st.innerHTML = App._lineSeedTypeOpts(lt.value, st.value);
  };
  // Crop names available for the line form's crop multi-select.
  App._lineCropNames = function () {
    var out = [], re = />([^<]+)<\/option>/g, m, html = App._lineCropOpts('');
    while ((m = re.exec(html))) out.push(m[1]);
    return out;
  };
  // Crop multi-select for the line form.
  App._lineCropMs = function () {
    return App.msRender('sl-crop', App._lineCropNames(), false, '', function () { App.onLineCropChange(); }, 'Crop');
  };
  // Variety multi-select for the line form: varieties of ALL selected crops.
  App._lineVarietyMs = function (crops) {
    var opts = [];
    (crops || []).forEach(function (c) {
      App.varietiesForCrop(c).forEach(function (v) { if (opts.indexOf(v) === -1) opts.push(v); });
    });
    return App.msRender('sl-variety', opts, !(crops && crops.length), 'Select Crop first');
  };
  // Crop selection changed → rebuild the variety list in place (stale selections are dropped).
  App.onLineCropChange = function () {
    App._lineVarietyMs(App.msValues('sl-crop'));
    App._msRefresh('sl-variety');
  };

  // ── Open / close the form ──
  App.openSeedLineForm = function () {
    this.state.seedLineEditId = null;
    this.msReset('sl-crop'); this.msReset('sl-variety');
    this.state.showSeedLineForm = true; this.render();
  };
  App.closeSeedLineForm = function () { this.msReset('sl-crop'); this.msReset('sl-variety'); this.state.seedLineEditId = null; this.state.showSeedLineForm = false; this.render(); };
  // Crops / varieties of a line as arrays (older lines only have the comma-joined text).
  App._lineList = function (arr, text) { return (arr && arr.length) ? arr.slice() : String(text || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean); };
  // Edit: open the form pre-filled with the line.
  App.openSeedLineEdit = function (id) {
    var l = this.state.seedLines.find(function (x) { return x.id === id; });
    if (!l) return;
    this.state.seedLineEditId = id;
    this.state.seedLineViewId = null;
    this.msReset('sl-crop'); this.msReset('sl-variety');
    this.msSetValues('sl-crop', App._lineList(l.crops, l.crop));
    this.msSetValues('sl-variety', App._lineList(l.varieties, l.variety));
    this.state.showSeedLineForm = true; this.render();
  };
  // View: read-only popup.
  App.openSeedLineView = function (id) { this.state.seedLineViewId = id; this.render(); };
  App.closeSeedLineView = function () { this.state.seedLineViewId = null; this.render(); };
  App.renderSeedLineView = function () {
    var l = this.state.seedLines.find(function (x) { return x.id === App.state.seedLineViewId; });
    if (!l) return '';
    var row = function (k, v) { return '<div class="invoice-row"><span class="label">' + k + '</span><span class="value">' + v + '</span></div>'; };
    return '<div class="modal-overlay" onclick="if(event.target===this)App.closeSeedLineView()"><div class="modal-box" style="max-width:520px;">'
      + '<div class="modal-header"><h3>Trade Line Details</h3><button class="modal-close" onclick="App.closeSeedLineView()">\u2715</button></div>'
      + '<div class="modal-body">'
      + row('Line Type', l.lineType)
      + row('Seed Type', l.seedType)
      + row('Procurement Year', l.finYear)
      + row('Season', l.season)
      + row('Crop', l.crop)
      + row('Variety', l.variety)
      + row('Line Start Date', l.startDate)
      + row('Line End Date', l.endDate)
      + '</div>'
      + '<div style="display:flex;justify-content:flex-end;gap:8px;padding:12px 20px;">'
      + '<button class="btn btn-warning" onclick="App.openSeedLineEdit(\'' + l.id + '\')"><span class="material-icons">edit</span> Edit</button>'
      + '<button class="btn btn-gray" onclick="App.closeSeedLineView()">Close</button></div>'
      + '</div></div>';
  };

  // ── Save a new line from the form ──
  App.saveSeedLine = function () {
    var g = function (id) { var el = document.getElementById(id); return el ? (el.value || '').trim() : ''; };
    var lineType = g('sl-type');
    var seedType = g('sl-seedtype');
    var editing = this.state.seedLineEditId ? this.state.seedLines.find(function (x) { return x.id === App.state.seedLineEditId; }) : null;
    var finYear = g('sl-finyear') || this._lineFinYear();
    var season = g('sl-season');
    // One line can cover several crops and several varieties.
    if (App._lineSeedTypesFor(lineType).indexOf(seedType) === -1) { this.showToast(lineType === 'Buying' ? 'Buying line is only for Breeder Seed' : 'Invalid Seed Type for this Line Type'); return; }
    var crops = this.msValues('sl-crop');
    var crop = crops.join(', ');
    var varieties = this.msValues('sl-variety');
    var variety = varieties.join(', ');
    var startDate = g('sl-start');
    var endDate = g('sl-end');
    if (!crops.length || !varieties.length) { this.showToast('Please select at least one crop and one variety'); return; }
    if (!startDate || !endDate) { this.showToast('Please set line start and end dates'); return; }
    if (endDate < startDate) { this.showToast('End date cannot be before start date'); return; }
    var data = { lineType: lineType, seedType: seedType, finYear: finYear, season: season, crop: crop, crops: crops, variety: variety, varieties: varieties, startDate: startDate, endDate: endDate };
    var msg;
    if (editing) {
      Object.keys(data).forEach(function (k) { editing[k] = data[k]; });
      msg = 'Line ' + editing.id + ' updated.';
    } else {
      var nums = this.state.seedLines.map(function (x) { return parseInt(String(x.id).replace(/\D/g, ''), 10) || 0; });
      var id = 'LINE-' + String((nums.length ? Math.max.apply(null, nums) : 0) + 1).padStart(3, '0');
      data.id = id;
      this.state.seedLines.unshift(data);
      msg = 'Seed ' + lineType.toLowerCase() + ' line ' + id + ' created.';
    }
    this.msReset('sl-crop');
    this.msReset('sl-variety');
    this.state.seedLineEditId = null;
    this.state.showSeedLineForm = false;
    this.showToast(msg);
    this.render();
  };

  // ── Page: list or form ──
  App.renderSeedLines = function () {
    if (this.state.showSeedLineForm) return this.renderSeedLineForm();
    var lines = this.state.seedLines;
    var typeBadge = function (t) { return '<span class="badge ' + (t === 'Buying' ? 'badge-info' : 'badge-purple') + '">' + t + '</span>'; };
    var rows = lines.map(function (l) {
      var st = App._lineStatus(l);
      return '<tr>'
        + '<td>' + typeBadge(l.lineType) + '</td>'
        + '<td>' + l.seedType + '</td>'
        + '<td>' + l.finYear + '</td>'
        + '<td>' + l.season + '</td>'
        + '<td>' + l.crop + '</td>'
        + '<td>' + l.variety + '</td>'
        + '<td>' + l.startDate + '</td>'
        + '<td>' + l.endDate + '</td>'
        + '<td>' + App._lineStatusBadge(st) + '</td>'
        + '<td><div style="display:flex;gap:6px;">'
        + '<button class="btn btn-outline btn-sm" title="View" onclick="App.openSeedLineView(\'' + l.id + '\')"><span class="material-icons" style="font-size:16px;">visibility</span></button>'
        + '<button class="btn btn-warning btn-sm" title="Edit" onclick="App.openSeedLineEdit(\'' + l.id + '\')"><span class="material-icons" style="font-size:16px;">edit</span></button>'
        + '</div></td>'
        + '</tr>';
    }).join('');
    return [
      '<div class="page-header" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">',
      '<div><h1>Seed Buying/Selling Line Management</h1><p>Open and manage seed buying and selling lines for societies</p></div>',
      '<button class="btn btn-primary" onclick="App.openSeedLineForm()"><span class="material-icons">add</span> New Line</button>',
      '</div>',
      '<div class="card"><div class="card-header"><h3>All Trade Lines</h3></div>',
      '<div class="card-body" style="padding:0;">',
      lines.length === 0
        ? '<div style="padding:48px;text-align:center;color:#9E9E9E;"><span class="material-icons" style="font-size:48px;display:block;margin-bottom:12px;">swap_horiz</span><p>No lines yet.</p></div>'
        : '<div class="table-wrap"><table><thead><tr>'
        + '<th>Type</th><th>Seed Type</th><th>Proc. Year</th><th>Season</th><th>Crop</th><th>Variety</th><th>Start Date</th><th>End Date</th><th>Status</th><th>Actions</th>'
        + '</tr></thead><tbody>' + rows + '</tbody></table></div>',
      '</div></div>',
      this.state.seedLineViewId ? this.renderSeedLineView() : ''
    ].join('');
  };

  // ── Form ──
  App.renderSeedLineForm = function () {
    var e = this.state.seedLineEditId ? this.state.seedLines.find(function (x) { return x.id === App.state.seedLineEditId; }) : null;
    var fy = (e && e.finYear) || this._lineFinYear();
    var today = new Date().toISOString().split('T')[0];
    var lt = e ? e.lineType : 'Buying';
    var seasonOpts = ['Kharif', 'Rabi', 'Summer'].map(function (s) { return '<option' + (e && e.season === s ? ' selected' : '') + '>' + s + '</option>'; }).join('');
    return [
      '<div class="page-header" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">',
      '<div><h1>' + (e ? 'Edit Trade Line' : 'New Trade Line') + '</h1><p>' + (e ? 'Update the seed buying or selling line' : 'Open a new seed buying or selling line') + '</p></div>',
      '<button class="btn btn-gray" onclick="App.closeSeedLineForm()"><span class="material-icons">arrow_back</span> Back to List</button>',
      '</div>',
      '<div class="card" style="max-width:860px;"><div class="card-body">',
      '<div class="form-grid">',

      '<div class="form-group"><label>Line Type <span style="color:#F44336">*</span></label>',
      '<select class="form-control" id="sl-type" onchange="App.onLineTypeChange()">' + App._lineTypeOpts(lt) + '</select></div>',

      '<div class="form-group"><label>Seed Type <span style="color:#F44336">*</span></label>',
      '<select class="form-control" id="sl-seedtype">' + App._lineSeedTypeOpts(lt, e ? e.seedType : '') + '</select></div>',

      '<div class="form-group"><label>Procurement Year</label>',
      '<input type="text" class="form-control" id="sl-finyear" value="' + fy + '" readonly style="background:#f5f5f5;color:#2E7D32;font-weight:600;"/></div>',

      '<div class="form-group"><label>Season <span style="color:#F44336">*</span></label>',
      '<select class="form-control" id="sl-season">' + seasonOpts + '</select></div>',

      '<div class="form-group"><label>Crop <span style="color:#F44336">*</span></label>',
      App._lineCropMs(),
      App.msHint('Select one or more crops for this line.'),
      '</div>',

      '<div class="form-group"><label>Variety <span style="color:#F44336">*</span></label>',
      App._lineVarietyMs(App.msValues('sl-crop')),
      App.msHint('Select one or more varieties for this line.'),
      '</div>',

      '<div class="form-group"><label>Line Start Date <span style="color:#F44336">*</span></label>',
      '<input type="date" class="form-control" id="sl-start" value="' + (e ? e.startDate : today) + '"/></div>',

      '<div class="form-group"><label>Line End Date <span style="color:#F44336">*</span></label>',
      '<input type="date" class="form-control" id="sl-end" value="' + (e ? e.endDate : '') + '"/></div>',

      '</div>',
      '<div style="display:flex;gap:12px;margin-top:20px;">',
      '<button class="btn btn-gray" onclick="App.closeSeedLineForm()">Cancel</button>',
      '<button class="btn btn-primary btn-lg" style="flex:1;" onclick="App.saveSeedLine()"><span class="material-icons">check_circle</span> ' + (e ? 'Update Line' : 'Save Line') + '</button>',
      '</div>',
      '</div></div>'
    ].join('');
  };

  // Always land on the list (not the form) when opening the page.
  var _navPrev = App.navigate.bind(App);
  App.navigate = function (page) {
    if (page === 'admin-seed-lines') { this.state.showSeedLineForm = false; this.state.seedLineEditId = null; this.state.seedLineViewId = null; }
    if (page === 'admin-packaging') { this.state.showPackagingForm = false; this.state.pkEditId = null; this.state.pkViewId = null; }
    return _navPrev(page);
  };
}());


// ════════════════════════════════════════════════════════════
// MODULE — PACKAGING SET (Admin)
// Defines the pack size (unit + quantity) used when packing seed, per
// Procurement Year / Seed Type / Season / Crop / Variety. Picking several
// varieties applies the same unit + quantity to each; one record is saved
// per variety.
// ════════════════════════════════════════════════════════════
(function () {
  // ── State ──
  App.state.packagingSets = [
    { id: 'PKG-001', finYear: '2024-2025', seedType: 'Certified', season: 'Rabi', crop: 'Wheat', variety: 'GW-322', unit: 'Kg', quantity: 40 },
    { id: 'PKG-002', finYear: '2024-2025', seedType: 'Breeder', season: 'Kharif', crop: 'Soybean', variety: 'JS-335', unit: 'Kg', quantity: 25 },
    { id: 'PKG-003', finYear: '2024-2025', seedType: 'Foundation', season: 'Rabi', crop: 'Gram', variety: 'JG-315', unit: 'Kg', quantity: 30 }
  ];
  App.state.showPackagingForm = false;

  // Units follow the project-wide rule: Kg and Quintal only.
  App._pkUnits = function () { return App._seUnits || ['Kg', 'Quintal']; };

  App.openPackagingForm = function () { this.state.pkEditId = null; this.msReset('pk-crop'); this.msReset('pk-variety'); this.state.showPackagingForm = true; this.render(); };
  App.closePackagingForm = function () { this.msReset('pk-crop'); this.msReset('pk-variety'); this.state.pkEditId = null; this.state.showPackagingForm = false; this.render(); };
  // Edit one packaging record (single crop + single variety, like other edit forms).
  App.openPackagingEdit = function (id) {
    if (!this.state.packagingSets.some(function (p) { return p.id === id; })) return;
    this.state.pkEditId = id; this.state.pkViewId = null;
    this.state.showPackagingForm = true; this.render();
  };
  // Edit form: crop changed → refill the single variety select.
  App.onPkEditCropChange = function () {
    var c = document.getElementById('pk-crop-one'), v = document.getElementById('pk-variety-one');
    if (!c || !v) return;
    v.innerHTML = '<option value="">Select Variety</option>' + App.varietiesForCrop(c.value).map(function (n) { return '<option>' + n + '</option>'; }).join('');
  };
  // View: read-only popup.
  App.openPackagingView = function (id) { this.state.pkViewId = id; this.render(); };
  App.closePackagingView = function () { this.state.pkViewId = null; this.render(); };
  App.renderPackagingView = function () {
    var p = this.state.packagingSets.find(function (x) { return x.id === App.state.pkViewId; });
    if (!p) return '';
    var row = function (k, v) { return '<div class="invoice-row"><span class="label">' + k + '</span><span class="value">' + v + '</span></div>'; };
    return '<div class="modal-overlay" onclick="if(event.target===this)App.closePackagingView()"><div class="modal-box" style="max-width:480px;">'
      + '<div class="modal-header"><h3>Packaging Details</h3><button class="modal-close" onclick="App.closePackagingView()">\u2715</button></div>'
      + '<div class="modal-body">'
      + row('Procurement Year', p.finYear) + row('Seed Type', p.seedType) + row('Season', p.season)
      + row('Crop', p.crop) + row('Variety', p.variety) + row('Unit', p.unit) + row('Quantity', p.quantity)
      + '</div>'
      + '<div style="display:flex;justify-content:flex-end;gap:8px;padding:12px 20px;">'
      + '<button class="btn btn-warning" onclick="App.openPackagingEdit(\'' + p.id + '\')"><span class="material-icons">edit</span> Edit</button>'
      + '<button class="btn btn-gray" onclick="App.closePackagingView()">Close</button></div>'
      + '</div></div>';
  };

  // Variety multi-select for the form (crop-wise).
  App._pkCropMs = function () {
    return App.msRender('pk-crop', App._lineCropNames(), false, '', function () { App.onPackagingCropChange(); }, 'Crop');
  };
  // Variety multi-select: varieties of ALL selected crops.
  App._pkVarietyMs = function (crops) {
    var opts = [];
    (crops || []).forEach(function (c) {
      App.varietiesForCrop(c).forEach(function (v) { if (opts.indexOf(v) === -1) opts.push(v); });
    });
    return App.msRender('pk-variety', opts, !(crops && crops.length), 'Select Crop first');
  };
  // Crop changed → rebuild the variety list in place (any stale selection is dropped).
  App.onPackagingCropChange = function () {
    App._pkVarietyMs(App.msValues('pk-crop'));
    App._msRefresh('pk-variety');
  };

  // ── Save: one packaging record per selected variety ──
  App.savePackaging = function () {
    var g = function (id) { var el = document.getElementById(id); return el ? (el.value || '').trim() : ''; };
    var finYear = g('pk-finyear') || this._lineFinYear();
    var seedType = g('pk-seedtype');
    var season = g('pk-season');
    var editRec = this.state.pkEditId ? this.state.packagingSets.find(function (p) { return p.id === App.state.pkEditId; }) : null;
    var crops = editRec ? [g('pk-crop-one')].filter(Boolean) : this.msValues('pk-crop');
    var varieties = editRec ? [g('pk-variety-one')].filter(Boolean) : this.msValues('pk-variety');
    var unit = g('pk-unit');
    var quantity = parseFloat(g('pk-qty'));
    if (!seedType || !season || !crops.length) { this.showToast('Please select seed type, season and crop'); return; }
    if (!varieties.length) { this.showToast('Please select at least one variety'); return; }
    if (!unit) { this.showToast('Please select a unit'); return; }
    if (!quantity || quantity <= 0) { this.showToast('Please enter a valid quantity'); return; }

    // Block exact duplicates (same year/type/season/crop/variety/unit/quantity). Check every variety first.
    var list = this.state.packagingSets;
    // One record per (crop, variety) pair: each selected variety is paired with the selected crop(s) it belongs to.
    var pairs = [];
    if (editRec) pairs.push({ crop: crops[0], variety: varieties[0] });
    else crops.forEach(function (c) {
      var cv = App.varietiesForCrop(c);
      varieties.forEach(function (v) { if (cv.indexOf(v) !== -1) pairs.push({ crop: c, variety: v }); });
    });
    var dups = pairs.filter(function (pr) {
      return list.some(function (p) {
        return p !== editRec && p.finYear === finYear && p.seedType === seedType && p.season === season && p.crop === pr.crop
          && p.variety === pr.variety && p.unit === unit && Number(p.quantity) === quantity;
      });
    }).map(function (pr) { return pr.variety; });
    if (dups.length) {
      this.showToast('Packaging of ' + quantity + ' ' + unit + ' already exists for: ' + dups.join(', '));
      return;
    }

    if (editRec) {
      editRec.seedType = seedType; editRec.season = season; editRec.crop = crops[0]; editRec.variety = varieties[0]; editRec.unit = unit; editRec.quantity = quantity;
      this.state.pkEditId = null;
      this.state.showPackagingForm = false;
      this.showToast('Packaging set updated.');
      this.render();
      return;
    }
    var nextNo = Math.max(0, Math.max.apply(null, list.map(function (p) { return parseInt(String(p.id).replace(/\D/g, ''), 10) || 0; })));
    pairs.forEach(function (pr) {
      nextNo += 1;
      list.unshift({ id: 'PKG-' + String(nextNo).padStart(3, '0'), finYear: finYear, seedType: seedType, season: season, crop: pr.crop, variety: pr.variety, unit: unit, quantity: quantity });
    });
    this.msReset('pk-crop');
    this.msReset('pk-variety');
    this.state.showPackagingForm = false;
    this.showToast(pairs.length > 1 ? 'Packaging set added for ' + pairs.length + ' crop-variety combinations.' : 'Packaging set added.');
    this.render();
  };

  // ── Page: list or form ──
  App.renderPackaging = function () {
    if (this.state.showPackagingForm) return this.renderPackagingForm();
    var rows = this.state.packagingSets.map(function (p) {
      return '<tr>'
        + '<td>' + p.finYear + '</td>'
        + '<td>' + p.seedType + '</td>'
        + '<td>' + p.season + '</td>'
        + '<td>' + p.crop + '</td>'
        + '<td>' + p.variety + '</td>'
        + '<td style="font-weight:700;color:#2E7D32;">' + p.quantity + '</td>'
        + '<td>' + p.unit + '</td>'
        + '<td><div style="display:flex;gap:6px;">'
        + '<button class="btn btn-outline btn-sm" title="View" onclick="App.openPackagingView(\'' + p.id + '\')"><span class="material-icons" style="font-size:16px;">visibility</span></button>'
        + '<button class="btn btn-warning btn-sm" title="Edit" onclick="App.openPackagingEdit(\'' + p.id + '\')"><span class="material-icons" style="font-size:16px;">edit</span></button>'
        + '</div></td>'
        + '</tr>';
    }).join('');
    return [
      '<div class="page-header" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">',
      '<div><h1>Seed Packaging Management</h1><p>Define pack size (unit and quantity) for each seed type, crop and variety</p></div>',
      '<button class="btn btn-primary" onclick="App.openPackagingForm()"><span class="material-icons">add</span> New Packaging</button>',
      '</div>',
      '<div class="card"><div class="card-header"><h3>All Packaging Sets</h3></div>',
      '<div class="card-body" style="padding:0;">',
      this.state.packagingSets.length === 0
        ? '<div style="padding:48px;text-align:center;color:#9E9E9E;"><span class="material-icons" style="font-size:48px;display:block;margin-bottom:12px;">inventory_2</span><p>No packaging sets yet.</p></div>'
        : '<div class="table-wrap"><table><thead><tr>'
        + '<th>Proc. Year</th><th>Seed Type</th><th>Season</th><th>Crop</th><th>Variety</th><th>Quantity</th><th>Unit</th><th>Actions</th>'
        + '</tr></thead><tbody>' + rows + '</tbody></table></div>',
      '</div></div>',
      this.state.pkViewId ? this.renderPackagingView() : ''
    ].join('');
  };

  // ── Form ──
  App.renderPackagingForm = function () {
    var e = this.state.pkEditId ? this.state.packagingSets.find(function (p) { return p.id === App.state.pkEditId; }) : null;
    var fy = (e && e.finYear) || this._lineFinYear();
    var opts = function (list, sel) { return list.map(function (x) { return '<option' + (x === sel ? ' selected' : '') + '>' + x + '</option>'; }).join(''); };
    var unitOpts = opts(App._pkUnits(), e ? e.unit : '');
    var cropField = e
      ? '<select class="form-control" id="pk-crop-one" onchange="App.onPkEditCropChange()"><option value="">Select Crop</option>' + App._lineCropOpts(e.crop) + '</select>'
      : App._pkCropMs() + App.msHint('Select one or more crops.');
    var varietyField = e
      ? '<select class="form-control" id="pk-variety-one"><option value="">Select Variety</option>' + opts(App.varietiesForCrop(e.crop), e.variety) + '</select>'
      : App._pkVarietyMs(App.msValues('pk-crop')) + App.msHint('Select one or more varieties. Same unit and quantity apply to each.');
    return [
      '<div class="page-header" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">',
      '<div><h1>' + (e ? 'Edit Packaging' : 'New Packaging') + '</h1><p>Set the pack size for a seed type, crop and variety</p></div>',
      '<button class="btn btn-gray" onclick="App.closePackagingForm()"><span class="material-icons">arrow_back</span> Back to List</button>',
      '</div>',
      '<div class="card" style="max-width:860px;"><div class="card-body">',
      '<div class="form-grid">',

      '<div class="form-group"><label>Procurement Year</label>',
      '<input type="text" class="form-control" id="pk-finyear" value="' + fy + '" readonly style="background:#f5f5f5;color:#2E7D32;font-weight:600;"/></div>',

      '<div class="form-group"><label>Seed Type <span style="color:#F44336">*</span></label>',
      '<select class="form-control" id="pk-seedtype"><option value="">Select Seed Type</option>' + opts(['Breeder', 'Foundation', 'Certified', 'Hybrid'], e ? e.seedType : '') + '</select></div>',

      '<div class="form-group"><label>Season <span style="color:#F44336">*</span></label>',
      '<select class="form-control" id="pk-season"><option value="">Select Season</option>' + opts(['Kharif', 'Rabi', 'Summer'], e ? e.season : '') + '</select></div>',

      '<div class="form-group"><label>Crop <span style="color:#F44336">*</span></label>',
      cropField,
      '</div>',

      '<div class="form-group"><label>Variety <span style="color:#F44336">*</span></label>',
      varietyField,
      '</div>',

      '<div class="form-group"><label>Unit <span style="color:#F44336">*</span></label>',
      '<select class="form-control" id="pk-unit"><option value="">Select Unit</option>' + unitOpts + '</select></div>',

      '<div class="form-group"><label>Quantity <span style="color:#F44336">*</span></label>',
      '<input type="number" class="form-control" id="pk-qty" min="0.1" step="any" placeholder="e.g. 40" value="' + (e ? e.quantity : '') + '"/>',
      '<div style="font-size:0.72rem;color:#757575;margin-top:4px;">Quantity of seed in one pack, in the selected unit.</div></div>',

      '</div>',
      '<div style="display:flex;gap:12px;margin-top:20px;">',
      '<button class="btn btn-gray" onclick="App.closePackagingForm()">Cancel</button>',
      '<button class="btn btn-primary btn-lg" style="flex:1;" onclick="App.savePackaging()"><span class="material-icons">check_circle</span> ' + (e ? 'Update Packaging' : 'Save Packaging') + '</button>',
      '</div>',
      '</div></div>'
    ].join('');
  };
}());
