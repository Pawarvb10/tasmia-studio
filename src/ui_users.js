/* =====================================================================
   ui_users.js : Settings → Users & roles (owner). Permissions are given
                 module-wise to ROLES; users only get a role, so a change
                 of job means changing the user's role, nothing else.
   ===================================================================== */
VIEWS.users = {perm: 'users', title: 'Users & roles', fn: () => {
  const R = ST().roles || [], U = ST().users || [], showOff = !!UI.uoff;
  const users = U.filter(u => showOff || u.active !== false).sort(by(u => (u.active === false ? '1' : '0') + u.name));
  return `<div class="row ac"><div><h1>Users & roles</h1><div class="sub">Give permissions to roles, module by module. Each user gets one role — if someone's job changes, just change their role.</div></div></div>
  <div class="card"><div class="row ac"><h3 style="margin:0">Roles</h3><span class="sp"></span><button class="pri" onclick="editRole()">+ New role</button></div>
    <table class="stack" style="margin-top:8px"><thead><tr><th>Role</th><th>Modules it can open</th><th class="n">Users</th><th>Status</th><th></th></tr></thead><tbody>
    ${R.map(r => { const n = U.filter(u => u.role === r.id && u.active !== false).length, mods = MODULES.filter(m => m[2].some(p => (r.perms || []).includes(p[0]))).map(m => m[1]);
      return `<tr><td><b>${h(r.name)}</b>${r.system ? ' <span class="chip c-acc">Full access</span>' : ''}</td><td style="font-size:12.5px">${r.id === 'owner' ? 'Everything' : h(mods.join(' · ') || '—')}</td><td class="n">${n}</td><td>${r.active === false ? '<span class="chip c-mut">Inactive</span>' : '<span class="chip c-ok">Active</span>'}</td>
      <td style="white-space:nowrap">${r.id === 'owner' ? '' : `<button class="sm" onclick="editRole('${r.id}')">✎ Permissions</button><button class="sm ghost" onclick="toggleRole('${r.id}')">${r.active === false ? 'Activate' : 'Deactivate'}</button>`}</td></tr>`; }).join('')}</tbody></table></div>
  <div class="card"><div class="row ac"><h3 style="margin:0">Users</h3><span class="sp"></span><label class="inline"><input type="checkbox" ${showOff ? 'checked' : ''} onchange="UI.uoff=this.checked;render()"> Show inactive</label><button class="pri" onclick="editUser()">+ New user</button></div>
    <table class="stack" style="margin-top:8px"><thead><tr><th>Name</th><th>Mobile</th><th>Date of birth</th><th>Role</th><th>Status</th><th></th></tr></thead><tbody>
    ${users.map(u => `<tr class="${u.active === false ? 'dim' : ''}"><td><b>${h(u.name)}</b>${u.id === ME.id ? ' <span class="chip c-info">You</span>' : ''}</td><td>${h(u.mobile || '—')}</td><td>${u.dob ? fmtD(u.dob) : '—'}</td><td>${h(roleName(u.role))}</td>
      <td>${u.active === false ? '<span class="chip c-mut">Inactive</span>' : '<span class="chip c-ok">Active</span>'}</td>
      <td style="white-space:nowrap"><button class="sm" onclick="editUser('${u.id}')">✎ Edit</button>${u.id === ME.id ? '' : `<button class="sm ghost" onclick="toggleUser('${u.id}')">${u.active === false ? 'Activate' : 'Deactivate'}</button>`}<button class="sm ghost" onclick="viewHist('user','${u.id}')">History</button></td></tr>`).join('') || '<tr><td colspan="6" class="empty">No users</td></tr>'}</tbody></table>
    <div class="hint">A person can't be added twice: name + mobile + date of birth must be unique. Deactivated users can't sign in, and their past work stays on record.${MODE === 'central' ? ' On the shared link, staff sign in with their own account — approve requests below and pick their role.' : ''}</div></div>
  ${MODE === 'central' ? `<div class="card"><h3>Sign-in requests (shared link)</h3><div id="joinreqs" class="muted">Loading requests…</div><table class="stack" style="margin-top:10px"><thead><tr><th>Person</th><th>Display name</th><th>Role</th><th></th></tr></thead><tbody id="rolerows">${Object.entries(DB.access.roles || {}).map(([id, x]) => roleRow(id, x)).join('') || '<tr><td colspan="4" class="muted">No staff yet.</td></tr>'}</tbody></table></div>` : ''}`;
}, after: () => { if(MODE === 'central') loadJoinReqs(); }};

function editRole(id){
  const r = id ? roleOf(id) : {id: '', name: '', perms: ['dash'], active: true}, P = new Set(r.perms || []);
  openModal(`<div class="mbar"><b>${id ? 'Role: ' + h(r.name) : 'New role'}</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="saveRole('${id || ''}')">Save role</button></div>
  <label>Role name</label><input id="rName" value="${v(r.name)}" placeholder="e.g. Front desk, Cutting supervisor" style="max-width:360px">
  <p class="muted" style="font-size:13px">Tick what this role may do. Turning a module off hides it from the menu for everyone in this role.</p>
  <div class="permgrid">${MODULES.map(([mk, ml, ps]) => `<fieldset class="permmod"><legend><label class="inline"><input type="checkbox" data-mod="${mk}" ${ps.every(p => P.has(p[0])) ? 'checked' : ''} onchange="document.querySelectorAll('[data-pm=${mk}]').forEach(x=>x.checked=this.checked)"> <b>${h(ml)}</b></label></legend>
    ${ps.map(([pk, pl]) => `<label class="inline" style="display:flex"><input type="checkbox" data-pm="${mk}" value="${pk}" ${P.has(pk) ? 'checked' : ''} onchange="const a=[...document.querySelectorAll('[data-pm=${mk}]')];document.querySelector('[data-mod=${mk}]').checked=a.every(x=>x.checked)"> ${h(pl)}${SENSITIVE.includes(pk) ? ' <span class="chip c-warn" style="font-size:10.5px">sensitive</span>' : ''}</label>`).join('')}</fieldset>`).join('')}</div>`, true);
}
const SENSITIVE = ['prices', 'discounts', 'bill.revise', 'txedit', 'payroll', 'salaries', 'costs', 'reports', 'vendors.pay', 'rates', 'users', 'setup'];
function saveRole(id){
  const name = document.getElementById('rName').value.trim(); if(!name) return toast('Give the role a name', 'bad');
  const R = ST().roles; if(R.some(x => x.id !== id && normName(x.name) === normName(name))) return toast('A role with this name already exists', 'bad');
  const perms = [...document.querySelectorAll('[data-pm]:checked')].map(x => x.value);
  if(!perms.length) return toast('Tick at least one permission', 'bad');
  if(id){ const r = roleOf(id), before = clone(r); r.name = name; r.perms = perms; logChange(r, 'Role permissions changed', before, clone(r)); actLog('Role updated', name); }
  else { const r = {id: 'r_' + slug(name).slice(0, 16) + '_' + uid('').slice(-3), name, perms, active: true, history: [{at: nowISO(), by: meName(), action: 'Role created', changes: []}]}; R.push(r); actLog('Role created', name); }
  closeModal(); save(); render(); toast('Role saved — users with this role get the change straight away', 'ok');
}
function toggleRole(id){
  const r = roleOf(id), n = ST().users.filter(u => u.role === id && u.active !== false).length;
  if(r.active !== false && n) return toast(`${n} active user${n > 1 ? 's have' : ' has'} this role — move them to another role first`, 'bad');
  r.active = r.active === false; actLog(r.active ? 'Role activated' : 'Role deactivated', r.name); save(); render();
}
function userFields(u){
  const roles = ST().roles.filter(r => r.active !== false || r.id === u?.role);
  return [{k: 'name', label: 'Full name', value: u?.name, required: true}, {k: 'mobile', label: 'Mobile number', value: u?.mobile, required: true}, {k: 'dob', label: 'Date of birth', type: 'date', value: u?.dob, required: true},
    {k: 'role', label: 'Role', type: 'select', options: roles.map(r => [r.id, r.name]), value: u?.role || 'staff'}, {k: 'pin', label: 'Sign-in PIN (4 digits)', value: u?.pin || String(Math.floor(1000 + Math.random() * 9000))}];
}
function editUser(id){
  const u = id ? ST().users.find(x => x.id === id) : null;
  prompt2(u ? 'Edit user' : 'New user', userFields(u), x => {
    x.name = x.name.trim(); x.mobile = x.mobile.trim();
    if(normMob(x.mobile).length !== 10) return toast('Enter a 10-digit mobile number', 'bad');
    if(!/^\d{4}$/.test(x.pin)) return toast('PIN must be 4 digits', 'bad');
    const dup = ST().users.find(o => o.id !== id && sameUser(o, x));
    if(dup) return toast(`${dup.name} already exists with this mobile and date of birth${dup.active === false ? ' (inactive) — activate that user instead' : ''}`, 'bad');
    if(id === ME.id && x.role !== 'owner' && u.role === 'owner' && !ST().users.some(o => o.id !== id && o.role === 'owner' && o.active !== false)) return toast('Keep at least one active owner', 'bad');
    const sameMob = ST().users.find(o => o.id !== id && normMob(o.mobile) === normMob(x.mobile));
    if(u){ const before = clone(u); Object.assign(u, x); logChange(u, 'User details changed', before, clone(u)); actLog('User updated', u.name); }
    else { ST().users.push(Object.assign({id: uid('u'), workerId: '', active: true, created: nowISO(), history: [{at: nowISO(), by: meName(), action: 'User created', changes: []}]}, x)); actLog('User created', x.name + ' · ' + roleName(x.role)); }
    save(); render(); toast(sameMob ? `Saved. Note: ${sameMob.name} uses the same mobile number.` : 'User saved', sameMob ? 'info' : 'ok');
  }, 'Save');
}
function toggleUser(id){
  const u = ST().users.find(x => x.id === id);
  if(u.active !== false && u.role === 'owner' && !ST().users.some(o => o.id !== id && o.role === 'owner' && o.active !== false)) return toast('Keep at least one active owner', 'bad');
  ask(`${u.active === false ? 'Activate' : 'Deactivate'} ${u.name}?${u.active === false ? '' : ' They will not be able to sign in. Their past work stays on record.'}`, () => { const before = clone(u); u.active = u.active === false; logChange(u, u.active ? 'User activated' : 'User deactivated', before, clone(u)); actLog(u.active ? 'User activated' : 'User deactivated', u.name); save(); render(); }, u.active === false ? 'Activate' : 'Deactivate');
}
function viewHist(kind, id){ const u = ST().users.find(x => x.id === id); openModal(`<div class="mbar"><b>History · ${h(u.name)}</b><span class="sp"></span><button onclick="closeModal()">Close</button></div>${histHTML(u.history || [])}`); }

/* ---------------- activity log: who did what (kept in state, newest first, last 2000) ---------------- */
function actLog(action, detail){ try{ const L = (DB.state.activity = DB.state.activity || []); L.unshift({at: nowISO(), by: meName(), uid: ME?.id || '', action, detail: detail || ''}); if(L.length > 2000) L.length = 2000; }catch(e){} }
VIEWS.activity = {perm: 'users', title: 'Activity log', fn: () => {
  const q = (UI.aq || '').toLowerCase(), L = (DB.state.activity || []).filter(a => !q || `${a.by} ${a.action} ${a.detail}`.toLowerCase().includes(q));
  return `<div class="row ac"><div><h1>Activity log</h1><div class="sub">Who did what, newest first. Each record also keeps its own change history.</div></div><span class="sp"></span><button onclick="saveCSV('activity-log.csv',[['When','Who','Action','Detail'],...(DB.state.activity||[]).map(a=>[fmtDT(a.at),a.by,a.action,a.detail])])">⬇ CSV</button></div>
  <div class="card"><input placeholder="Filter by person, action or detail…" value="${v(UI.aq)}" oninput="UI.aq=this.value;clearTimeout(window._aqt);window._aqt=setTimeout(()=>{softRender();const i=document.querySelector('main input');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250)" style="max-width:340px;margin-bottom:10px">
  <table class="stack"><thead><tr><th>When</th><th>Who</th><th>Action</th><th>Detail</th></tr></thead><tbody>${L.slice(0, 300).map(a => `<tr><td style="white-space:nowrap">${fmtDT(a.at)}</td><td>${h(a.by)}</td><td><b>${h(a.action)}</b></td><td>${h(a.detail)}</td></tr>`).join('') || '<tr><td colspan="4" class="empty">Nothing recorded yet.</td></tr>'}</tbody></table>${L.length > 300 ? `<div class="hint">Showing the latest 300 of ${L.length}. Download the CSV for all.</div>` : ''}</div>`;
}};
