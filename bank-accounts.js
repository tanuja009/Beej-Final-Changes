/**
 * BEEJ SANGH — SOCIETY BANK ACCOUNTS FOR DEMAND PAYMENT
 *
 * Society President flow (Bank Details tab -> Demand Preview -> Payment):
 *  - Bank accounts are added in the Bank Details tab; bank and branch are fetched from the IFSC code.
 *  - "Payment Now" stays disabled until at least one account is added.
 *  - With several accounts, clicking "Payment Now" asks the user to select one.
 *  - If the payment fails 3 times, the user is offered "Add Another Account"
 *    (or "Select Another Account") to retry.
 *
 * Wireframe note: there is no real gateway, so a small "Payment Gateway (Demo)"
 * popup lets the reviewer choose Success or Failure.
 */
'use strict';

if (!App.state.socBankAccounts) App.state.socBankAccounts = [];
App.state.bankUi = App.state.bankUi || { modal: null, pick: null, mode: 'pay' };
App.state.payAccountId = App.state.payAccountId || null;
App.state.payFailCount = App.state.payFailCount || 0;

// Bank / branch master for the dropdowns.
var BANK_LIST = {
  'State Bank of India': ['Bhopal Main Branch', 'Indore Main Branch', 'Jabalpur Main Branch', 'Chhindwara Branch', 'Seoni Branch'],
  'Punjab National Bank': ['Bhopal New Market', 'Indore Rajwada', 'Jabalpur Napier Town', 'Chhindwara Branch'],
  'Bank of Baroda': ['Bhopal MP Nagar', 'Indore Palasia', 'Jabalpur Wright Town', 'Seoni Branch'],
  'Bank of India': ['Bhopal Hamidia Road', 'Indore Main Branch', 'Jabalpur Main Branch'],
  'Central Bank of India': ['Bhopal Main Branch', 'Indore Main Branch', 'Chhindwara Branch'],
  'Union Bank of India': ['Bhopal Main Branch', 'Indore Main Branch', 'Jabalpur Main Branch'],
  'HDFC Bank': ['Bhopal Arera Colony', 'Indore Vijay Nagar', 'Jabalpur Napier Town'],
  'ICICI Bank': ['Bhopal MP Nagar', 'Indore Vijay Nagar', 'Jabalpur Civil Lines'],
  'Axis Bank': ['Bhopal Arera Colony', 'Indore Palasia', 'Jabalpur Wright Town'],
  'Madhya Pradesh Gramin Bank': ['Chhindwara Branch', 'Seoni Branch', 'Rampur Branch', 'Patan Branch'],
  'District Central Co-operative Bank': ['Chhindwara Branch', 'Seoni Branch', 'Rampur Branch']
};

// IFSC directory (wireframe demo). A real build would call an IFSC lookup service with the code.
var IFSC_BANK_CODE = { 'State Bank of India': 'SBIN', 'Punjab National Bank': 'PUNB', 'Bank of Baroda': 'BARB', 'Bank of India': 'BKID', 'Central Bank of India': 'CBIN',
  'Union Bank of India': 'UBIN', 'HDFC Bank': 'HDFC', 'ICICI Bank': 'ICIC', 'Axis Bank': 'UTIB', 'Madhya Pradesh Gramin Bank': 'MPGB', 'District Central Co-operative Bank': 'DCCB' };
var IFSC_DB = (function () {
  var db = {};
  Object.keys(BANK_LIST).forEach(function (bank, bi) {
    BANK_LIST[bank].forEach(function (branch, i) { db[IFSC_BANK_CODE[bank] + '0' + String(100000 + bi * 1000 + (i + 1) * 11)] = { bank: bank, branch: branch }; });
  });
  // codes already used by the registered societies / earlier examples
  db['SBIN0001234'] = { bank: 'State Bank of India', branch: 'Patan Branch' };
  db['BKID0008821'] = { bank: 'Bank of India', branch: 'Seoni Branch' };
  db['PUNB0123456'] = { bank: 'Punjab National Bank', branch: 'Narsinghpur Branch' };
  db['HDFC0001111'] = { bank: 'HDFC Bank', branch: 'Bhopal Arera Colony' };
  return db;
})();
var IFSC_SAMPLES = ['SBIN0001234', 'PUNB0123456', 'BKID0008821', 'HDFC0001111'];

var BK = {
  esc: function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); },
  mask: function (n) { n = String(n || ''); return 'XXXX XXXX ' + n.slice(-4); },
  accounts: function () { return App.state.socBankAccounts; },
  byId: function (id) { return App.state.socBankAccounts.filter(function (a) { return a.id === id; })[0]; },
  ui: function () { return App.state.bankUi; },
  selected: function () { return BK.byId(App.state.payAccountId); }
};

// ───────────── Modal shell ─────────────
BK.modal = function (title, body, footer, onClose) {
  return '<div class="modal-overlay" style="position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;">'
    + '<div class="modal-box" style="background:#fff;border-radius:12px;max-width:520px;width:100%;overflow:hidden;max-height:calc(100vh - 32px);display:flex;flex-direction:column;box-shadow:0 12px 40px rgba(0,0,0,0.3);">'
    + '<div style="background:linear-gradient(135deg,#1B5E20,#4CAF50);padding:16px 22px;display:flex;justify-content:space-between;align-items:center;flex-shrink:0;">'
    + '<h3 style="margin:0;color:#fff;font-size:1.05rem;">' + title + '</h3>'
    + '<button onclick="' + onClose + '" style="background:none;border:none;color:#fff;font-size:1.2rem;cursor:pointer;">&times;</button></div>'
    + '<div style="padding:22px;overflow-y:auto;flex:1 1 auto;min-height:0;">' + body + '</div>'
    + '<div style="padding:12px 22px 18px;display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;flex-shrink:0;border-top:1px solid #eee;">' + footer + '</div>'
    + '</div></div>';
};

BK.bankOpts = function (sel) {
  return '<option value="">Select Bank</option>' + Object.keys(BANK_LIST).map(function (b) { return '<option' + (b === sel ? ' selected' : '') + '>' + b + '</option>'; }).join('');
};
BK.branchOpts = function (bank) {
  return '<option value="">' + (bank ? 'Select Branch' : 'Select Bank first') + '</option>' + (BANK_LIST[bank] || []).map(function (b) { return '<option>' + b + '</option>'; }).join('');
};
// IFSC typed: bank and branch are fetched automatically (simulated lookup).
App.bankIfscInput = function (el) {
  var v = String(el.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  el.value = v;
  var set = function (id, val) { var e = document.getElementById(id); if (e) e.value = val; };
  var status = function (msg, color) { var e = document.getElementById('bk-ifsc-status'); if (e) { e.innerHTML = msg; e.style.color = color || '#757575'; } };
  BK.ui().fetched = null;
  set('bk-bank', ''); set('bk-branch', '');
  if (v.length < 11) { status(v.length ? v.length + '/11 characters. Bank and branch will be fetched once the full IFSC is entered.' : 'Enter the 11-character IFSC code. Bank and branch are fetched automatically.', '#757575'); return; }
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(v)) { status('Invalid IFSC format. It is 4 letters, then 0, then 6 letters or digits.', '#F44336'); return; }
  status('<span class="material-icons" style="font-size:14px;vertical-align:middle;">sync</span> Fetching bank details…', '#1565C0');
  setTimeout(function () {
    var cur = document.getElementById('bk-ifsc');
    if (!cur || cur.value !== v) return;                 // user changed the code meanwhile
    var hit = IFSC_DB[v];
    if (!hit) { status('IFSC code not found. Please check the code and try again.', '#F44336'); return; }
    BK.ui().fetched = { ifsc: v, bank: hit.bank, branch: hit.branch };
    set('bk-bank', hit.bank); set('bk-branch', hit.branch);
    status('<span class="material-icons" style="font-size:14px;vertical-align:middle;">check_circle</span> Bank details fetched.', '#2E7D32');
  }, 350);
};

// Demo helper: fills dummy IFSC + account number (cycles through the demo codes), then runs the normal IFSC fetch.
App.bankFillDemo = function () {
  var used = BK.accounts().length;
  var code = IFSC_SAMPLES[used % IFSC_SAMPLES.length];
  var acc = String(123456780000 + (used + 1) * 1111);
  var set = function (id, v) { var e = document.getElementById(id); if (e) e.value = v; };
  set('bk-ifsc', code); set('bk-acc', acc); set('bk-acc2', acc);
  var ip = document.getElementById('bk-ifsc'); if (ip) App.bankIfscInput(ip);
};

// Branch list follows the chosen bank (updates only the branch dropdown, so typed values are kept).
App.bankOnBankChange = function (bank) {
  var el = document.getElementById('bk-branch');
  if (el) { el.innerHTML = BK.branchOpts(bank); el.disabled = !bank; el.value = ''; }
};

BK.accountCard = function (a, opts) {
  opts = opts || {};
  return '<div style="display:flex;align-items:center;gap:12px;border:1px solid ' + (opts.selected ? '#4CAF50' : '#E0E0E0') + ';background:' + (opts.selected ? '#F1F8E9' : '#fff') + ';border-radius:8px;padding:10px 12px;margin-bottom:8px;">'
    + (opts.radio ? '<input type="radio" name="bk-pick" ' + (opts.selected ? 'checked' : '') + ' onclick="App.bankPick(\'' + a.id + '\')" style="flex-shrink:0;">' : '<span class="material-icons" style="color:#2E7D32;">account_balance</span>')
    + '<div style="flex:1;min-width:0;"><div style="font-weight:700;font-size:0.88rem;color:#1B5E20;">' + BK.esc(a.bank) + (a.branch ? ' <span style="font-weight:400;color:#757575;">· ' + BK.esc(a.branch) + '</span>' : '') + '</div>'
    + '<div style="font-size:0.78rem;color:#555;">' + 'A/c ' + BK.mask(a.accNo) + ' · IFSC ' + BK.esc(a.ifsc) + '</div></div>'
    + (opts.remove ? '<button class="btn btn-danger btn-sm" title="Remove" onclick="App.bankRemove(\'' + a.id + '\')"><span class="material-icons" style="font-size:14px;">delete</span></button>' : '')
    + '</div>';
};

// ───────────── Add account ─────────────
App.bankOpenAdd = function () { BK.ui().modal = 'add'; BK.ui().fetched = null; App.render(); };
App.bankCloseModal = function () { BK.ui().modal = null; App.render(); };

App.bankSaveAccount = function () {
  var g = function (id) { var e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; };
  var bank = g('bk-bank'), branch = g('bk-branch'), acc = g('bk-acc'), acc2 = g('bk-acc2'), ifsc = g('bk-ifsc').toUpperCase();
  var err = '';
  var fx = BK.ui().fetched;
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) err = 'Enter a valid 11-character IFSC Code (e.g. SBIN0001234).';
  else if (!fx || fx.ifsc !== ifsc || !bank) err = 'Bank and branch were not fetched for this IFSC Code. Please enter a valid IFSC Code.';
  else if (!/^[0-9]{9,18}$/.test(acc)) err = 'Account Number must be 9 to 18 digits.';
  else if (acc !== acc2) err = 'Account Number and Confirm Account Number do not match.';
  else if (BK.accounts().some(function (a) { return a.accNo === acc && a.ifsc === ifsc; })) err = 'This account is already added.';
  if (err) {
    var e = document.getElementById('bk-err');
    if (e) { e.textContent = err; e.style.display = 'block'; }
    return;
  }
  var n = BK.accounts().reduce(function (m, a) { return Math.max(m, parseInt(String(a.id).replace(/\D/g, ''), 10) || 0); }, 0) + 1;
  var rec = { id: 'ACC-' + n, bank: bank, branch: branch, accNo: acc, ifsc: ifsc, added: new Date().toISOString().slice(0, 10) };
  BK.accounts().push(rec);
  BK.ui().modal = null;
  // Adding while a payment is in progress (e.g. after failures) switches to the new account and resets the failure count.
  if (App.state.currentPage === 'payment') { App.state.payAccountId = rec.id; App.state.payFailCount = 0; }
  App.showToast('Bank account added.');
  App.render();
};

App.bankRemove = function (id) {
  App.state.socBankAccounts = BK.accounts().filter(function (a) { return a.id !== id; });
  if (App.state.payAccountId === id) App.state.payAccountId = null;
  App.showToast('Bank account removed.');
  App.render();
};

// ───────────── Select account ─────────────
App.bankPick = function (id) { BK.ui().pick = id; };
App.bankOpenSelect = function (mode) {
  BK.ui().mode = mode || 'pay';
  BK.ui().pick = App.state.payAccountId || (BK.accounts()[0] || {}).id || null;
  BK.ui().modal = 'select';
  App.render();
};
App.bankConfirmSelect = function () {
  var id = BK.ui().pick;
  if (!id || !BK.byId(id)) { App.showToast('Please select a bank account.'); return; }
  App.state.payAccountId = id;
  BK.ui().modal = null;
  if (BK.ui().mode === 'pay') { App.state.payFailCount = 0; App.navigate('payment'); }
  else { App.state.payFailCount = 0; App.render(); }
};

// "Payment Now" on the preview page.
App.bankPayNow = function () {
  var list = BK.accounts();
  if (!list.length) { App.showToast('Please add a bank account to continue.'); return; }
  App.state.payFailCount = 0;
  if (list.length === 1) { App.state.payAccountId = list[0].id; App.navigate('payment'); return; }
  App.bankOpenSelect('pay');
};

// ───────────── Payment gateway demo + failure handling ─────────────
var _origProcess = App.processPayment.bind(App);
App.processPayment = function () {
  if (!this.state.paymentMode) { this.showToast('Please select a payment mode'); return; }
  if (!BK.selected()) { this.showToast('Please select a bank account.'); return; }
  BK.ui().modal = 'gateway';
  this.render();
};
App.bankGatewayResult = function (ok) {
  if (ok) {
    BK.ui().modal = null;
    App.state.payFailCount = 0;
    _origProcess();
    return;
  }
  App.state.payFailCount = (App.state.payFailCount || 0) + 1;
  BK.ui().modal = App.state.payFailCount >= 3 ? 'failed3' : 'failed';
  App.render();
};
App.bankRetry = function () { BK.ui().modal = 'gateway'; App.render(); };

// ───────────── Modals HTML ─────────────
BK.modalsHtml = function () {
  var m = BK.ui().modal;
  if (!m) return '';
  var req = ' <span style="color:#F44336">*</span>';
  if (m === 'add') {
    var f = function (label, id, ph, extra, r) { return '<div class="form-group"><label>' + label + (r ? req : '') + '</label><input class="form-control" id="' + id + '" placeholder="' + ph + '" ' + (extra || '') + '></div>'; };
    var ro = 'readonly style="background:#f5f5f5;color:#1B5E20;font-weight:600;"';
    var body = '<div class="form-grid">'
      + '<div class="form-group"><label>IFSC Code' + req + '</label><input class="form-control" id="bk-ifsc" placeholder="e.g. SBIN0001234" maxlength="11" autocomplete="off" style="text-transform:uppercase;" oninput="App.bankIfscInput(this)">'
      + '<div id="bk-ifsc-status" style="font-size:0.74rem;margin-top:4px;color:#757575;">Enter the 11-character IFSC code. Bank and branch are fetched automatically.</div>'
      + '<div style="font-size:0.7rem;color:#9E9E9E;margin-top:2px;">Demo codes: ' + IFSC_SAMPLES.join(', ') + '</div>'
      + '<button type="button" class="btn btn-outline btn-sm" style="margin-top:8px;" onclick="App.bankFillDemo()"><span class="material-icons" style="font-size:15px;">auto_fix_high</span> Fill Demo Data</button></div>'
      + f('Bank Name (auto)', 'bk-bank', 'Fetched from IFSC', ro, false)
      + f('Branch Name (auto)', 'bk-branch', 'Fetched from IFSC', ro, false)
      + f('Account Number', 'bk-acc', '9 to 18 digits', 'inputmode="numeric" maxlength="18" oninput="this.value=this.value.replace(/[^0-9]/g,\'\')"', true)
      + f('Confirm Account Number', 'bk-acc2', 'Re-enter account number', 'inputmode="numeric" maxlength="18" oninput="this.value=this.value.replace(/[^0-9]/g,\'\')"', true)
      + '</div><div id="bk-err" style="display:none;color:#F44336;font-size:0.8rem;margin-top:6px;"></div>';
    return BK.modal(BK.accounts().length ? 'Add Another Account' : 'Add Bank Account', body,
      '<button class="btn btn-gray" onclick="App.bankCloseModal()">Cancel</button>'
      + '<button class="btn btn-primary" onclick="App.bankSaveAccount()"><span class="material-icons" style="font-size:16px;">save</span> Save Account</button>', 'App.bankCloseModal()');
  }
  if (m === 'select') {
    var list = BK.accounts().map(function (a) { return BK.accountCard(a, { radio: true, selected: BK.ui().pick === a.id }); }).join('');
    return BK.modal('Select Bank Account',
      '<p style="margin:0 0 12px;font-size:0.88rem;color:#555;">You have more than one account. Select the account to use for this payment.</p>' + list,
      '<button class="btn btn-gray" onclick="App.bankCloseModal()">Cancel</button>'
      + '<button class="btn btn-outline" onclick="App.bankOpenAdd()"><span class="material-icons" style="font-size:16px;">add</span> Add Another Account</button>'
      + '<button class="btn btn-primary" onclick="App.bankConfirmSelect()">Continue</button>', 'App.bankCloseModal()');
  }
  var acc = BK.selected();
  var accLine = acc ? '<div style="margin-top:12px;">' + BK.accountCard(acc) + '</div>' : '';
  if (m === 'gateway') {
    return BK.modal('Payment Gateway (Demo)',
      '<p style="margin:0;font-size:0.88rem;color:#555;">Wireframe only: choose the outcome of this payment attempt.</p>' + accLine,
      '<button class="btn btn-gray" onclick="App.bankCloseModal()">Cancel</button>'
      + '<button class="btn btn-danger" onclick="App.bankGatewayResult(false)"><span class="material-icons" style="font-size:16px;">error</span> Payment Failed</button>'
      + '<button class="btn btn-primary" onclick="App.bankGatewayResult(true)"><span class="material-icons" style="font-size:16px;">check_circle</span> Payment Successful</button>', 'App.bankCloseModal()');
  }
  if (m === 'failed') {
    return BK.modal('Payment Failed',
      '<p style="margin:0;font-size:0.9rem;color:#C62828;font-weight:600;">Payment could not be completed.</p>'
      + '<p style="margin:6px 0 0;font-size:0.85rem;color:#555;">Attempt ' + App.state.payFailCount + ' of 3. Please try again.</p>' + accLine,
      '<button class="btn btn-gray" onclick="App.bankCloseModal()">Close</button>'
      + '<button class="btn btn-primary" onclick="App.bankRetry()"><span class="material-icons" style="font-size:16px;">refresh</span> Try Again</button>', 'App.bankCloseModal()');
  }
  if (m === 'failed3') {
    return BK.modal('Payment Failed 3 Times',
      '<p style="margin:0;font-size:0.9rem;color:#C62828;font-weight:600;">Payment failed 3 times with this account.</p>'
      + '<p style="margin:6px 0 0;font-size:0.85rem;color:#555;">You can add another bank account' + (BK.accounts().length > 1 ? ' or select a different one' : '') + ' and try again.</p>' + accLine,
      '<button class="btn btn-gray" onclick="App.bankCloseModal()">Close</button>'
      + (BK.accounts().length > 1 ? '<button class="btn btn-outline" onclick="App.bankOpenSelect(\'switch\')">Select Another Account</button>' : '')
      + '<button class="btn btn-primary" onclick="App.bankOpenAdd()"><span class="material-icons" style="font-size:16px;">add</span> Add Another Account</button>', 'App.bankCloseModal()');
  }
  return '';
};

// ───────────── Demand Preview: bank accounts are managed in the Bank Details tab ─────────────
var _prevPreview = App.renderDemandPreview.bind(App);
App.renderDemandPreview = function () {
  var html = _prevPreview();
  var list = BK.accounts();
  var hint = list.length ? '' : '<div class="alert alert-warning" style="max-width:700px;margin:0 auto 16px;"><span class="material-icons">warning</span><div>No bank account added. Add one in <a href="#" onclick="App.navigate(\'soc-bank-details\');return false;" style="color:#E65100;font-weight:700;">Bank Details</a> to enable Payment Now.</div></div>';
  html = html.replace(/(<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">\s*<button class="btn btn-gray" onclick="App\.navigate\('raise-demand'\)">)/, hint + '$1');
  html = html.replace(/<button class="btn btn-primary btn-lg" onclick="App\.navigate\('payment'\)">/,
    '<button class="btn btn-primary btn-lg" onclick="App.bankPayNow()"' + (list.length ? '' : ' disabled title="Add a bank account in Bank Details first" style="opacity:0.5;cursor:not-allowed;"') + '>');
  return html + BK.modalsHtml();
};

// ───────────── Payment page: show chosen account ─────────────
var _prevPayment = App.renderPayment.bind(App);
App.renderPayment = function () {
  var html = _prevPayment();
  var acc = BK.selected();
  var box = '<div class="card" style="margin-top:16px;"><div class="card-header" style="display:flex;justify-content:space-between;align-items:center;"><h3>Bank Account</h3>'
    + (BK.accounts().length > 1 ? '<button class="btn btn-outline btn-sm" onclick="App.bankOpenSelect(\'switch\')">Change Account</button>' : '')
    + '</div><div class="card-body">' + (acc ? BK.accountCard(acc, { selected: true }) : '<div style="color:#E65100;font-size:0.85rem;">No bank account selected. Go back and add one.</div>') + '</div></div>';
  html = html.replace('<div class="card" style="margin-top:16px;">\n        <div class="card-header"><h3>Select Payment Mode</h3>', box + '<div class="card" style="margin-top:16px;">\n        <div class="card-header"><h3>Select Payment Mode</h3>');
  return html + BK.modalsHtml();
};

// ───────────── Success page: show the account used ─────────────
var _prevSuccess = App.showPaymentSuccess.bind(App);
App.showPaymentSuccess = function (mode) {
  _prevSuccess(mode);
  var acc = BK.selected(), el = document.getElementById('app');
  if (acc && el && typeof el.innerHTML === 'string') {
    var row = '<div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span style="color:#666;font-size:0.85rem;">Bank Account</span><span style="font-weight:600;font-size:0.85rem;">' + BK.esc(acc.bank) + ' · ' + BK.mask(acc.accNo) + '</span></div>';
    el.innerHTML = el.innerHTML.replace(/(Payment Mode<\/span>\s*<span[^>]*>[^<]*<\/span>\s*<\/div>)/, '$1' + row);
  }
};

// ═══════════════════════════════════════════════════════════
// BANK DETAILS TAB
//   soc-bank-details   : Society President manages the society's bank accounts
//   admin-bank-details : Admin sees the bank accounts of every society
// ═══════════════════════════════════════════════════════════
var BK_SOC = { code: 'SOC-001', name: 'Rampur Krishi Samiti' };
var bkDate = function (d) { return d ? (App.fmtDate ? App.fmtDate(d) : d) : '—'; };

App.renderSocBankDetails = function () {
  var list = BK.accounts();
  var reg = (App.state.regSocieties || []).find(function (r) { return r.societyCode === BK_SOC.code; }) || {};
  var rows = list.map(function (a, i) {
    return '<tr><td>' + (i + 1) + '</td><td><b>' + BK.esc(a.bank) + '</b></td><td>' + BK.esc(a.branch || '—') + '</td><td>' + BK.esc(a.ifsc) + '</td>'
      + '<td>' + BK.mask(a.accNo) + '</td><td>' + bkDate(a.added) + '</td>'
      + '<td><div class="action-btns"><button class="btn btn-danger btn-sm" title="Remove" onclick="App.bankRemove(\'' + a.id + '\')"><span class="material-icons" style="font-size:14px;">delete</span></button></div></td></tr>';
  }).join('');
  return '<div class="page-header" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">'
    + '<div><h1>Bank Details</h1><p>' + BK_SOC.name + ' (' + BK_SOC.code + ') | District: ' + BK.esc(reg.district || '—') + ' | Block: ' + BK.esc(reg.block || '—') + ' | Village: ' + BK.esc(reg.village || '—') + '</p></div>'
    + '<button class="btn btn-primary" onclick="App.bankOpenAdd()"><span class="material-icons">add</span> Add Account</button></div>'
    + (list.length ? '' : '<div class="alert alert-warning"><span class="material-icons">warning</span><div>No bank account added yet. Add at least one account to enable <b>Payment Now</b> while raising a demand.</div></div>')
    + '<div class="card"><div class="card-header"><h3>Society Bank Accounts <span style="color:#757575;font-weight:400;font-size:0.85rem;">(' + list.length + ' accounts)</span></h3></div>'
    + '<div class="card-body" style="padding:0;"><div class="table-wrap"><table>'
    + '<thead><tr><th>#</th><th>Bank Name</th><th>Branch Name</th><th>IFSC Code</th><th>Account Number</th><th>Added On</th><th>Actions</th></tr></thead><tbody>'
    + (rows || '<tr><td colspan="7" style="text-align:center;padding:30px;color:#9E9E9E;">No bank accounts added.</td></tr>')
    + '</tbody></table></div></div></div>'
    + '<div style="font-size:0.8rem;color:#757575;margin-top:12px;">These accounts are used for demand payments. If you have more than one account you will be asked to choose one when you click Payment Now.</div>'
    + BK.modalsHtml();
};

// Admin: every society's bank account (registration account + accounts added by the society).
App.adminBankRows = function () {
  var st = App.state, out = [];
  (st.societies || []).forEach(function (s) {
    var reg = (st.regSocieties || []).find(function (r) { return r.societyCode === s.code && !r.deleted; }) || {};
    var base = { society: s.name, code: s.code, president: reg.societyHeadName || '—', mobile: reg.mobileNumber || '—', district: reg.district || s.district || '—', block: reg.block || '—', village: reg.village || '—' };
    var n = 0;
    if (reg.bankName) { out.push(Object.assign({}, base, { bank: reg.bankName, branch: reg.branch || '—', ifsc: reg.ifscCode || '—', accNo: reg.accountNumber || '—', source: 'Registration', date: reg.registrationDate || '' })); n++; }
    if (s.code === BK_SOC.code) (st.socBankAccounts || []).forEach(function (a) { out.push(Object.assign({}, base, { bank: a.bank, branch: a.branch || '—', ifsc: a.ifsc, accNo: a.accNo, source: 'Added by society', date: a.added || '' })); n++; });
    if (!n) out.push(Object.assign({}, base, { bank: '', branch: '', ifsc: '', accNo: '', source: '', date: '' }));
  });
  return out;
};
App.renderAdminBankDetails = function () {
  var f = App.state.adminBankFilter || (App.state.adminBankFilter = { society: '', bank: '' });
  var all = App.adminBankRows();
  var list = all.filter(function (r) { return (!f.society || r.society === f.society) && (!f.bank || r.bank === f.bank); });
  var uniq = function (k) { return all.map(function (r) { return r[k]; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).sort(); };
  var opt = function (arr, sel, allLbl) { return '<option value="">' + allLbl + '</option>' + arr.map(function (v) { return '<option' + (v === sel ? ' selected' : '') + '>' + BK.esc(v) + '</option>'; }).join(''); };
  var withAcc = list.filter(function (r) { return r.bank; }).length;
  App._reportData = App._reportData || {};
  var head = ['Society', 'President Name', 'Mobile', 'District', 'Block', 'Village', 'Bank Name', 'Branch Name', 'IFSC Code', 'Account Number'];
  App._reportData['admin-bank-details'] = { title: 'Society Bank Details', subtitle: 'Bank accounts of societies: ' + withAcc + ' accounts',
    head: head, rows: list.map(function (r) { return [r.society + ' (' + r.code + ')', r.president, r.mobile, r.district, r.block, r.village, r.bank || 'No bank account', r.branch, r.ifsc, r.accNo]; }), foot: [] };
  var rows = list.map(function (r) {
    return '<tr><td><b>' + BK.esc(r.society) + '</b><div style="font-size:0.72rem;color:#9E9E9E;">' + r.code + '</div></td><td>' + BK.esc(r.president) + '</td><td>' + BK.esc(r.mobile) + '</td>'
      + '<td>' + BK.esc(r.district) + '</td><td>' + BK.esc(r.block) + '</td><td>' + BK.esc(r.village) + '</td>'
      + (r.bank ? '<td><b>' + BK.esc(r.bank) + '</b></td><td>' + BK.esc(r.branch) + '</td><td>' + BK.esc(r.ifsc) + '</td><td>' + BK.esc(r.accNo) + '</td>'
        : '<td colspan="4" style="color:#E65100;">No bank account added</td>')
      + '</tr>';
  }).join('');
  var fld = function (l, inner) { return '<div class="search-field"><label>' + l + '</label>' + inner + '</div>'; };
  return '<div class="page-header"><h1>Society Bank Details</h1><p>Bank accounts of all societies</p></div>'
    + '<div class="search-bar" style="margin-bottom:16px;flex-wrap:wrap;">'
    + fld('Society', '<select class="form-control" onchange="App.state.adminBankFilter.society=this.value;App.render()">' + opt(uniq('society'), f.society, 'All Societies') + '</select>')
    + fld('Bank', '<select class="form-control" onchange="App.state.adminBankFilter.bank=this.value;App.render()">' + opt(uniq('bank'), f.bank, 'All Banks') + '</select>')
    + '<div class="search-field"><label>&nbsp;</label><button class="btn btn-gray btn-sm" onclick="App.state.adminBankFilter={society:\'\',bank:\'\'};App.render()"><span class="material-icons">clear</span> Reset</button></div></div>'
    + '<div class="card"><div class="card-header" style="display:flex;justify-content:space-between;align-items:center;"><h3>Bank Accounts <span style="color:#757575;font-weight:400;font-size:0.85rem;">(' + withAcc + ' accounts)</span></h3>'
    + (typeof App.reportButtons === 'function' ? App.reportButtons('admin-bank-details') : '') + '</div>'
    + '<div class="card-body" style="padding:0;"><div class="table-wrap"><table><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>'
    + (rows || '<tr><td colspan="10" style="text-align:center;padding:30px;color:#9E9E9E;">No societies found.</td></tr>') + '</tbody></table></div></div></div>';
};

// router / header / sidebars
(function () {
  var _page = App.renderPage.bind(App);
  App.renderPage = function () {
    var p = this.state.currentPage;
    if (p === 'soc-bank-details') return App.renderSocBankDetails();
    if (p === 'admin-bank-details') return App.renderAdminBankDetails();
    return _page();
  };
  var _head = App.renderHeader.bind(App);
  App.renderHeader = function () {
    var html = _head(), T = { 'soc-bank-details': 'Bank Details', 'admin-bank-details': 'Society Bank Details' }, t = T[this.state.currentPage];
    return t ? html.replace(/<span class="header-title">.*?<\/span>/, '<span class="header-title">' + t + '</span>') : html;
  };
  var navItem = function (icon, label, page, active) {
    return '<div class="nav-item' + (active ? ' active' : '') + '" onclick="App.navigate(\'' + page + '\')"><span class="material-icons">' + icon + '</span><span>' + label + '</span></div>';
  };
  var _soc = App.renderSocietySidebar.bind(App);
  App.renderSocietySidebar = function () {
    var html = _soc(), item = navItem('account_balance', 'Bank Details', 'soc-bank-details', this.state.currentPage === 'soc-bank-details');
    var re = /(<div class="nav-item[^"]*" onclick="App\.navigate\('soc-member-distribution'\)">[\s\S]*?<\/div>)/;
    return re.test(html) ? html.replace(re, '$1' + item) : html;
  };
  var _adm = App.renderAdminSidebar.bind(App);
  App.renderAdminSidebar = function () {
    var html = _adm(), item = navItem('account_balance', 'Society Bank Details', 'admin-bank-details', this.state.currentPage === 'admin-bank-details');
    var re = /(<div class="nav-item[^"]*" onclick="App\.navigate\('admin-payments'\)">[\s\S]*?<\/div>)/;
    if (re.test(html)) return html.replace(re, '$1' + item);
    var re2 = /(<div class="nav-item[^"]*" onclick="App\.navigate\('admin-demands'\)">[\s\S]*?<\/div>)/;
    return re2.test(html) ? html.replace(re2, '$1' + item) : html;
  };
})();

console.log('[Bank Accounts] module loaded');
