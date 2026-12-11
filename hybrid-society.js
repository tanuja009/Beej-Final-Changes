/**
 * BEEJ SANGH — HYBRID SEED MANAGEMENT (Society side)
 *
 * When the admin allocates hybrid seed to a society, the society sees it here with all details.
 *  - Accept (remark optional) -> "Payment Now". Reject: remark mandatory.
 *  - Return: the society asks for a smaller quantity (male / female) with a mandatory remark;
 *    Beej Sangh sees the request, edits the allocation and re-allots it (response goes back to Pending).
 *  - After Accept, "Payment Now" appears. Payment uses the society's bank accounts (Bank Details tab)
 *    and the demo gateway (Success / Failure). A successful payment is recorded in Payment History.
 *
 * Pages: soc-hybrid (list), soc-hybrid-view (all details + actions).
 */
'use strict';
(function () {
  if (typeof App === 'undefined') return;

  // The society module always runs as SOC-001 in this wireframe.
  var MY_SOC = { code: 'SOC-001', name: 'Rampur Krishi Samiti' };
  var MODES = ['UPI Payment', 'Net Banking', 'Debit Card'];
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var money = function (n) { return App._hfMoney ? App._hfMoney(n) : '\u20B9 ' + n; };
  var today = function () { return new Date().toISOString().slice(0, 10); };

  App.state.hybridSocUi = { modal: null, id: null, action: null, accId: null, mode: '' };

  // ── Demo data: two more allocations for this society (one agreed and waiting for payment, one paid) ──
  (function seed() {
    var list = App.state.hybridAllocs || (App.state.hybridAllocs = []);
    var add = function (d) {
      if (list.some(function (r) { return r.id === d.id; })) return;
      var c = App._hfCalc(d.allocQty, d.seedPrice);
      list.push(Object.assign({
        finYear: '2025-2026', society: MY_SOC.name, socCode: MY_SOC.code, status: 'Allocated', activeStatus: 'Active',
        createdBy: 'Admin Sharma', remarks: '', parentVariety: [d.maleParent, d.femaleParent].filter(Boolean).join(' x '),
        seedAmount: c.seed, handlingCharges: c.handling, totalAmount: c.total, societyMobile: '9876543210'
      }, d));
    };
    add({
      id: 'HSA-004', season: 'Kharif', crop: 'Maize', variety: 'DHM-117', parentalType: 'Male, Female', maleParent: 'DMRH-202', femaleParent: 'PAC-B1',
      area: 12, sourceType: 'University', allocQty: 40, expectedProd: 160, allocDate: '2025-06-05', seedPrice: 3400, createdAt: '2025-06-05', updatedAt: '2025-06-08',
      societyResponse: 'Accepted', societyRemark: 'Quantity and price accepted.', responseDate: '2025-06-08', paymentStatus: 'Pending'
    });
    add({
      id: 'HSA-005', finYear: '2024-2025', season: 'Rabi', crop: 'Maize', variety: 'PAC-751', parentalType: 'Female', maleParent: '', femaleParent: 'PAC-A1',
      area: 8, sourceType: 'Research Institute', allocQty: 25, expectedProd: 100, allocDate: '2024-11-12', seedPrice: 3200, createdAt: '2024-11-12', updatedAt: '2024-11-20',
      societyResponse: 'Accepted', societyRemark: 'Agreed. Seed required before sowing.', responseDate: '2024-11-15',
      paymentStatus: 'Paid', paidOn: '2024-11-20', paymentMode: 'Net Banking', paymentAppId: ''
    });
    add({
      id: 'HSA-006', finYear: '2026-2027', season: 'Kharif', crop: 'Maize', variety: 'P-3396', parentalType: 'Male, Female', maleParent: 'PAC-A1', femaleParent: 'NK-M2',
      area: 10, sourceType: 'Research Institute', allocQty: 50, expectedProd: 200, allocDate: '2026-06-10', seedPrice: 3600, createdAt: '2026-06-10', updatedAt: '2026-06-10',
      societyResponse: 'Pending', paymentStatus: 'Pending'
    });
    if (App._hfMigrate) App._hfMigrate();
    var h1 = list.filter(function (r) { return r.id === 'HSA-001'; })[0];
    if (h1 && !h1.societyResponse) {
      h1.societyResponse = 'Returned'; h1.responseDate = '2024-05-14'; h1.societyRemark = 'Members need less seed this season.';
      h1.returnRequest = { maleQty: 30, femaleQty: 50, total: 80, remark: 'Members need less seed this season.', date: '2024-05-14' };
    }
    list.forEach(function (r) { if (!r.societyResponse) r.societyResponse = 'Pending'; if (!r.paymentStatus) r.paymentStatus = 'Pending'; });
    // Record the paid demo allocation in Payment History.
    var paid = list.filter(function (r) { return r.id === 'HSA-005'; })[0];
    if (paid && !paid.paymentAppId && App._payAdd && App.state.payments) {
      paid.paymentAppId = App._payAdd({ date: paid.paidOn, socCode: MY_SOC.code, society: MY_SOC.name, demandId: paid.id, crop: paid.crop, variety: paid.variety, type: 'Hybrid Seed (Full)', amount: paid.totalAmount, mode: paid.paymentMode }).id;
    }
  }());

  // Allocations shown to this society: its own, active, not cancelled.
  App.hsMine = function () {
    return (App.state.hybridAllocs || []).filter(function (r) {
      return (r.socCode === MY_SOC.code || r.society === MY_SOC.name) && (r.activeStatus || 'Active') === 'Active' && r.status !== 'Cancelled';
    });
  };
  var byId = function (id) { return (App.state.hybridAllocs || []).filter(function (r) { return r.id === id; })[0]; };
  var ui = function () { return App.state.hybridSocUi; };

  var respBadge = function (r) {
    var s = r.societyResponse || 'Pending';
    var cls = s === 'Accepted' ? 'badge-success' : s === 'Rejected' ? 'badge-danger' : s === 'Returned' ? 'badge-info' : 'badge-warning';
    return '<span class="badge ' + cls + '">' + (s === 'Pending' ? 'Pending Response' : s === 'Returned' ? 'Returned (Revision Requested)' : s) + '</span>';
  };
  App._hfRespBadge = respBadge;
  // Requested quantity text of a return.
  var reqText = function (r) {
    var q = r.returnRequest; if (!q) return '';
    return [q.maleQty ? 'Male ' + q.maleQty + ' Qt' : '', q.femaleQty ? 'Female ' + q.femaleQty + ' Qt' : ''].filter(Boolean).join(', ') + ' (total ' + q.total + ' Qt)';
  };
  var payBadge = function (r) {
    if (r.societyResponse !== 'Accepted') return '<span style="color:#9E9E9E;">—</span>';
    return r.paymentStatus === 'Paid' ? '<span class="badge badge-success">Paid</span>' : '<span class="badge badge-warning">Payment Pending</span>';
  };
  var actionBtns = function (r, big) {
    var sz = big ? '' : ' btn-sm';
    var b = '';
    if (!big) b += '<button class="btn btn-info btn-sm" title="View" onclick="App.state.hybridSelId=\'' + r.id + '\';App.navigate(\'soc-hybrid-view\')"><span class="material-icons" style="font-size:14px;">visibility</span></button>';
    if ((r.societyResponse || 'Pending') === 'Pending') {
      b += '<button class="btn btn-success' + sz + '" onclick="App.hsOpenResponse(\'' + r.id + '\',\'Accepted\')"><span class="material-icons" style="font-size:15px;">check_circle</span> Accept</button>'
        + '<button class="btn btn-danger' + sz + '" onclick="App.hsOpenResponse(\'' + r.id + '\',\'Rejected\')"><span class="material-icons" style="font-size:15px;">cancel</span> Reject</button>'
        + '<button class="btn btn-warning' + sz + '" onclick="App.hsOpenResponse(\'' + r.id + '\',\'Returned\')"><span class="material-icons" style="font-size:15px;">undo</span> Return</button>';
    } else if (r.societyResponse === 'Returned') {
      b += '<span style="font-size:.74rem;color:#1565C0;">Awaiting revised allocation</span>';
    } else if (r.societyResponse === 'Accepted' && r.paymentStatus !== 'Paid') {
      b += '<button class="btn btn-primary' + sz + '" onclick="App.hsPayNow(\'' + r.id + '\')"><span class="material-icons" style="font-size:15px;">payments</span> Payment Now</button>';
    } else if (r.societyResponse === 'Accepted' && r.paymentStatus === 'Paid') {
      b += '<button class="btn btn-outline' + sz + '" title="Download Invoice" onclick="App.hsDownloadInvoice(\'' + r.id + '\')"><span class="material-icons" style="font-size:15px;">receipt_long</span> Invoice</button>';
    }
    return b;
  };

  // ── List ──
  App.renderSocHybridList = function () {
    var mine = App.hsMine();
    var cnt = function (fn) { return mine.filter(fn).length; };
    var box = function (label, n, color, icon) {
      return '<div class="stat-card" style="border-left-color:' + color + ';"><div class="stat-icon" style="background:' + color + '1A;"><span class="material-icons" style="color:' + color + ';">' + icon + '</span></div>'
        + '<div class="stat-info"><div class="value">' + n + '</div><div class="label">' + label + '</div></div></div>';
    };
    var rows = mine.map(function (r) {
      return '<tr><td>' + esc(r.finYear || '—') + '</td><td>' + esc(r.season) + '</td><td>' + esc(r.crop || '—') + '</td>'
        + '<td><div style="font-weight:500;">' + esc(r.variety) + '</div>' + (r.maleParent || r.femaleParent ? '<div style="font-size:.72rem;color:#9E9E9E;">' + esc(r.maleParent || '—') + ' x ' + esc(r.femaleParent || '—') + '</div>' : '') + '</td>'
        + '<td style="font-weight:600;color:#2E7D32;">' + r.allocQty + ' Qt</td>'
        + '<td style="font-weight:700;color:#1B5E20;">' + (r.totalAmount == null ? '—' : money(r.totalAmount)) + '</td>'
        + '<td>' + esc(r.allocDate) + '</td><td>' + respBadge(r) + '</td><td>' + payBadge(r) + '</td>'
        + '<td><div class="action-btns">' + actionBtns(r, false) + '</div></td></tr>';
    }).join('');
    return '<div class="page-header"><h1>Hybrid Seed Management</h1><p>Hybrid seed allocated to ' + MY_SOC.name + ' by Beej Sangh. Accept and pay, reject with a remark, or return it asking for a smaller quantity.</p></div>'
      + '<div class="stats-grid" style="margin-bottom:16px;">'
      + box('Total Allocations', mine.length, '#2E7D32', 'grass')
      + box('Pending Response', cnt(function (r) { return r.societyResponse === 'Pending'; }), '#F9A825', 'hourglass_top')
      + box('Accepted', cnt(function (r) { return r.societyResponse === 'Accepted'; }), '#1565C0', 'check_circle')
      + box('Rejected', cnt(function (r) { return r.societyResponse === 'Rejected'; }), '#C62828', 'cancel')
      + box('Returned', cnt(function (r) { return r.societyResponse === 'Returned'; }), '#00897B', 'undo')
      + box('Paid', cnt(function (r) { return r.paymentStatus === 'Paid' && r.societyResponse === 'Accepted'; }), '#6A1B9A', 'paid')
      + '</div>'
      + '<div class="card"><div class="card-header"><h3>Hybrid Seed Allocations <span style="color:#757575;font-weight:400;font-size:.85rem;">(' + mine.length + ' records)</span></h3></div>'
      + '<div class="card-body" style="padding:0;"><div class="table-wrap"><table>'
      + '<thead><tr><th>Proc. Year</th><th>Season</th><th>Crop</th><th>Hybrid Variety</th><th>Alloc Qty</th><th>Total Amount</th><th>Alloc Date</th><th>Response</th><th>Payment</th><th>Actions</th></tr></thead><tbody>'
      + (rows || '<tr><td colspan="10" style="text-align:center;padding:40px;color:#9E9E9E;">No hybrid seed allocated to your society yet.</td></tr>')
      + '</tbody></table></div></div></div>'
      + App.hsModalHtml();
  };

  // ── View: all details + actions ──
  App.renderSocHybridView = function () {
    var r = byId(App.state.hybridSelId);
    if (!r) return '<div class="page-header"><h1>Not Found</h1></div>';
    var row = function (l, v) { return '<div class="invoice-row"><span class="label">' + l + '</span><span class="value">' + (v === '' || v == null ? '—' : v) + '</span></div>'; };
    var fields = (App._hfFields || []).filter(function (f) { return f[0] !== 'Society Response' && f[0] !== 'Society Remark' && f[0] !== 'Response Date' && f[0] !== 'Payment Status' && f[0] !== 'Application ID'; });
    var resp = row('Society Response', respBadge(r))
      + (r.societyResponse !== 'Pending' ? row('Society Remark', esc(r.societyRemark)) + row('Response Date', esc(r.responseDate)) : '')
      + (r.societyResponse === 'Returned' && r.returnRequest ? row('Requested Quantity', esc(reqText(r))) : '')
      + ((r.revisions || []).length ? row('Revised Allocations', (r.revisions || []).map(function (v) { return esc(v.date + ': ' + v.from + ' Qt to ' + v.to + ' Qt'); }).join('<br>')) : '')
      + (r.societyResponse === 'Accepted' ? row('Payment Status', payBadge(r)) : '')
      + (r.paymentStatus === 'Paid' ? row('Application ID', '<b>' + esc(r.paymentAppId || '—') + '</b>') + row('Paid On', esc(r.paidOn)) + row('Payment Mode', esc(r.paymentMode)) : '');
    var acts = actionBtns(r, true);
    return '<div class="page-header"><h1>Hybrid Seed Allocation Details</h1><p>' + MY_SOC.name + '</p></div>'
      + '<div class="card" style="max-width:760px;"><div class="card-header"><h3>Allocation Details</h3></div><div class="card-body">'
      + fields.map(function (f) { return row(f[0], f[1](r)); }).join('')
      + '</div><div class="card-header" style="border-top:1px solid #E0E0E0;"><h3>Society Response &amp; Payment</h3></div><div class="card-body">' + resp + '</div>'
      + '<div class="card-header" style="border-top:1px solid #E0E0E0;border-bottom:none;justify-content:flex-end;"><div style="display:flex;gap:8px;flex-wrap:wrap;">'
      + '<button class="btn btn-gray" onclick="App.navigate(\'soc-hybrid\')"><span class="material-icons">arrow_back</span> Back</button>' + acts
      + '</div></div></div>'
      + App.hsModalHtml();
  };

  // ── Agree / Disagree (remark mandatory) ──
  App.hsOpenResponse = function (id, action) { Object.assign(ui(), { modal: 'response', id: id, action: action }); App.render(); };
  App.hsClose = function () { ui().modal = null; App.render(); };
  var showErr = function (id, msg) { var e = document.getElementById(id); if (e) { e.textContent = msg; e.style.display = msg ? 'block' : 'none'; } };
  App.hsSubmitResponse = function () {
    var r = byId(ui().id); if (!r) return;
    var action = ui().action;
    var el = document.getElementById('hs-remark');
    var remark = el ? String(el.value || '').trim() : '';
    var ok = true;
    showErr('hs-remark-err', ''); showErr('hs-rmq-err', ''); showErr('hs-rfq-err', ''); showErr('hs-rq-err', '');
    if (action !== 'Accepted' && !remark) {
      showErr('hs-remark-err', action === 'Rejected' ? 'Remark is required for rejection.' : 'Remark is required for return.');
      if (el && el.style) el.style.borderColor = '#F44336';
      ok = false;
    }
    var req = null;
    if (action === 'Returned') {
      var g = function (id) { var x = document.getElementById(id); return x ? parseFloat(x.value) : NaN; };
      var mq = r.maleQty ? g('hs-rmq') : 0, fq = r.femaleQty ? g('hs-rfq') : 0;
      if (r.maleQty && (isNaN(mq) || mq < 0 || mq > r.maleQty)) { showErr('hs-rmq-err', 'Enter 0 to ' + r.maleQty + ' Qt.'); ok = false; }
      if (r.femaleQty && (isNaN(fq) || fq < 0 || fq > r.femaleQty)) { showErr('hs-rfq-err', 'Enter 0 to ' + r.femaleQty + ' Qt.'); ok = false; }
      var tot = Math.round(((mq || 0) + (fq || 0)) * 100) / 100;
      if (ok && !(tot > 0)) { showErr('hs-rq-err', 'Requested quantity must be greater than 0. Use Reject to refuse the allocation.'); ok = false; }
      else if (ok && tot >= (Number(r.allocQty) || 0)) { showErr('hs-rq-err', 'Requested quantity must be less than the allocated ' + r.allocQty + ' Qt. Use Accept for the full quantity.'); ok = false; }
      req = { maleQty: mq || 0, femaleQty: fq || 0, total: tot, remark: remark, date: today() };
    }
    if (!ok) return;
    r.societyResponse = action; r.societyRemark = remark; r.responseDate = today(); r.updatedAt = today();
    r.returnRequest = action === 'Returned' ? req : null;
    if (action === 'Accepted') r.paymentStatus = 'Pending';
    ui().modal = null;
    if (action === 'Accepted') {
      App.showToast('Allocation accepted. Make the payment now.');
      if ((App.state.socBankAccounts || []).length) { App.hsPayNow(r.id); return; }   // straight to Payment Now
    } else {
      App.showToast(action === 'Rejected' ? 'Allocation rejected. Beej Sangh has been informed.' : 'Allocation returned. Beej Sangh will send a revised allocation for ' + req.total + ' Qt.');
    }
    App.render();
  };

  // ── Payment Now ──
  App.hsPayNow = function (id) {
    var r = byId(id); if (!r || r.societyResponse !== 'Accepted' || r.paymentStatus === 'Paid') return;
    var accs = App.state.socBankAccounts || [];
    if (!accs.length) { App.showToast('Please add a bank account in Bank Details to make the payment.'); return; }
    Object.assign(ui(), { modal: 'pay', id: id, accId: accs.length === 1 ? accs[0].id : (ui().accId && accs.some(function (a) { return a.id === ui().accId; }) ? ui().accId : null), mode: ui().mode || '' });
    App.render();
  };
  App.hsPick = function (k, v) { ui()[k] = v; };
  App.hsProceed = function () {
    var e = document.getElementById('hs-pay-err');
    var err = !ui().accId ? 'Please select a bank account.' : !ui().mode ? 'Please select a payment mode.' : '';
    if (err) { if (e) { e.textContent = err; e.style.display = 'block'; } return; }
    ui().modal = 'gateway'; App.render();
  };
  App.hsGateway = function (ok) {
    var r = byId(ui().id); if (!r) return;
    if (!ok) { ui().modal = 'pay'; App.showToast('Payment failed. Please try again.'); App.render(); return; }
    r.paymentStatus = 'Paid'; r.paidOn = today(); r.paymentMode = ui().mode; r.updatedAt = today();
    var acc = (App.state.socBankAccounts || []).filter(function (a) { return a.id === ui().accId; })[0];
    if (acc) { r.paidFrom = acc.bank + ' · XXXX ' + String(acc.accNo).slice(-4); r.paidAcc = { bank: acc.bank, branch: acc.branch, accNo: acc.accNo, ifsc: acc.ifsc }; }
    r.txnRef = 'TXN-' + Date.now().toString(36).toUpperCase().slice(-9);
    if (App._payAdd && App.state.payments) {
      r.paymentAppId = App._payAdd({ date: r.paidOn, socCode: MY_SOC.code, society: MY_SOC.name, demandId: r.id, crop: r.crop, variety: r.variety, type: 'Hybrid Seed (Full)', amount: r.totalAmount, mode: r.paymentMode }).id;
    }
    ui().modal = 'paid'; App.render();
  };

  // ── Invoice (only for paid allocations) ──
  // Amount in words, Indian system (Lakh / Crore).
  var inWords = function (num) {
    var n = Math.round(Number(num) || 0);
    var ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    var tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    var two = function (x) { return x < 20 ? ones[x] : tens[Math.floor(x / 10)] + (x % 10 ? ' ' + ones[x % 10] : ''); };
    var three = function (x) { return (x >= 100 ? ones[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? two(x % 100) : ''); };
    if (!n) return 'Rupees Zero Only';
    var parts = [], cr = Math.floor(n / 10000000), lk = Math.floor(n / 100000) % 100, th = Math.floor(n / 1000) % 100, rest = n % 1000;
    if (cr) parts.push(three(cr) + ' Crore');
    if (lk) parts.push(two(lk) + ' Lakh');
    if (th) parts.push(two(th) + ' Thousand');
    if (rest) parts.push(three(rest));
    return 'Rupees ' + parts.join(' ') + ' Only';
  };
  var rs = function (n) { return Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

  // Same layout as the demand Payment Invoice (Full Payment 100%).
  App.hsInvoiceHtml = function (r) {
    var reg = (App.state.regSocieties || []).filter(function (s) { return s.societyCode === MY_SOC.code && !s.deleted; })[0] || {};
    var invNo = 'INV-HYB-' + String(r.paidOn || '').slice(0, 4) + '-' + String(r.id).replace(/^HSA-/, '');
    // Bank account used for the payment (older / demo records fall back to the society's registered account).
    var acc = r.paidAcc || (App.state.socBankAccounts || [])[0] || { bank: reg.bankName || 'State Bank of India', branch: reg.branch || 'Patan Branch', accNo: reg.accountNumber || '123456788901', ifsc: reg.ifscCode || 'SBIN0001234' };
    var txn = r.txnRef || ('TXN-' + String(r.id).replace(/\W/g, '') + String(r.paidOn || '').replace(/-/g, '').slice(2));
    var line = function (l, v, cls) { return '<div class="ln"><span>' + l + '</span><b' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(v == null || v === '' ? '—' : v) + '</b></div>'; };
    var box = function (title, body) { return '<div class="box"><div class="bt">' + title + '</div>' + body + '</div>'; };
    var sumRow = function (l, v, cls) { return '<div class="sr' + (cls ? ' ' + cls : '') + '"><span>' + l + '</span><b>Rs ' + rs(v) + '</b></div>'; };
    var parents = [r.maleParent ? 'Male: ' + r.maleParent : '', r.femaleParent ? 'Female: ' + r.femaleParent : ''].filter(Boolean).join(' · ');
    return '<!doctype html><html><head><meta charset="utf-8"><title>' + invNo + '</title><style>'
      + '*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#222;margin:0;padding:36px 40px;max-width:820px;margin:auto;font-size:13px}'
      + '.hd{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #2E7D32;padding-bottom:14px;margin-bottom:20px}'
      + '.hd h1{color:#1B5E20;margin:0 0 6px;font-size:24px}.addr{font-size:11.5px;color:#444;max-width:420px;line-height:1.5}.addr b{color:#222}'
      + '.ttl{text-align:right}.ttl h2{margin:0;color:#2E7D32;font-size:22px;letter-spacing:1px}.ttl .s{color:#555;font-size:11.5px;margin:4px 0 6px}'
      + '.pill{display:inline-block;background:#E8F5E9;color:#1B5E20;border:1px solid #A5D6A7;border-radius:12px;padding:3px 12px;font-weight:700;font-size:11px}'
      + '.two{display:flex;gap:18px;margin-bottom:18px}.box{flex:1;border:1px solid #ddd;border-radius:6px;padding:12px 14px}'
      + '.bt{color:#2E7D32;font-weight:700;font-size:11.5px;letter-spacing:.6px;border-bottom:1px solid #eee;padding-bottom:7px;margin-bottom:6px}'
      + '.ln{display:flex;justify-content:space-between;gap:10px;padding:4px 0;font-size:12px}.ln span{color:#666}.ln b{text-align:right}.ok{color:#2E7D32}'
      + 'table{width:100%;border-collapse:collapse;margin-bottom:14px}th{background:#E8F5E9;color:#1B5E20;font-size:11.5px;text-align:left;padding:8px 10px;border:1px solid #C8E6C9}'
      + 'td{padding:8px 10px;border:1px solid #e3e3e3;font-size:12px}.r{text-align:right}.sm{font-size:10.5px;color:#888}'
      + '.sum{margin-left:auto;width:300px}.sr{display:flex;justify-content:space-between;padding:6px 8px;border-bottom:1px solid #eee;font-size:12px}.sr span{color:#666}'
      + '.sr.hl{background:#F1F8E9}.sr.hl span{color:#555;font-weight:700}.now{display:flex;justify-content:space-between;background:#1B5E20;color:#fff;padding:10px 10px;border-radius:4px;margin-top:6px;font-size:14px}'
      + '.words{font-size:11.5px;color:#444;margin:14px 0 18px}.words b{color:#222}.ft{border-top:1px solid #ddd;margin-top:22px;padding-top:10px;text-align:center;color:#666;font-size:11px}'
      + '@media print{body{padding:18px}}</style></head><body>'
      + '<div class="hd"><div><h1>Beej Sangh Procurement Portal</h1><div class="addr"><b>Address of Department :</b> 4th Floor, Subhash Yadav Bhawan, Apex Bank Campus, TT Nagar, Bhopal, 462003</div></div>'
      + '<div class="ttl"><h2>PAYMENT INVOICE</h2><div class="s">Hybrid Seed - Full Payment (100%)</div><span class="pill">FULLY PAID</span></div></div>'
      + '<div class="two">'
      + box('INVOICE DETAILS', line('Invoice No.', invNo) + line('Invoice Date', r.paidOn) + line('Application ID', r.paymentAppId) + line('Season', r.season) + line('Procurement Year', r.finYear))
      + box('BILLED TO (SOCIETY)', line('Society', MY_SOC.name) + line('Society Code', MY_SOC.code) + line('President', reg.societyHeadName || 'Ramesh Kumar Verma')
        + line('Mobile', r.societyMobile || reg.mobileNumber) + line('District / Block / Village', [reg.district || 'Chhindwara', reg.block || 'Patan', reg.village || 'Rampur'].join(' / ')))
      + '</div>'
      + '<table><thead><tr><th>#</th><th>Seed Type</th><th>Crop</th><th>Variety</th><th class="r">Quantity (Qt)</th><th class="r">Rate (Rs / Qt)</th><th class="r">Amount (Rs)</th></tr></thead><tbody>'
      + (function () {
        var lines = [], n = 0;
        if (r.maleQty) lines.push(['Male Parent Seed', r.maleParent, r.maleQty, r.malePrice, r.maleAmount]);
        if (r.femaleQty) lines.push(['Female Parent Seed', r.femaleParent, r.femaleQty, r.femalePrice, r.femaleAmount]);
        if (!lines.length) lines.push(['Hybrid Seed', parents, r.allocQty, r.seedPrice, r.seedAmount]);
        return lines.map(function (l) {
          return '<tr><td>' + (++n) + '</td><td>' + l[0] + '</td><td>' + esc(r.crop) + '</td><td>' + esc(r.variety) + (l[1] ? '<div class="sm">' + esc(l[1]) + '</div>' : '') + '</td>'
            + '<td class="r">' + l[2] + '</td><td class="r">' + rs(l[3]) + '</td><td class="r">' + rs(l[4]) + '</td></tr>';
        }).join('') + '<tr><td>' + (n + 1) + '</td><td colspan="5">Handling Charges (10% of total seed amount)</td><td class="r">' + rs(r.handlingCharges) + '</td></tr>';
      }())
      + '</tbody></table>'
      + '<div class="sum">' + (r.maleQty ? sumRow('Male Seed Amount', r.maleAmount) : '') + (r.femaleQty ? sumRow('Female Seed Amount', r.femaleAmount) : '') + sumRow('Total Seed Amount', r.seedAmount) + sumRow('Handling Charges (10%)', r.handlingCharges) + sumRow('Total Amount', r.totalAmount)
      + sumRow('Total Paid (100%)', r.totalAmount, 'hl') + sumRow('Balance Due', 0)
      + '<div class="now"><span>Amount Paid Now</span><b>Rs ' + rs(r.totalAmount) + '</b></div></div>'
      + '<div class="words"><b>Amount in words:</b> ' + inWords(r.totalAmount) + '</div>'
      + '<div class="two">'
      + box('PAYMENT DETAILS', line('Payment Mode', r.paymentMode) + line('Transaction Reference', txn) + line('Payment Date', r.paidOn) + line('Payment Status', 'Success', 'ok'))
      + box('SOCIETY BANK ACCOUNT', line('Bank', acc.bank) + line('Branch', acc.branch) + line('Account No.', 'XXXX XXXX ' + String(acc.accNo || '').slice(-4)) + line('IFSC', acc.ifsc))
      + '</div>'
      + '<div class="ft">This is a computer-generated invoice and does not require a signature.</div>'
      + '</body></html>';
  };
  App.hsDownloadInvoice = function (id) {
    var r = byId(id);
    if (!r || r.paymentStatus !== 'Paid') { App.showToast('Invoice is available only after payment.'); return; }
    var html = App._fmtDl ? App._fmtDl(App.hsInvoiceHtml(r)) : App.hsInvoiceHtml(r);
    App._saveFile(html, 'Invoice-Hybrid-Seed-' + r.id + '.html', 'text/html');
    App.showToast('Invoice downloaded for ' + r.variety + '.');
  };

  var modal = function (title, body, footer) {
    return '<div class="modal-overlay" style="position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;">'
      + '<div style="background:#fff;border-radius:12px;max-width:520px;width:100%;max-height:calc(100vh - 32px);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,0.3);">'
      + '<div style="background:linear-gradient(135deg,#1B5E20,#4CAF50);padding:16px 22px;display:flex;justify-content:space-between;align-items:center;">'
      + '<h3 style="margin:0;color:#fff;font-size:1.05rem;">' + title + '</h3><button onclick="App.hsClose()" style="background:none;border:none;color:#fff;font-size:1.2rem;cursor:pointer;">&times;</button></div>'
      + '<div style="padding:20px 22px;overflow-y:auto;flex:1 1 auto;">' + body + '</div>'
      + '<div style="padding:12px 22px 18px;display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;border-top:1px solid #eee;">' + footer + '</div></div></div>';
  };
  var summary = function (r) {
    var l = function (a, b) { return '<div style="display:flex;justify-content:space-between;font-size:.86rem;margin-bottom:6px;"><span style="color:#666;">' + a + '</span><b>' + b + '</b></div>'; };
    return '<div style="background:#F1F8E9;border-radius:8px;padding:12px 14px;margin-bottom:14px;">'
      + l('Hybrid Seed Variety', esc(r.crop) + ' · ' + esc(r.variety)) + l('Allocated Quantity', r.allocQty + ' Qt')
      + (r.maleQty ? l('Male Seed (' + r.maleQty + ' Qt x ' + money(r.malePrice) + ')', money(r.maleAmount)) : '')
      + (r.femaleQty ? l('Female Seed (' + r.femaleQty + ' Qt x ' + money(r.femalePrice) + ')', money(r.femaleAmount)) : '')
      + l('Total Seed Amount', money(r.seedAmount)) + l('Handling Charges (10%)', money(r.handlingCharges))
      + '<div style="display:flex;justify-content:space-between;font-size:.95rem;border-top:1px dashed #A5D6A7;padding-top:6px;"><span>Total Amount</span><b style="color:#1B5E20;">' + money(r.totalAmount) + '</b></div></div>';
  };

  App.hsModalHtml = function () {
    var u = ui(), r = byId(u.id);
    if (!u.modal || !r) return '';
    if (u.modal === 'response') {
      var A = {
        Accepted: ['Accept Hybrid Seed Allocation', 'btn-success', 'check_circle', 'Accept & Pay Now', 'Remark (optional)'],
        Rejected: ['Reject Hybrid Seed Allocation', 'btn-danger', 'cancel', 'Reject', 'Reason for rejection'],
        Returned: ['Return Hybrid Seed Allocation', 'btn-warning', 'undo', 'Return', 'Reason for asking a smaller quantity']
      }[u.action];
      var e2 = function (id) { return '<div id="' + id + '" style="display:none;color:#C62828;font-size:.78rem;margin-top:4px;"></div>'; };
      var retHtml = u.action !== 'Returned' ? '' : '<div style="background:#E3F2FD;border-radius:8px;padding:10px 12px;margin-bottom:12px;font-size:.82rem;color:#0D47A1;">Enter the smaller quantity your society needs. Beej Sangh will revise the allocation and send it again.</div>'
        + '<div class="form-grid">'
        + (r.maleQty ? '<div class="form-group"><label>Requested Male Quantity (Qt) <span style="color:#F44336">*</span></label><input type="number" id="hs-rmq" class="form-control" placeholder="Allocated: ' + r.maleQty + ' Qt">' + e2('hs-rmq-err') + '</div>' : '')
        + (r.femaleQty ? '<div class="form-group"><label>Requested Female Quantity (Qt) <span style="color:#F44336">*</span></label><input type="number" id="hs-rfq" class="form-control" placeholder="Allocated: ' + r.femaleQty + ' Qt">' + e2('hs-rfq-err') + '</div>' : '')
        + '</div>' + e2('hs-rq-err');
      return modal(A[0],
        summary(r) + retHtml
        + '<div class="form-group"><label>Remark' + (u.action === 'Accepted' ? '' : ' <span style="color:#F44336">*</span>') + '</label>'
        + '<textarea id="hs-remark" class="form-control" rows="3" placeholder="' + A[4] + '"></textarea>' + e2('hs-remark-err') + '</div>',
        '<button class="btn btn-gray" onclick="App.hsClose()">Cancel</button>'
        + '<button class="btn ' + A[1] + '" onclick="App.hsSubmitResponse()"><span class="material-icons" style="font-size:16px;">' + A[2] + '</span> ' + A[3] + '</button>');
    }
    if (u.modal === 'pay') {
      var accs = App.state.socBankAccounts || [];
      var accHtml = accs.map(function (a) {
        return '<label style="display:flex;align-items:center;gap:10px;border:1px solid #E0E0E0;border-radius:8px;padding:9px 12px;margin-bottom:8px;cursor:pointer;">'
          + '<input type="radio" name="hs-acc"' + (u.accId === a.id ? ' checked' : '') + ' onclick="App.hsPick(\'accId\',\'' + a.id + '\')">'
          + '<div><div style="font-weight:700;font-size:.86rem;color:#1B5E20;">' + esc(a.bank) + ' <span style="font-weight:400;color:#757575;">· ' + esc(a.branch || '') + '</span></div>'
          + '<div style="font-size:.76rem;color:#555;">A/c XXXX XXXX ' + esc(String(a.accNo).slice(-4)) + ' · IFSC ' + esc(a.ifsc) + '</div></div></label>';
      }).join('');
      return modal('Payment Now',
        summary(r)
        + '<div class="form-group"><label>Bank Account <span style="color:#F44336">*</span></label>' + accHtml + '</div>'
        + '<div class="form-group"><label>Payment Mode <span style="color:#F44336">*</span></label><select class="form-control" onchange="App.hsPick(\'mode\',this.value)"><option value="">Select...</option>'
        + MODES.map(function (m) { return '<option' + (u.mode === m ? ' selected' : '') + '>' + m + '</option>'; }).join('') + '</select></div>'
        + '<div id="hs-pay-err" style="display:none;color:#C62828;font-size:.8rem;"></div>',
        '<button class="btn btn-gray" onclick="App.hsClose()">Cancel</button>'
        + '<button class="btn btn-primary" onclick="App.hsProceed()"><span class="material-icons" style="font-size:16px;">lock</span> Pay ' + money(r.totalAmount) + '</button>');
    }
    if (u.modal === 'gateway') {
      return modal('Payment Gateway (Demo)',
        '<p style="margin:0;font-size:.88rem;color:#555;">Wireframe only: choose the outcome of this payment of <b>' + money(r.totalAmount) + '</b>.</p>',
        '<button class="btn btn-gray" onclick="App.hsClose()">Cancel</button>'
        + '<button class="btn btn-danger" onclick="App.hsGateway(false)"><span class="material-icons" style="font-size:16px;">error</span> Payment Failed</button>'
        + '<button class="btn btn-primary" onclick="App.hsGateway(true)"><span class="material-icons" style="font-size:16px;">check_circle</span> Payment Successful</button>');
    }
    if (u.modal === 'paid') {
      return modal('Payment Successful',
        '<div style="text-align:center;"><span class="material-icons" style="font-size:52px;color:#2E7D32;">check_circle</span>'
        + '<p style="margin:6px 0 2px;font-weight:700;color:#1B5E20;">' + money(r.totalAmount) + ' paid</p>'
        + '<p style="margin:0;font-size:.85rem;color:#555;">Application ID: <b>' + esc(r.paymentAppId || '—') + '</b> · ' + esc(r.paymentMode) + '</p></div>',
        '<button class="btn btn-outline" onclick="App.hsDownloadInvoice(\'' + r.id + '\')"><span class="material-icons" style="font-size:16px;">receipt_long</span> Download Invoice</button>'
        + '<button class="btn btn-primary" onclick="App.hsClose()">Done</button>');
    }
    return '';
  };

  // ── Admin View: also show the society's response and payment ──
  if (App._hfFields) {
    App._hfFields.push(
      ['Society Response', function (r) { return respBadge(r); }],
      ['Society Remark', function (r) { return r.societyResponse && r.societyResponse !== 'Pending' ? esc(r.societyRemark) : ''; }],
      ['Response Date', function (r) { return r.societyResponse && r.societyResponse !== 'Pending' ? r.responseDate : ''; }],
      ['Requested Quantity (Return)', function (r) { return r.societyResponse === 'Returned' && r.returnRequest ? '<b style="color:#1565C0;">' + esc(reqText(r)) + '</b>' : ''; }],
      ['Revised Allocations', function (r) { return (r.revisions || []).map(function (v) { return esc(v.date + ': ' + v.from + ' Qt to ' + v.to + ' Qt'); }).join('<br>'); }],
      ['Payment Status', function (r) { return r.societyResponse === 'Accepted' ? payBadge(r) : ''; }],
      ['Application ID', function (r) { return r.paymentStatus === 'Paid' ? r.paymentAppId : ''; }]
    );
  }
  // Admin edit form: banner with the society's request + "Apply Requested Quantity".
  App._hfReturnBanner = function (r) {
    if (!r || r.societyResponse !== 'Returned' || !r.returnRequest) return '';
    var q = r.returnRequest;
    return '<div class="alert alert-info" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px;background:#E3F2FD;border-left:4px solid #1565C0;padding:12px 16px;border-radius:8px;">'
      + '<div><div style="font-weight:700;color:#0D47A1;">Returned by ' + esc(r.society) + ' on ' + esc(q.date) + '</div>'
      + '<div style="font-size:.85rem;color:#333;margin-top:2px;">Requested: <b>' + esc(reqText(r)) + '</b> instead of ' + r.allocQty + ' Qt. Remark: ' + esc(q.remark) + '</div>'
      + '<div style="font-size:.76rem;color:#555;margin-top:2px;">Update the quantity and click Update Entry to re-allot. The society will see it as a new allocation to accept.</div></div>'
      + '<button class="btn btn-primary btn-sm" onclick="App.hsApplyRequest()"><span class="material-icons" style="font-size:16px;">done_all</span> Apply Requested Quantity</button></div>';
  };
  App.hsApplyRequest = function () {
    var r = byId(App.state.hybridSelId); if (!r || !r.returnRequest) return;
    var set = function (id, v) { var e = document.getElementById(id); if (e) e.value = String(v); };
    if (r.maleQty) set('hf-mqty', r.returnRequest.maleQty);
    if (r.femaleQty) set('hf-fqty', r.returnRequest.femaleQty);
    if (App.smHybridCalc) App.smHybridCalc();
    App.showToast('Requested quantity applied. Click Update Entry to re-allot.');
  };
  // New allocations start as Pending response; a returned allocation that is edited is re-allotted.
  var _save = App.smHybridSave;
  App.smHybridSave = function (mode) {
    var n = (App.state.hybridAllocs || []).length;
    var before = mode === 'edit' ? byId(App.state.hybridSelId) : null;
    var wasReturned = before && before.societyResponse === 'Returned', fromQty = before ? before.allocQty : 0, editId = before ? before.id : null;
    var res = _save.apply(this, arguments);
    var after = editId ? byId(editId) : null;
    if (wasReturned && after && App.state.currentPage === 'admin-hybrid-list') {
      after.revisions = (after.revisions || []).concat([{ date: today(), from: fromQty, to: after.allocQty, remark: after.returnRequest ? after.returnRequest.remark : '' }]);
      after.societyResponse = 'Pending'; after.returnRequest = null; after.paymentStatus = 'Pending'; after.societyRemark = '';
      App.showToast('Revised allocation of ' + after.allocQty + ' Qt sent to ' + after.society + '.');
    }
    if (mode !== 'edit' && App.state.hybridAllocs.length > n) {
      var r = App.state.hybridAllocs[0];
      if (!r.societyResponse) { r.societyResponse = 'Pending'; r.paymentStatus = 'Pending'; }
    }
    return res;
  };

  // ── Router, header, sidebar ──
  var _page = App.renderPage.bind(App);
  App.renderPage = function () {
    var p = this.state.currentPage;
    if (p === 'soc-hybrid') return App.renderSocHybridList();
    if (p === 'soc-hybrid-view') return App.renderSocHybridView();
    return _page();
  };
  var _head = App.renderHeader.bind(App);
  App.renderHeader = function () {
    var html = _head(), p = this.state.currentPage;
    var t = p === 'soc-hybrid' || p === 'soc-hybrid-view' ? 'Hybrid Seed Management' : '';
    return t ? html.replace(/<span class="header-title">.*?<\/span>/, '<span class="header-title">' + t + '</span>') : html;
  };
  var _nav = App.navigate.bind(App);
  App.navigate = function (page) { if (App.state.hybridSocUi) App.state.hybridSocUi.modal = null; return _nav(page); };
}());
