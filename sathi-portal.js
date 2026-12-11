/**
 * BEEJ SANGH — SATHI PORTAL DATA (Society side, Foundation & Certified Seed)
 *
 * SATHI = Seed Authentication, Traceability & Holistic Inventory portal (Govt. of India).
 * Page soc-fc-sathi shows the foundation / certified seed lots of this society that are saved on SATHI,
 * with filters and Excel / PDF report export.
 *
 * Wireframe note: there is no real SATHI API. "Sync from SATHI" simulates a fetch and
 * updates the "Last synced" time; the data below is demo data.
 */
'use strict';
(function () {
  if (typeof App === 'undefined') return;

  var MY_SOC = { code: 'SOC-001', name: 'Rampur Krishi Samiti' };
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  App.state.sathiFilter = { search: '', seedClass: '', season: '', status: '' };
  App.state.sathi = {
    lastSync: '2026-08-24T18:30:00', syncing: false, syncedOnce: false,
    lots: [
      { lotNo: 'MP/CHD/24/K/0451', tagNo: 'SATHI-FS-2024-118734', seedClass: 'Foundation', procYear: '2024-2025', season: 'Kharif', crop: 'Soybean', variety: 'JS-335',
        producer: 'Ramesh Kumar', memberId: 'MBR-001', qty: 18, bags: 60, germination: 82, purity: 98, testDate: '2024-11-05', certDate: '2024-11-12', validTill: '2025-08-11', status: 'Certified' },
      { lotNo: 'MP/CHD/24/R/0712', tagNo: 'SATHI-CS-2025-204511', seedClass: 'Certified', procYear: '2024-2025', season: 'Rabi', crop: 'Wheat', variety: 'GW-322',
        producer: 'Sunita Devi', memberId: 'MBR-002', qty: 12, bags: 30, germination: 88, purity: 98, testDate: '2025-04-08', certDate: '2025-04-15', validTill: '2026-01-14', status: 'Certified' },
      { lotNo: 'MP/CHD/24/R/0739', tagNo: 'SATHI-FS-2025-204590', seedClass: 'Foundation', procYear: '2024-2025', season: 'Rabi', crop: 'Gram (Chickpea)', variety: 'JG-315',
        producer: 'Dinesh Patel', memberId: 'MBR-003', qty: 6.5, bags: 22, germination: 0, purity: 0, testDate: '', certDate: '', validTill: '', status: 'Sample Under Testing' },
      { lotNo: 'MP/CHD/25/K/0198', tagNo: 'SATHI-CS-2025-311207', seedClass: 'Certified', procYear: '2025-2026', season: 'Kharif', crop: 'Soybean', variety: 'JS-9560',
        producer: 'Ramesh Kumar', memberId: 'MBR-001', qty: 9, bags: 30, germination: 64, purity: 97, testDate: '2025-10-20', certDate: '', validTill: '', status: 'Rejected (Low Germination)' }
    ]
  };
  // Lot that appears on the first "Sync from SATHI" (shows that new data is fetched).
  var NEW_LOT = { lotNo: 'MP/CHD/25/K/0244', tagNo: 'SATHI-CS-2025-318842', seedClass: 'Certified', procYear: '2025-2026', season: 'Kharif', crop: 'Paddy (Rice)', variety: 'MTU-7029',
    producer: 'Sunita Devi', memberId: 'MBR-002', qty: 14, bags: 35, germination: 86, purity: 98, testDate: '2025-11-02', certDate: '2025-11-09', validTill: '2026-08-08', status: 'Certified' };

  var fmtTime = function (iso) {
    var d = new Date(iso); if (isNaN(d)) return iso;
    var p = function (n) { return String(n).padStart(2, '0'); };
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + String(d.getFullYear()).slice(2) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  };
  var statusBadge = function (s) {
    var c = s === 'Certified' ? 'badge-success' : /Rejected/.test(s) ? 'badge-danger' : 'badge-warning';
    return '<span class="badge ' + c + '">' + esc(s) + '</span>';
  };
  var STATUSES = ['Certified', 'Sample Under Testing', 'Rejected (Low Germination)'];

  App.sathiFiltered = function () {
    var f = App.state.sathiFilter, q = String(f.search || '').toLowerCase();
    return App.state.sathi.lots.filter(function (r) {
      return (!f.seedClass || r.seedClass === f.seedClass) && (!f.season || r.season === f.season) && (!f.status || r.status === f.status)
        && (!q || [r.lotNo, r.tagNo, r.crop, r.variety, r.producer, r.memberId].join(' ').toLowerCase().indexOf(q) > -1);
    });
  };

  App.sathiSync = function () {
    var s = App.state.sathi;
    if (s.syncing) return;
    s.syncing = true; App.render();
    setTimeout(function () {
      s.syncing = false; s.lastSync = new Date().toISOString();
      var added = 0;
      if (!s.syncedOnce) { s.lots.unshift(Object.assign({}, NEW_LOT)); added = 1; s.syncedOnce = true; }
      App.showToast(added ? 'Synced with SATHI portal. ' + added + ' new lot fetched.' : 'Synced with SATHI portal. Data is up to date.');
      App.render();
    }, 900);
  };

  App.renderSathiData = function () {
    var s = App.state.sathi, f = App.state.sathiFilter, list = App.sathiFiltered();
    var opt = function (arr, sel, all) { return '<option value="">' + all + '</option>' + arr.map(function (v) { return '<option' + (v === sel ? ' selected' : '') + '>' + v + '</option>'; }).join(''); };
    var setF = function (k) { return 'App.state.sathiFilter.' + k + '=this.value;App.render()'; };
    var sum = function (fn) { return list.filter(fn).reduce(function (t, r) { return t + (Number(r.qty) || 0); }, 0); };
    var box = function (label, val, color, icon) {
      return '<div class="stat-card" style="border-left-color:' + color + ';"><div class="stat-icon" style="background:' + color + '1A;"><span class="material-icons" style="color:' + color + ';">' + icon + '</span></div>'
        + '<div class="stat-info"><div class="value">' + val + '</div><div class="label">' + label + '</div></div></div>';
    };
    var head = ['Lot No.', 'SATHI Tag / Certificate No.', 'Seed Class', 'Proc. Year', 'Season', 'Crop', 'Variety', 'Seed Producer (Member)', 'Quantity (Qt)', 'Bags', 'Germination %', 'Purity %', 'Test Date', 'Certification Date', 'Valid Till', 'SATHI Status'];
    var listHead = ['Lot No.', 'Seed Class', 'Season', 'Crop', 'Variety', 'Seed Producer (Member)', 'Quantity (Qt)', 'SATHI Status', 'Actions'];
    var totalQty = list.reduce(function (t, r) { return t + (Number(r.qty) || 0); }, 0);
    App._reportData = App._reportData || {};
    App._reportData['soc-fc-sathi'] = {
      title: 'SATHI Portal Seed Lot Report', subtitle: 'Foundation & Certified seed lots saved on SATHI | Last synced ' + fmtTime(s.lastSync) + ' | ' + list.length + ' lots',
      head: head,
      rows: list.map(function (r) {
        return [r.lotNo, r.tagNo, r.seedClass, r.procYear, r.season, r.crop, r.variety, r.producer + ' (' + r.memberId + ')', r.qty, r.bags,
          r.germination ? r.germination : '', r.purity ? r.purity : '', r.testDate, r.certDate, r.validTill, r.status];
      }),
      foot: [['Total', '', '', '', '', '', '', '', totalQty, list.reduce(function (t, r) { return t + (r.bags || 0); }, 0), '', '', '', '', '', '']]
    };
    var rows = list.map(function (r) {
      return '<tr><td style="font-weight:600;white-space:nowrap;">' + esc(r.lotNo) + '</td>'
        + '<td><span class="badge ' + (r.seedClass === 'Foundation' ? 'badge-info' : 'badge-success') + '">' + r.seedClass + '</span></td>'
        + '<td>' + esc(r.season) + '</td><td>' + esc(r.crop) + '</td><td>' + esc(r.variety) + '</td>'
        + '<td>' + esc(r.producer) + '<div style="font-size:.72rem;color:#9E9E9E;">' + esc(r.memberId) + '</div></td>'
        + '<td style="font-weight:600;color:#2E7D32;">' + r.qty + '</td><td>' + statusBadge(r.status) + '</td>'
        + '<td><button class="btn btn-info btn-sm" title="View" onclick="App.sathiView(\'' + esc(r.lotNo) + '\')"><span class="material-icons" style="font-size:14px;">visibility</span></button></td></tr>';
    }).join('');
    return '<div style="margin-bottom:16px;"><button class="btn btn-gray btn-sm" onclick="App.navigate(\'soc-fc-list\')"><span class="material-icons" style="font-size:16px;">arrow_back</span> Back to Foundation &amp; Certified Seed</button></div>'
      + '<div class="page-header" style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">'
      + '<div><h1>SATHI Portal Data</h1><p>Foundation &amp; certified seed lots of ' + MY_SOC.name + ' (' + MY_SOC.code + ') saved on the SATHI portal</p>'
      + '<div style="font-size:.8rem;color:#2E7D32;margin-top:4px;"><span class="material-icons" style="font-size:15px;vertical-align:middle;">schedule</span> Last synced from SATHI: <b>' + fmtTime(s.lastSync) + '</b></div></div>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">'
      + '<button class="btn btn-primary btn-sm" onclick="App.sathiSync()"' + (s.syncing ? ' disabled' : '') + '><span class="material-icons" style="font-size:16px;">' + (s.syncing ? 'hourglass_top' : 'cloud_sync') + '</span> ' + (s.syncing ? 'Syncing…' : 'Sync from SATHI') + '</button>'
      + App.reportButtons('soc-fc-sathi') + '</div></div>'
      + '<div class="stats-grid" style="margin-bottom:16px;">'
      + box('Total Lots on SATHI', list.length, '#2E7D32', 'inventory')
      + box('Foundation Seed (Qt)', sum(function (r) { return r.seedClass === 'Foundation'; }), '#1565C0', 'spa')
      + box('Certified Seed (Qt)', sum(function (r) { return r.seedClass === 'Certified'; }), '#6A1B9A', 'verified')
      + box('Certified Lots', list.filter(function (r) { return r.status === 'Certified'; }).length, '#2E7D32', 'task_alt')
      + box('Under Testing / Rejected', list.filter(function (r) { return r.status !== 'Certified'; }).length, '#E65100', 'science')
      + '</div>'
      + '<div class="search-bar" style="margin-bottom:16px;flex-wrap:wrap;">'
      + '<div class="search-field"><label>Search</label><input class="form-control" placeholder="Lot No, Tag No, Crop, Variety, Member..." value="' + esc(f.search) + '" onchange="' + setF('search') + '"/></div>'
      + '<div class="search-field"><label>Seed Class</label><select class="form-control" onchange="' + setF('seedClass') + '">' + opt(['Foundation', 'Certified'], f.seedClass, 'All') + '</select></div>'
      + '<div class="search-field"><label>Season</label><select class="form-control" onchange="' + setF('season') + '">' + opt(['Kharif', 'Rabi', 'Summer'], f.season, 'All Seasons') + '</select></div>'
      + '<div class="search-field"><label>SATHI Status</label><select class="form-control" onchange="' + setF('status') + '">' + opt(STATUSES, f.status, 'All Status') + '</select></div>'
      + '<div class="search-field"><label>&nbsp;</label><button class="btn btn-gray btn-sm" onclick="App.state.sathiFilter={search:\'\',seedClass:\'\',season:\'\',status:\'\'};App.render()"><span class="material-icons">clear</span> Reset</button></div></div>'
      + '<div class="card"><div class="card-header"><h3>Seed Lots on SATHI <span style="color:#757575;font-weight:400;font-size:.85rem;">(' + list.length + ' lots)</span></h3></div>'
      + '<div class="card-body" style="padding:0;"><div class="table-wrap"><table>'
      + '<thead><tr>' + listHead.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>'
      + (rows || '<tr><td colspan="' + listHead.length + '" style="text-align:center;padding:30px;color:#9E9E9E;">No SATHI records found.</td></tr>')
      + (rows ? '<tr style="background:#F1F8E9;font-weight:700;"><td colspan="6">Total</td><td>' + totalQty + ' Qt</td><td colspan="2"></td></tr>' : '')
      + '</tbody></table></div></div></div>'
      + App.sathiViewHtml()
      + '<div style="font-size:.78rem;color:#757575;margin-top:10px;">Data is fetched from the SATHI portal (Seed Authentication, Traceability &amp; Holistic Inventory). Click "Sync from SATHI" to fetch the latest lots, then download the report as Excel or PDF.</div>';
  };

  // ── View popup: all SATHI fields of one lot ──
  App.state.sathiViewLot = null;
  App.sathiView = function (lot) { App.state.sathiViewLot = lot; App.render(); };
  App.sathiViewClose = function () { App.state.sathiViewLot = null; App.render(); };
  App.sathiViewHtml = function () {
    var r = App.state.sathi.lots.filter(function (x) { return x.lotNo === App.state.sathiViewLot; })[0];
    if (!r) return '';
    var row = function (l, v) { return '<div class="invoice-row"><span class="label">' + l + '</span><span class="value">' + (v === '' || v == null || v === 0 ? '—' : v) + '</span></div>'; };
    return '<div class="modal-overlay" style="position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;" onclick="if(event.target===this)App.sathiViewClose()">'
      + '<div style="background:#fff;border-radius:12px;max-width:560px;width:100%;max-height:calc(100vh - 32px);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,0.3);">'
      + '<div style="background:linear-gradient(135deg,#1B5E20,#4CAF50);padding:14px 20px;display:flex;justify-content:space-between;align-items:center;">'
      + '<h3 style="margin:0;color:#fff;font-size:1rem;">SATHI Lot Details</h3><button onclick="App.sathiViewClose()" style="background:none;border:none;color:#fff;font-size:1.2rem;cursor:pointer;">&times;</button></div>'
      + '<div style="padding:14px 20px;overflow-y:auto;">'
      + row('Lot No.', '<b>' + esc(r.lotNo) + '</b>') + row('SATHI Tag / Certificate No.', esc(r.tagNo)) + row('Seed Class', esc(r.seedClass))
      + row('Procurement Year', esc(r.procYear)) + row('Season', esc(r.season)) + row('Crop', esc(r.crop)) + row('Variety', esc(r.variety))
      + row('Seed Producer (Member)', esc(r.producer) + ' (' + esc(r.memberId) + ')') + row('Quantity', r.qty + ' Qt') + row('Bags', r.bags)
      + row('Germination', r.germination ? r.germination + '%' : '') + row('Purity', r.purity ? r.purity + '%' : '')
      + row('Test Date', r.testDate) + row('Certification Date', r.certDate) + row('Valid Till', r.validTill) + row('SATHI Status', statusBadge(r.status))
      + '</div><div style="padding:10px 20px 16px;display:flex;justify-content:flex-end;border-top:1px solid #eee;"><button class="btn btn-primary" onclick="App.sathiViewClose()">Close</button></div></div></div>';
  };
  // Leaving the page closes the popup.
  var _nav = App.navigate.bind(App);
  App.navigate = function (p) { App.state.sathiViewLot = null; return _nav(p); };

  // Router + header
  var _page = App.renderPage.bind(App);
  App.renderPage = function () { return this.state.currentPage === 'soc-fc-sathi' ? App.renderSathiData() : _page(); };
  var _head = App.renderHeader.bind(App);
  App.renderHeader = function () {
    var html = _head();
    return this.state.currentPage === 'soc-fc-sathi' ? html.replace(/<span class="header-title">.*?<\/span>/, '<span class="header-title">SATHI Portal Data</span>') : html;
  };
}());
