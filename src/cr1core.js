/* =====================================================================
   cr1core.js : Change request 1 (22-12-2026). Removed modules switched
                off (code kept), article status without production steps,
                job-card / TD bill numbers, work-item master, data
                conversion and demo history. PRDs: 01.1, 04.1-04.3, 05.3,
                06.1, 07.2, 09.2, 09.4, 10.2, 11.3 (rules C1…)
   ===================================================================== */
const CR1 = () => (typeof DB !== 'undefined' && DB && DB.settings) ? DB.settings.cr1Off !== false : true;              // PRD 11.3 C1: removed modules off by default
const CR1_HIDE = ['masters', 'board', 'embroidery', 'mytasks'];   // allocation, hand-over status, master register
const CR1_LABEL = {planners: 'Work planner', qc: 'QC', orders: 'Bills & job cards'};
const NAV_ALL = NAV.map(m => [m[0], m[1], m[2].map(x => x.slice())]);
function cr1ApplyNav(){
  NAV.forEach((m, i) => {
    const base = NAV_ALL[i][2].map(x => x.slice());
    if(CR1()){ base.forEach(x => { if(CR1_LABEL[x[0]]) x[1] = CR1_LABEL[x[0]]; }); if(m[0] === 'settings') base.splice(2, 0, ['cr1setup', 'Work items & bill no.', 'setup']); }
    else if(m[0] === 'settings') base.splice(2, 0, ['cr1setup', 'Work items & bill no.', 'setup']);
    m[2].length = 0; base.filter(x => !(CR1() && CR1_HIDE.includes(x[0]))).forEach(x => m[2].push(x));
  });
}
const _renderNavV4 = renderNav;
renderNav = function(r){ cr1ApplyNav(); return _renderNavV4(r); };

/* ---------------- article status (PRD 07.2 C1–C3): In work → QC passed → delivered; rejected → rework ---------------- */
const _gPhaseV4 = gPhase;
gPhase = function(g){
  if(!CR1()) return _gPhaseV4(g);
  const st = gStatus(g); if(st === 'cancelled' || st === 'delivered') return st;
  const q = lastOf(g.qc), rw = lastOf(g.rework);
  if(q && q.result === 'pass') return 'packed';
  if(q && q.result === 'fail' && rw && !rw.done) return 'rework';
  return 'production';
};
function cr1Labels(){ if(!CR1()) return; PHASES.production = ['In work', 'c-info']; PHASES.packed = ['QC passed', 'c-ok']; PHASES.rework = ['Rework', 'c-bad']; }
BOOKS.MIX = 'Blouse + suit bill';
const BL_TPL = ['t_blouse', 't_saree', 't_lehenga'];
const tplBook = tplId => BL_TPL.includes(tplId) ? 'BL' : 'ST';
const intDate = g => allocDateOf(g);                       // internal date = delivery − 6 (PRD 04.2 C5)
const qcDone = g => gPhase(g) === 'packed';
const uChip = g => g.urgent ? ' <span class="chip c-bad">Urgent</span>' : '';
const tplShort = id => (tpl(id)?.name || 'Article').split(' (')[0];

/* ---------------- bill numbers: TD-0001… (PRD 04.3 C1) ---------------- */
const tdPrefix = () => ST().tdPrefix || 'TD-';
async function nextTD(){ const n = await nextNo('td'); return tdPrefix() + String(n).padStart(4, '0'); }

/* ---------------- work-item master (PRD 04.2 C1–C2) — demo list until the client sends theirs ---------------- */
const WI_DEMO = [['Stitching', 'basic_stitching'], ['Astaar (inner lining)', 'other'], ['Latkan', 'other'], ['Embroidery work', 'work'], ['Buttons', 'other'], ['Dyeing', 'dyeing'], ['Lesses', 'other'], ['Fabric', 'fabric'], ['Other', 'other']];
const WITEMS = () => ST().workItems || (ST().workItems = WI_DEMO.map(([name, head], i) => ({id: 'wi' + i, name, head})));
const headLabel = id => (ST().heads.find(x => x.id === id) || {name: id}).name;

/* ---------------- one-time conversion (safe to run every start) ---------------- */
function cr1Convert(){
  const s = ST(); if(s.cr1Off === undefined) s.cr1Off = true; WITEMS();
  DB.counters = Object.assign({td: 1}, DB.counters || {});
  coll('customers').forEach(c => { if(!c.gender){ const m = (c.members || [])[0]; c.gender = m && m.gender === 'M' ? 'M' : 'F'; } if(!c.salutation) c.salutation = c.gender === 'M' ? 'Mr' : 'Mrs'; });
  if(s.cr1Conv !== 1){
    // each article gets its own job card number on the BL / ST series, ending just before the next free number
    const G = coll('garments').slice().sort(by(g => (g.created || '') + g.no));
    ['BL', 'ST'].forEach(b => { const L = G.filter(g => tplBook(g.tplId) === b), next = num(DB.counters[b]) || (b === 'BL' ? 2026 : 1201);
      L.forEach((g, i) => { const old = g.no; g.book = b; g.no = b + '-' + (next - L.length + i); coll('invoices').forEach(x => x.blocks.forEach(bk => { if(bk.gid === g.id) bk.no = g.no; })); g.oldNo = old; }); });
    // one bill per visit, numbered TD-0001 onwards; earlier versions become cancelled bills replaced by the next number
    let n = 1; const pad = k => tdPrefix() + String(k).padStart(4, '0');
    coll('orders').slice().sort(by(o => o.created + o.no)).forEach(o => {
      const old = o.no, V = coll('invoices').filter(i => i.orderId === o.id).sort(by(i => i.version || 1));
      const bks = [...new Set(activeG(o).map(g => tplBook(g.tplId)))]; o.book = bks.length > 1 ? 'MIX' : bks[0] || bookOf(o);
      if(num(o.referral)){ o.discount = r2(num(o.discount) + num(o.referral)); o.referral = 0; o.referredBy = ''; }   // PRD 04.3 C5: no referral on bills
      if(V.length){ V.forEach((i, k) => { i.no = pad(n++); i.billNo = i.no; i.referral = 0; i.disc1 = i.discount; if(k) i.replaces = V[k - 1].no; }); V.slice(0, -1).forEach((i, k) => i.cancelled = {at: V[k + 1].date + 'T12:00:00Z', by: 'Owner', replacedBy: V[k + 1].no}); o.no = V[V.length - 1].no; }
      else o.no = pad(n++);
      o.oldNo = old; o.commitDate = o.commitDate || billDue(o);
      coll('msgLog').forEach(m => { if(m.orderId === o.id && m.text) m.text = m.text.split(old).join(o.no); });
    });
    DB.counters.td = n; s.cr1Conv = 1;
  }
  if(s.cr1Demo === 1) cr1Demo();
}
const _migrateV4 = migrate;
migrate = function(){ _migrateV4(); cr1Convert(); cr1Labels(); };
const _seedV4 = seedV4;
seedV4 = function(d){ _seedV4(d); d.settings.cr1Demo = 1; };

/* ---------------- demo: QC states, an urgent and a rework article, Zoya Khan's family, 3 months of pay history ---------------- */
function cr1Demo(){
  const s = ST(); s.cr1Demo = 2; const T = todayISO();
  // v4 articles are now "In work" until QC. Older ones pass QC; one is rejected for rework, one is overdue for QC; a few bills move out so the week reads like a real one
  const live = () => liveG().filter(g => ord(g.orderId)?.status !== 'cancelled' && gPhase(g) === 'production').sort(by(g => intDate(g) + g.no));
  const L = live(), rw = L.find(g => g.deliveryDate > T && intDate(g) < T), late = L.find(g => g !== rw && g.deliveryDate > dateAdd(T, 1) && intDate(g) < T);
  L.forEach(g => { if(g === rw || g === late || intDate(g) >= T) return; (g.qc = g.qc || []).push({id: uid('q'), at: dateAdd(intDate(g), 1) + 'T15:00:00Z', by: 'Reshma Shaikh', result: 'pass', notes: ''}); (g.rework || []).forEach(r => { r.done = true; }); g.location = 'Ready shelf A'; });
  const soon = [...new Set(live().filter(g => intDate(g) >= T && intDate(g) <= dateAdd(T, 2)).map(g => g.orderId))];
  soon.slice(2).forEach((oid, k) => { const o = ord(oid), n = 3 + (k % 4); garmentsOf(oid).forEach(g => { g.deliveryDate = dateAdd(g.deliveryDate, n); g.promised = g.deliveryDate; }); o.deliveryDate = dateAdd(o.deliveryDate, n); o.commitDate = dateAdd(o.commitDate || billDue(o), n); });
  if(rw){ rw.qc = rw.qc || []; rw.qc.push({id: uid('q'), at: dateAdd(T, -1) + 'T16:00:00Z', by: 'Reshma Shaikh', result: 'fail', notes: 'Sleeve length short by ½"'}); (rw.rework = rw.rework || []).push({id: uid('rw'), at: dateAdd(T, -1) + 'T16:00:00Z', reason: 'Sleeve length short by ½"', due: dateAdd(T, 1), done: false, by: 'Reshma Shaikh'}); }
  liveG().forEach(g => { if(g.urgent && !ord(g.orderId)?.urgent) g.urgent = false; });
  const ur = live().filter(g => g !== rw && intDate(g) >= T && intDate(g) <= dateAdd(T, 2)).slice(-1)[0]; if(ur){ ur.urgent = true; }
  coll('customers').forEach(c => { if(c.name === 'Ayesha Khan'){ c.gender = 'F'; c.salutation = 'Mrs'; } });
  // a separate customer linked by relation (PRD 03.1 C2), sharing the mother's mobile
  const mom = coll('customers').find(c => c.name === 'Ayesha Khan');
  if(mom && !coll('customers').some(c => c.name === 'Zoya Khan')){ const z = {id: 'c_zoya', name: 'Zoya Khan', salutation: 'Ms', gender: 'F', phone: mom.phone, phone2: '', email: '', address: 'Pune', notes: '', fitPrefs: '', created: dateAdd(T, -130) + 'T11:00:00Z', history: [], members: [{id: 'm_zoya', name: 'Zoya Khan', relation: 'Self', gender: 'F', dob: '', phone: '', notes: '', primary: true}], credits: [], comms: [], rel: {cid: mom.id, relation: 'Daughter'}};
    coll('customers').push(z); (mom.rels = mom.rels || []).push({cid: z.id, relation: 'Mother'});
    const VZ = {'Upper Chest Round': '33', 'Lower Chest Round': '34½', 'Waist Round': '29', 'Bust Length': '9', 'Under Bust Length': '12', 'Front Blouse Length': '14½', 'Back Blouse Length': '14', 'Front Neckline': '7', 'Back Neckline': '9', 'Front Shoulder': '14', 'Front Width': '13', 'Back Width': '13½', 'Back Shoulder': '14½', 'Armhole Round': '16'};
    const vals = {}; cr1Fields('wtop').forEach(f => { if(VZ[f.label]) vals[f.key] = VZ[f.label]; });
    z.meas2 = {wtop: [{at: dateAdd(T, -132) + 'T11:00:00Z', by: 'Reshma Shaikh', values: vals}]}; }
  // pay history: weekly entries typed by hand (units & amount) for the last 10 weeks, monthly salaries, vendor payments
  const W = coll('workers').filter(w => w.active !== false), wk = weekStart(dateAdd(T, -7));
  coll('payruns').forEach(r => { if(r.cycle === 'weekly' && r.units === undefined){ r.units = sum(coll('work').filter(x => (r.workIds || []).includes(x.id)), x => num(x.qty)) || 0; r.leaves = 0; r.manual = true; } });
  const unitRate = {cutting: 60, stitching: 260, karigar: 350, finishing: 45};
  W.filter(w => (w.payCycle || 'weekly') === 'weekly').forEach((w, j) => {
    for(let k = 1; k <= 10; k++){ const from = dateAdd(wk, -7 * k), to = dateAdd(from, 6); if(coll('payruns').some(r => r.workerId === w.id && r.from === from)) continue;
      const units = ({cutting: 36, stitching: 16, karigar: 7, finishing: 28}[wKind(w)] || 14) + ((k * 3 + j) % 5), rate = unitRate[wKind(w)] || 300, earned = Math.round(units * rate / 10) * 10, lv = k % 4 === 2 ? 300 : 0;
      coll('payruns').push({id: uid('pr'), workerId: w.id, cycle: 'weekly', from, to, units, earned, incentive: 0, leaves: lv, deductions: 0, advAdjust: 0, net: earned - lv, manual: true, payments: [{id: uid('pp'), date: dateAdd(to, 1), amount: earned - lv, mode: (k + j) % 2 ? 'UPI' : 'Cash', txn: (k + j) % 2 ? 'UPI ' + (610000 + k * 91 + j) : '', by: 'Tasmia (Owner)'}], note: '', by: 'Tasmia (Owner)', at: dateAdd(to, 1) + 'T12:00:00Z', workIds: []}); } });
  const m0 = monthStart(T);
  W.filter(w => w.payCycle === 'monthly').forEach(w => [1, 2].forEach(k => { const from = monthStart(dateAdd(m0, -27 * k - 2)), to = monthEnd(from); if(coll('payruns').some(r => r.workerId === w.id && r.from === from)) return;
    const amt = num(w.monthlySalary); coll('payruns').push({id: uid('pr'), workerId: w.id, cycle: 'monthly', from, to, earned: amt, incentive: 0, leaves: 0, deductions: 0, advAdjust: 0, net: amt, manual: true, payments: [{id: uid('pp'), date: to, amount: amt, mode: 'Bank transfer', txn: 'NEFT ' + (88100 + k), by: 'Tasmia (Owner)'}], note: '', by: 'Tasmia (Owner)', at: dateAdd(to, 1) + 'T12:00:00Z', workIds: []}); }));
  // one weekly person not entered for last week, so the Sunday reminder has something to show
  const WK = W.filter(w => (w.payCycle || 'weekly') === 'weekly');
  if(WK.every(w => coll('payruns').some(r => r.workerId === w.id && r.from === wk))){ const r0 = coll('payruns').find(r => r.from === wk && r.cycle === 'weekly' && r.payments.every(p => p.mode !== 'Cash')); if(r0) DB.payruns = coll('payruns').filter(r => r !== r0); }
  const VP = [['v_rehman', [14000, 18500, 24000]], ['v_shree', [9800, 12400, 15600]], ['v_lining', [5200, 6100, 6750]], ['v_galaxy', [2400, 2900, 3300]]];
  const MS = [monthStart(dateAdd(m0, -40)), monthStart(dateAdd(m0, -10)), m0];
  VP.forEach(([vid, A]) => { if(!vendor(vid)) return; A.forEach((amt, k) => { const from = MS[k], to = k === 2 ? dateAdd(T, -1) : monthEnd(from), d = k === 2 ? dateAdd(T, -1) : to;
    const r = {id: uid('vr'), vendorId: vid, from, to, total: amt, advAdjust: 0, adjust: 0, net: amt, note: 'Monthly settlement', by: 'Tasmia (Owner)', at: d + 'T12:00:00Z', payments: []};
    const lg = {id: uid('lg'), party: 'vendor', partyId: vid, date: d, type: 'payment', amount: amt, mode: 'UPI', txn: 'UPI ' + (720000 + k * 13 + amt % 97), note: 'Vendor settlement ' + fmtDs(from) + '–' + fmtDs(to), by: 'Tasmia (Owner)', runId: r.id};
    r.payments.push({id: lg.id, date: d, amount: amt, mode: lg.mode, txn: lg.txn}); coll('vendorruns').push(r); coll('ledger').push(lg); }); });
}
