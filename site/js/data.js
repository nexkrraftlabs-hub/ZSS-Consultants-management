/* Sample data. Dates are built around today so the demo never looks old. */
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => iso(new Date());
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const D = n => addDays(today(), n);
const hm = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const stamp = () => `${today()} ${hm()}`;
const isSunday = s => parse(s).getDay() === 0;
const workday = (s, step = 1) => { while (isSunday(s)) s = addDays(s, step); return s; };
const HOL = ['01-26', '08-15', '10-02', '12-25', '01-01'];
const nextDom = day => { const n = new Date(); let d = new Date(n.getFullYear(), n.getMonth(), day); if (iso(d) < today()) d = new Date(n.getFullYear(), n.getMonth() + 1, day); return iso(d); };

const DEFAULT_PERMS = {
  partner: ['clients', 'clientsEdit', 'allClients', 'tasks', 'assign', 'docs', 'files', 'inbox', 'finance', 'reports', 'people', 'salary', 'approve', 'notices', 'audit', 'access'],
  hr: ['people', 'salary', 'notices', 'approve', 'docs'],
  manager: ['clients', 'clientsEdit', 'tasks', 'assign', 'docs', 'files', 'inbox', 'finance', 'approve', 'notices'],
  consultant: ['clients', 'tasks', 'docs', 'files', 'inbox'],
  intern: ['tasks', 'docs'],
  client: []
};

function seed() {
  const t0 = today();
  const users = [
    { id: 'u1', name: 'Arjun Mehta', role: 'partner', title: 'Managing Partner', dept: 'Leadership', salary: 250000, rate: 5000, manager: null, join: '2016-04-01' },
    { id: 'u2', name: 'Neha Kapoor', role: 'hr', title: 'HR & Admin Head', dept: 'HR & Admin', salary: 85000, rate: 0, manager: 'u1', join: '2019-07-15' },
    { id: 'u3', name: 'Rohit Sinha', role: 'manager', title: 'Manager, Tax & Compliance', dept: 'Tax & Compliance', salary: 120000, rate: 3000, manager: 'u1', join: '2018-01-10' },
    { id: 'u4', name: 'Priya Nair', role: 'manager', title: 'Manager, Business Advisory', dept: 'Business Advisory', salary: 125000, rate: 3200, manager: 'u1', join: '2018-09-03' },
    { id: 'u5', name: 'Aman Gill', role: 'consultant', title: 'Senior Consultant', dept: 'Tax & Compliance', salary: 70000, rate: 2000, manager: 'u3', join: '2021-06-21' },
    { id: 'u6', name: 'Sara Khan', role: 'consultant', title: 'Consultant', dept: 'Tax & Compliance', salary: 58000, rate: 1700, manager: 'u3', join: '2022-11-07' },
    { id: 'u7', name: 'Vikram Rao', role: 'consultant', title: 'Consultant', dept: 'Business Advisory', salary: 62000, rate: 1800, manager: 'u4', join: '2022-02-14' },
    { id: 'u8', name: 'Isha Joshi', role: 'intern', title: 'Intern', dept: 'Tax & Compliance', salary: 18000, rate: 600, manager: 'u3', join: D(-70) },
    { id: 'u9', name: 'Karan Bose', role: 'consultant', title: 'Consultant', dept: 'Business Advisory', salary: 60000, rate: 1800, manager: 'u4', join: '2023-03-20' },
    { id: 'x1', name: 'Meera Shah', role: 'client', title: 'Finance Head, Greenleaf Foods', client: 'c1' }
  ].map((u, i) => ({
    email: u.name.toLowerCase().replace(' ', '.') + '@example.com', phone: '+91 55500 1' + pad(i) + '01', bal: { Casual: 8, Sick: 7, Earned: 12 },
    records: [{ n: 'Offer letter', ok: true }, { n: 'ID proof', ok: true }, { n: 'Bank details', ok: i !== 7 }, { n: 'Signed NDA', ok: i !== 7 }],
    reviews: i > 2 && i < 9 && i !== 7 ? [{ at: D(-95), by: i === 3 ? 'u1' : (i === 6 || i === 8 ? 'u4' : (i === 3 ? 'u1' : 'u3')), score: 4, text: 'Reliable on deadlines. Next step: lead client calls independently.' }] : [], ...u
  }));

  const clients = [
    { id: 'c1', name: 'Greenleaf Foods Pvt Ltd', industry: 'Food processing', state: 'Delhi', contact: 'Meera Shah', since: '2021-04-01', agreement: 'Annual retainer', renew: D(24), managers: ['u3'] },
    { id: 'c2', name: 'Nimbus Logistics LLP', industry: 'Transport', state: 'Haryana', contact: 'Dev Malhotra', since: '2022-08-12', agreement: 'Hourly engagement', renew: D(140), managers: ['u3'] },
    { id: 'c3', name: 'Orchid Healthcare', industry: 'Hospitals', state: 'Delhi', contact: 'Dr. Leena Paul', since: '2020-01-20', agreement: 'Annual retainer', renew: D(63), managers: ['u4'] },
    { id: 'c4', name: 'Brightpath Education Trust', industry: 'Education', state: 'Uttar Pradesh', contact: 'Sanjay Iyer', since: '2023-06-05', agreement: 'Project based', renew: D(210), managers: ['u4'] },
    { id: 'c5', name: 'Tarang Textiles', industry: 'Manufacturing', state: 'Gujarat', contact: 'Hetal Desai', since: '2024-02-18', agreement: 'Project based', renew: D(9), managers: ['u4', 'u3'] }
  ].map((c, i) => ({ email: 'accounts@client' + (i + 1) + '.example', phone: '+91 55500 2' + pad(i) + '00', gstin: 'SAMPLE-GSTIN-' + (i + 1), address: 'Sample address, ' + c.state, status: 'Active', comms: [
    { at: D(-3 - i) + ' 15:20', by: c.managers[0], kind: 'Call', text: 'Discussed current status and documents still pending from their side.' },
    { at: D(-19 - i) + ' 11:05', by: c.managers[0], kind: 'Meeting', text: 'Monthly review meeting. Scope confirmed for this quarter.' }], ...c }));

  const jobs = [
    { id: 'j1', client: 'c1', name: 'Annual filing & statutory audit support', type: 'fixed', fee: 180000, manager: 'u3', start: D(-32), due: D(12) },
    { id: 'j2', client: 'c1', name: 'Monthly GST compliance', type: 'fixed', fee: 45000, manager: 'u3', start: D(-25), due: D(8) },
    { id: 'j3', client: 'c2', name: 'Route cost optimisation study', type: 'hourly', fee: 0, manager: 'u3', start: D(-28), due: D(20) },
    { id: 'j4', client: 'c3', name: 'Hospital process improvement', type: 'fixed', fee: 260000, manager: 'u4', start: D(-40), due: D(26) },
    { id: 'j5', client: 'c4', name: 'Fee structure & budget model', type: 'hourly', fee: 0, manager: 'u4', start: D(-20), due: D(15) },
    { id: 'j6', client: 'c5', name: 'Export documentation review', type: 'fixed', fee: 75000, manager: 'u4', start: D(-30), due: D(-1) }
  ];

  let n = 0;
  const T = (job, title, owner, prio, due, status, desc, comments = [], source) => ({ id: 't' + (++n), job, title, owner, prio, due, status, desc, comments, source: source || null, created: D(-12), by: jobs.find(j => j.id === job).manager });
  const tasks = [
    T('j1', 'Reconcile bank statements with ledger', 'u5', 'High', D(1), 'doing', 'Match all bank entries for the year and list the differences.', [{ by: 'u3', at: D(-1) + ' 12:10', text: 'Start with the current account, it has the most entries.' }]),
    T('j1', 'Prepare draft financial statements', 'u5', 'High', D(5), 'todo', 'Balance sheet, P&L and notes in the standard format.'),
    T('j1', 'Collect fixed asset register', 'u8', 'Medium', D(2), 'doing', 'Ask the client for the updated register and check additions.'),
    T('j1', 'Vouching of expense bills', 'u6', 'Medium', D(-2), 'review', 'Check sample bills above ₹10,000.', [{ by: 'u6', at: D(-1) + ' 17:40', text: 'Done. Three bills are missing, list attached in documents.' }]),
    T('j2', 'Match purchase register with GSTR-2B', 'u6', 'High', D(3), 'doing', 'List suppliers whose invoices do not appear in 2B.'),
    T('j2', 'Prepare GSTR-3B working', 'u5', 'High', D(4), 'review', 'Working sheet with tax payable and ITC.', [{ by: 'u5', at: D(-1) + ' 18:05', text: 'Working is ready. Please check ITC reversal in row 14.' }]),
    T('j3', 'Collect trip data for 3 months', 'u6', 'Medium', D(-3), 'done', 'Fuel, toll and driver cost per trip.'),
    T('j3', 'Build cost-per-km model', 'u5', 'Medium', D(9), 'todo', 'One sheet per route with assumptions separate.'),
    T('j4', 'Map OPD patient flow', 'u7', 'High', D(-1), 'doing', 'Observe two days and note waiting time at each desk.'),
    T('j4', 'Interview department heads', 'u9', 'Medium', D(6), 'todo', 'Six interviews of 30 minutes.'),
    T('j4', 'Draft improvement report', 'u7', 'High', D(16), 'todo', 'Findings, recommendations and cost.'),
    T('j5', 'Compare fee structure of 5 institutes', 'u9', 'Low', D(7), 'doing', 'Public fee data only.'),
    T('j5', 'Budget model: first draft', 'u7', 'Medium', D(10), 'todo', 'Three year projection with two scenarios.'),
    T('j6', 'Check export invoices and shipping bills', 'u7', 'High', D(-6), 'done', 'Forty shipments sampled.'),
    T('j6', 'Final documentation report', 'u9', 'High', D(-2), 'done', 'Issue the report to the client.')
  ];

  // timesheet: last three weeks, two entries per working day
  const hours = []; let h = 0;
  const byUser = { u3: ['t1', 't6'], u4: ['t9', 't14'], u5: ['t1', 't6', 't8'], u6: ['t4', 't5', 't7'], u7: ['t9', 't14', 't13'], u8: ['t3'], u9: ['t12', 't15', 't10'] };
  for (let d = 21; d >= 1; d--) { const date = D(-d); if (isSunday(date) || HOL.includes(date.slice(5))) continue;
    Object.entries(byUser).forEach(([u, ts], i) => { const count = ts.length > 1 ? 2 : 1;
      for (let k = 0; k < count; k++) hours.push({ id: 'h' + (++h), user: u, task: ts[(d + k) % ts.length], date, hrs: [3, 2.5, 3.5, 2][(d + k + i) % 4], note: ['Working file updated', 'Checked data and notes', 'Client call and follow-up', 'Draft prepared'][(d + k) % 4], invoice: null }); }); }

  // attendance: last 30 days plus today
  const att = []; let a = 0; const staff = users.filter(u => u.role !== 'client'); const nowT = hm();
  const early = t => t > nowT ? nowT : t;
  for (let d = 30; d >= 1; d--) { const date = D(-d); if (isSunday(date) || HOL.includes(date.slice(5))) continue;
    staff.forEach((u, i) => { const r = (d * 7 + i * 13) % 29; if (r === 5 || (u.id === 'u8' && r === 11)) return;
      const late = r === 3 || r === 17; att.push({ id: 'a' + (++a), user: u.id, date, in: late ? `10:${pad(20 + i)}` : `09:${pad(20 + (r % 25))}`, out: `18:${pad(10 + (r * 2) % 45)}`, mode: ['Office', 'Office', 'Office', 'Remote', 'Client site'][(r + i) % 5], late, loc: '' }); }); }
  [['u1', '09:35', 'Office'], ['u2', '09:12', 'Office'], ['u3', '09:28', 'Office'], ['u4', '09:41', 'Remote'], ['u6', '10:32', 'Office'], ['u7', '09:50', 'Client site'], ['u8', '09:25', 'Office']].forEach(([u, t, m]) => att.push({ id: 'a' + (++a), user: u, date: t0, in: early(t), out: null, mode: m, late: early(t) > '10:15', loc: m === 'Client site' ? 'Orchid Healthcare' : '' }));

  const leaves = [
    { id: 'l1', user: 'u9', type: 'Casual', from: D(0), to: D(1), half: false, reason: 'Family function', status: 'Approved', by: 'u4', at: D(-6) },
    { id: 'l2', user: 'u6', type: 'Earned', from: workday(D(6)), to: D(9), half: false, reason: 'Travelling to hometown', status: 'Pending', by: null, at: D(-1) },
    { id: 'l3', user: 'u8', type: 'Sick', from: workday(D(-9), -1), to: workday(D(-9), -1), half: true, reason: 'Doctor visit', status: 'Approved', by: 'u3', at: D(-10) },
    { id: 'l4', user: 'u4', type: 'Casual', from: workday(D(12)), to: workday(D(12)), half: false, reason: 'Personal work', status: 'Pending', by: null, at: D(-1) },
    { id: 'l5', user: 'u5', type: 'Casual', from: workday(D(-16), -1), to: workday(D(-16), -1), half: false, reason: 'Personal work', status: 'Approved', by: 'u3', at: D(-20) }
  ];

  const V = (by, days, note, size) => ({ by, at: D(-days) + ' 16:30', note, size });
  const docs = [
    { id: 'd1', client: 'c1', folder: 'Working papers', name: 'Bank reconciliation.xlsx', v: [V('u5', 6, 'First version', '184 KB'), V('u5', 2, 'Added current account', '212 KB'), V('u3', 1, 'Review notes added', '215 KB')], shared: false },
    { id: 'd2', client: 'c1', folder: 'Agreements', name: 'Retainer agreement.pdf', v: [V('u3', 200, 'Signed copy', '640 KB')], shared: true },
    { id: 'd3', client: 'c1', folder: 'Final reports', name: 'GST summary, last month.pdf', v: [V('u3', 20, 'Final', '320 KB')], shared: true },
    { id: 'd4', client: 'c1', folder: 'From client', name: 'Sales register.xlsx', v: [V('x1', 4, 'Uploaded by client', '1.1 MB')], shared: true },
    { id: 'd5', client: 'c2', folder: 'Working papers', name: 'Trip data.xlsx', v: [V('u6', 8, 'Three months combined', '2.4 MB')], shared: false },
    { id: 'd6', client: 'c3', folder: 'Working papers', name: 'OPD flow map.pdf', v: [V('u7', 5, 'Draft', '780 KB'), V('u7', 2, 'Waiting times added', '810 KB')], shared: false },
    { id: 'd7', client: 'c4', folder: 'Working papers', name: 'Budget model.xlsx', v: [V('u7', 3, 'Structure only', '96 KB')], shared: false },
    { id: 'd8', client: 'c5', folder: 'Final reports', name: 'Export documentation report.pdf', v: [V('u9', 2, 'Final', '1.3 MB')], shared: true },
    { id: 'd9', client: null, dept: 'HR & Admin', folder: 'Policies', name: 'Leave policy.pdf', v: [V('u2', 120, 'Current policy', '210 KB')], shared: false },
    { id: 'd10', client: null, dept: 'HR & Admin', folder: 'Policies', name: 'Employee handbook.pdf', v: [V('u2', 300, 'First edition', '1.8 MB'), V('u2', 60, 'Hybrid work section added', '1.9 MB')], shared: false },
    { id: 'd11', client: null, dept: 'Templates', folder: 'Templates', name: 'Engagement letter template.docx', v: [V('u1', 90, 'Standard format', '64 KB')], shared: false }
  ];

  const inv = (no, client, job, days, amount, status, text) => ({ id: 'i' + no, no: 'ZSS/S/' + String(no).padStart(3, '0'), client, job, date: D(-days), due: D(-days + 15), lines: [{ text, qty: 1, rate: amount, amount }], sub: amount, status, paidOn: status === 'Paid' ? D(Math.min(-1, -days + 11)) : null });
  const invoices = [
    inv(1, 'c3', null, 158, 145000, 'Paid', 'Process diagnostic, phase 1'), inv(2, 'c1', null, 131, 120000, 'Paid', 'Quarterly compliance retainer'), inv(3, 'c2', null, 124, 64000, 'Paid', 'Fleet cost review'),
    inv(4, 'c4', null, 99, 98000, 'Paid', 'Admission process study'), inv(5, 'c3', null, 92, 85000, 'Paid', 'Staff training workshops'), inv(6, 'c1', null, 66, 135000, 'Paid', 'Quarterly compliance retainer'),
    inv(7, 'c5', null, 62, 70000, 'Paid', 'Vendor contract review'), inv(8, 'c3', 'j4', 34, 130000, 'Paid', 'Hospital process improvement, 50% advance'), inv(9, 'c2', null, 27, 48000, 'Sent', 'Insurance claim advisory'), inv(10, 'c1', 'j1', 9, 90000, 'Sent', 'Annual filing, 50% advance')
  ];

  return {
    v: 3, users, clients, jobs, tasks, hours, att, leaves, docs, invoices, perms: JSON.parse(JSON.stringify(DEFAULT_PERMS)),
    holidays: [{ d: '01-26', n: 'Republic Day' }, { d: '08-15', n: 'Independence Day' }, { d: '10-02', n: 'Gandhi Jayanti' }, { d: '12-25', n: 'Christmas' }, { d: '01-01', n: "New Year's Day" }],
    requests: [{ id: 'r1', client: 'c1', title: 'Updated fixed asset register', due: D(2), by: 'u8', doc: null }, { id: 'r2', client: 'c1', title: 'Three missing expense bills', due: D(3), by: 'u6', doc: null }, { id: 'r3', client: 'c1', title: 'Sales register', due: D(-4), by: 'u6', doc: 'd4' }],
    expenses: [
      { id: 'e1', user: 'u7', client: 'c3', cat: 'Travel', amount: 1850, date: D(-2), note: 'Cab to hospital, two days', receipt: 'cab-receipts.pdf', status: 'Pending' },
      { id: 'e2', user: 'u6', client: 'c2', cat: 'Client meeting', amount: 960, date: D(-5), note: 'Lunch with client team', receipt: 'lunch-bill.jpg', status: 'Pending' },
      { id: 'e3', user: 'u5', client: 'c1', cat: 'Travel', amount: 640, date: D(-8), note: 'Auto and metro', receipt: 'tickets.jpg', status: 'Approved', by: 'u3' },
      { id: 'e4', user: 'u9', client: 'c5', cat: 'Printing', amount: 1200, date: D(-14), note: 'Report copies', receipt: 'print-bill.pdf', status: 'Paid', by: 'u4' }],
    channels: [
      { id: 'ch1', kind: 'channel', name: 'general', members: ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9'], msgs: [
        { id: 'm1', by: 'u2', at: D(-1) + ' 10:05', text: 'Team photo tomorrow at 4 pm. Please be in office if you can.' }, { id: 'm2', by: 'u7', at: D(-1) + ' 10:22', text: 'I will be at the client site till 3, will reach by 4.' }] },
      { id: 'ch2', kind: 'channel', name: 'greenleaf-annual-filing', client: 'c1', members: ['u1', 'u3', 'u5', 'u6', 'u8'], msgs: [
        { id: 'm3', by: 'u3', at: D(-1) + ' 11:30', text: 'Client wants the draft financials before their board meeting.' }, { id: 'm4', by: 'u6', at: D(-1) + ' 11:42', text: 'Three expense bills are missing. I have asked for them on the portal.' }, { id: 'm5', by: 'u5', at: D(-1) + ' 12:15', text: 'We also need the loan confirmation letter from their bank.' }] },
      { id: 'ch3', kind: 'channel', name: 'orchid-process', client: 'c3', members: ['u1', 'u4', 'u7', 'u9'], msgs: [{ id: 'm6', by: 'u7', at: D(-1) + ' 16:10', text: 'Average waiting time at registration is 22 minutes. Notes are in the flow map.' }] },
      { id: 'ch4', kind: 'dm', members: ['u3', 'u5'], msgs: [{ id: 'm7', by: 'u3', at: D(-1) + ' 18:20', text: 'Please finish the bank reconciliation first, then the draft financials.' }] },
      { id: 'ch5', kind: 'dm', members: ['u1', 'u3'], msgs: [{ id: 'm8', by: 'u1', at: D(-2) + ' 17:00', text: 'How is Greenleaf looking for the deadline?' }, { id: 'm9', by: 'u3', at: D(-2) + ' 17:12', text: 'On track. Waiting for a few documents from them.' }] }],
    mails: [
      { id: 'ml1', box: 'info', client: 'c1', from: 'Meera Shah', subject: 'Need TDS certificate for Q2', body: 'Hello,\n\nOur bank has asked for the TDS certificate for the second quarter. Could you please send it by this week?\n\nRegards,\nMeera', at: D(0) + ' ' + early('09:10'), owner: null, status: 'Open', replies: [] },
      { id: 'ml2', box: 'info', client: null, from: 'Ritu Bansal', subject: 'Enquiry: advisory for a new warehouse', body: 'Hi,\n\nWe are planning a new warehouse and need help with the cost study. Can we speak this week?\n\nRitu', at: D(-1) + ' 14:32', owner: 'u4', status: 'Open', replies: [] },
      { id: 'ml3', box: 'support', client: 'c2', from: 'Dev Malhotra', subject: 'Unable to open the shared report', body: 'The link has expired. Please share it again.', at: D(-2) + ' 11:18', owner: 'u6', status: 'Closed', replies: [{ by: 'u6', at: D(-2) + ' 12:02', text: 'Shared again. Please check now.' }] },
      { id: 'ml4', box: 'support', client: 'c3', from: 'Dr. Leena Paul', subject: 'Change of interview timings', body: 'Two department heads are available only after 4 pm. Please adjust the schedule.', at: D(-1) + ' 17:45', owner: null, status: 'Open', replies: [] }],
    events: [
      { id: 'ev1', title: 'Weekly team sync', date: workday(D(1)), time: '10:00', people: ['u1', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9'], client: null, link: 'https://meet.example.com/zss-team-sync' },
      { id: 'ev2', title: 'Greenleaf: draft financials call', date: workday(D(4)), time: '15:30', people: ['u3', 'u5'], client: 'c1', link: 'https://meet.example.com/greenleaf' },
      { id: 'ev3', title: 'Orchid: department interviews', date: workday(D(6)), time: '16:00', people: ['u4', 'u9'], client: 'c3', link: 'https://meet.example.com/orchid' },
      { id: 'ev4', title: 'Partner review', date: D(0), time: '17:00', people: ['u1', 'u3', 'u4'], client: null, link: 'https://meet.example.com/partner-review' }],
    notices: [
      { id: 'n1', title: 'Hybrid work rule from next month', cat: 'HR policy', body: 'Two remote days a week are allowed with manager approval. Mark "Remote" while checking in.', by: 'u2', at: D(-2), pin: true, read: ['u1', 'u3'] },
      { id: 'n2', title: 'Expense claims close on the 25th', cat: 'Finance', body: 'Claims submitted after the 25th will be paid in the next cycle. A receipt is required for every claim.', by: 'u2', at: D(-7), pin: false, read: ['u1', 'u3', 'u4', 'u6'] },
      { id: 'n3', title: 'Welcome Isha to the tax team', cat: 'Announcement', body: 'Isha has joined us as an intern and will work with Rohit’s team.', by: 'u2', at: D(-69), pin: false, read: ['u1', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9'] }],
    comp: [
      { id: 'k1', client: 'c1', title: 'GSTR-1 filing', due: nextDom(11), owner: 'u6', every: 'Monthly', done: false }, { id: 'k2', client: 'c1', title: 'GSTR-3B filing', due: nextDom(20), owner: 'u5', every: 'Monthly', done: false },
      { id: 'k3', client: 'c2', title: 'TDS payment', due: nextDom(7), owner: 'u6', every: 'Monthly', done: false }, { id: 'k4', client: 'c5', title: 'Export return documents', due: D(-1), owner: 'u5', every: 'Quarterly', done: false },
      { id: 'k5', client: 'c4', title: 'Trust annual report', due: D(38), owner: 'u7', every: 'Yearly', done: false }],
    files: [
      { id: 'p1', client: 'c1', title: 'Signed retainer agreement', ref: 'BOX-A12', holder: 'Records room', log: [{ at: D(-200), by: 'u2', to: 'Records room' }] },
      { id: 'p2', client: 'c5', title: 'Original shipping bills', ref: 'BOX-C04', holder: 'u7', log: [{ at: D(-30), by: 'u4', to: 'Records room' }, { at: D(-12), by: 'u7', to: 'u7' }] },
      { id: 'p3', client: 'c2', title: 'Partnership deed (original)', ref: 'BOX-B07', holder: 'With client', log: [{ at: D(-60), by: 'u3', to: 'Records room' }, { at: D(-10), by: 'u6', to: 'With client' }] }],
    notifs: [
      { id: 'nf1', to: 'u5', text: 'Rohit Sinha commented on "Reconcile bank statements with ledger"', link: 'tasks/t1', at: D(-1) + ' 12:10', read: false },
      { id: 'nf2', to: 'u3', text: 'Sara Khan applied for Earned leave', link: 'leave', at: D(-1) + ' 16:00', read: false },
      { id: 'nf3', to: 'u3', text: 'Aman Gill sent "Prepare GSTR-3B working" for review', link: 'tasks/t6', at: D(-1) + ' 18:05', read: false },
      { id: 'nf4', to: 'u1', text: 'Priya Nair applied for Casual leave', link: 'leave', at: D(-1) + ' 13:00', read: false },
      { id: 'nf5', to: 'x1', text: 'New document requested: Updated fixed asset register', link: 'portal', at: D(-2) + ' 10:00', read: false }],
    audit: [
      { at: D(-1) + ' 18:05', by: 'u5', act: 'Moved task to In review', on: 'Prepare GSTR-3B working' }, { at: D(-1) + ' 16:30', by: 'u3', act: 'Uploaded version 3', on: 'Bank reconciliation.xlsx' },
      { at: D(-2) + ' 11:14', by: 'u1', act: 'Viewed document', on: 'Retainer agreement.pdf' }, { at: D(-4) + ' 16:30', by: 'x1', act: 'Uploaded document', on: 'Sales register.xlsx' }]
  };
}
