/* =====================================================================
   cr1rep.js : outflow trends and payment report added below the v4 owner
               reports (PRD 10.2), and Settings → Work items & bill no.
               with the modules switched off (PRD 11.3)
   ===================================================================== */
function outflowData(){
  const m0 = monthStart(todayISO()), M = [monthStart(dateAdd(m0, -40)), monthStart(dateAdd(m0, -10)), m0], rows = moneyRows(M[0], todayISO()).filter(r => r.dir === 'out' && r.kind !== 'deposit');
  const mi = d => M.indexOf(monthStart(d)), role = {};
  const roleOf = id => { const w = worker(id); if(!w) return 'Other'; return w.payCycle === 'monthly' ? 'Staff (monthly)' : ({cutting: 'Cutting masters', stitching: 'Stitching masters', karigar: 'Karigars', finishing: 'Finishing & pressing', employee: 'Staff (monthly)'})[wKind(w)] || 'Other'; };
  const ven = {};
  rows.forEach(r => { const k = mi(r.date); if(k < 0) return;
    if(r.partyKind === 'worker'){ const x = roleOf(r.partyId); (role[x] = role[x] || [0, 0, 0])[k] += num(r.amount); }
    else if(r.partyKind === 'vendor'){ const x = vendor(r.partyId)?.name || 'Vendor'; (ven[x] = ven[x] || [0, 0, 0])[k] += num(r.amount); } });
  const lw = weekStart(dateAdd(todayISO(), -7)), lwe = dateAdd(lw, 6), cat = r => r.partyKind === 'worker' ? 0 : r.partyKind === 'vendor' ? 1 : r.src === 'manual' && r.kind !== 'refund' ? 2 : -1;
  const per = (from, to) => { const t = [0, 0, 0]; moneyRows(from, to).filter(r => r.dir === 'out' && r.kind !== 'deposit').forEach(r => { const c = cat(r); if(c >= 0) t[c] += num(r.amount); }); return t; };
  return {M, role, ven, cols: [[`Week ${fmtDs(lw)}–${fmtDs(lwe)}`, per(lw, lwe)], [parseD(M[1]).toLocaleDateString('en-IN', {month: 'long'}), per(M[1], monthEnd(M[1]))], [parseD(M[2]).toLocaleDateString('en-IN', {month: 'long'}) + ' to date', per(M[2], todayISO())]]};
}
function outflowSection(){
  const D = outflowData(), mn = D.M.map(m => parseD(m).toLocaleDateString('en-IN', {month: 'short'}));
  const bars = obj => { const E = Object.entries(obj).sort((a, b) => b[1][2] + b[1][1] - a[1][2] - a[1][1]), mx = Math.max(1, ...E.flatMap(x => x[1]));
    return E.map(([n, a]) => `<div class="obar"><span>${h(n)}</span><div>${a.map((x, k) => `<i class="om${k}" style="width:${(x / mx * 100).toFixed(1)}%" title="${mn[k]} ${inr(x)}"></i>`).join('')}</div><b>${inr(a[2])}</b></div>`).join('') || '<div class="muted">No payments in these months.</div>'; };
  const leg = `<div class="olegend">${mn.map((m, k) => `<span><i class="om${k}"></i>${m}</span>`).join('')}<span class="muted">amount shown = ${mn[2]}</span></div>`;
  const L = ['Salaries & wages', 'Vendor payments', 'Other expenses'];
  return `<div class="row ac" style="margin-top:22px"><h2 style="margin:0">Outflow trends</h2><span class="muted" style="font-size:13px">Last 3 months · to plan for the season</span></div>
  <div class="grid2"><div class="card"><h3 style="margin:0">Salary outflow by role</h3>${leg}${bars(D.role)}</div><div class="card"><h3 style="margin:0">Payments by vendor</h3>${leg}${bars(D.ven)}</div></div>
  <div class="card"><h3>Payment report — outflow</h3><table class="stack"><thead><tr><th></th>${D.cols.map(c => `<th class="n">${h(c[0])}</th>`).join('')}</tr></thead><tbody>
    ${L.map((l, i) => `<tr><td>${l}</td>${D.cols.map(c => `<td class="n">${inr(c[1][i])}</td>`).join('')}</tr>`).join('')}<tr style="font-weight:700"><td>Total outflow</td>${D.cols.map(c => `<td class="n">${inr(sum(c[1], x => x))}</td>`).join('')}</tr></tbody></table>
    <div class="hint">From the same payments the cashbook shows: wages, salaries and advances paid to people; vendor payments and advances; other expenses entered in the cashbook.</div></div>`;
}
const _reportsV4 = VIEWS.reports && VIEWS.reports.fn;
if(_reportsV4) VIEWS.reports.fn = (a) => { const x = _reportsV4(a); return CR1() && can('reports') ? x + outflowSection() : x; };

/* ---------------- Settings → Work items & bill no. (PRD 11.3) ---------------- */
VIEWS.cr1setup = {perm: 'setup', title: 'Work items & bill no.', fn: () => {
  const owner = ME.role === 'owner', W = WITEMS();
  return `<div><h1>Work items &amp; bill numbers</h1><div class="sub">The work items staff click on a job card, the bill column each one prints in, and the bill number prefix.</div></div>
  <div class="card"><div class="row ac"><h3 style="margin:0">Work items</h3><span class="sp"></span><span class="chip c-warn">Demo list — replace with the client's master</span><button class="sm" onclick="WITEMS().push({id:uid('wi'),name:'New item',head:'other'});save();render()">+ Add item</button></div>
    <table class="ed" style="margin-top:8px"><thead><tr><th>Work item</th><th>Prints in bill column</th><th style="width:40px"></th></tr></thead><tbody>
    ${W.map((w, k) => `<tr><td><input data-root="ST" data-p="workItems.${k}.name" value="${v(w.name)}"></td><td><select data-root="ST" data-p="workItems.${k}.head">${ST().heads.map(hd => opt(hd.id, hd.name, w.head)).join('')}</select></td><td><button class="sm ghost danger" onclick="ask('Remove ${h(w.name)}? Job cards already made keep it.',()=>{ST().workItems.splice(${k},1);save();render()})" aria-label="Remove">✕</button></td></tr>`).join('')}</tbody></table>
    <div class="hint">Costs are typed on each job card; there are no preset rates.</div></div>
  <div class="card"><h3>Bill number</h3><div class="fgrid"><div><label>Prefix</label><input ${owner ? '' : 'disabled'} data-root="ST" data-p="tdPrefix" value="${v(tdPrefix())}"></div><div><label>Next number</label><input disabled value="${h(tdPrefix() + String(num(DB.counters.td) || 1).padStart(4, '0'))}"></div></div><div class="hint">${owner ? 'A new prefix applies to bills generated from now on.' : 'Only the owner can change the prefix.'}</div></div>
  <div class="card"><div class="row ac"><h3 style="margin:0">Modules removed by the client (change request 1)</h3><span class="sp"></span>${owner ? `<label class="chk"><input type="checkbox" ${CR1() ? '' : 'checked'} onchange="ask(this.checked?'Switch the removed modules back on? The v4 screens return.':'Switch the removed modules off again?',()=>{ST().cr1Off=!this.checked;save();location.reload()})"> Switched on</label>` : ''}</div>
    <div class="muted" style="margin-top:6px">${CR1() ? 'Off' : 'On'}: work allocation (blouse / suit allocation planners, Allocate work), material preparation and bundles, hand-over status tracking (production board, submission and packing), master register, embroidery tracking and My tasks. The code is kept.</div></div>`;
}};
/* small styles for the CR-1 screens, in the v4 look */
(function(){ const s = document.createElement('style'); s.textContent = `
.jcres{display:flex;flex-direction:column;gap:2px;margin-top:4px}.jcres button{justify-content:flex-start;text-align:left;border-radius:8px;background:#fff;font-size:13.5px}.jcres:empty{display:none}
.wichips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.wichip{border-radius:99px;padding:4px 12px;font-size:13px;min-height:0;background:#fff}.wichip.on{background:#f4e6ec;border-color:var(--accent);color:var(--accent);font-weight:600}
.jcbar{position:sticky;bottom:0;display:flex;flex-wrap:wrap;gap:18px;align-items:center;background:#2e1a21;color:#fff;border-radius:14px;padding:12px 18px;margin-top:14px;z-index:5}.jcbar button{background:transparent;color:#fff;border-color:#a98393}.jcbar button.pri{background:#fff;color:#2e1a21;border-color:#fff;font-weight:600}
.chk{display:inline-flex;gap:6px;align-items:center;font-size:13.5px;cursor:pointer}.chk input{width:auto;min-height:0}
.genbill{border-color:var(--accent)}#nav a.mod span.badge{flex:0 0 auto}.ali b .chip,.agi b .chip{display:inline-block;margin-left:4px;font-size:11px;vertical-align:1px}
.m2wrap{display:grid;grid-template-columns:minmax(220px,300px) minmax(0,1fr);gap:16px;align-items:start}.m2pic{position:sticky;top:10px}.m2svg svg{width:100%;height:auto;max-height:340px}
.m2cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:22px}.m2r{display:grid;grid-template-columns:24px minmax(0,1fr) 62px 84px;gap:8px;align-items:center;padding:3px 0;border-bottom:1px solid #f3ede7;font-size:13.5px}
.m2r input{padding:5px 7px;text-align:right;min-height:0}.m2r input.chg{background:#fde9c9;border-color:#e0a43a;font-weight:600}.m2h{font-size:12px;font-weight:600;color:var(--muted)}
.obar{display:grid;grid-template-columns:150px minmax(0,1fr) 90px;gap:10px;align-items:center;padding:5px 0;border-bottom:1px solid #f3ede7;font-size:13px}.obar div{display:flex;flex-direction:column;gap:2px}.obar i{display:block;height:6px;border-radius:3px}.obar b{text-align:right}
.om0{background:#dcc5cf}.om1{background:#b07a91}.om2{background:#7a2a45}.olegend{display:flex;gap:12px;font-size:12px;color:var(--muted);margin:4px 0 8px}.olegend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:-1px}
@media (max-width:760px){.jcart .fgrid{grid-template-columns:repeat(2,minmax(0,1fr))}.jcart .fgrid>div:has(.useg),.jcart .fgrid>div[style*="span 2"]{grid-column:1/-1}.jcbar{gap:10px}.m2wrap,.m2cols{grid-template-columns:1fr}.m2pic{position:static}.obar{grid-template-columns:100px minmax(0,1fr) 80px}}`; document.head.appendChild(s); })();
