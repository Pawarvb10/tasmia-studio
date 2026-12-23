/* =====================================================================
   cr2.js : Change request 2 (22/23-12-2026, client feedback round 2).
   Removed from the screens (code kept, switched off with the CR-1
   modules): Materials, Outside work, Belongings register, the karigar
   weekly (units) report. Vendor payments get their own page under
   Accounts; outstanding amounts in red everywhere; mobile numbers are 10
   digits; WhatsApp bill sharing with the PDF; gallery / camera for every
   image upload; fabric photos on the job card.
   ===================================================================== */
CR1_HIDE.push('inventory', 'lining', 'outside', 'vendors', 'belongings', 'wagerep');
CR1_ALERT_OFF.push('low:', 'vend', 'novendor:');
const _applyNavCr1 = cr1ApplyNav;
cr1ApplyNav = function(){ _applyNavCr1(); if(!CR1()) return; const acc = NAV.find(m => m[0] === 'accounts'); if(acc && !acc[2].some(x => x[0] === 'vendpay')) acc[2].push(['vendpay', 'Vendor payments', 'vendors.pay']); };
/* dashboard: no Outside work or Materials stock (tiles, button, Today lines) */
for(let i = GROUPS_CR1.length - 1; i >= 0; i--){ GROUPS_CR1[i][1] = GROUPS_CR1[i][1].filter(k => !['out', 'stock'].includes(k)); }
const _dashCr1 = VIEWS.dashboard.fn;
VIEWS.dashboard.fn = () => { const x = _dashCr1(); return CR1() ? x.replace(`<button onclick="go('outside')">Outside work</button>`, '') : x; };
const _agendaCr2 = agenda4;
agenda4 = function(){ const A = _agendaCr2(); return CR1() ? A.filter(a => !['@outod', '@stock', 'outside', 'vendors', 'inventory', 'lining'].includes(a[5]) && !/outside/i.test(a[1] + ' ' + a[3])) : A; };
/* bill page: the belongings register card is off; belongings are typed on each job card and print on the bill */
const _orderCr2 = VIEWS.order.fn;
VIEWS.order.fn = (id) => { let x = _orderCr2(id); if(!CR1()) return x;
  const a = x.indexOf('<div class="card"><div class="row ac"><h3 style="margin:0">Customer belongings received with this bill'); if(a < 0) return x;
  const b = x.indexOf('<div class="grid2"><div class="card"><h3>Notes</h3>', a); return b > a ? x.slice(0, a) + x.slice(b) : x; };

/* ---------------- mobile numbers: 10 digits only ---------------- */
const isPhoneInput = t => t && t.tagName === 'INPUT' && t.id !== 'gsearch' && (t.type === 'tel' || t.inputMode === 'tel' || /^(phone|phone2|whatsapp|mobile)$/i.test(t.name || '') || /(Mob|Phone)$/.test(t.id || ''));
function mobDigits(s){ let d = String(s || '').replace(/\D/g, ''); if(d.length > 10 && d.startsWith('91')) d = d.slice(2); if(d.length > 10 && d.startsWith('0')) d = d.slice(1); return d; }
const mob10 = s => /^[6-9]\d{9}$/.test(mobDigits(s));
document.addEventListener('input', e => { const t = e.target; if(!CR1() || !isPhoneInput(t)) return; const raw = t.value;
  let out; if(/^\s*\+/.test(raw)){ const d = raw.replace(/\D/g, ''); out = d.length <= 2 ? '+' + d : '+' + d.slice(0, 2) + ' ' + d.slice(2, 12); }   // +91 prefix allowed, then 10 digits
  else out = raw.replace(/\D/g, '').replace(/^0(?=\d{10})/, '').slice(0, 10);
  if(raw !== out) t.value = out; }, true);
document.addEventListener('focusin', e => { const t = e.target; if(isPhoneInput(t)){ t.setAttribute('inputmode', 'numeric'); t.setAttribute('maxlength', String(Math.max(14, (t.value || '').length))); } }, true);
const _saveNewCustCr2 = saveNewCustomer;
saveNewCustomer = function(){ if(!mob10(document.getElementById('ncMob').value)) return toast('Enter a 10-digit mobile number', 'bad'); return _saveNewCustCr2(); };
const _savePP2 = savePayPerson2;
savePayPerson2 = function(id){ const p = document.getElementById('ppPhone').value.trim(); if(p && !mob10(p)) return toast('Enter a 10-digit mobile number', 'bad'); return _savePP2(id); };
const _toastCr2 = toast;
toast = function(msg, type){ if(type === 'bad' && UI._muteBad && Date.now() - UI._muteBad < 300) return; return _toastCr2(msg, type); };
/* ---------------- dates: no future dates on bills, payments, advances, expenses ---------------- */
const NOFUTURE = ['gbPDate', 'rpDate', 'rfDate', 'avDate', 'ppDate', 'invDate', 'vqD', 'vaD', 'vbD', 'vdD'];
document.addEventListener('focusin', e => { const t = e.target; if(t && t.type === 'date' && (NOFUTURE.includes(t.id) || t.closest('[data-nofuture]'))) t.max = todayISO(); }, true);
const _cashEntryCr2 = cashEntry;
cashEntry = function(kind){ const r = _cashEntryCr2(kind); setTimeout(() => { const d = document.querySelector('#ask input[name="date"]'); if(d){ d.max = todayISO(); d.closest('.mbox')?.setAttribute('data-nofuture', '1'); } }, 0); return r; };

/* ---------------- outstanding amounts in red everywhere ---------------- */
const OWE_RX = /^(balance|balance due|outstanding|to collect|due|customers owe us|bill balance|bills with balance|amount due)$/i;
function redPass(root){
  if(!root || !CR1()) return;
  root.querySelectorAll('table').forEach(t => { const hr = t.tHead ? t.tHead.rows[0] : null; if(!hr) return;
    [...hr.cells].forEach((c, i) => { if(!OWE_RX.test(c.textContent.trim())) return; c.style.color = 'var(--bad)';
      [...t.tBodies].forEach(b => [...b.rows].forEach(r => { const d = r.cells[i]; if(d && /₹\s?[1-9]/.test(d.textContent)){ d.style.color = 'var(--bad)'; d.style.fontWeight = '700'; } })); }); });
  root.querySelectorAll('.kpi').forEach(k => { const l = k.querySelector('span'), b = k.querySelector('b'); if(l && b && /balance|outstanding|to collect|owe us|due/i.test(l.textContent) && /₹\s?[1-9]/.test(b.textContent)){ l.style.color = 'var(--bad)'; b.style.color = 'var(--bad)'; } });
}
const _renderCr2 = render;
render = function(){ const r = _renderCr2.apply(this, arguments); redPass(document.querySelector('main')); return r; };
const _softCr2 = softRender;
softRender = function(){ const r = _softCr2.apply(this, arguments); redPass(document.querySelector('main')); return r; };
const _openModalCr2 = openModal;
openModal = function(){ const r = _openModalCr2.apply(this, arguments); redPass(document.getElementById('modal')); return r; };
/* dashboard Payments tile and its list: amounts and labels in red */
const _areaListCr2 = areaList;
areaList = function(k){ const r = _areaListCr2(k); if(CR1() && k === 'pay') document.querySelectorAll('#modal tbody tr').forEach(tr => { [2, 3].forEach(i => { const c = tr.cells[i]; if(c){ c.style.color = 'var(--bad)'; c.style.fontWeight = '700'; } }); }); document.querySelectorAll('#modal thead th').forEach((th, i) => { if(CR1() && k === 'pay' && (i === 2 || i === 3)) th.style.color = 'var(--bad)'; }); return r; };
const _tileCr2 = areaTile4;
areaTile4 = function(k){ const t = _tileCr2(k); if(CR1() && k === 'pay'){ t.red = true; t.bc = 'c-bad'; } return t; };
(function(){ const s = document.createElement('style'); s.textContent = `.dtile:has(.chip.c-bad) .d{color:inherit}`; document.head.appendChild(s); })();
const _dashCr2b = VIEWS.dashboard.fn;
VIEWS.dashboard.fn = () => { let x = _dashCr2b(); if(!CR1()) return x;
  return x.replace(/(<button class="dtile" onclick="areaList\('pay'\)">[\s\S]*?<span class="n">)([\s\S]*?)(<\/span><span class="d">)([\s\S]*?)(<\/span><\/button>)/, (m, a, n, c, d, e) => `${a}<span style="color:var(--bad)">${n}</span>${c}<span style="color:var(--bad);font-weight:600">${d}</span>${e}`); };

/* ---------------- WhatsApp: share the bill PDF (phones / installed app), or open WhatsApp and download beside it (computer) ---------------- */
async function billPdfFile(iid){
  const i = inv(iid), keep = openPDF; let blob = null, name = 'bill.pdf';
  openPDF = async (doc, filename) => { doc.footer(`${ST().shop} - generated ${new Date().toLocaleString('en-IN')} by ${meName()}`); blob = doc.build(); name = filename; };
  try{ await invoicePDF(iid); } finally { openPDF = keep; }
  return blob ? new File([blob], name || (i.no + '.pdf'), {type: 'application/pdf'}) : null;
}
const canShareFiles = () => { try{ return !!(navigator.canShare && navigator.canShare({files: [new File([new Blob(['x'], {type: 'application/pdf'})], 'x.pdf', {type: 'application/pdf'})]})); }catch(e){ return false; } };
const touchFirst = () => matchMedia('(pointer: coarse)').matches;
function waText(i){ const o = ord(i.orderId), c = cust(o.customerId), T = orderTotals(o);
  return `Namaste ${c.name.split(' ')[0]}! Your bill ${i.no} from ${ST().shop}.\nTotal ${inr(T.total)} · Paid ${inr(T.paid)} · Balance ${inr(Math.max(0, T.bal))}\nDelivery: ${fmtD(o.commitDate || billDue(o))}\nThank you!`; }
function waLog(i){ const o = ord(i.orderId), c = cust(o.customerId); coll('msgLog').push({id: uid('ml'), at: nowISO(), orderId: o.id, customerId: c.id, to: c.whatsapp || c.phone, channel: 'WhatsApp', tplName: 'E-bill ' + i.no, text: waText(i), by: meName()}); (i.sent = i.sent || []).push({at: nowISO(), by: meName(), to: c.whatsapp || c.phone}); actLog('Bill sent on WhatsApp', i.no); save(); }
const _waBillV4 = waBill;
waBill = function(iid){
  if(!CR1()) return _waBillV4(iid);
  const i = inv(iid), o = ord(i.orderId), c = cust(o.customerId), to = c.whatsapp || c.phone;
  if(!mob10(to)) return toast(`${c.name}'s mobile number is not a valid 10-digit number — correct it on the customer page`, 'bad');
  if(canShareFiles() && touchFirst()){
    // phone or installed web app: prepare the PDF, then a second tap opens the share sheet (browsers allow sharing files only straight from a tap)
    openModal(`<div class="mbar"><b>Send bill ${h(i.no)} on WhatsApp</b><span class="sp"></span><button onclick="closeModal()">Close</button></div><div id="waBox" class="muted">Preparing the bill PDF…</div>`);
    billPdfFile(iid).then(f => { UI.waFile = f; const box = document.getElementById('waBox'); if(!box) return;
      box.innerHTML = `<p style="color:var(--ink)">The bill PDF is ready. Tap <b>Share</b>, choose <b>WhatsApp</b>, then pick <b>${h(c.name)}</b> (${h(to)}).</p><button class="pri" style="width:100%;font-size:16px" onclick="waShareNow('${iid}')">📤 Share bill PDF</button>`; });
    return;
  }
  // computer: open WhatsApp straight from the tap (so the browser does not block it), then download the PDF to attach
  const w = window.open(waLink(to, waText(i)), '_blank', 'noopener');
  billPdfFile(iid).then(f => { if(f) saveFile(f.name, f, 'application/pdf'); waLog(i); render(); toast(w ? 'WhatsApp opened — attach the downloaded bill PDF in the chat' : 'Allow pop-ups for this site to open WhatsApp; the bill PDF was downloaded', w ? 'ok' : 'bad'); });
};
async function waShareNow(iid){
  const i = inv(iid);
  try{ await navigator.share({files: [UI.waFile], title: 'Bill ' + i.no, text: waText(i)}); waLog(i); closeModal(); render(); toast('Bill shared', 'ok'); }
  catch(e){ if(e && e.name === 'AbortError') return; toast('Sharing did not work on this device — the PDF will download instead', 'bad'); saveFile(UI.waFile.name, UI.waFile, 'application/pdf'); window.open(waLink(cust(ord(i.orderId).customerId).phone, waText(i)), '_blank', 'noopener'); }
}

/* ---------------- images: "Choose from gallery" and "Take photo" wherever an image is added ---------------- */
function camPatch(root){
  (root || document).querySelectorAll('label.btn > input[type=file]:not([data-cam])').forEach(inp => {
    inp.dataset.cam = '1'; const acc = inp.getAttribute('accept') || '', lab = inp.parentElement, imgOnly = /^image\//.test(acc) || acc === 'image/*';
    if(!/image/.test(acc)) return;
    if(imgOnly){ const tn = [...lab.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if(tn){ let t = tn.textContent.replace(/^[\s⬆📷+]+/, '').trim(); t = /^upload( from computer)?$/i.test(t) || /^upload\b/i.test(t) ? 'Choose from gallery' : t + ' — gallery'; tn.textContent = '🖼 ' + t; } }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sm'; b.textContent = '📷 Take photo'; b.style.marginLeft = '6px';
    b.onclick = e => { e.preventDefault(); camTake(inp); }; lab.after(b);
  });
}
new MutationObserver(ms => { if(!CR1()) return; for(const m of ms) m.addedNodes.forEach(n => { if(n.nodeType === 1) camPatch(n.matches?.('label.btn') ? n.parentElement : n); }); }).observe(document.documentElement, {childList: true, subtree: true});
function camDeliver(inp, file){ try{ const dt = new DataTransfer(); dt.items.add(file); inp.files = dt.files; inp.dispatchEvent(new Event('change', {bubbles: true})); }catch(e){ toast('This browser cannot pass the photo on — use Choose from gallery', 'bad'); } }
async function camTake(inp){
  if(!navigator.mediaDevices?.getUserMedia){ const x = document.createElement('input'); x.type = 'file'; x.accept = 'image/*'; x.setAttribute('capture', 'environment'); x.onchange = () => { if(x.files[0]) camDeliver(inp, x.files[0]); }; x.click(); return; }
  let facing = 'environment', stream = null;
  const ov = document.createElement('div'); ov.id = 'camov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Take photo');
  ov.innerHTML = `<div class="camb"><video id="camv" autoplay playsinline muted></video><canvas id="camc" hidden></canvas><img id="camp" hidden alt="Captured photo">
    <div class="row ac" style="gap:8px;justify-content:center;margin-top:10px"><button id="camX">Cancel</button><button id="camF" title="Switch camera">🔄 Switch</button><button class="pri" id="camS">📸 Capture</button><button id="camR" hidden>Retake</button><button class="pri" id="camU" hidden>Use photo</button></div></div>`;
  document.body.appendChild(ov);
  const $ = id => ov.querySelector('#' + id), v = $('camv'), stop = () => { stream?.getTracks().forEach(t => t.stop()); };
  const start = async () => { stop(); try{ stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: facing, width: {ideal: 1600}}, audio: false}); v.srcObject = stream; }catch(e){ stop(); ov.remove(); toast('Camera not available — allow camera access, or use Choose from gallery', 'bad'); } };
  const close = () => { stop(); ov.remove(); };
  $('camX').onclick = close; $('camF').onclick = () => { facing = facing === 'environment' ? 'user' : 'environment'; start(); };
  $('camS').onclick = () => { const c = $('camc'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0); $('camp').src = c.toDataURL('image/jpeg', .9); $('camp').hidden = false; v.hidden = true; ['camS', 'camF'].forEach(k => $(k).hidden = true); ['camR', 'camU'].forEach(k => $(k).hidden = false); };
  $('camR').onclick = () => { $('camp').hidden = true; v.hidden = false; ['camS', 'camF'].forEach(k => $(k).hidden = false); ['camR', 'camU'].forEach(k => $(k).hidden = true); };
  $('camU').onclick = () => $('camc').toBlob(b => { close(); camDeliver(inp, new File([b], `photo-${Date.now()}.jpg`, {type: 'image/jpeg'})); }, 'image/jpeg', .9);
  start();
}
(function(){ const s = document.createElement('style'); s.textContent = `#camov{position:fixed;inset:0;z-index:9999;background:rgba(20,10,15,.88);display:flex;align-items:center;justify-content:center;padding:12px}
#camov .camb{background:#fff;border-radius:14px;padding:12px;max-width:min(720px,100%);width:100%}#camov video,#camov img{width:100%;max-height:70vh;object-fit:contain;border-radius:10px;background:#000;display:block}#camov [hidden]{display:none!important}`; document.head.appendChild(s); })();

/* ---------------- job card page, Fabric tab: fabric photos & swatches (add, take, remove); no location moves ---------------- */
const _gFabricCr2 = gFabric;
gFabric = function(g){
  const x = _gFabricCr2(g); if(!CR1()) return x;
  const a = x.indexOf('<div class="card"><div class="row ac"><h3 style="margin:0">Current location</h3>'), base = a > 0 ? x.slice(0, a) : x, ed = gEditable() && isLive(g);
  const D = g.design || {versions: []}, latest = D.versions[D.versions.length - 1], F = latest ? latest.files.map((f, k) => ({f, k})).filter(z => z.f.kind === 'fabric') : [];
  return base + `<div class="card"><div class="row ac"><h3 style="margin:0">Fabric photos &amp; swatches</h3><span class="sp"></span>${ed ? `<label class="btn sm" style="margin:0;color:var(--ink)">⬆ Upload<input type="file" accept="image/*" multiple style="display:none" onchange="fabPhotos('${g.id}',this)"></label>` : ''}</div>
    ${F.length ? `<div class="thumbs" style="margin-top:8px">${F.map(({f, k}) => `<div class="thumb" data-media="${h(f.id)}" onclick="lightboxIds(${h(JSON.stringify(F.map(z => z.f.id)))},${F.indexOf(F.find(z => z.k === k))},[])"><span class="cap">Fabric</span>${ed ? `<button class="tbtn" title="Remove this image" onclick="event.stopPropagation();rmVersionFile('${g.id}',${latest.v},${k})">✕</button>` : ''}</div>`).join('')}</div>` : '<div class="muted" style="margin-top:6px">No fabric photos yet.</div>'}
    <div class="hint">Saved with the design (latest version). Removing or adding a photo on an approved design asks for approval again.</div></div>`;
};
async function fabPhotos(gid, inp){
  const ids = await uploadImages(inp.files, 1600); inp.value = ''; if(!ids.length) return;
  const g = gar(gid), before = clone(g), D = g.design || (g.design = {versions: [], approvedV: 0});
  if(!D.versions.length) D.versions.push({v: 1, at: nowISO(), by: meName(), note: 'Fabric photos', files: [], fields: {pattern: '', placement: '', lining: '', trims: '', colours: '', notes: ''}, approved: false, approvedAt: '', approvedBy: ''});
  const z = D.versions[D.versions.length - 1]; ids.forEach(id => z.files.push({id, kind: 'fabric', caption: ''}));
  if(D.approvedV === z.v){ z.approved = false; D.approvedV = 0; toast('Fabric photos changed — mark the design approved again', 'info'); }
  gLog(g, `${ids.length} fabric photo(s) added`, before); save(); render();
}

/* ---------------- Accounts → Vendor payments: payables, debit notes, advances, payments; vendor master with delete (PRD 09.4) ---------------- */
const VB = () => coll('vendorbills');
const vendEntries = vid => VB().filter(b => b.vendorId === vid).length + coll('ledger').filter(l => l.party === 'vendor' && l.partyId === vid).length + coll('vendorruns').filter(r => r.vendorId === vid).length + coll('outward').filter(s => s.vendorId === vid).length;
function vendTotals(vid){
  const pay = sum(VB().filter(b => b.vendorId === vid && b.type === 'payable'), b => num(b.amount)), deb = sum(VB().filter(b => b.vendorId === vid && b.type === 'debit'), b => num(b.amount));
  const L = coll('ledger').filter(l => l.party === 'vendor' && l.partyId === vid), adv = sum(L.filter(l => l.type === 'advance'), l => num(l.amount)), paid = sum(L.filter(l => l.type === 'payment'), l => num(l.amount));
  return {pay, deb, adv, paid, bal: r2(pay - deb - adv - paid)};
}
function cr2VendorConvert(){   // CR-1 vendor settlements become payables (+ debit notes for adjustments); their payments stay in the ledger
  const s = ST(); if(s.cr2Vend) return; s.cr2Vend = 1;
  coll('vendorruns').forEach(r => { VB().push({id: uid('vb'), vendorId: r.vendorId, type: 'payable', date: r.to <= todayISO() ? r.to : todayISO(), amount: num(r.total), ref: 'Settlement ' + fmtDs(r.from) + '–' + fmtDs(r.to), note: r.note || '', by: r.by, at: r.at, fromRun: r.id});
    if(num(r.adjust)) VB().push({id: uid('vb'), vendorId: r.vendorId, type: 'debit', date: r.to <= todayISO() ? r.to : todayISO(), amount: num(r.adjust), ref: 'Adjustment', note: '', by: r.by, at: r.at, fromRun: r.id}); });
  if(s.cr1Demo === 2 && vendor('v_shree')){ const T = todayISO();
    VB().push({id: uid('vb'), vendorId: 'v_shree', type: 'payable', date: dateAdd(T, -1), amount: 4800, ref: 'Bill 2291', note: 'Dyeing — 6 dupattas, 2 blouses', by: 'Tasmia (Owner)', at: nowISO()});
    VB().push({id: uid('vb'), vendorId: 'v_shree', type: 'debit', date: dateAdd(T, -1), amount: 400, ref: 'DN-001', note: 'Shade mismatch on 1 dupatta — redone at our cost', by: 'Tasmia (Owner)', at: nowISO()}); }
}
const _migrateCr2 = migrate;
migrate = function(){ _migrateCr2(); if(CR1()) cr2VendorConvert(); };
VIEWS.vendpay = {perm: 'vendors.pay', title: 'Vendor payments', fn: (vid) => {
  if(vid && vendor(vid)) return vendStatement(vid);
  const tab = UI.vpt || 'summary', V = coll('vendors').filter(x => UI.vpAll || x.active !== false), canPay = can('vendors.pay');
  const head = `<div class="row ac"><div><h1>Vendor payments</h1><div class="sub">Everything owed to and paid to vendors: payables (their bills), debit notes (deductions), advances and payments. Balance due = payables − debit notes − advances − payments.</div></div></div>
    ${canPay ? `<div class="row ac" style="gap:10px;margin:6px 0 16px"><button onclick="vbEntry('payable')">+ Payable</button><button onclick="vbEntry('debit')">+ Debit note</button><button onclick="vbMoney('advance')">+ Advance</button><button class="pri" onclick="vbMoney('payment')">+ Payment</button></div>` : ''}
  <div class="tabs" style="margin-bottom:10px">${[['summary', 'Balances'], ['entries', 'All entries'], ['master', 'Vendors']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" onclick="UI.vpt='${k}';render()">${l}</button>`).join('')}</div>`;
  if(tab === 'master') return head + vendMaster();
  if(tab === 'entries') return head + vendEntriesTable(null);
  const rows = V.map(x => ({x, t: vendTotals(x.id)})), tot = k => sum(rows, r => r.t[k]);
  return head + `<div class="kpis">${kpi('Payables', inr(tot('pay')))}${kpi('Debit notes', inr(tot('deb')))}${kpi('Advances & payments', inr(tot('adv') + tot('paid')), 'ok')}${kpi('Balance due', inr(Math.max(0, tot('bal'))), tot('bal') > 0.5 ? 'bad' : 'ok')}</div>
  <div class="card"><table class="stack"><thead><tr><th>Vendor</th><th class="n">Payables</th><th class="n">Debit notes</th><th class="n">Advances</th><th class="n">Payments</th><th class="n">Balance due</th><th></th></tr></thead><tbody>
  ${rows.map(({x, t}) => `<tr class="click" onclick="go('vendpay-${x.id}')"><td><b>${h(x.name)}</b>${x.active === false ? ' <span class="chip c-mut">Inactive</span>' : ''}<div class="muted" style="font-size:12px">${h((x.services || []).map(SVC).join(', ') || x.notes || '')}</div></td><td class="n">${inr(t.pay)}</td><td class="n">${t.deb ? inr(t.deb) : '—'}</td><td class="n">${t.adv ? inr(t.adv) : '—'}</td><td class="n">${t.paid ? inr(t.paid) : '—'}</td>
    <td class="n" style="${t.bal > 0.5 ? 'color:var(--bad);font-weight:700' : ''}">${t.bal > 0.5 ? inr(t.bal) : t.bal < -0.5 ? `<span class="chip c-info">Advance ${inr(-t.bal)}</span>` : 'Settled'}</td><td style="white-space:nowrap">${canPay && t.bal > 0.5 ? `<button class="sm pri" onclick="event.stopPropagation();vbMoney('payment','${x.id}')">Pay</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="empty">No vendors yet — add one in the Vendors tab.</td></tr>'}</tbody></table>
  <label class="chk" style="margin-top:8px"><input type="checkbox" ${UI.vpAll ? 'checked' : ''} onchange="UI.vpAll=this.checked;render()"> Show inactive vendors</label></div>`;
}};
function vendRows(vid){
  const E = [...VB().filter(b => !vid || b.vendorId === vid).map(b => ({d: b.date, vid: b.vendorId, kind: b.type === 'payable' ? 'Payable' : 'Debit note', ref: b.ref, note: b.note, plus: b.type === 'payable' ? num(b.amount) : 0, minus: b.type === 'debit' ? num(b.amount) : 0, id: b.id, src: 'vb'})),
    ...coll('ledger').filter(l => l.party === 'vendor' && (!vid || l.partyId === vid) && ['advance', 'payment'].includes(l.type)).map(l => ({d: l.date, vid: l.partyId, kind: l.type === 'advance' ? 'Advance paid' : 'Payment', ref: [l.mode, l.txn].filter(Boolean).join(' · '), note: l.note, plus: 0, minus: num(l.amount), id: l.id, src: 'lg'}))];
  return E.sort(by(e => e.d + (e.plus ? '0' : '1')));
}
function vendEntriesTable(vid){
  const E = vendRows(vid); let run = 0;
  return `<div class="card"><table class="stack"><thead><tr><th>Date</th>${vid ? '' : '<th>Vendor</th>'}<th>Entry</th><th>Reference / mode</th><th>Note</th><th class="n">Payable +</th><th class="n">Paid / deducted −</th>${vid ? '<th class="n">Balance</th>' : ''}<th></th></tr></thead><tbody>
  ${E.map(e => { run = r2(run + e.plus - e.minus); return `<tr><td>${fmtDs(e.d)}</td>${vid ? '' : `<td><a href="#vendpay-${e.vid}">${h(vendor(e.vid)?.name || '')}</a></td>`}<td>${e.kind === 'Debit note' ? '<span class="chip c-warn">Debit note</span>' : e.kind === 'Payable' ? '<span class="chip c-mut">Payable</span>' : `<span class="chip c-ok">${e.kind}</span>`}</td><td>${h(e.ref || '')}</td><td class="muted">${h(e.note || '')}</td><td class="n">${e.plus ? inr(e.plus) : ''}</td><td class="n">${e.minus ? inr(e.minus) : ''}</td>${vid ? `<td class="n" style="${run > 0.5 ? 'color:var(--bad);font-weight:700' : ''}">${inr(run)}</td>` : ''}
    <td>${can('vendors.pay') && e.src === 'vb' ? `<button class="sm ghost danger" onclick="vbDelete('${e.id}')" aria-label="Delete entry">✕</button>` : ''}</td></tr>`; }).join('') || `<tr><td colspan="9" class="empty">No entries yet.</td></tr>`}</tbody></table></div>`;
}
function vendStatement(vid){
  const x = vendor(vid), t = vendTotals(vid), canPay = can('vendors.pay');
  return `<div class="row ac"><div><div class="muted"><a href="#vendpay">← Vendor payments</a></div><h1>${h(x.name)}</h1><div class="sub">${h(x.phone || '')}${x.address ? ' · ' + h(x.address) : ''}</div></div><span class="sp"></span>
    ${canPay ? `<div class="row ac" style="gap:10px"><button onclick="vbEntry('payable','${vid}')">+ Payable</button><button onclick="vbEntry('debit','${vid}')">+ Debit note</button><button onclick="vbMoney('advance','${vid}')">+ Advance</button><button class="pri" onclick="vbMoney('payment','${vid}')">+ Payment</button></div>` : ''}</div>
  <div class="kpis">${kpi('Payables', inr(t.pay))}${kpi('Debit notes', inr(t.deb))}${kpi('Advances', inr(t.adv))}${kpi('Payments', inr(t.paid), 'ok')}${kpi('Balance due', inr(Math.max(0, t.bal)), t.bal > 0.5 ? 'bad' : 'ok')}</div>` + vendEntriesTable(vid);
}
function vbEntry(type, vid){
  const V = coll('vendors').filter(x => x.active !== false), deb = type === 'debit';
  openModal(`<div class="mbar"><b>${deb ? 'Debit note — amount deducted from what we owe' : 'Payable — vendor\'s bill'}</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="saveVb('${type}')">Save</button></div>
  <div class="fgrid"><div><label>Vendor *</label><select id="vbV">${V.map(x => opt(x.id, x.name, vid)).join('')}</select></div><div><label>Date *</label><input id="vbD" type="date" value="${todayISO()}" max="${todayISO()}"></div>
    <div><label>Amount ₹ *</label><input id="vbA" type="number" step="any" min="0"></div><div><label>${deb ? 'Debit note no.' : 'Vendor bill no.'}</label><input id="vbR"></div>
    <div class="full"><label>${deb ? 'Reason *' : 'Work / items'}</label><input id="vbN" placeholder="${deb ? 'e.g. Shade mismatch — 1 piece redone at our cost' : 'e.g. Dyeing — 6 dupattas'}"></div></div>`);
}
function saveVb(type){
  const g = id => document.getElementById(id), vid = g('vbV').value, d = g('vbD').value, a = num(g('vbA').value), note = g('vbN').value.trim();
  if(!vid) return toast('Choose the vendor', 'bad'); if(!(a > 0)) return toast('Enter the amount', 'bad'); if(!d) return toast('Enter the date', 'bad'); if(d > todayISO()) return toast('The date cannot be in the future', 'bad');
  if(type === 'debit' && !note) return toast('Give the reason for the debit note', 'bad');
  VB().push({id: uid('vb'), vendorId: vid, type, date: d, amount: r2(a), ref: g('vbR').value.trim(), note, by: meName(), at: nowISO()});
  actLog(type === 'debit' ? 'Vendor debit note' : 'Vendor payable', `${vendor(vid)?.name} · ${inr(a)}`); closeModal(); save(); render(); toast('Saved', 'ok');
}
function vbDelete(id){ const b = VB().find(x => x.id === id); ask(`Delete this ${b.type === 'debit' ? 'debit note' : 'payable'} of ${inr(b.amount)}?`, () => { DB.vendorbills = VB().filter(x => x !== b); actLog('Vendor entry deleted', `${vendor(b.vendorId)?.name} · ${inr(b.amount)}`); save(); render(); }, 'Delete'); }
function vbMoney(type, vid){
  const V = coll('vendors').filter(x => x.active !== false), t0 = vid ? vendTotals(vid) : null;
  openModal(`<div class="mbar"><b>${type === 'advance' ? 'Advance to a vendor' : 'Payment to a vendor'}</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="saveVbMoney('${type}')">Save</button></div>
  <div class="fgrid"><div><label>Vendor *</label><select id="vmV" onchange="vmBal()">${V.map(x => opt(x.id, x.name, vid)).join('')}</select></div><div><label>Amount ₹ *</label><input id="vmA" type="number" step="any" value="${type === 'payment' && t0 && t0.bal > 0 ? t0.bal : ''}"></div>
    <div><label>Date *</label><input id="vqD" type="date" value="${todayISO()}" max="${todayISO()}"></div><div><label>Mode</label>${payModeSel('vmM')}</div>${txnBox('vmM', '', false)}<div class="full"><label>Note</label><input id="vmN"></div></div><div class="hint" id="vmBal"></div>`);
  setTimeout(vmBal, 0);
}
function vmBal(){ const t = vendTotals(document.getElementById('vmV').value), el = document.getElementById('vmBal'); if(el) el.innerHTML = `Balance due now: <b style="color:${t.bal > 0.5 ? 'var(--bad)' : 'inherit'}">${inr(Math.max(0, t.bal))}</b>`; }
function saveVbMoney(type){
  const g = id => document.getElementById(id), vid = g('vmV').value, a = num(g('vmA').value), d = g('vqD').value, md = readMode('vmM'); if(!md) return;
  if(!vid) return toast('Choose the vendor', 'bad'); if(!(a > 0)) return toast('Enter the amount', 'bad'); if(!d) return toast('Enter the date', 'bad'); if(!canTouchDate(d)) return toast('That day is closed', 'bad');
  coll('ledger').push({id: uid('lg'), party: 'vendor', partyId: vid, date: d, type, amount: r2(a), mode: md.mode, txn: md.txn, note: g('vmN').value || (type === 'advance' ? 'Advance' : 'Payment'), by: meName()});
  actLog(type === 'advance' ? 'Vendor advance' : 'Vendor paid', `${vendor(vid)?.name} · ${inr(a)} · ${md.mode}`); closeModal(); save(); render(); toast('Saved — it shows in the cashbook', 'ok');
}
function vendMaster(){
  const V = coll('vendors'), ed = can('vendors.pay') || can('vendors');
  return `<div class="card"><div class="row ac"><h3 style="margin:0">Vendors</h3><span class="sp"></span>${ed ? `<button class="sm pri" onclick="editVend()">+ Add vendor</button>` : ''}</div>
  <table class="stack" style="margin-top:8px"><thead><tr><th>Vendor</th><th>Mobile</th><th>Work</th><th>Status</th><th></th></tr></thead><tbody>${V.map(x => `<tr><td><b>${h(x.name)}</b>${x.address ? `<div class="muted" style="font-size:12px">${h(x.address)}</div>` : ''}</td><td>${h(x.phone || '')}</td><td>${h((x.services || []).map(SVC).join(', ') || x.notes || '')}</td><td>${x.active === false ? '<span class="chip c-mut">Inactive</span>' : '<span class="chip c-ok">Active</span>'}</td>
    <td style="white-space:nowrap">${ed ? `<button class="sm" onclick="editVend('${x.id}')">✎ Edit</button><button class="sm" onclick="vendActive('${x.id}')">${x.active === false ? 'Make active' : 'Make inactive'}</button><button class="sm ghost danger" onclick="vendDelete('${x.id}')">Delete</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">No vendors.</td></tr>'}</tbody></table>
  <div class="hint">A vendor can be deleted only while it has no payables, debit notes, advances, payments or past outside-work records; otherwise make it inactive so past figures stay correct.</div></div>`;
}
function editVend(id){
  const x = id ? vendor(id) : {name: '', phone: '', address: '', notes: '', services: []};
  openModal(`<div class="mbar"><b>${id ? 'Edit vendor' : 'Add vendor'}</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="saveVend('${id || ''}')">Save</button></div>
  <div class="fgrid"><div><label>Name *</label><input id="vnName" value="${v(x.name)}"></div><div><label>Mobile</label><input id="vnPhone" inputmode="tel" value="${v(mobDigits(x.phone))}"></div><div class="full"><label>Work they do</label><input id="vnNotes" value="${v(x.notes)}" placeholder="e.g. Dyeing, fall & picco, lining supply"></div><div class="full"><label>Address</label><input id="vnAddr" value="${v(x.address)}"></div></div>`);
}
function saveVend(id){
  const g = k => document.getElementById(k), name = g('vnName').value.trim(), ph = g('vnPhone').value.trim();
  if(!name) return toast('Enter the vendor name', 'bad'); if(ph && !mob10(ph)) return toast('Enter a 10-digit mobile number', 'bad');
  if(coll('vendors').some(x => x.id !== id && normName(x.name) === normName(name))) return toast('A vendor with this name already exists', 'bad');
  const phone = ph ? '+91 ' + mobDigits(ph).replace(/(\d{5})(\d{5})/, '$1 $2') : '';
  if(id){ Object.assign(vendor(id), {name, phone, notes: g('vnNotes').value.trim(), address: g('vnAddr').value.trim()}); }
  else coll('vendors').push({id: uid('v'), name, phone, services: [], address: g('vnAddr').value.trim(), notes: g('vnNotes').value.trim(), active: true, history: []});
  actLog(id ? 'Vendor updated' : 'Vendor added', name); closeModal(); save(); render(); toast('Vendor saved', 'ok');
}
function vendActive(id){ const x = vendor(id); x.active = x.active === false; actLog(x.active ? 'Vendor made active' : 'Vendor made inactive', x.name); save(); render(); }
function vendDelete(id){ const x = vendor(id), n = vendEntries(id);
  if(n) return toast(`${x.name} has ${n} record${n > 1 ? 's' : ''} (payments, payables or past work) — make it inactive instead`, 'bad');
  ask(`Delete vendor ${x.name}? This cannot be undone.`, () => { DB.vendors = coll('vendors').filter(z => z.id !== id); actLog('Vendor deleted', x.name); save(); render(); toast('Vendor deleted', 'ok'); }, 'Delete'); }
/* Settings → Clear orders, customers & money records: vendors and all vendor entries go too (and the payroll, cashbook and belongings records) */
const _clearTxCr2 = clearTransactions;
clearTransactions = function(){
  if(!CR1()) return _clearTxCr2();
  ask('Delete all bills, job cards, customers, payments, cashbook entries and closings, salary and wage entries, vendors with all their payables, debit notes, advances and payments, belongings and messages? Setup, staff and the work-item list are kept. This cannot be undone — export a backup first.', () => {
    ['customers', 'profiles', 'orders', 'garments', 'invoices', 'ledger', 'movements', 'custMaterials', 'msgLog', 'payruns', 'vendorruns', 'vendorbills', 'vendors', 'closings', 'cashbook', 'belongings', 'work', 'outward'].forEach(c => DB[c] = []);
    DB.counters = {order: 1001, inv: 1, rcpt: 1, td: 1, BL: 2026, ST: 1201}; DB.state.ack = {}; DB.state.notified = {}; save(); render(); toast('Cleared', 'ok'); }, 'Delete everything');
};
const _setupCr2 = VIEWS.setup.fn;
VIEWS.setup.fn = (a) => { const x = _setupCr2(a); return CR1() ? x.replace('Clearing keeps setup: garment types, workflows, stages, workers, vendors, stock items, designs and message presets.', 'Clearing also removes vendors and all vendor entries. It keeps setup: garment types, the work-item list, staff, designs and message presets.') : x; };
