/* State, helpers, shell, router */
const KEY = 'zss-demo-v3';
let S, me = null;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const fdate = s => s ? parse(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: s.slice(0, 4) === today().slice(0, 4) ? undefined : 'numeric' }) : '–';
const ftime = s => (s.slice(0, 10) === today() ? 'Today' : fdate(s)) + (s.length > 10 ? ', ' + s.slice(11, 16) : '');
const daysTo = s => Math.round((parse(s) - parse(today())) / 864e5);
const by = (list, id) => S[list].find(x => x.id === id);
const uname = id => by('users', id)?.name || id;
const cname = id => by('clients', id)?.name || 'Internal';
const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
const staff = () => S.users.filter(u => u.role !== 'client');
const can = p => S.perms[me.role].includes(p);
const ROLE = { partner: 'Partner', hr: 'HR / Admin', manager: 'Manager', consultant: 'Consultant', intern: 'Intern', client: 'Client' };
const STAT = { todo: 'To do', doing: 'In progress', review: 'In review', done: 'Completed' };

function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.v === 3) return s; } catch { } const s = seed(); localStorage.setItem(KEY, JSON.stringify(s)); return s; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast('Browser storage is full. Reset the demo from the profile menu.', 'exclamation-triangle'); } }
function audit(act, on) { S.audit.unshift({ at: stamp(), by: me.id, act, on }); S.audit.length = Math.min(S.audit.length, 400); }
function notify(to, text, link) { [...new Set([].concat(to))].filter(id => id && id !== me.id).forEach(id => S.notifs.unshift({ id: uid('nf'), to: id, text, link, at: stamp(), read: false })); }
const myNotifs = () => S.notifs.filter(n => n.to === me.id);

/* ---- visibility rules ---- */
const jobOf = t => by('jobs', t.job), clientOf = t => jobOf(t)?.client;
function myClients() {
  if (me.role === 'client') return S.clients.filter(c => c.id === me.client);
  if (can('allClients')) return S.clients;
  const ids = new Set();
  S.clients.forEach(c => c.managers.includes(me.id) && ids.add(c.id));
  S.jobs.forEach(j => j.manager === me.id && ids.add(j.client));
  if (me.role !== 'hr') S.tasks.forEach(t => t.owner === me.id && ids.add(clientOf(t)));
  return S.clients.filter(c => ids.has(c.id));
}
const seesClient = id => myClients().some(c => c.id === id);
const myTasks = () => can('allClients') ? S.tasks : can('assign') ? S.tasks.filter(t => t.owner === me.id || seesClient(clientOf(t))) : S.tasks.filter(t => t.owner === me.id);
const reports = id => S.users.filter(u => u.manager === id).map(u => u.id);
const canApprove = userId => can('approve') && userId !== me.id && (me.role === 'partner' || by('users', userId)?.manager === me.id);
const onLeave = (u, d) => S.leaves.find(l => l.user === u && l.status === 'Approved' && l.from <= d && l.to >= d && !isOff(d));
const holiday = d => S.holidays.find(h => h.d === d.slice(5));
const isOff = d => isSunday(d) || !!holiday(d);
const leaveDays = l => { if (l.half) return isOff(l.from) ? 0 : .5; let n = 0; for (let d = l.from; d <= l.to; d = addDays(d, 1)) if (!isOff(d)) n++; return n; };

/* ---- small UI parts ---- */
const ic = n => `<i class="bi bi-${n}" aria-hidden="true"></i>`;
const TONE = { Pending: 'warn', Approved: 'good', Rejected: 'bad', Paid: 'good', Sent: 'info', Draft: 'mute', Overdue: 'bad', High: 'bad', Medium: 'warn', Low: 'mute', todo: 'mute', doing: 'info', review: 'warn', done: 'good', Office: 'good', Remote: 'info', 'Client site': 'warn', 'On leave': 'bad', 'Not in yet': 'mute', Open: 'warn', Closed: 'good', Active: 'good' };
const tag = (t, tone) => `<span class="tag ${tone || TONE[t] || 'mute'}">${esc(STAT[t] || t)}</span>`;
const ava = (id, cls = '') => { const u = by('users', id); return `<span class="ava ${cls}" title="${esc(u?.name || id)}">${esc((u?.name || '?').split(' ').map(w => w[0]).join('').slice(0, 2))}</span>`; };
const who = id => `<span class="who">${ava(id)}<span>${esc(uname(id))}</span></span>`;
const btn = (act, label, id = '', cls = 'btn-outline-dark', icon = '') => `<button type="button" class="btn btn-sm ${cls}" data-act="${act}" data-id="${esc(id)}">${icon ? ic(icon) + ' ' : ''}${esc(label)}</button>`;
const empty = (t, icon = 'inbox') => `<div class="empty">${ic(icon)}<p>${esc(t)}</p></div>`;
const table = (heads, rows, none = 'Nothing here yet.') => rows.length ? `<div class="tw"><table class="table"><thead><tr>${heads.map(h => `<th${/^(Amount|Hours|Total|Fee|Salary|Cost|Billed|Profit|Margin|Days)$/.test(h) ? ' class="num"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${heads[i]}"${/^(Amount|Hours|Total|Fee|Salary|Cost|Billed|Profit|Margin|Days)$/.test(heads[i]) ? ' class="num"' : ''}>${c ?? ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : empty(none);
const panel = (title, body, extra = '', cls = '') => `<section class="panel ${cls}"><header><h2>${title}</h2><div class="acts">${extra}</div></header>${body}</section>`;
const head = (title, sub, acts = '') => `<div class="ph"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="acts">${acts}</div></div>`;
const stats = list => `<div class="stats">${list.map(([v, l, link, tone]) => `<a class="stat ${tone || ''}" ${link ? `href="#/${link}"` : ''}><b>${v}</b><span>${l}</span></a>`).join('')}</div>`;
const bars = (rows, f = x => x) => { const max = Math.max(1, ...rows.map(r => Math.abs(r[1]))); return `<div class="bars">${rows.map(([l, v, sub]) => `<div class="bar" title="${esc(l)}: ${esc(f(v))}${sub ? ' · ' + esc(sub) : ''}"><span class="bl">${esc(l)}</span><span class="bt"><i style="width:${Math.max(v > 0 ? 1 : 0, v / max * 100)}%"></i></span><span class="bv">${esc(f(v))}</span></div>`).join('')}</div>`; };
const dueTag = d => { const n = daysTo(d); return n < 0 ? tag(`${-n} day${n === -1 ? '' : 's'} late`, 'bad') : n === 0 ? tag('Due today', 'warn') : n <= 3 ? tag(`${n} day${n > 1 ? 's' : ''} left`, 'warn') : `<span class="soft">${fdate(d)}</span>`; };

function toast(text, icon = 'check-circle') {
  const el = document.createElement('div'); el.className = 'zt'; el.setAttribute('role', 'status'); el.innerHTML = `${ic(icon)}<span>${esc(text)}</span>`;
  $('#toasts').append(el); setTimeout(() => el.remove(), 4200);
}
let modal, onOk;
function openModal(title, body, footer = '', size = '') {
  $('#mdlg').className = 'modal-dialog modal-dialog-scrollable ' + size; $('#mtitle').textContent = title; $('#mbody').innerHTML = body; $('#mfoot').innerHTML = footer; $('#mfoot').hidden = !footer;
  onOk = null; modal.show();
}
function field(f) {
  const id = 'f_' + f.n, req = f.req ? 'required' : '', v = f.v ?? '';
  if (f.t === 'check') return `<div class="form-check mb-3"><input class="form-check-input" type="checkbox" id="${id}" name="${f.n}" ${v ? 'checked' : ''}><label class="form-check-label" for="${id}">${esc(f.l)}</label></div>`;
  let el;
  if (f.t === 'select') el = `<select class="form-select" id="${id}" name="${f.n}" ${req}>${f.o.map(o => { const [k, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;
  else if (f.t === 'area') el = `<textarea class="form-control" id="${id}" name="${f.n}" rows="3" ${req}>${esc(v)}</textarea>`;
  else el = `<input class="form-control" id="${id}" name="${f.n}" type="${f.t || 'text'}" ${f.t === 'file' ? '' : `value="${esc(v)}"`} ${req} ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} ${f.step ? `step="${f.step}"` : ''}>`;
  return `<div class="mb-3 ${f.half ? 'half' : ''}"><label class="form-label" for="${id}">${esc(f.l)}</label>${el}${f.hint ? `<div class="form-text">${esc(f.hint)}</div>` : ''}</div>`;
}
function form(title, fields, ok, label = 'Save', intro = '') {
  openModal(title, `<form id="mform">${intro}<div class="ff">${fields.map(field).join('')}</div><div id="merr" class="merr" role="alert" hidden></div></form>`,
    `<button type="button" class="btn btn-outline-dark" data-bs-dismiss="modal">Cancel</button><button type="submit" form="mform" class="btn btn-main">${esc(label)}</button>`);
  onOk = ok;
}
function submitForm(f) {
  const v = {}; [...f.elements].forEach(e => { if (e.name) v[e.name] = e.type === 'checkbox' ? e.checked : e.type === 'file' ? e.files[0] : e.type === 'number' ? Number(e.value) : e.value.trim(); });
  const bad = [...f.elements].find(e => e.required && e.type !== 'file' && !String(e.value).trim());
  const err = bad ? 'Please fill all required fields.' : onOk(v);
  if (err) { $('#merr').textContent = err; $('#merr').hidden = false; return; }
  modal.hide(); save(); render();
}
function download(name, text, type = 'text/plain') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
const csv = (name, rows) => download(name, '\ufeff' + rows.map(r => r.map(c => { let s = String(c ?? ''); if (/^[=+\-@]/.test(s) && isNaN(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; }).join(',')).join('\r\n'), 'text/csv');
const fsize = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';

/* ---- navigation ---- */
const NAV = [
  ['', [['home', 'Dashboard', 'grid-1x2'], ['tour', 'Demo tour', 'signpost-split']]],
  ['My work', [['tasks', 'Tasks', 'kanban', 'tasks'], ['time', 'Timesheet', 'stopwatch'], ['calendar', 'Calendar', 'calendar3']]],
  ['Clients', [['clients', 'Clients', 'building', 'clients'], ['compliance', 'Deadlines', 'alarm', 'clients'], ['docs', 'Documents', 'folder2-open', 'docs'], ['files', 'Physical files', 'archive', 'files']]],
  ['Communication', [['chat', 'Team chat', 'chat-dots'], ['inbox', 'Shared inbox', 'envelope', 'inbox'], ['notices', 'Notice board', 'megaphone']]],
  ['Office', [['attendance', 'Attendance', 'geo-alt'], ['leave', 'Leave', 'umbrella'], ['people', 'People', 'people'], ['expenses', 'Expenses', 'receipt']]],
  ['Management', [['invoices', 'Invoices', 'cash-stack', 'finance'], ['reports', 'Reports', 'bar-chart', 'reports'], ['access', 'Access control', 'shield-lock', 'access'], ['audit', 'Audit & backup', 'clock-history', 'audit']]]
];
const CLIENTNAV = [['', [['portal', 'My portal', 'grid-1x2'], ['tour', 'Demo tour', 'signpost-split']]]];
const navFor = () => (me.role === 'client' ? CLIENTNAV : NAV).map(([g, l]) => [g, l.filter(i => !i[3] || can(i[3]))]).filter(g => g[1].length);
const allowed = p => navFor().some(g => g[1].some(i => i[0] === p));
const homePage = () => me.role === 'client' ? 'portal' : 'home';
const route = () => { const [p, ...r] = location.hash.replace(/^#\/?/, '').split('/'); return [p || homePage(), decodeURIComponent(r.join('/'))]; };
const go = h => { if (location.hash === '#/' + h) render(); else location.hash = '#/' + h; };
const P = {}, A = {}, C = {}; // pages, click actions, change actions

function badge(p) {
  if (p === 'leave') return S.leaves.filter(l => l.status === 'Pending' && canApprove(l.user)).length;
  if (p === 'expenses') return S.expenses.filter(e => e.status === 'Pending' && canApprove(e.user)).length;
  if (p === 'tasks') return myTasks().filter(t => t.status === 'review' && t.owner !== me.id && can('assign')).length;
  if (p === 'inbox') return S.mails.filter(m => m.status === 'Open' && !m.owner).length;
  if (p === 'notices') return S.notices.filter(n => !n.read.includes(me.id)).length;
  return 0;
}
function shell() {
  const [page] = route(), unread = myNotifs().filter(n => !n.read).length;
  $('#nav').innerHTML = navFor().map(([g, l]) => `${g ? `<h6>${g}</h6>` : ''}${l.map(([p, t, i]) => { const b = badge(p); return `<a href="#/${p}" class="${p === page ? 'on' : ''}" ${p === page ? 'aria-current="page"' : ''}>${ic(i)}<span>${t}</span>${b ? `<em>${b}</em>` : ''}</a>`; }).join('')}`).join('');
  $('#mename').innerHTML = `${ava(me.id)}<span class="mn"><b>${esc(me.name)}</b><small>${ROLE[me.role]}</small></span>`;
  $('#bell').innerHTML = `${ic('bell')}${unread ? `<em>${unread}</em>` : ''}`; $('#bell').setAttribute('aria-label', `Notifications, ${unread} unread`);
  $('#searchwrap').hidden = me.role === 'client';
  const bn = me.role === 'client' ? [['portal', 'Portal', 'grid-1x2'], ['tour', 'Tour', 'signpost-split']] : [['home', 'Home', 'grid-1x2'], can('tasks') ? ['tasks', 'Tasks', 'kanban'] : ['people', 'People', 'people'], ['chat', 'Chat', 'chat-dots'], ['attendance', 'Attendance', 'geo-alt']];
  $('#bnav').innerHTML = bn.map(([p, t, i]) => `<a href="#/${p}" class="${p === page ? 'on' : ''}">${ic(i)}<span>${t}</span></a>`).join('') + `<button type="button" data-act="menu">${ic('list')}<span>More</span></button>`;
}
function render() {
  const logged = !!me; $('#login').hidden = logged; $('#app').hidden = !logged;
  if (!logged) return renderLogin();
  me = by('users', me.id) || me;
  const [page, arg] = route(), keep = $('#chatText')?.value, foc = document.activeElement?.id;
  shell();
  $('#page').innerHTML = !P[page] ? empty('This page does not exist.') : !allowed(page) ? `<div class="empty">${ic('shield-lock')}<h1>No access</h1><p>${ROLE[me.role]} role cannot open this page. A partner can change this in Access control.</p></div>` : P[page](arg);
  document.title = ($('#page h1')?.textContent || 'ZSS') + ' · ZSS Consultants Management';
  if (keep && $('#chatText')) $('#chatText').value = keep;
  if (foc === 'chatText') $('#chatText')?.focus();
  const m = $('#msgs'); if (m) m.scrollTop = m.scrollHeight;
}
function renderLogin() {
  const d = { partner: 'Sees everything: revenue, profit, approvals, access control', hr: 'Employees, attendance, leave records, salary, notices', manager: 'Assigns and reviews work, approves leave and expenses, bills', consultant: 'Own tasks, hours, documents and claims', intern: 'Only assigned tasks and related documents', client: 'Own portal: upload documents, download reports, see invoices' };
  $('#roles').innerHTML = ['u1', 'u2', 'u3', 'u5', 'u8', 'x1'].map(id => { const u = by('users', id); return `<button type="button" data-act="login" data-id="${id}">${ava(id)}<span><b>${ROLE[u.role]}</b><small>${esc(u.name)}</small><span>${d[u.role]}</span></span>${ic('arrow-right')}</button>`; }).join('');
}
function setMe(id) { me = by('users', id); sessionStorage.setItem('zss-me', id); }

A.login = (e, id) => { setMe(id); audit('Signed in', ROLE[me.role]); save(); location.hash = '#/' + homePage(); render(); };
A.logout = () => { me = null; sessionStorage.removeItem('zss-me'); location.hash = ''; render(); };
A.menu = () => document.body.classList.toggle('nav-open');
A.go = (e, id) => go(id);
A.switch = () => openModal('Switch role', `<p class="soft">See the same data as another person.</p><div class="switch">${S.users.map(u => `<button type="button" data-act="doSwitch" data-id="${u.id}" class="${u.id === me.id ? 'on' : ''}">${ava(u.id)}<span><b>${esc(u.name)}</b><small>${ROLE[u.role]}</small></span></button>`).join('')}</div>`);
A.doSwitch = (e, id) => { modal.hide(); setMe(id); location.hash = '#/' + homePage(); render(); toast('Now viewing as ' + me.name, 'person-check'); };
A.reset = () => openModal('Reset demo data?', '<p>All changes made in this browser will be removed and the sample data will return.</p>', `<button class="btn btn-outline-dark" data-bs-dismiss="modal">Cancel</button>${btn('doReset', 'Reset demo', '', 'btn-main')}`);
A.doReset = () => { S = seed(); save(); modal.hide(); render(); toast('Sample data restored'); };
A.bell = () => { const l = myNotifs(); openModal('Notifications', `<div class="d-flex flex-wrap gap-2 mb-3">${btn('pushOn', 'Turn on phone notifications', '', 'btn-main', 'bell')}${btn('pushTest', 'Send test in 5 seconds', '', 'btn-outline-dark', 'send')}</div>${l.length ? `<div class="nlist">${l.slice(0, 40).map(n => `<button type="button" data-act="openNotif" data-id="${n.id}" class="${n.read ? '' : 'new'}"><span>${esc(n.text)}</span><small>${ftime(n.at)}</small></button>`).join('')}</div>` : empty('No notifications yet.', 'bell')}`, l.some(n => !n.read) ? btn('readAll', 'Mark all as read') : ''); };
A.openNotif = (e, id) => { const n = by('notifs', id); n.read = true; save(); modal.hide(); go(n.link); shell(); };
A.readAll = () => { myNotifs().forEach(n => n.read = true); save(); modal.hide(); render(); };
A.pushOn = async () => {
  if (!('Notification' in window)) return toast('On iPhone, add this site to the Home Screen first, then try again.', 'exclamation-triangle');
  const r = await Notification.requestPermission(); toast(r === 'granted' ? 'Notifications are on for this device' : 'Permission not given. Change it in browser site settings.', r === 'granted' ? 'bell' : 'exclamation-triangle');
};
async function native(text, link) { if (!('Notification' in window) || Notification.permission !== 'granted' || !navigator.serviceWorker) return false; const r = await navigator.serviceWorker.ready; await r.showNotification('ZSS Consultants', { body: text, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { link }, tag: uid('n') }); return true; }
A.pushTest = () => { if (!('Notification' in window) || Notification.permission !== 'granted') return toast('Turn on notifications first', 'exclamation-triangle'); modal.hide(); toast('Test will arrive in 5 seconds'); setTimeout(() => native('Test: a new task has been assigned to you', 'tasks'), 5000); };

/* ---- global search ---- */
function search(q) {
  const box = $('#results'); q = q.toLowerCase().trim(); if (q.length < 2) { box.hidden = true; return; }
  const hit = s => s.toLowerCase().includes(q), r = [];
  if (can('clients')) myClients().filter(c => hit(c.name + c.contact)).forEach(c => r.push(['building', c.name, 'Client', 'clients/' + c.id]));
  if (can('tasks')) myTasks().filter(t => hit(t.title)).forEach(t => r.push(['kanban', t.title, 'Task, ' + STAT[t.status], 'tasks/' + t.id]));
  staff().filter(u => hit(u.name + u.title)).forEach(u => r.push(['person', u.name, u.title, 'people/' + u.id]));
  if (can('docs')) visibleDocs().filter(d => hit(d.name)).forEach(d => r.push(['file-earmark', d.name, d.client ? cname(d.client) : d.dept, 'docs/' + (d.client || d.dept)]));
  box.innerHTML = r.length ? r.slice(0, 9).map(x => `<a href="#/${esc(x[3])}">${ic(x[0])}<span>${esc(x[1])}<small>${esc(x[2])}</small></span></a>`).join('') : '<p>No match found</p>'; box.hidden = false;
}

function boot() {
  S = load(); modal = new bootstrap.Modal($('#modal'));
  const id = sessionStorage.getItem('zss-me'); if (id && by('users', id)) me = by('users', id);
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!e.target.closest('#searchwrap')) $('#results').hidden = true;
    if (e.target.closest('#nav a') || e.target.closest('#bnav a') || e.target.id === 'shade') document.body.classList.remove('nav-open');
    if (el && A[el.dataset.act]) A[el.dataset.act](el, el.dataset.id);
  });
  document.addEventListener('change', e => { const k = e.target.dataset?.change; if (k && C[k]) C[k](e.target, e.target.dataset.id); });
  document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (f.id === 'mform') submitForm(f); else if (f.dataset.sub) A[f.dataset.sub](f, f.dataset.id); });
  $('#q').addEventListener('input', e => search(e.target.value));
  $('#results').addEventListener('click', e => { if (e.target.closest('a')) { $('#results').hidden = true; $('#q').value = ''; } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { $('#results').hidden = true; document.body.classList.remove('nav-open'); } if (e.key === 'Enter' && e.target.dataset?.act && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') e.target.click(); });
  window.addEventListener('hashchange', () => { modal.hide(); render(); window.scrollTo(0, 0); });
  // Two tabs with two roles behave like two real users
  window.addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; const old = new Set(S.notifs.map(n => n.id)); S = JSON.parse(e.newValue); if (!me) return; const fresh = myNotifs().filter(n => !old.has(n.id)); render(); fresh.slice(0, 3).forEach(n => { toast(n.text, 'bell'); native(n.text, n.link); }); });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
  render();
}
