/**
 * BEEJ SANGH — HYBRID SEED RECOLLECTION MANAGEMENT (Society side)
 *
 * The society distributes the hybrid seed it received from Beej Sangh (accepted Hybrid Seed allocations)
 * to its members for seed production, and records the area / inspection / expected produce.
 *
 * Two tabs share the same distribution records:
 *   soc-hds  Hybrid Seed Distribution to Member: dashboard, list, form with Area only.
 *   soc-hrc  Hybrid Seed Recollection Management: same records, form also has Sowing / Inspected / Passed Area.
 * Each tab has -add, -edit and -view pages.
 * Stock: an accepted allocation's quantity is the society's stock of that hybrid variety;
 *        each distribution reduces the stock of its variety.
 */
'use strict';
(function () {
  if (typeof App === 'undefined') return;

  var MY_SOC = { code: 'SOC-001', name: 'Rampur Krishi Samiti' };
  var OTHER = '__other';
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var r2 = function (n) { return Math.round((Number(n) || 0) * 100) / 100; };
  var today = function () { return new Date().toISOString().slice(0, 10); };
  var finYear = function () { return App._lineFinYear ? App._lineFinYear() : ''; };
  var req = ' <span style="color:#F44336">*</span>';
  // 'soc-hds' (distribution tab) or 'soc-hrc' (recollection tab), from the current page.
  var base = function () { return String(App.state.currentPage || '').indexOf('soc-hds') === 0 ? 'soc-hds' : 'soc-hrc'; };
  var isDist = function () { return base() === 'soc-hds'; };

  // ── Location master: District → Block → Gram Panchayat / Village (wireframe demo) ──
  App._hrcLoc = {
    'Chhindwara': {
      'Patan': { gps: ['Rampur GP', 'Sehora GP', 'Rau GP'], villages: ['Rampur', 'Sehora', 'Rau', 'Khairi'] },
      'Harrai': { gps: ['Bargaon GP', 'Harrai GP'], villages: ['Bargaon', 'Harrai', 'Jamunia'] },
      'Amarwara': { gps: ['Amarwara GP', 'Singodi GP'], villages: ['Amarwara', 'Singodi', 'Chhatarpur'] }
    },
    'Seoni': {
      'Seoni': { gps: ['Barghat GP', 'Lakhnadon GP'], villages: ['Barghat', 'Lakhnadon', 'Kurai'] },
      'Keolari': { gps: ['Keolari GP', 'Ugli GP'], villages: ['Keolari', 'Ugli', 'Palari'] }
    },
    'Narsinghpur': {
      'Gadarwara': { gps: ['Gadarwara GP', 'Saikheda GP'], villages: ['Gadarwara', 'Saikheda', 'Salichouka'] },
      'Kareli': { gps: ['Kareli GP', 'Amgaon GP'], villages: ['Kareli', 'Amgaon', 'Barman'] }
    }
  };
  var L = App._hrcLoc;
  var blocksOf = function (d) { return L[d] ? Object.keys(L[d]) : []; };
  var nodeOf = function (d, b) { return (L[d] && L[d][b]) || { gps: [], villages: [] }; };
  // Make sure a saved / member location is always selectable.
  var ensureLoc = function (d, b, v, gp) {
    if (!d) return;
    L[d] = L[d] || {};
    if (!b) return;
    var n = L[d][b] = L[d][b] || { gps: [], villages: [] };
    if (v && n.villages.indexOf(v) < 0) n.villages.push(v);
    if (gp && n.gps.indexOf(gp) < 0) n.gps.push(gp);
  };

  // ── Society hybrid stock (accepted allocations) ──
  var mySoc = function () {
    var reg = (App.state.regSocieties || []).filter(function (s) { return s.societyCode === MY_SOC.code && !s.deleted; })[0] || {};
    return { name: MY_SOC.name, code: MY_SOC.code, mobile: reg.mobileNumber || '9876543210' };
  };
  App.hrcAllocs = function () {
    return (App.hsMine ? App.hsMine() : []).filter(function (r) { return r.societyResponse === 'Accepted'; });
  };
  var typesOf = function (r) { return App._hfTypesOf ? App._hfTypesOf(r) : []; };
  App.hrcList = function () { return App.state.hybridRecollection; };
  // Distributed quantity of a variety (optionally excluding one record, for edit).
  App.hrcDistributed = function (variety, excludeId) {
    return r2(App.hrcList().filter(function (d) { return d.variety === variety && d.id !== excludeId; })
      .reduce(function (t, d) { return t + (Number(d.allocQty) || 0); }, 0));
  };
  App.hrcReceived = function (variety) {
    return r2(App.hrcAllocs().filter(function (a) { return a.variety === variety; }).reduce(function (t, a) { return t + (Number(a.allocQty) || 0); }, 0));
  };
  App.hrcAvailable = function (variety, excludeId) { return r2(App.hrcReceived(variety) - App.hrcDistributed(variety, excludeId)); };
  // Male / female parent seed: received from accepted allocations minus distributed.
  var pKey = function (type) { return type === 'Male' ? 'maleQty' : 'femaleQty'; };
  App.hrcReceivedP = function (variety, type) {
    return r2(App.hrcAllocs().filter(function (a) { return a.variety === variety; }).reduce(function (t, a) { return t + (Number(a[pKey(type)]) || 0); }, 0));
  };
  App.hrcDistributedP = function (variety, type, excludeId) {
    return r2(App.hrcList().filter(function (d) { return d.variety === variety && d.id !== excludeId; }).reduce(function (t, d) { return t + (Number(d[pKey(type)]) || 0); }, 0));
  };
  App.hrcAvailP = function (variety, type, excludeId) { return r2(App.hrcReceivedP(variety, type) - App.hrcDistributedP(variety, type, excludeId)); };
  // Typed hybrid variety -> the matching variety in society stock (case-insensitive; season / crop when given), or ''.
  App.hrcMatchVariety = function (name, season, crop) {
    var n = String(name || '').trim().toLowerCase(), c = String(crop || '').trim().toLowerCase();
    if (!n) return '';
    var a = App.hrcAllocs().filter(function (x) {
      return String(x.variety).toLowerCase() === n && (!season || x.season === season) && (!c || String(x.crop).trim().toLowerCase() === c);
    })[0];
    return a ? a.variety : '';
  };
  // Hybrid varieties in stock for a season + crop.
  App.hrcVarieties = function (season, crop) {
    var out = [];
    App.hrcAllocs().forEach(function (a) {
      if ((!season || a.season === season) && (!crop || String(a.crop).trim().toLowerCase() === String(crop).trim().toLowerCase()) && out.indexOf(a.variety) < 0) out.push(a.variety);
    });
    return out;
  };

  App.hrcStats = function () {
    var allocs = App.hrcAllocs(), list = App.hrcList();
    var varieties = [];
    allocs.forEach(function (a) { if (varieties.indexOf(a.variety) < 0) varieties.push(a.variety); });
    var parentStock = function (type) { return r2(varieties.reduce(function (t, v) { return t + App.hrcAvailP(v, type); }, 0)); };
    var members = [];
    list.forEach(function (d) { var k = d.memberId || ('other:' + String(d.memberName).toLowerCase() + ':' + d.memberMobile); if (members.indexOf(k) < 0) members.push(k); });
    var received = r2(allocs.reduce(function (t, a) { return t + (Number(a.allocQty) || 0); }, 0));
    var distributed = r2(list.reduce(function (t, d) { return t + (Number(d.allocQty) || 0); }, 0));
    return { received: received, available: r2(received - distributed), male: parentStock('Male'), female: parentStock('Female'), members: members.length, distributed: distributed };
  };

  // ── Demo distributions ──
  App.state.hybridRecollection = [
    {
      id: 'HRC-001', finYear: '2025-2026', season: 'Kharif', crop: 'Maize', variety: 'DHM-117', parentalType: 'Male, Female', maleParent: 'DMRH-202', femaleParent: 'PAC-B1',
      society: MY_SOC.name, societyMobile: '9876543210', memberType: 'Onboarded', memberId: 'MBR-001', memberName: 'Ramesh Kumar', memberMobile: '9876543210',
      district: 'Chhindwara', block: 'Patan', village: 'Rampur', gp: 'Rampur GP', allocQty: 8, maleQty: 3, femaleQty: 5, area: 4, sowingArea: 3.8, inspectedArea: 3.5, passedArea: 3.2, expectedQty: 32,
      distDate: '2025-06-15', createdAt: '2025-06-15'
    },
    {
      id: 'HRC-002', finYear: '2024-2025', season: 'Rabi', crop: 'Maize', variety: 'PAC-751', parentalType: 'Female', maleParent: '', femaleParent: 'PAC-A1',
      society: MY_SOC.name, societyMobile: '9876543210', memberType: 'Other', memberId: '', memberName: 'Kailash Yadav', memberMobile: '9876501234',
      district: 'Chhindwara', block: 'Patan', village: 'Khairi', gp: 'Rau GP', allocQty: 5, maleQty: 0, femaleQty: 5, area: 2.5, sowingArea: 2.5, inspectedArea: '', passedArea: '', expectedQty: 20,
      distDate: '2024-11-25', createdAt: '2024-11-25'
    }
  ];
  App.state.hrcFilter = { search: '', season: '', crop: '', status: '' };
  App.state.hrcForm = null;
  App.state.hrcSelId = null;

  var members = function () { return (App.state.members || []).filter(function (m) { return m.status === 'Active'; }); };
  var memberById = function (id) { return (App.state.members || []).filter(function (m) { return m.id === id; })[0]; };
  var byId = function (id) { return App.hrcList().filter(function (d) { return d.id === id; })[0]; };

  var blank = function () {
    var s = mySoc();
    return {
      finYear: finYear(), season: '', crop: '', variety: '', parentalType: '', maleParent: '', femaleParent: '', society: s.name, societyMobile: s.mobile,
      memberId: '', memberName: '', memberMobile: '', district: '', block: '', village: '', gp: '',
      allocQty: '', maleQty: '', femaleQty: '', area: '', sowingArea: '', inspectedArea: '', passedArea: '', expectedQty: '', distDate: today()
    };
  };
  var F = function () { return App.state.hrcForm; };

  // ── Form handlers ──
  App.hrcSet = function (k, v) {           // typed value: no re-render (keeps focus)
    var f = F(); if (!f) return; f[k] = v;
    if (k === 'maleQty' || k === 'femaleQty') App.hrcRefreshAvail();
  };
  var cropVarieties = function (crop, current) {
    if (!crop) return current ? [current] : [];
    var list = App.varietiesForCrop ? App.varietiesForCrop(crop).slice() : [];
    App.hrcVarieties('', crop).forEach(function (x) { if (list.indexOf(x) < 0) list.push(x); });
    if (current && list.indexOf(current) < 0) list.unshift(current);
    return list;
  };
  App.hrcPick = function (k, v) {          // dropdown change: update dependants, re-render
    var f = F(); if (!f) return;
    f[k] = v;
    if (k === 'season') { f.variety = ''; }
    if (k === 'crop') {
      // New crop: clear the variety and any parent that is not a variety of this crop.
      var cv = cropVarieties(v, '');
      f.variety = '';
      if (cv.indexOf(f.maleParent) < 0) f.maleParent = '';
      if (cv.indexOf(f.femaleParent) < 0) f.femaleParent = '';
    }
    if (k === 'variety') {
      // Picked variety: if it is in the society stock, the parental details come from that allocation (editable).
      var match = App.hrcMatchVariety(v, f.season, f.crop);
      f.variety = match || v;
      var a = match ? App.hrcAllocs().filter(function (x) { return x.variety === match; })[0] : null;
      var t = a ? typesOf(a) : [];
      f.parentalType = t.join(', '); f.maleParent = a ? (a.maleParent || '') : ''; f.femaleParent = a ? (a.femaleParent || '') : '';
      App.msSetValues('hrc-ptype', t);
    }
    if (k === 'memberId') {
      var m = memberById(v);
      if (m) {
        ensureLoc(m.district, m.block, m.village, m.gp);
        Object.assign(f, { memberName: m.name, memberMobile: m.mobile || '', district: m.district || '', block: m.block || '', village: m.village || '', gp: m.gp || '' });
      } else {
        Object.assign(f, { memberName: '', memberMobile: '', district: '', block: '', village: '', gp: '' });
      }
    }
    if (k === 'district') { f.block = ''; f.village = ''; f.gp = ''; }
    if (k === 'block') { f.village = ''; f.gp = ''; }
    App.render();
  };
  App.hrcParentTypes = function (arr) {
    var f = F(); if (!f) return;
    f.parentalType = arr.join(', ');
    [['Male', 'hrc-male-wrap'], ['Female', 'hrc-female-wrap'], ['Male', 'hrc-mqty-wrap'], ['Female', 'hrc-fqty-wrap']].forEach(function (x) {
      var w = document.getElementById(x[1]); if (w) w.style.display = arr.indexOf(x[0]) > -1 ? '' : 'none';
    });
    App.hrcRefreshAvail();
  };
  var availText = function (f, excludeId) {
    var v = App.hrcMatchVariety(f.variety, f.season, f.crop);
    if (!f.variety) return 'Enter Hybrid Variety';
    if (!v) return '—';
    return 'Male: ' + App.hrcAvailP(v, 'Male', excludeId) + ' Qt | Female: ' + App.hrcAvailP(v, 'Female', excludeId) + ' Qt';
  };
  var totalOf = function (f, types) {
    return r2((types.indexOf('Male') > -1 ? Number(f.maleQty) || 0 : 0) + (types.indexOf('Female') > -1 ? Number(f.femaleQty) || 0 : 0));
  };
  App.hrcRefreshAvail = function () {
    var f = F(), el = document.getElementById('hrc-avail');
    if (!f || !el) return;
    el.value = availText(f, App.state.hrcSelId);
    var t = document.getElementById('hrc-total'); if (t) t.value = totalOf(f, App.msValues('hrc-ptype')) + ' Qt';
  };

  // ── Field builders ──
  var opts = function (list, sel, ph) {
    return '<option value="">' + ph + '</option>' + list.map(function (o) {
      var val = typeof o === 'string' ? o : o.v, lbl = typeof o === 'string' ? o : o.l;
      return '<option value="' + esc(val) + '"' + (val === sel ? ' selected' : '') + '>' + esc(lbl) + '</option>';
    }).join('');
  };
  var err = function (id) { return '<div class="se-err" id="hrcerr-' + id + '" style="display:none;color:#C62828;font-size:.78rem;margin-top:4px;"></div>'; };
  var sel = function (label, key, list, ph, required, disabled) {
    var f = F();
    return '<div class="form-group"><label>' + label + (required ? req : '') + '</label><select class="form-control" onchange="App.hrcPick(\'' + key + '\',this.value)"' + (disabled ? ' disabled' : '') + '>'
      + opts(list, f[key], ph) + '</select>' + err(key) + '</div>';
  };
  var inp = function (label, key, type, ph, required, extra) {
    var f = F();
    return '<div class="form-group"><label>' + label + (required ? req : '') + '</label><input type="' + type + '" class="form-control" value="' + esc(f[key]) + '" placeholder="' + (ph || '') + '" oninput="App.hrcSet(\'' + key + '\',this.value)"' + (extra || '') + '>' + err(key) + '</div>';
  };
  var ro = function (label, val, id) {
    return '<div class="form-group"><label>' + label + '</label><input class="form-control"' + (id ? ' id="' + id + '"' : '') + ' value="' + esc(val) + '" readonly style="background:#f5f5f5;color:#1B5E20;font-weight:600;"></div>';
  };

  App.renderHrcForm = function (mode) {
    var isEdit = mode === 'edit';
    if (!F()) {
      var rec = isEdit ? byId(App.state.hrcSelId) : null;
      if (isEdit && !rec) return '<div class="page-header"><h1>Not Found</h1></div>';
      App.state.hrcForm = rec ? Object.assign({}, rec, { memberId: rec.memberType === 'Other' ? OTHER : rec.memberId }) : blank();
      if (rec) ensureLoc(rec.district, rec.block, rec.village, rec.gp);
    }
    var f = F();
    var seasons = ['Kharif', 'Rabi', 'Summer'];
    var crops = [];
    App.hrcAllocs().forEach(function (a) { if ((!f.season || a.season === f.season) && crops.indexOf(a.crop) < 0) crops.push(a.crop); });
    if (f.crop && crops.indexOf(f.crop) < 0) crops.push(f.crop);
    var types = String(f.parentalType || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    if (!App.state._ms['hrc-ptype']) App.msSetValues('hrc-ptype', types);
    types = App.msValues('hrc-ptype');
    var isOther = f.memberId === OTHER;
    var onboarded = !!f.memberId && !isOther;
    var memOpts = members().map(function (m) { return { v: m.id, l: m.name + ' (' + m.id + ')' }; }).concat([{ v: OTHER, l: 'Other (not onboarded - enter details)' }]);
    var n = nodeOf(f.district, f.block);
    var parentBox = function (label, key, wrap, show) {
      return '<div class="form-group" id="' + wrap + '"' + (show ? '' : ' style="display:none;"') + '><label>' + label + req + '</label>'
        + '<select class="form-control" onchange="App.hrcPick(\'' + key + '\',this.value)">' + opts(cropVarieties(f.crop, f[key]), f[key], f.crop ? 'Select...' : 'Select Crop first') + '</select>' + err(key) + '</div>';
    };
    var avail = availText(f, isEdit ? App.state.hrcSelId : null);
    var inStock = !!App.hrcMatchVariety(f.variety, f.season, f.crop);
    var qtyBox = function (label, key, wrap, show) {
      return '<div class="form-group" id="' + wrap + '"' + (show ? '' : ' style="display:none;"') + '><label>' + label + req + '</label>'
        + '<input type="number" class="form-control" value="' + esc(f[key]) + '" placeholder="Quintals" oninput="App.hrcSet(\'' + key + '\',this.value)">' + err(key) + '</div>';
    };
    var locSel = function (label, key, list, ph, disabled) {
      // Onboarded member: location comes from the member record (read-only).
      return onboarded ? ro(label, f[key] || '—') : sel(label, key, list, ph, true, disabled);
    };

    var section = function (icon, title, body) {
      return '<div class="form-section"><div class="form-section-title"><span class="material-icons">' + icon + '</span> ' + title + '</div><div class="form-grid">' + body + '</div></div>';
    };
    return '<div class="page-header"><h1>' + (isEdit ? 'Edit' : 'New') + ' Hybrid Seed Distribution</h1><p>Distribute hybrid seed of the society to a member for seed production.</p></div>'
      + '<div class="card"><div class="card-body">'
      + section('grass', 'Hybrid Seed Details',
        ro('Procurement Year', f.finYear)
        + sel('Season', 'season', seasons, 'Select...', true)
        + sel('Crop', 'crop', App._hfCrops ? App._hfCrops(f.crop) : [f.crop].filter(Boolean), 'Select...', true)
        + '<div class="form-group"><label>Hybrid Seed Variety' + req + '</label><select class="form-control" onchange="App.hrcPick(\'variety\',this.value)">' + opts(cropVarieties(f.crop, f.variety), f.variety, f.crop ? 'Select...' : 'Select Crop first') + '</select>'
        + err('variety') + '</div>'
        + '<div class="form-group"><label>Parental Seed Variety' + req + '</label>' + App.msRender('hrc-ptype', ['Male', 'Female'], false, '', App.hrcParentTypes, 'Parent') + err('ptype') + '</div>'
        + parentBox('Male Parent Variety', 'maleParent', 'hrc-male-wrap', types.indexOf('Male') > -1)
        + parentBox('Female Parent Variety', 'femaleParent', 'hrc-female-wrap', types.indexOf('Female') > -1)
        + ro('Available Stock (Society)', avail, 'hrc-avail'))
      + section('apartment', 'Society Details', ro('Society Name', f.society) + ro('Society Mobile Number', f.societyMobile))
      + section('person', 'Member Details',
        sel('Member Name', 'memberId', memOpts, 'Select Member', true)
        + (isOther ? inp('Member Name (Manual)', 'memberName', 'text', 'Enter member name', true) + inp('Member Mobile Number', 'memberMobile', 'text', '10-digit mobile', true, ' maxlength="10" inputmode="numeric"')
          : (onboarded ? ro('Member Mobile Number', f.memberMobile) : ''))
        + locSel('District', 'district', Object.keys(L), 'Select District')
        + locSel('Block', 'block', blocksOf(f.district), f.district ? 'Select Block' : 'Select District first', !f.district)
        + locSel('Village', 'village', n.villages, f.block ? 'Select Village' : 'Select Block first', !f.block)
        + locSel('Gram Panchayat', 'gp', n.gps, f.block ? 'Select Gram Panchayat' : 'Select Block first', !f.block))
      + section('square_foot', 'Quantity &amp; Area',
        qtyBox('Male Allocated Quantity (Qt)', 'maleQty', 'hrc-mqty-wrap', types.indexOf('Male') > -1)
        + qtyBox('Female Allocated Quantity (Qt)', 'femaleQty', 'hrc-fqty-wrap', types.indexOf('Female') > -1)
        + ro('Total Allocated Quantity', totalOf(f, types) + ' Qt', 'hrc-total')
        + err('allocQty')
        + inp('Area (Hectare)', 'area', 'number', 'e.g. 2.5', true)
        + (isDist() ? '' : inp('Sowing Area (Hectare)', 'sowingArea', 'number', 'e.g. 2.5', false)
          + inp('Inspected Area (Hectare)', 'inspectedArea', 'number', 'e.g. 2.4', false)
          + inp('Passed Area (Hectare)', 'passedArea', 'number', 'e.g. 2.2', false))
        + inp('Expected Quantity (Qt)', 'expectedQty', 'number', 'e.g. 20', true)
        + inp('Distribution Date', 'distDate', 'date', '', true))
      + (isDist() ? '' : '<div style="font-size:.75rem;color:#757575;margin:-6px 0 12px;">Sowing, Inspected and Passed Area can be filled later. Passed Area ≤ Inspected Area ≤ Sowing Area ≤ Area.</div>')
      + '<div class="form-actions"><button class="btn btn-gray" onclick="App.navigate(\'' + base() + '\')"><span class="material-icons">close</span> Cancel</button>'
      + '<button class="btn btn-primary" onclick="App.hrcSave(\'' + mode + '\')"><span class="material-icons">' + (isEdit ? 'save' : 'add_circle') + '</span> ' + (isEdit ? 'Update Distribution' : 'Save Distribution') + '</button></div>'
      + '</div></div>';
  };

  App.hrcSave = function (mode) {
    var f = F(); if (!f) return;
    var isEdit = mode === 'edit';
    var types = App.msValues('hrc-ptype');
    var e = {};
    var num = function (k) { return f[k] === '' || f[k] == null ? null : Number(f[k]); };
    if (!f.season) e.season = 'Season is required.';
    if (!f.crop) e.crop = 'Crop is required.';
    var matchV = App.hrcMatchVariety(f.variety, f.season, f.crop);
    if (!String(f.variety || '').trim()) e.variety = 'Hybrid seed variety is required.';
    else if (matchV) f.variety = matchV;   // use the stock spelling when it matches
    if (!types.length) e.ptype = 'Select Male, Female or both.';
    var male = types.indexOf('Male') > -1 ? String(f.maleParent || '').trim() : '';
    var female = types.indexOf('Female') > -1 ? String(f.femaleParent || '').trim() : '';
    if (types.indexOf('Male') > -1 && !male) e.maleParent = 'Male parent variety is required.';
    if (types.indexOf('Female') > -1 && !female) e.femaleParent = 'Female parent variety is required.';
    else if (male && female && male.toLowerCase() === female.toLowerCase()) e.femaleParent = 'Female parent must be different from the male parent.';
    var isOther = f.memberId === OTHER;
    if (!f.memberId) e.memberId = 'Member is required.';
    if (isOther && !String(f.memberName || '').trim()) e.memberName = 'Member name is required.';
    if (isOther && !/^[6-9]\d{9}$/.test(String(f.memberMobile || ''))) e.memberMobile = 'Enter a valid 10-digit mobile number.';
    ['district', 'block', 'village', 'gp'].forEach(function (k) { if (!f[k]) e[k] = ({ district: 'District', block: 'Block', village: 'Village', gp: 'Gram Panchayat' })[k] + ' is required.'; });
    var hasM = types.indexOf('Male') > -1, hasF = types.indexOf('Female') > -1;
    var mq = hasM ? num('maleQty') : 0, fq = hasF ? num('femaleQty') : 0;
    var exclude = isEdit ? App.state.hrcSelId : null;
    if (hasM && !(mq > 0)) e.maleQty = 'Male allocated quantity must be greater than 0.';
    if (hasF && !(fq > 0)) e.femaleQty = 'Female allocated quantity must be greater than 0.';
    var qty = r2((mq || 0) + (fq || 0)), area = num('area'), sow = num('sowingArea'), ins = num('inspectedArea'), pas = num('passedArea'), exp = num('expectedQty');
    if (!(area > 0)) e.area = 'Area must be greater than 0.';
    if (sow != null && (sow < 0 || (area > 0 && sow > area))) e.sowingArea = 'Sowing area cannot be more than the area.';
    if (ins != null && (ins < 0 || (sow != null && ins > sow) || (sow == null && area > 0 && ins > area))) e.inspectedArea = 'Inspected area cannot be more than the sowing area.';
    if (pas != null && (pas < 0 || (ins != null && pas > ins))) e.passedArea = ins == null ? 'Enter the inspected area first.' : 'Passed area cannot be more than the inspected area.';
    if (pas != null && ins == null) e.passedArea = 'Enter the inspected area first.';
    if (!(exp >= 0) || exp === null) e.expectedQty = 'Expected quantity is required.';
    if (!f.distDate) e.distDate = 'Distribution date is required.';
    document.querySelectorAll && Array.prototype.forEach.call(document.querySelectorAll('[id^="hrcerr-"]') || [], function (x) { x.style.display = 'none'; });
    var keys = Object.keys(e);
    ['season', 'crop', 'variety', 'ptype', 'maleParent', 'femaleParent', 'memberId', 'memberName', 'memberMobile', 'district', 'block', 'village', 'gp', 'allocQty', 'maleQty', 'femaleQty', 'area', 'sowingArea', 'inspectedArea', 'passedArea', 'expectedQty', 'distDate'].forEach(function (k) {
      var el = document.getElementById('hrcerr-' + k);
      if (el) { el.textContent = e[k] || ''; el.style.display = e[k] ? 'block' : 'none'; }
    });
    if (keys.length) { App.showToast('Please fix the highlighted fields.'); return; }

    var m = isOther ? null : memberById(f.memberId);
    var rec = {
      finYear: f.finYear || finYear(), season: f.season, crop: f.crop, variety: f.variety, parentalType: types.join(', '), maleParent: male, femaleParent: female,
      society: f.society, societyMobile: f.societyMobile, memberType: isOther ? 'Other' : 'Onboarded', memberId: isOther ? '' : f.memberId,
      memberName: isOther ? String(f.memberName).trim() : (m ? m.name : f.memberName), memberMobile: isOther ? f.memberMobile : (m ? m.mobile : f.memberMobile),
      district: f.district, block: f.block, village: f.village, gp: f.gp,
      allocQty: qty, maleQty: mq || 0, femaleQty: fq || 0, area: area, sowingArea: sow == null ? '' : sow, inspectedArea: ins == null ? '' : ins, passedArea: pas == null ? '' : pas, expectedQty: exp, distDate: f.distDate
    };
    if (isEdit) {
      Object.assign(byId(App.state.hrcSelId), rec, { updatedAt: today() });
      App.showToast('Distribution updated.');
    } else {
      var max = App.hrcList().reduce(function (t, d) { return Math.max(t, parseInt(String(d.id).replace(/\D/g, ''), 10) || 0); }, 0);
      App.hrcList().unshift(Object.assign({ id: 'HRC-' + String(max + 1).padStart(3, '0'), createdAt: today() }, rec));
      App.showToast('Hybrid seed distributed to ' + rec.memberName + '.');
    }
    App.state.hrcForm = null; App.state.hrcSelId = null;
    App.navigate(base());
  };

  // ── Dashboard + list ──
  var areaTxt = function (v) { return v === '' || v == null ? '—' : v + ' ha'; };
  App.renderHrcList = function () {
    var st = App.hrcStats(), f = App.state.hrcFilter, q = String(f.search || '').toLowerCase();
    var list = App.hrcList().filter(function (d) {
      return (!f.season || d.season === f.season) && (!f.crop || d.crop === f.crop)
        && (!q || [d.variety, d.memberName, d.village, d.maleParent, d.femaleParent].join(' ').toLowerCase().indexOf(q) > -1);
    });
    var crops = []; App.hrcList().forEach(function (d) { if (crops.indexOf(d.crop) < 0) crops.push(d.crop); });
    var box = function (label, val, sub, color, icon) {
      return '<div class="stat-card" style="border-left-color:' + color + ';"><div class="stat-icon" style="background:' + color + '1A;"><span class="material-icons" style="color:' + color + ';">' + icon + '</span></div>'
        + '<div class="stat-info"><div class="value">' + val + '</div><div class="label">' + label + '</div>' + (sub ? '<div style="font-size:.7rem;color:#9E9E9E;">' + sub + '</div>' : '') + '</div></div>';
    };
    var dist = isDist(), b = base();
    var sum = function (k) { return r2(list.reduce(function (t, d) { return t + (+d[k] || 0); }, 0)); };
    var head = dist
      ? ['Proc. Year', 'Season', 'Crop', 'Hybrid Variety', 'Member', 'Village', 'Alloc Qty (Qt)', 'Area (ha)', 'Expected Qty (Qt)', 'Dist. Date']
      : ['Proc. Year', 'Season', 'Crop', 'Hybrid Variety', 'Member', 'Village', 'Alloc Qty (Qt)', 'Area (ha)', 'Passed Area (ha)', 'Expected Qty (Qt)', 'Dist. Date'];
    App._reportData = App._reportData || {};
    App._reportData[b] = {
      title: dist ? 'Hybrid Seed Distribution to Member' : 'Hybrid Seed Recollection', subtitle: list.length + ' distributions', head: head,
      rows: list.map(function (d) {
        var r = [d.finYear, d.season, d.crop, d.variety + ' (' + [d.maleParent, d.femaleParent].filter(Boolean).join(' x ') + ')', d.memberName + (d.memberType === 'Other' ? ' (Other)' : ' (' + d.memberId + ')'), d.village, d.allocQty, d.area];
        return r.concat(dist ? [] : [d.passedArea]).concat([d.expectedQty, d.distDate]);
      }),
      foot: [['Total', '', '', '', '', '', sum('allocQty'), sum('area')].concat(dist ? [] : [sum('passedArea')]).concat([sum('expectedQty'), ''])]
    };
    var rows = list.map(function (d) {
      return '<tr><td>' + esc(d.finYear) + '</td><td>' + esc(d.season) + '</td><td>' + esc(d.crop) + '</td>'
        + '<td><div style="font-weight:500;">' + esc(d.variety) + '</div><div style="font-size:.72rem;color:#9E9E9E;">' + esc(d.maleParent || '—') + ' x ' + esc(d.femaleParent || '—') + '</div></td>'
        + '<td>' + esc(d.memberName) + '<div style="font-size:.72rem;color:#9E9E9E;">' + (d.memberType === 'Other' ? 'Other (not onboarded)' : esc(d.memberId)) + '</div></td>'
        + '<td>' + esc(d.village) + '</td><td style="font-weight:600;color:#2E7D32;">' + d.allocQty + ' Qt<div style="font-size:.7rem;color:#9E9E9E;font-weight:400;">M ' + (d.maleQty || 0) + ' / F ' + (d.femaleQty || 0) + '</div></td><td>' + areaTxt(d.area) + '</td>' + (dist ? '' : '<td>' + areaTxt(d.passedArea) + '</td>')
        + '<td>' + d.expectedQty + ' Qt</td><td>' + esc(d.distDate) + '</td>'
        + '<td><div class="action-btns"><button class="btn btn-info btn-sm" title="View" onclick="App.state.hrcSelId=\'' + d.id + '\';App.navigate(\'' + base() + '-view\')"><span class="material-icons" style="font-size:14px;">visibility</span></button>'
        + '<button class="btn btn-warning btn-sm" title="Edit" onclick="App.state.hrcSelId=\'' + d.id + '\';App.state.hrcForm=null;App.navigate(\'' + base() + '-edit\')"><span class="material-icons" style="font-size:14px;">edit</span></button></div></td></tr>';
    }).join('');
    var o = function (arr, s, all) { return '<option value="">' + all + '</option>' + arr.map(function (x) { return '<option' + (x === s ? ' selected' : '') + '>' + x + '</option>'; }).join(''); };
    return '<div class="page-header" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">'
      + (dist ? '<div><h1>Hybrid Seed Distribution to Member</h1><p>Distribute the society\'s hybrid seed to members</p></div>'
        : '<div><h1>Hybrid Seed Recollection Management</h1><p>Distribute the society\'s hybrid seed to members and track area, inspection and expected produce</p></div>')
      + '<button class="btn btn-primary" onclick="App.state.hrcForm=null;App.state.hrcSelId=null;App.navigate(\'' + base() + '-add\')"><span class="material-icons">add</span> New Distribution</button></div>'
      + '<div class="stats-grid" style="margin-bottom:16px;">'
      + box('Total Hybrid Seed', st.received + ' Qt', 'Available: ' + st.available + ' Qt', '#2E7D32', 'grass')
      + box('Male Variety Stock', st.male + ' Qt', 'Available', '#1565C0', 'male')
      + box('Female Variety Stock', st.female + ' Qt', 'Available', '#AD1457', 'female')
      + box('Members Distributed', st.members, '', '#6A1B9A', 'groups')
      + box('Total Stock Distributed', st.distributed + ' Qt', '', '#E65100', 'local_shipping')
      + '</div>'
      + '<div class="search-bar" style="margin-bottom:16px;flex-wrap:wrap;">'
      + '<div class="search-field"><label>Search</label><input class="form-control" placeholder="Variety, Member, Village..." value="' + esc(f.search) + '" onchange="App.state.hrcFilter.search=this.value;App.render()"></div>'
      + '<div class="search-field"><label>Season</label><select class="form-control" onchange="App.state.hrcFilter.season=this.value;App.render()">' + o(['Kharif', 'Rabi', 'Summer'], f.season, 'All Seasons') + '</select></div>'
      + '<div class="search-field"><label>Crop</label><select class="form-control" onchange="App.state.hrcFilter.crop=this.value;App.render()">' + o(crops, f.crop, 'All Crops') + '</select></div>'
      + '<div class="search-field"><label>&nbsp;</label><button class="btn btn-gray btn-sm" onclick="App.state.hrcFilter={search:\'\',season:\'\',crop:\'\'};App.render()"><span class="material-icons">clear</span> Reset</button></div></div>'
      + '<div class="card"><div class="card-header" style="display:flex;justify-content:space-between;align-items:center;"><h3>Hybrid Seed Distributions <span style="color:#757575;font-weight:400;font-size:.85rem;">(' + list.length + ' records)</span></h3>'
      + (App.reportButtons ? App.reportButtons(b) : '') + '</div>'
      + '<div class="card-body" style="padding:0;"><div class="table-wrap"><table><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '<th>Actions</th></tr></thead><tbody>'
      + (rows || '<tr><td colspan="' + (head.length + 1) + '" style="text-align:center;padding:40px;color:#9E9E9E;">No hybrid seed distributed yet.</td></tr>')
      + '</tbody></table></div></div></div>';
  };

  App.renderHrcView = function () {
    var d = byId(App.state.hrcSelId);
    if (!d) return '<div class="page-header"><h1>Not Found</h1></div>';
    var row = function (l, v) { return '<div class="invoice-row"><span class="label">' + l + '</span><span class="value">' + (v === '' || v == null ? '—' : esc(v)) + '</span></div>'; };
    var grp = function (t, body) { return '<div class="card-header" style="border-top:1px solid #E0E0E0;"><h3>' + t + '</h3></div><div class="card-body">' + body + '</div>'; };
    return '<div class="page-header"><h1>Hybrid Seed Distribution Details</h1></div><div class="card" style="max-width:760px;">'
      + grp('Hybrid Seed Details', row('Procurement Year', d.finYear) + row('Season', d.season) + row('Crop', d.crop) + row('Hybrid Seed Variety', d.variety)
        + row('Parental Seed Variety', d.parentalType) + row('Male Parent Variety', d.maleParent) + row('Female Parent Variety', d.femaleParent))
      + grp('Society Details', row('Society Name', d.society) + row('Society Mobile Number', d.societyMobile))
      + grp('Member Details', row('Member Name', d.memberName + (d.memberType === 'Other' ? ' (Other - not onboarded)' : ' (' + d.memberId + ')')) + row('Member Mobile Number', d.memberMobile)
        + row('District', d.district) + row('Block', d.block) + row('Village', d.village) + row('Gram Panchayat', d.gp))
      + grp('Quantity &amp; Area', row('Male Allocated Quantity (Qt)', d.maleQty) + row('Female Allocated Quantity (Qt)', d.femaleQty) + row('Total Allocated Quantity (Qt)', d.allocQty) + row('Area (Hectare)', d.area) + (isDist() ? '' : row('Sowing Area (Hectare)', d.sowingArea)
        + row('Inspected Area (Hectare)', d.inspectedArea) + row('Passed Area (Hectare)', d.passedArea)) + row('Expected Quantity (Qt)', d.expectedQty) + row('Distribution Date', d.distDate))
      + '<div class="card-header" style="border-top:1px solid #E0E0E0;border-bottom:none;justify-content:flex-end;"><div style="display:flex;gap:8px;">'
      + '<button class="btn btn-gray" onclick="App.navigate(\'' + base() + '\')"><span class="material-icons">arrow_back</span> Back</button>'
      + '<button class="btn btn-warning" onclick="App.state.hrcForm=null;App.navigate(\'' + base() + '-edit\')"><span class="material-icons">edit</span> Edit</button></div></div></div>';
  };

  // ══════════════════════════════════════════════
  // RECOLLECTION (Hybrid Seed Recollection Management tab)
  // A recollection completes a distribution: area inspection + produce taken back from the member,
  // grading, lot / tag, sample, certification result (pass and fail quantity) and packing.
  // ══════════════════════════════════════════════
  var RC_FIELDS = ['recolDate', 'maleRecQty', 'femaleRecQty', 'hybridRecQty', 'area', 'sowingArea', 'inspectedArea', 'passedArea', 'actualQty', 'gradedQty', 'lotNo', 'tagNo', 'sampleQty', 'passQty', 'failQty', 'packedQty', 'remarks'];
  // Demo: the first distribution is already recollected.
  (function () {
    var d = App.state.hybridRecollection[0];
    if (d) Object.assign(d, {
      recollected: true, recolDate: '2025-10-20', recolTypes: 'Hybrid', maleRecQty: 0, femaleRecQty: 0, hybridRecQty: 30, actualQty: 30, gradedQty: 27, gradedLoss: 3, lotNo: 'HY-MZ-25-001', tagNo: 'TAG-HY-250117',
      sampleQty: 2, resultTypes: 'Pass, Fail', passQty: 25, failQty: 2, certResult: 'Partially Passed', packedQty: 25, remarks: ''
    });
  }());
  App.state.rcForm = null;
  var certResult = function (pass, fail) { return pass > 0 && fail > 0 ? 'Partially Passed' : pass > 0 ? 'Passed' : fail > 0 ? 'Failed' : ''; };
  var RF = function () { return App.state.rcForm; };
  // Member key: onboarded member id, or name + mobile for a member who is not onboarded.
  var memberKey = function (d) { return d.memberId ? d.memberId : 'other:' + String(d.memberName || '').toLowerCase() + ':' + (d.memberMobile || ''); };
  var pendingFor = function (key, keepId) { return App.hrcList().filter(function (x) { return memberKey(x) === key && (!x.recollected || x.id === keepId); }); };
  var resTypes = function () { return App.msValues('rc-result'); };
  var recTypes = function () { return App.msValues('rc-type'); };
  var REC = [['Male', 'maleRecQty', 'rc-mrec-wrap'], ['Female', 'femaleRecQty', 'rc-frec-wrap'], ['Hybrid', 'hybridRecQty', 'rc-hrec-wrap']];
  // Actual Quantity = sum of the ticked Male / Female / Hybrid quantities.
  var actualOf = function (f) { var t = recTypes(); return r2(REC.reduce(function (s, x) { return s + (t.indexOf(x[0]) > -1 ? Number(f[x[1]]) || 0 : 0); }, 0)); };
  App.rcRecTypes = function (arr) {
    REC.forEach(function (x) { var w = document.getElementById(x[2]); if (w) w.style.display = arr.indexOf(x[0]) > -1 ? '' : 'none'; });
    App.rcSet('_', '');
  };

  App.rcSet = function (k, v) {
    var f = RF(); if (!f) return; f[k] = v;
    f.actualQty = recTypes().length ? actualOf(f) : '';
    var act = document.getElementById('rc-actual'); if (act) act.value = f.actualQty === '' ? '—' : f.actualQty + ' Qt';
    var n = function (x) { return f[x] === '' || f[x] == null ? null : Number(f[x]); };
    var t = resTypes();
    var loss = document.getElementById('rc-loss');
    if (loss) loss.value = n('actualQty') != null && n('gradedQty') != null ? r2(n('actualQty') - n('gradedQty')) + ' Qt' : '—';
    var res = document.getElementById('rc-result-txt');
    if (res) res.value = certResult(t.indexOf('Pass') > -1 ? n('passQty') || 0 : 0, t.indexOf('Fail') > -1 ? n('failQty') || 0 : 0) || '—';
  };
  // Result multi-select (Pass / Fail): show only the ticked quantity box(es).
  App.rcResultTypes = function (arr) {
    [['Pass', 'rc-pass-wrap'], ['Fail', 'rc-fail-wrap']].forEach(function (x) {
      var w = document.getElementById(x[1]); if (w) w.style.display = arr.indexOf(x[0]) > -1 ? '' : 'none';
    });
    App.rcSet('_', '');
  };
  // Load a distribution into the form (its details are auto-filled; area comes from the distribution).
  var loadDist = function (f, d) {
    f.distId = d ? d.id : '';
    RC_FIELDS.forEach(function (k) { f[k] = d && d[k] != null ? d[k] : ''; });
    if (!f.recolDate) f.recolDate = today();
    var t = d && d.resultTypes ? String(d.resultTypes).split(',').map(function (x) { return x.trim(); }).filter(Boolean) : [];
    App.msSetValues('rc-result', t);
    App.msSetValues('rc-type', d && d.recolTypes ? String(d.recolTypes).split(',').map(function (x) { return x.trim(); }).filter(Boolean) : []);
  };
  App.rcPickMember = function (key) {
    var f = RF(); if (!f) return;
    f.memberKey = key;
    var list = key ? pendingFor(key) : [];
    loadDist(f, list.length === 1 ? list[0] : null);   // one distribution: auto-select it
    App.render();
  };
  App.rcPickDist = function (id) {
    var f = RF(); if (!f) return;
    var d = byId(id);
    if (d) f.memberKey = memberKey(d);
    loadDist(f, d);
    App.render();
  };

  App.renderRecolForm = function (mode) {
    var isEdit = mode === 'edit';
    if (!RF()) {
      var src = isEdit ? byId(App.state.hrcSelId) : null;
      if (isEdit && !src) return '<div class="page-header"><h1>Not Found</h1></div>';
      App.state.rcForm = { memberKey: src ? memberKey(src) : '' };
      loadDist(App.state.rcForm, src);
    }
    var f = RF(), d = byId(f.distId);
    // Members with a distribution waiting for recollection.
    var mem = [];
    App.hrcList().forEach(function (x) {
      if (x.recollected && x.id !== f.distId) return;
      var k = memberKey(x);
      if (!mem.some(function (m) { return m.k === k; })) mem.push({ k: k, l: x.memberName + (x.memberType === 'Other' ? ' (Other - not onboarded)' : ' (' + x.memberId + ')') + ' - ' + x.village });
    });
    var memSel = '<div class="form-group"><label>Member Name' + req + '</label>'
      + '<select class="form-control" onchange="App.rcPickMember(this.value)"' + (isEdit ? ' disabled' : '') + '>'
      + '<option value="">' + (mem.length ? 'Select member' : 'No member pending recollection') + '</option>'
      + mem.map(function (m) { return '<option value="' + esc(m.k) + '"' + (m.k === f.memberKey ? ' selected' : '') + '>' + esc(m.l) + '</option>'; }).join('')
      + '</select>' + err('memberKey') + '</div>';
    var dists = f.memberKey ? pendingFor(f.memberKey, f.distId) : [];
    var distSel = dists.length > 1
      ? '<div class="form-group"><label>Hybrid Seed Distributed' + req + '</label><select class="form-control" onchange="App.rcPickDist(this.value)"' + (isEdit ? ' disabled' : '') + '>'
      + '<option value="">Select distribution</option>'
      + dists.map(function (x) { return '<option value="' + x.id + '"' + (x.id === f.distId ? ' selected' : '') + '>' + esc(x.crop + ' ' + x.variety + ' - ' + x.allocQty + ' Qt (' + x.season + ' ' + x.finYear + ')') + '</option>'; }).join('')
      + '</select>' + err('distId') + '</div>'
      : '';
    var section = function (icon, title, body) {
      return '<div class="form-section"><div class="form-section-title"><span class="material-icons">' + icon + '</span> ' + title + '</div><div class="form-grid">' + body + '</div></div>';
    };
    var v = function (k) { return d ? d[k] : ''; };
    var rin = function (label, key, type, ph, required, extra) {
      return '<div class="form-group"><label>' + label + (required ? req : '') + '</label><input type="' + type + '" class="form-control" value="' + esc(f[key]) + '" placeholder="' + (ph || '') + '" oninput="App.rcSet(\'' + key + '\',this.value)"' + (extra || '') + '>' + err(key) + '</div>';
    };
    var num = function (k) { return f[k] === '' || f[k] == null ? null : Number(f[k]); };
    var loss = num('actualQty') != null && num('gradedQty') != null ? r2(num('actualQty') - num('gradedQty')) + ' Qt' : '—';
    var t = resTypes(), rt = recTypes();
    var wrapIn = function (wrap, show, html) { return html.replace('<div class="form-group">', '<div class="form-group" id="' + wrap + '"' + (show ? '' : ' style="display:none;"') + '>'); };

    var body = section('person_search', 'Select Member', memSel + distSel
      + (f.memberKey && !dists.length ? '<div style="color:#E65100;font-size:.82rem;align-self:center;">No pending distribution for this member.</div>' : ''));
    if (d) {
      body += section('grass', 'Distributed Hybrid Seed (auto-filled)', ro('Procurement Year', v('finYear')) + ro('Season', v('season')) + ro('Crop', v('crop')) + ro('Hybrid Seed Variety', v('variety'))
        + ro('Parental Seed Variety', v('parentalType')) + (v('maleParent') ? ro('Male Parent Variety', v('maleParent')) : '') + (v('femaleParent') ? ro('Female Parent Variety', v('femaleParent')) : '')
        + ro('Male Allocated Quantity (Qt)', v('maleQty') || 0) + ro('Female Allocated Quantity (Qt)', v('femaleQty') || 0) + ro('Total Allocated Quantity (Qt)', v('allocQty')) + ro('Expected Quantity (Qt)', v('expectedQty')) + ro('Distribution Date', v('distDate')))
        + section('apartment', 'Society &amp; Member Details (auto-filled)', ro('Society Name', v('society')) + ro('Society Mobile Number', v('societyMobile'))
          + ro('Member Mobile Number', v('memberMobile')) + ro('District', v('district')) + ro('Block', v('block')) + ro('Village', v('village')) + ro('Gram Panchayat', v('gp')))
        + section('fact_check', 'Area &amp; Field Inspection',
          rin('Area (Hectare)', 'area', 'number', 'e.g. 2.5', true)
          + rin('Sowing Area (Hectare)', 'sowingArea', 'number', 'e.g. 2.5', true)
          + rin('Inspected Area (Hectare)', 'inspectedArea', 'number', 'e.g. 2.4', true)
          + rin('Passed Area (Hectare)', 'passedArea', 'number', 'e.g. 2.2', true))
        + section('inventory', 'Recollection &amp; Grading',
          rin('Recollection Date', 'recolDate', 'date', '', true)
          + '<div class="form-group"><label>Recollection Type' + req + '</label>' + App.msRender('rc-type', ['Male', 'Female', 'Hybrid'], false, '', App.rcRecTypes, 'Type') + err('recolType') + '</div>'
          + wrapIn('rc-mrec-wrap', rt.indexOf('Male') > -1, rin('Male Seed Quantity (Qt)', 'maleRecQty', 'number', 'Male seed recollected', true))
          + wrapIn('rc-frec-wrap', rt.indexOf('Female') > -1, rin('Female Seed Quantity (Qt)', 'femaleRecQty', 'number', 'Female seed recollected', true))
          + wrapIn('rc-hrec-wrap', rt.indexOf('Hybrid') > -1, rin('Hybrid Seed Quantity (Qt)', 'hybridRecQty', 'number', 'Hybrid seed recollected', true))
          + ro('Actual Quantity (Qt)', rt.length ? actualOf(f) + ' Qt' : '—', 'rc-actual') + err('actualQty')
          + rin('Graded Seed Quantity (Qt)', 'gradedQty', 'number', 'After grading', true)
          + rin('Lot Number', 'lotNo', 'text', 'e.g. HY-MZ-25-002', true)
          + rin('Tag Number', 'tagNo', 'text', 'e.g. TAG-HY-250118', true)
          + rin('Sample Seed Quantity (Kg)', 'sampleQty', 'number', 'Sample sent for testing', true))
        + section('verified', 'Result for Certification',
          '<div class="form-group"><label>Result' + req + '</label>' + App.msRender('rc-result', ['Pass', 'Fail'], false, '', App.rcResultTypes, 'Result') + err('result') + '</div>'
          + wrapIn('rc-pass-wrap', t.indexOf('Pass') > -1, rin('Pass Quantity (Qt)', 'passQty', 'number', 'Quantity passed', true))
          + wrapIn('rc-fail-wrap', t.indexOf('Fail') > -1, rin('Fail Quantity (Qt)', 'failQty', 'number', 'Quantity failed', true))
          + ro('Certification Result', certResult(t.indexOf('Pass') > -1 ? num('passQty') || 0 : 0, t.indexOf('Fail') > -1 ? num('failQty') || 0 : 0) || '—', 'rc-result-txt')
          + ro('Graded Loss (Qt)', loss, 'rc-loss')
          + rin('Packed Quantity (Qt)', 'packedQty', 'number', 'Packed from passed seed', true))
        + '<div style="font-size:.75rem;color:#757575;margin:-6px 0 12px;">Passed Area ≤ Inspected Area ≤ Sowing Area ≤ Area. Actual Quantity = Male + Female + Hybrid quantity. Graded Loss = Actual Quantity - Graded Seed Quantity. Pass + Fail Quantity = Graded Seed Quantity. Packed Quantity cannot be more than the Pass Quantity.</div>'
        + '<div class="form-group"><label>Remarks</label><textarea class="form-control" rows="2" oninput="App.rcSet(\'remarks\',this.value)">' + esc(f.remarks) + '</textarea></div>';
    }
    return '<div class="page-header"><h1>' + (isEdit ? 'Edit' : 'New') + ' Hybrid Seed Recollection</h1><p>Select the member: the hybrid seed distributed to them is filled automatically. Then enter the inspection, grading, certification result and packing.</p></div>'
      + '<div class="card"><div class="card-body">' + body
      + '<div class="form-actions"><button class="btn btn-gray" onclick="App.navigate(\'soc-hrc\')"><span class="material-icons">close</span> Cancel</button>'
      + (d ? '<button class="btn btn-primary" onclick="App.rcSave(\'' + mode + '\')"><span class="material-icons">' + (isEdit ? 'save' : 'add_circle') + '</span> ' + (isEdit ? 'Update Recollection' : 'Save Recollection') + '</button>' : '')
      + '</div></div></div>';
  };

  App.rcSave = function (mode) {
    var f = RF(); if (!f) return;
    var d = byId(f.distId), e = {};
    var num = function (k) { return f[k] === '' || f[k] == null ? null : Number(f[k]); };
    var t = resTypes(), hasP = t.indexOf('Pass') > -1, hasF = t.indexOf('Fail') > -1;
    var rt = recTypes();
    if (!rt.length) e.recolType = 'Select Male, Female or Hybrid.';
    REC.forEach(function (x) { if (rt.indexOf(x[0]) > -1 && !(Number(f[x[1]]) > 0)) e[x[1]] = x[0] + ' seed quantity must be greater than 0.'; });
    f.actualQty = rt.length ? actualOf(f) : '';
    if (!f.memberKey) e.memberKey = 'Select the member.';
    else if (!d) e.distId = 'Select the distribution.';
    var area = num('area'), sow = num('sowingArea'), ins = num('inspectedArea'), pas = num('passedArea');
    var act = num('actualQty'), gr = num('gradedQty'), smp = num('sampleQty'), pq = hasP ? num('passQty') : 0, fq = hasF ? num('failQty') : 0, pk = num('packedQty');
    if (area == null || area <= 0) e.area = 'Area must be greater than 0.';
    if (sow == null || sow <= 0) e.sowingArea = 'Sowing area is required.'; else if (area != null && sow > area) e.sowingArea = 'Sowing area cannot be more than the area.';
    if (ins == null || ins < 0) e.inspectedArea = 'Inspected area is required.'; else if (sow != null && ins > sow) e.inspectedArea = 'Inspected area cannot be more than the sowing area.';
    if (pas == null || pas < 0) e.passedArea = 'Passed area is required.'; else if (ins != null && pas > ins) e.passedArea = 'Passed area cannot be more than the inspected area.';
    if (!f.recolDate) e.recolDate = 'Recollection date is required.';
    else if (d && d.distDate && f.recolDate < d.distDate) e.recolDate = 'Recollection date cannot be before the distribution date.';
    if (rt.length && (act == null || act <= 0) && !REC.some(function (x) { return e[x[1]]; })) e.actualQty = 'Actual quantity must be greater than 0.';
    if (gr == null || gr < 0) e.gradedQty = 'Graded seed quantity is required.'; else if (act != null && gr > act) e.gradedQty = 'Graded quantity cannot be more than the actual quantity.';
    if (!String(f.lotNo || '').trim()) e.lotNo = 'Lot number is required.';
    else if (App.hrcList().some(function (x) { return x.id !== f.distId && x.recollected && String(x.lotNo).toLowerCase() === String(f.lotNo).trim().toLowerCase(); })) e.lotNo = 'This lot number is already used.';
    if (!String(f.tagNo || '').trim()) e.tagNo = 'Tag number is required.';
    if (smp == null || smp < 0) e.sampleQty = 'Sample seed quantity is required.';
    if (!t.length) e.result = 'Select Pass, Fail or both.';
    if (hasP && (pq == null || pq <= 0)) e.passQty = 'Pass quantity is required.';
    if (hasF && (fq == null || fq <= 0)) e.failQty = 'Fail quantity is required.';
    if (t.length && !e.passQty && !e.failQty && gr != null && r2((pq || 0) + (fq || 0)) !== r2(gr)) e[hasF ? 'failQty' : 'passQty'] = 'Pass + Fail quantity must equal the graded seed quantity (' + gr + ' Qt).';
    if (pk == null || pk < 0) e.packedQty = 'Packed quantity is required.'; else if (pk > (pq || 0)) e.packedQty = 'Packed quantity cannot be more than the pass quantity.';
    ['memberKey', 'distId', 'result', 'recolType', 'actualQty'].concat(RC_FIELDS).forEach(function (k) {
      var el = document.getElementById('hrcerr-' + k);
      if (el) { el.textContent = e[k] || ''; el.style.display = e[k] ? 'block' : 'none'; }
    });
    if (Object.keys(e).length) { App.showToast('Please fix the highlighted fields.'); return; }
    Object.assign(d, {
      recollected: true, recolDate: f.recolDate, recolTypes: rt.join(', '),
      maleRecQty: rt.indexOf('Male') > -1 ? Number(f.maleRecQty) : 0, femaleRecQty: rt.indexOf('Female') > -1 ? Number(f.femaleRecQty) : 0, hybridRecQty: rt.indexOf('Hybrid') > -1 ? Number(f.hybridRecQty) : 0,
      area: area, sowingArea: sow, inspectedArea: ins, passedArea: pas, actualQty: act, gradedQty: gr, gradedLoss: r2(act - gr),
      lotNo: String(f.lotNo).trim(), tagNo: String(f.tagNo).trim(), sampleQty: smp, resultTypes: t.join(', '), passQty: pq || 0, failQty: fq || 0, certResult: certResult(pq || 0, fq || 0), packedQty: pk,
      remarks: f.remarks || '', updatedAt: today()
    });
    App.showToast(mode === 'edit' ? 'Recollection updated.' : 'Recollection saved for ' + d.memberName + '.');
    App.state.rcForm = null; App.state.hrcSelId = null;
    App.navigate('soc-hrc');
  };

  App.renderRecolList = function () {
    var f = App.state.hrcFilter, q = String(f.search || '').toLowerCase();
    var all = App.hrcList();
    var list = all.filter(function (d) {
      return (!f.season || d.season === f.season) && (!f.crop || d.crop === f.crop)
        && (!f.status || (f.status === 'Recollected' ? d.recollected : !d.recollected))
        && (!q || [d.variety, d.memberName, d.village, d.lotNo, d.tagNo].join(' ').toLowerCase().indexOf(q) > -1);
    });
    var done = all.filter(function (d) { return d.recollected; });
    var sum = function (arr, k) { return r2(arr.reduce(function (t, d) { return t + (+d[k] || 0); }, 0)); };
    var box = function (label, val, color, icon) {
      return '<div class="stat-card" style="border-left-color:' + color + ';"><div class="stat-icon" style="background:' + color + '1A;"><span class="material-icons" style="color:' + color + ';">' + icon + '</span></div>'
        + '<div class="stat-info"><div class="value">' + val + '</div><div class="label">' + label + '</div></div></div>';
    };
    var crops = []; all.forEach(function (d) { if (crops.indexOf(d.crop) < 0) crops.push(d.crop); });
    var o = function (arr, s, a) { return '<option value="">' + a + '</option>' + arr.map(function (x) { return '<option' + (x === s ? ' selected' : '') + '>' + x + '</option>'; }).join(''); };
    var head = ['Proc. Year', 'Season', 'Crop', 'Hybrid Variety', 'Member', 'Alloc Qty (Qt)', 'Passed Area (ha)', 'Actual Qty (Qt)', 'Graded Qty (Qt)', 'Lot No.', 'Tag No.', 'Pass / Fail (Qt)', 'Packed Qty (Qt)', 'Status'];
    var val = function (x, u) { return x === '' || x == null ? '—' : x + (u || ''); };
    var listHead = ['Proc. Year', 'Season', 'Crop', 'Hybrid Variety', 'Member', 'Alloc Qty (Qt)', 'Graded Qty (Qt)', 'Packed Qty (Qt)', 'Status'];
    App._reportData = App._reportData || {};
    App._reportData['soc-hrc'] = {
      title: 'Hybrid Seed Recollection', subtitle: list.length + ' records', head: head,
      rows: list.map(function (d) {
        return [d.finYear, d.season, d.crop, d.variety, d.memberName, d.allocQty, val(d.passedArea), val(d.actualQty), val(d.gradedQty), val(d.lotNo), val(d.tagNo),
        d.recollected ? d.passQty + ' / ' + d.failQty : '—', val(d.packedQty), d.recollected ? 'Recollected' : 'Pending Recollection'];
      }), foot: []
    };
    var rows = list.map(function (d) {
      return '<tr><td>' + esc(d.finYear) + '</td><td>' + esc(d.season) + '</td><td>' + esc(d.crop) + '</td>'
        + '<td><div style="font-weight:500;">' + esc(d.variety) + '</div><div style="font-size:.72rem;color:#9E9E9E;">' + esc(d.maleParent || '—') + ' x ' + esc(d.femaleParent || '—') + '</div></td>'
        + '<td>' + esc(d.memberName) + '<div style="font-size:.72rem;color:#9E9E9E;">' + esc(d.village) + '</div></td>'
        + '<td style="font-weight:600;color:#2E7D32;">' + d.allocQty + '</td><td>' + val(d.gradedQty) + '</td>'
        + '<td style="font-weight:600;">' + val(d.packedQty) + '</td>'
        + '<td>' + (d.recollected ? '<span class="badge badge-success">Recollected</span><div style="font-size:.7rem;color:#757575;margin-top:2px;">' + esc(d.certResult) + '</div>' : '<span class="badge badge-warning">Pending</span>') + '</td>'
        + '<td><div class="action-btns"><button class="btn btn-info btn-sm" title="View" onclick="App.state.hrcSelId=\'' + d.id + '\';App.navigate(\'soc-hrc-view\')"><span class="material-icons" style="font-size:14px;">visibility</span></button>'
        + (d.recollected
          ? '<button class="btn btn-warning btn-sm" title="Edit" onclick="App.state.hrcSelId=\'' + d.id + '\';App.state.rcForm=null;App.navigate(\'soc-hrc-edit\')"><span class="material-icons" style="font-size:14px;">edit</span></button>'
          : '<button class="btn btn-primary btn-sm" onclick="App.rcStart(\'' + d.id + '\')"><span class="material-icons" style="font-size:14px;">move_to_inbox</span> Recollect</button>')
        + '</div></td></tr>';
    }).join('');
    return '<div class="page-header" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">'
      + '<div><h1>Hybrid Seed Recollection Management</h1><p>Recollect the hybrid seed produce from members: inspection, grading, certification result and packing</p>'
      + '<button class="btn btn-primary" style="margin-top:10px;" onclick="App.rcStart(\'\')"><span class="material-icons">add</span> New Recollection</button></div></div>'
      + '<div class="stats-grid" style="margin-bottom:16px;">'
      + box('Pending Recollection', all.length - done.length, '#F9A825', 'hourglass_top')
      + box('Recollected', done.length, '#2E7D32', 'task_alt')
      + box('Actual Quantity', sum(done, 'actualQty') + ' Qt', '#1565C0', 'scale')
      + box('Graded Seed', sum(done, 'gradedQty') + ' Qt', '#6A1B9A', 'filter_alt')
      + box('Passed / Failed', sum(done, 'passQty') + ' / ' + sum(done, 'failQty') + ' Qt', '#00897B', 'verified')
      + box('Packed Quantity', sum(done, 'packedQty') + ' Qt', '#E65100', 'inventory_2')
      + '</div>'
      + '<div class="search-bar" style="margin-bottom:16px;flex-wrap:wrap;">'
      + '<div class="search-field"><label>Search</label><input class="form-control" placeholder="Variety, Member, Lot, Tag..." value="' + esc(f.search) + '" onchange="App.state.hrcFilter.search=this.value;App.render()"></div>'
      + '<div class="search-field"><label>Season</label><select class="form-control" onchange="App.state.hrcFilter.season=this.value;App.render()">' + o(['Kharif', 'Rabi', 'Summer'], f.season, 'All Seasons') + '</select></div>'
      + '<div class="search-field"><label>Crop</label><select class="form-control" onchange="App.state.hrcFilter.crop=this.value;App.render()">' + o(crops, f.crop, 'All Crops') + '</select></div>'
      + '<div class="search-field"><label>Status</label><select class="form-control" onchange="App.state.hrcFilter.status=this.value;App.render()">' + o(['Pending', 'Recollected'], f.status, 'All') + '</select></div>'
      + '<div class="search-field"><label>&nbsp;</label><button class="btn btn-gray btn-sm" onclick="App.state.hrcFilter={search:\'\',season:\'\',crop:\'\',status:\'\'};App.render()"><span class="material-icons">clear</span> Reset</button></div></div>'
      + '<div class="card"><div class="card-header" style="display:flex;justify-content:space-between;align-items:center;"><h3>Hybrid Seed Recollection <span style="color:#757575;font-weight:400;font-size:.85rem;">(' + list.length + ' records)</span></h3>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap;"><button class="btn btn-primary btn-sm" onclick="App.rcStart(\'\')"><span class="material-icons" style="font-size:16px;">add</span> New Recollection</button>'
      + (App.reportButtons ? App.reportButtons('soc-hrc') : '') + '</div></div>'
      + '<div class="card-body" style="padding:0;"><div class="table-wrap"><table><thead><tr>' + listHead.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '<th>Actions</th></tr></thead><tbody>'
      + (rows || '<tr><td colspan="' + (listHead.length + 1) + '" style="text-align:center;padding:40px;color:#9E9E9E;">No distributions found. Distribute hybrid seed from "Hybrid Seed Distribution to Member" first.</td></tr>')
      + '</tbody></table></div></div></div>';
  };
  // Open the recollection form (optionally for one distribution).
  App.rcStart = function (id) {
    App.state.rcForm = null; App.state.hrcSelId = null;
    App.navigate('soc-hrc-add');
    if (id) { App.renderRecolForm('add'); App.rcPickDist(id); }
  };

  // Recollection view = distribution details + recollection details.
  App.renderRecolView = function () {
    var d = byId(App.state.hrcSelId);
    var html = App.renderHrcView();
    if (!d) return html;
    var row = function (l, v) { return '<div class="invoice-row"><span class="label">' + l + '</span><span class="value">' + (v === '' || v == null ? '—' : esc(v)) + '</span></div>'; };
    var grp = function (t, body) { return '<div class="card-header" style="border-top:1px solid #E0E0E0;"><h3>' + t + '</h3></div><div class="card-body">' + body + '</div>'; };
    var u = function (x, s) { return x === '' || x == null ? '' : x + s; };
    var rc = d.recollected
      ? grp('Recollection &amp; Grading', row('Recollection Date', d.recolDate) + row('Recollection Type', d.recolTypes)
        + (d.maleRecQty ? row('Male Seed Quantity', u(d.maleRecQty, ' Qt')) : '') + (d.femaleRecQty ? row('Female Seed Quantity', u(d.femaleRecQty, ' Qt')) : '') + (d.hybridRecQty ? row('Hybrid Seed Quantity', u(d.hybridRecQty, ' Qt')) : '')
        + row('Actual Quantity', u(d.actualQty, ' Qt')) + row('Graded Seed Quantity', u(d.gradedQty, ' Qt'))
        + row('Graded Loss', u(d.gradedLoss, ' Qt')) + row('Lot Number', d.lotNo) + row('Tag Number', d.tagNo) + row('Sample Seed Quantity', u(d.sampleQty, ' Kg')))
      + grp('Result for Certification', row('Result', d.resultTypes) + row('Pass Quantity', u(d.passQty, ' Qt')) + row('Fail Quantity', u(d.failQty, ' Qt')) + row('Certification Result', d.certResult)
        + row('Packed Quantity', u(d.packedQty, ' Qt')) + row('Remarks', d.remarks))
      : grp('Recollection', '<div style="color:#E65100;font-size:.88rem;">Recollection is pending for this distribution.</div>');
    // Insert before the action bar; replace the Edit button with Recollect / Edit Recollection.
    var bar = html.lastIndexOf('<div class="card-header" style="border-top:1px solid #E0E0E0;border-bottom:none;');
    html = html.slice(0, bar) + rc + html.slice(bar);
    var act = d.recollected
      ? '<button class="btn btn-warning" onclick="App.state.rcForm=null;App.navigate(\'soc-hrc-edit\')"><span class="material-icons">edit</span> Edit Recollection</button>'
      : '<button class="btn btn-primary" onclick="App.rcStart(\'' + d.id + '\')"><span class="material-icons">move_to_inbox</span> Recollect</button>';
    return html.replace(/<button class="btn btn-warning" onclick="App\.state\.hrcForm=null;App\.navigate\('soc-hrc-edit'\)">[\s\S]*?<\/button>/, act);
  };

  // ── Router, header, sidebar ──
  var PAGES = {
    'soc-hrc': 'Hybrid Seed Recollection Management', 'soc-hrc-add': 'New Hybrid Seed Recollection', 'soc-hrc-edit': 'Edit Hybrid Seed Recollection', 'soc-hrc-view': 'Hybrid Seed Recollection Details',
    'soc-hds': 'Hybrid Seed Distribution to Member', 'soc-hds-add': 'New Hybrid Seed Distribution', 'soc-hds-edit': 'Edit Hybrid Seed Distribution', 'soc-hds-view': 'Hybrid Seed Distribution Details'
  };
  var _page = App.renderPage.bind(App);
  App.renderPage = function () {
    switch (this.state.currentPage) {
      case 'soc-hds': return App.renderHrcList();
      case 'soc-hds-add': return App.renderHrcForm('add');
      case 'soc-hds-edit': return App.renderHrcForm('edit');
      case 'soc-hds-view': return App.renderHrcView();
      case 'soc-hrc': return App.renderRecolList();
      case 'soc-hrc-add': return App.renderRecolForm('add');
      case 'soc-hrc-edit': return App.renderRecolForm('edit');
      case 'soc-hrc-view': return App.renderRecolView();
      default: return _page();
    }
  };
  var _head = App.renderHeader.bind(App);
  App.renderHeader = function () {
    var html = _head(), t = PAGES[this.state.currentPage];
    return t ? html.replace(/<span class="header-title">.*?<\/span>/, '<span class="header-title">' + t + '</span>') : html;
  };
  var _side = App.renderSocietySidebar.bind(App);
  App.renderSocietySidebar = function () {
    var p = String(this.state.currentPage || ''), html = _side();
    var nav = function (page, icon, label) {
      var on = !!PAGES[p] && p.indexOf(page) === 0;
      return '<div class="nav-item' + (on ? ' active' : '') + '" onclick="App.navigate(\'' + page + '\')"><span class="material-icons">' + icon + '</span><span>' + label + '</span></div>';
    };
    var item = nav('soc-hds', 'share', 'Hybrid Seed Distribution to Member') + nav('soc-hrc', 'recycling', 'Hybrid Seed Recollection Management');
    var re = /(<div class="nav-item[^"]*" onclick="App\.navigate\('soc-hybrid'\)">[\s\S]*?<\/span><\/div>)/;
    return re.test(html) ? html.replace(re, '$1' + item) : html;
  };
  // Leaving the form drops the unsaved buffer.
  var _nav = App.navigate.bind(App);
  App.navigate = function (page) {
    if (!/^soc-h(rc|ds)-(add|edit)$/.test(page)) { App.state.hrcForm = null; App.state.rcForm = null; }
    return _nav(page);
  };
}());
