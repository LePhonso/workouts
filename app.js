const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const CATS = ['Zero Equipment', 'Basics', 'Knee', 'Pro Sports', 'My Programs'];
const WD_RE = /:\s*((?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)(?:,\s*(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun))*)$/;

// All app state lives in one localStorage entry.
// act: { [programId]: { start: ISO monday, shift: week offset } } = programs being tracked.
const S = Object.assign(
  { act: {}, done: {}, logs: {}, marks: {}, custom: {}, mine: [], unit: 'lb', cat: CATS[0] },
  JSON.parse(localStorage.getItem('wt') || '{}'),
);
if (S.active) { S.act[S.active] = { start: S.start, shift: S.shift || 0 }; delete S.active; delete S.start; delete S.shift; } // v1 data
delete S.font; // old header-font setting
const save = () => localStorage.setItem('wt', JSON.stringify(S));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const app = document.getElementById('app');

// Line icons (Lucide style, 24px grid, 2px stroke).
const ICONS = {
  right: '<path d="m9 18 6-6-6-6"/>', left: '<path d="m15 18-6-6 6-6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>', plus: '<path d="M5 12h14M12 5v14"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  pencil: '<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  play: '<path d="M7 4v16l13-8z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="3.5"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
};
const picon = (p) => `<svg class="picon" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${PICONS[p.icon] || PICONS.star}</svg>`;
const ic = (n, size = 22) => `<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
const sheet = document.getElementById('sheet');

// ---------- program data ----------
function parse(text) {
  const days = [];
  for (const raw of text.trim().split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#')) {
      const title = line.slice(1).trim();
      const m = title.match(WD_RE);
      days.push({ title, wd: m ? m[1].split(/,\s*/) : [], blocks: [] });
      continue;
    }
    const [sets, rest] = line.split('|').map((s) => s.trim());
    days.at(-1).blocks.push({
      sets,
      ex: rest.split(';').map((e) => {
        const i = e.indexOf(':');
        return { name: e.slice(0, i).trim(), target: e.slice(i + 1).trim() };
      }),
    });
  }
  return days;
}
const BASE = PROGRAMS.map((p) => ({ ...p, weeks: Object.fromEntries(Object.entries(p.weeks).map(([k, v]) => [k, parse(v)])) }));
const all = () => [...BASE.map((p) => (S.custom[p.id] ? { ...p, weeks: S.custom[p.id] } : p)), ...S.mine];
const get = (id) => all().find((p) => p.id === id);
// Weeks the user may change: built-ins get a saved copy on first edit.
const editableWeeks = (p) => (p.category === 'My Programs' ? p.weeks : (S.custom[p.id] ||= structuredClone(p.weeks)));
const plainTitle = (t) => t.replace(WD_RE, '').trim();

// A workout pinned to several weekdays ("Mon, Wed, Fri") becomes one numbered day per weekday,
// each tracked on its own. Days without exercises (rest days) are not sessions.
const sessions = (p, v) => (p.weeks[v] || []).flatMap((d, di) =>
  d.blocks.length ? (d.wd.length > 1 ? d.wd : [d.wd[0]]).map((wd) => ({ d, di, wd })) : []);

// ---------- weeks ----------
const mondayOf = (d) => { d = new Date(d.getFullYear(), d.getMonth(), d.getDate()); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
const weekNo = (id) => { const a = S.act[id]; return a ? Math.round((mondayOf(new Date()) - new Date(a.start)) / 6048e5) + 1 + a.shift : 1; };
const variant = (p, w) => (p.weeks.B && w % 2 === 0 ? 'B' : 'A');
const bkey = (pid, w, v, si, bi) => `${pid}|${w}|${v}|${si}|${bi}`;
const blocksDone = (p, w, v, si, s) => s.d.blocks.filter((_, bi) => S.done[bkey(p.id, w, v, si, bi)]).length;
const sessionDone = (p, w, v, si, s) => blocksDone(p, w, v, si, s) === s.d.blocks.length;
const required = (s) => !/optional/i.test(s.d.title);
function weekProgress(p, w) {
  const v = variant(p, w), ss = sessions(p, v).map((s, si) => ({ s, si })).filter(({ s }) => required(s));
  return { done: ss.filter(({ s, si }) => sessionDone(p, w, v, si, s)).length, total: ss.length };
}
function weekStatus(p, n, cur) {
  const mark = S.marks[`${p.id}|${n}`];
  if (mark) return mark;
  const { done, total } = weekProgress(p, n);
  if (total && done === total) return 'done';
  return n < cur ? 'miss' : 'cur';
}
// Session to show first: today's weekday if pinned, else the first not finished this week.
function nextSession(p) {
  const w = weekNo(p.id), v = variant(p, w), ss = sessions(p, v), t = DAYS[new Date().getDay()];
  if (ss.some((s) => s.wd)) {
    const si = ss.findIndex((s) => s.wd === t);
    if (si >= 0) return { si, title: `Day ${si + 1} · ${plainTitle(ss[si].d.title)}` };
    // Rest day: point to an unfinished earlier day this week, else the next pinned day.
    const ord = (d) => (DAYS.indexOf(d) + 6) % 7, td = ord(t);
    const miss = ss.findIndex((s, i) => s.wd && ord(s.wd) < td && required(s) && !sessionDone(p, w, v, i, s));
    if (miss >= 0) return { si: miss, title: `Catch up: Day ${miss + 1} · ${ss[miss].wd}` };
    const pinned = ss.map((s, i) => ({ s, i })).filter(({ s }) => s.wd).sort((a, b) => ord(a.s.wd) - ord(b.s.wd));
    const up = pinned.find(({ s }) => ord(s.wd) > td) || pinned[0];
    return { si: up.i, rest: true, title: 'Rest day', sub: `Next: ${FULL_DAYS[DAYS.indexOf(up.s.wd)]} · Day ${up.i + 1}` };
  }
  const si = ss.findIndex((s, i) => !sessionDone(p, w, v, i, s));
  return { si, title: si < 0 ? 'Week complete' : `Day ${si + 1} · ${plainTitle(ss[si].d.title)}` };
}

// ---------- exercise helpers ----------
const secs = (t) => { const m = t.match(/(\d+)\s*(?:-\s*\d+\s*)?(mins?|secs?|s)\b/i); return m ? +m[1] * (/^m/i.test(m[2]) ? 60 : 1) : 0; };
const kind = (t) => (!/rep/i.test(t) && secs(t) ? 'time' : 'reps');
const defReps = (t) => (/rep/i.test(t) ? (t.match(/\d+/) || [''])[0] : '');
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ---------- views ----------
let showSample = false, editing = false, searching = false, query = '', ctx = null;
const openState = {}; // `${pid}|${si}` -> open? (day dropdowns)

function trainView() {
  const list = query
    ? all().filter((p) => (p.name + JSON.stringify(p.weeks)).toLowerCase().includes(query.toLowerCase()))
    : all().filter((p) => p.category === S.cat);
  const cards = list.map((p) => `
    <a class="card" href="#/p/${p.id}" style="--c:${p.color}">
      ${S.act[p.id] ? `<span class="badge">${ic('check', 14)} Active</span>` : ''}
      <span class="emoji">${picon(p)}</span>
      <span class="card-title">${esc(p.name)}</span>
      <span class="card-sub">${p.weeks.B ? 'A/B weeks · ' : ''}${sessions(p, 'A').length} days / week</span>
    </a>`).join('');
  const newCard = !query && S.cat === 'My Programs' ? `<button class="card new" data-act="newprog">${ic('plus', 40)}<span class="card-title">New program</span></button>` : '';
  const active = Object.keys(S.act).map(get).filter(Boolean);
  const hello = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  return `
    <header class="home-head pad">
      <h1 class="date">${hello}</h1>
    </header>
    ${backupBanner()}
    ${statsHTML(active)}
    <section aria-labelledby="up-next">
      <h2 class="label pad" id="up-next">Up next</h2>
      ${active.length ? active.map(todayCard).join('') : `<div class="today empty"><div class="grow"><div class="today-title">No active programs</div><div class="muted">Pick a program below and tap Start.</div></div></div>`}
    </section>
    <section aria-labelledby="progs">
      <div class="row pad sec-head"><h2 class="label" id="progs">Programs</h2>
        <button class="icon" data-act="search" aria-label="${searching ? 'Close search' : 'Search programs'}">${ic(searching ? 'x' : 'search')}</button></div>
      ${searching ? `<input id="q" class="search" type="search" aria-label="Search programs or exercises" placeholder="Search programs or exercises" value="${esc(query)}">`
        : `<div class="chips" role="tablist" aria-label="Category">${CATS.map((c) => `<button role="tab" aria-selected="${c === S.cat}" class="chip ${c === S.cat ? 'on' : ''}" data-act="catpick" data-c="${c}">${c}</button>`).join('')}</div>`}
      <div class="carousel">${cards || (newCard ? '' : '<p class="muted pad">Nothing here yet.</p>')}${newCard}</div>
    </section>`;
}

// ---------- backup reminder ----------
// backupEvery: days between reminders (0 = off). lastExport / snooze: YYYY-MM-DD.
const daysSince = (d) => Math.round((new Date(today() + 'T12:00') - new Date(d + 'T12:00')) / 864e5);
// First reminder a week after the first logged workout; then every `backupEvery` days.
function backupDue() {
  const every = S.backupEvery ?? 14, first = realLogs().map((l) => l.date).sort()[0];
  if (!every || !first || (S.snooze && today() < S.snooze)) return false;
  return S.lastExport ? daysSince(S.lastExport) >= every : daysSince(first) >= 7;
}
function backupBanner() {
  if (!backupDue()) return '';
  const msg = S.lastExport ? `Your last backup was ${daysSince(S.lastExport)} days ago.` : "You haven't backed up yet.";
  return `<div class="pad"><div class="backup" role="status">${ic('reset', 22)}<div class="grow"><b>Time to back up</b><span class="muted small">${msg} Everything lives only on this phone.</span>
    <div class="backup-btns"><button class="btn primary" data-act="export">Back up now</button><button class="btn" data-act="snooze">Later</button></div></div></div></div>`;
}

// This week at a glance, across all active programs.
function statsHTML(active) {
  // Same count as History: program days with at least one ticked set this week.
  const thisMon = mondayOf(new Date()).getTime();
  const workouts = groupWorkouts(realLogs()).filter((w) => mondayOf(new Date(w.date + 'T12:00')).getTime() === thisMon).length;
  // Streak: consecutive finished weeks (any active program), counting back from last week.
  let streak = 0;
  for (let back = 1; back < 60; back++) {
    if (active.some((p) => { const n = weekNo(p.id) - back; return n >= 1 && weekStatus(p, n, weekNo(p.id)) === 'done'; })) streak++; else break;
  }
  if (active.some((p) => weekStatus(p, weekNo(p.id), weekNo(p.id)) === 'done')) streak++;
  // Last workout: the last day anything was ticked.
  const last = S.last || Object.values(S.logs).filter((l) => l.sets.some((x) => x.ok)).map((l) => l.date).sort().at(-1);
  const ago = last ? Math.round((new Date(today() + 'T12:00') - new Date(last + 'T12:00')) / 864e5) : null;
  const lastTxt = ago === null ? '–' : ago === 0 ? 'Today' : ago;
  return `<div class="stats pad">
    <div class="stat">${ic('check')}<b>${workouts}</b><span>${workouts === 1 ? 'workout' : 'workouts'} this week</span></div>
    <div class="stat">${ic('flame')}<b>${streak}</b><span>week streak</span></div>
    <div class="stat ${ago >= 3 ? 'late' : ''}">${ic('calendar')}<b class="${ago === 0 ? 'word' : ''}">${lastTxt}</b><span>${ago === null ? 'no workouts yet' : ago === 0 ? 'last workout' : ago === 1 ? 'day since last workout' : 'days since last workout'}</span></div>
  </div>`;
}

function todayCard(p) {
  const w = weekNo(p.id), n = nextSession(p), { done, total } = weekProgress(p, w);
  return `<div class="today" style="--c:${p.color}"><a class="today-link" href="#/p/${p.id}/${Math.max(n.si, 0)}" aria-label="Open ${esc(p.name)}, ${esc(n.title)}"></a>
    <span class="mini">${picon(p)}</span>
    <div class="grow">
      <div class="eyebrow">${esc(p.name)} · Week ${w}${p.weeks.B ? ' ' + variant(p, w) : ''}</div>
      <div class="today-title">${esc(n.title)}</div>${n.sub ? `<div class="muted small">${esc(n.sub)}</div>` : ''}
      <div class="bar" role="progressbar" aria-label="Days done this week" aria-valuenow="${done}" aria-valuemax="${total}"><i style="width:${total ? (done / total) * 100 : 0}%"></i></div>
      <div class="muted small">${done} of ${total} days done</div>
    </div>
    <span class="go ${n.rest ? 'quiet' : ''}" aria-hidden="true">${ic(n.rest ? 'right' : 'play', 18)}</span>
    <button class="remove" data-act="unpin" data-id="${p.id}" aria-label="Remove ${esc(p.name)} from Up next">${ic('x', 16)}</button></div>`;
}

function programView(id, focus) {
  const p = get(id);
  if (!p) { location.hash = '#/'; return ''; }
  const active = !!S.act[id], w = weekNo(id), v = variant(p, w);
  ctx = { pid: id, wk: active ? w : 0, v };
  const sibs = p.group ? all().filter((x) => x.group === p.group) : [];
  const tabs = sibs.length > 1 ? `
    <h2 class="label">Program progressions</h2>
    <div class="tabs">${sibs.map((s) => `<a href="#/p/${s.id}" class="${s.id === id ? 'on' : ''}" ${s.id === id ? 'aria-current="page"' : ''}>${esc(s.name)}</a>`).join('')}</div>` : '';
  let weeks = '';
  if (active) {
    let circles = '';
    for (let n = Math.max(1, w - 5); n <= w; n++) {
      const st = weekStatus(p, n, w), label = st === 'done' ? 'done' : st === 'miss' ? 'missed' : 'in progress';
      circles += `<button class="wk ${st}" data-act="wk" data-n="${n}" aria-label="Week ${n}, ${label}">${st === 'done' ? ic('check') : st === 'miss' ? ic('x') : n}<small>Wk ${n}</small></button>`;
    }
    const { done, total } = weekProgress(p, w);
    weeks = `<div class="row sec-row"><h2 class="label">Your weeks</h2><button class="icon ghost" data-act="setweek" aria-label="Set current week">${ic('calendar', 20)}</button></div>
      <div class="weeks">${circles}</div>
      <div class="bar big" role="progressbar" aria-label="Days done this week" aria-valuenow="${done}" aria-valuemax="${total}"><i style="width:${total ? (done / total) * 100 : 0}%"></i></div>
      <p class="muted small">This week: ${done} of ${total} days done</p>`;
  }
  return `
    <header class="hero ${active ? 'compact' : ''}" style="--c:${p.color}">
      <a class="back" href="#/" aria-label="Back to Train">${ic('left', 26)}</a>
      <span class="emoji">${picon(p)}</span>
      ${active ? `<span class="pill on">${ic('check', 18)} Active · Week ${w}</span>` : '<span></span>'}
      <h1>${esc(p.name)}</h1>
    </header>
    <div class="pad">
      ${tabs}
      ${p.desc ? (active ? `<details class="about"><summary>About this program <span class="caret">${ic('down', 18)}</span></summary><p class="desc">${esc(p.desc)}</p></details>`
        : `<h2 class="label">About</h2><p class="desc">${esc(p.desc)}</p>`) : ''}
      <div class="listhead">
        <h2 class="label">Week ${active ? w : 1}${p.weeks.B ? ` · Workout ${v}` : ''}</h2>
        <button class="chip ${editing ? 'on' : ''}" data-act="edit">${editing ? `${ic('check', 16)} Done` : `${ic('pencil', 16)} Edit`}</button></div>
      ${editing ? editDaysHTML(p) : daysHTML(p, focus)}
      ${weeks}
      ${active ? `<button class="btn quiet" data-act="start">${ic('x', 18)} Remove from Up next</button>` : ''}
    </div>
    ${active ? '' : `<div class="cta-bar"><button class="btn primary" data-act="start">${ic('play', 18)} Start program</button></div>`}`;
}

// Normal mode: one collapsible section per numbered day.
function daysHTML(p, focus) {
  const ss = sessions(p, ctx.v), auto = focus !== undefined ? +focus : nextSession(p).si;
  if (focus !== undefined) openState[`${p.id}|${focus}`] = true;
  const rest = (p.weeks[ctx.v] || []).filter((d) => !d.blocks.length).map((d) => `<p class="muted rest">${esc(d.title)}</p>`).join('');
  if (!ss.length) return (rest || '<p class="muted">No workouts yet. Tap Edit to add a day.</p>');
  return ss.map((s, si) => {
    const k = `${p.id}|${si}`, open = openState[k] ?? si === auto;
    const n = blocksDone(p, ctx.wk, ctx.v, si, s), total = s.d.blocks.length, fin = n === total;
    return `<details class="day ${fin ? 'fin' : ''}" id="day-${si}" data-k="${k}" ${open ? 'open' : ''}>
      <summary>
        <span class="dnum" aria-hidden="true">${fin ? ic('check', 20) : si + 1}</span>
        <span class="dtitle"><b>Day ${si + 1}${s.wd ? ` · ${s.wd}` : ''}</b><span class="muted">${esc(plainTitle(s.d.title))}</span>
          <span class="bar"><i style="width:${(n / total) * 100}%"></i></span></span>
        <span class="prog">${fin ? 'Done' : `${n}/${total}`}</span><span class="caret">${ic('down', 20)}</span>
      </summary>
      <div class="dbody">${s.d.blocks.map((b, bi) => blockHTML(b, si, s.di, bi)).join('')}</div>
    </details>`;
  }).join('') + rest;
}

// Edit mode: the underlying workouts (a "Mon, Wed, Fri" workout is edited once for all its days).
function editDaysHTML(p) {
  const days = p.weeks[ctx.v] || [];
  return days.map((d, di) => `
    <section class="day editing">
      <h3>${esc(d.title)} <button class="icon ghost" data-act="delday" data-d="${di}" aria-label="Delete ${esc(d.title)}">${ic('trash', 18)}</button></h3>
      ${d.wd.length > 1 ? `<p class="muted small">Used for ${d.wd.length} days (${d.wd.join(', ')}). Changes apply to all of them.</p>` : ''}
      ${d.blocks.map((b, bi) => blockHTML(b, -1, di, bi)).join('')}
      <button class="link" data-act="addex" data-d="${di}">${ic('plus', 18)} Add exercise</button>
    </section>`).join('') + `<button class="btn" data-act="addday">${ic('plus', 18)} Add day</button>
    ${p.category === 'My Programs' ? `<button class="btn danger" data-act="delprog">${ic('trash', 18)} Delete program</button>`
      : S.custom[p.id] ? `<button class="btn danger" data-act="resetprog">${ic('reset', 18)} Reset to original</button>` : ''}`;
}

function blockHTML(b, si, di, bi) {
  const k = bkey(ctx.pid, ctx.wk, ctx.v, si, bi), done = !editing && S.done[k];
  const at = (ei) => `data-s="${si}" data-d="${di}" data-b="${bi}" data-e="${ei}"`;
  const rows = b.ex.map((e, ei) => `
    <div class="ex" ${editing ? '' : `data-act="open" role="button" tabindex="0"`} ${at(ei)}>
      <div><div class="n">${esc(e.name)}</div><div class="t">${esc(e.target)}</div></div>
      ${editing ? `<span><button class="icon ghost" data-act="editex" ${at(ei)} aria-label="Edit ${esc(e.name)}">${ic('pencil', 18)}</button><button class="icon ghost" data-act="delex" ${at(ei)} aria-label="Remove ${esc(e.name)}">${ic('x', 18)}</button></span>` : `<span class="chev">${ic('right', 20)}</span>`}
    </div>`).join('');
  return `<div class="block ${b.ex.length > 1 ? 'ss' : ''} ${done ? 'done' : ''}">
    <div class="rail"><button class="circle ${done ? 'on' : ''}" ${editing ? 'disabled' : `data-act="tick" data-s="${si}" data-d="${di}" data-b="${bi}"`} aria-label="${esc(b.ex.map((e) => e.name).join(' and '))}, ${esc(b.sets)} set${b.sets === '1' ? '' : 's'}${done ? ', done' : ', mark done'}" aria-pressed="${!!done}">${done ? ic('check', 22) : `<span class="x-sets ${b.sets.length > 2 ? 'long' : ''}">${esc(b.sets)}</span>`}</button></div>
    <div class="exs">${rows}</div></div>`;
}

// Made-up logs built from real programs, so an empty History can show what it will look like. Never saved.
function sampleLogs() {
  const day = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const make = (pid, dayNo, ago, n, note) => {
    const p = get(pid), s = sessions(p, 'A')[dayNo - 1];
    return s.d.blocks.flatMap((b) => b.ex).slice(0, n).map((e, i) => {
      const timed = kind(e.target) === 'time', count = i % 3 === 2 ? 3 : 2;
      return { date: day(ago), prog: p.name, day: `Day ${dayNo}`, name: e.name, note: i === 1 ? note : '',
        sets: Array.from({ length: count }, (_, k) => ({ lb: timed || i === 0 || p.category === 'Zero Equipment' ? '' : String(20 + i * 5 + k * 5), val: timed ? fmt(secs(e.target)) : defReps(e.target) || '10', ok: true })) };
    });
  };
  return [...make('ka-zero', 3, 0, 5, 'Knees felt good today'), ...make('basketball', 2, 1, 4, ''), ...make('ka-zero', 2, 2, 6, 'Left knee a bit stiff on split squats'),
    ...[7, 9, 11, 14, 18, 22, 25, 30, 33, 39, 44, 46].flatMap((ago, i) => make(i % 3 ? 'ka-zero' : 'basketball', (i % 3) + 1, ago, 4, ''))];
}

// One workout = one program day on one date with at least one ticked set. Home and History both count these.
const realLogs = () => Object.values(S.logs).filter((l) => l.sets.some((s) => s.ok));
function groupWorkouts(logs) {
  const map = new Map();
  for (const l of logs) {
    const k = `${l.date}|${l.prog}|${l.day || ''}`;
    (map.get(k) || map.set(k, { date: l.date, prog: l.prog, day: l.day || '', items: [] }).get(k)).items.push(l);
  }
  return [...map.values()].sort((a, b) => b.date.localeCompare(a.date));
}

function historyView() {
  const real = realLogs();
  const logs = real.length ? real : showSample ? sampleLogs() : [];
  const head = '<header class="home-head pad"><h1 class="h1">History</h1></header>';
  if (!logs.length) return `${head}<div class="pad"><div class="empty-state">${ic('calendar', 40)}
    <h2>No workouts logged yet</h2><p class="muted">Tick an exercise's circle or its sets and it shows up here, grouped by day.</p>
    <button class="btn" data-act="sample">See an example</button></div></div>`;

  const workouts = groupWorkouts(logs);
  const monday = (d) => mondayOf(new Date(d + 'T12:00')).getTime(), thisMon = mondayOf(new Date()).getTime();

  let html = head + (!real.length ? `<div class="pad"><div class="sample-note">${ic('search', 18)}<span>This is an example, not your data.</span><button data-act="sample">Hide</button></div></div>` : '');
  html += `<div class="pad">${chartHTML(workouts, monday, thisMon)}`;

  // Chunk the list by week so it's never one long page.
  let lastWeek = null;
  for (const w of workouts) {
    const wk = monday(w.date);
    if (wk !== lastWeek) {
      lastWeek = wk;
      const n = Math.round((thisMon - wk) / 6048e5);
      const name = n === 0 ? 'This week' : n === 1 ? 'Last week' : `Week of ${new Date(wk).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
      html += `<h2 class="label">${name}</h2>`;
    }
    const p = allPrograms(w.prog), sets = w.items.reduce((n, l) => n + l.sets.filter((s) => s.ok).length, 0);
    const ago = Math.round((new Date(today() + 'T12:00') - new Date(w.date + 'T12:00')) / 864e5);
    const when = ago === 0 ? 'Today' : ago === 1 ? 'Yesterday' : new Date(w.date + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    html += `<details class="hday">
      <summary>
        ${p ? `<span class="mini sm" style="--c:${p.color}">${picon(p)}</span>` : ''}
        <span class="grow"><b>${esc(w.prog)}${w.day ? ` · ${esc(w.day)}` : ''}</b><span class="muted small">${when} · ${w.items.length} exercises · ${sets} sets</span></span>
        <span class="caret">${ic('down', 20)}</span>
      </summary>
      <div class="hbody">${w.items.map((l) => `<div class="hrow"><span class="n">${esc(l.name)}</span>
        <span class="muted small">${l.sets.filter((s) => s.ok).map((s) => (+s.lb ? `${esc(s.lb)} ${S.unit} × ` : '') + esc(s.val || '✓')).join(' · ')}</span>
        ${l.note ? `<span class="hnote">“${esc(l.note)}”</span>` : ''}</div>`).join('')}</div>
    </details>`;
  }
  return html + '</div>';
}

// Workouts per week, last 8 weeks. One series: no legend; value on tap/hover/focus; labels on this week only.
function chartHTML(workouts, monday, thisMon) {
  const weeks = Array.from({ length: 8 }, (_, i) => thisMon - (7 - i) * 6048e5);
  const counts = weeks.map((wk) => workouts.filter((w) => monday(w.date) === wk).length);
  const max = Math.max(4, ...counts), label = (wk) => new Date(wk).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const avg = counts.reduce((a, b) => a + b, 0) / counts.length;
  return `<section class="chart" aria-labelledby="ch-t">
    <div class="row"><h2 class="label" id="ch-t">Workouts per week</h2><span class="readout" id="readout" aria-live="polite" data-def="${counts[7]} this week">${counts[7]} this week</span></div>
    <div class="plot" style="--max:${max}">
      <div class="avg" style="bottom:${(avg / max) * 100}%"><span>avg ${avg.toFixed(1)}</span></div>
      ${counts.map((c, i) => `<button class="col ${i === 7 ? 'cur' : ''}" data-act="bar" data-txt="${c} workout${c === 1 ? '' : 's'} · week of ${label(weeks[i])}" aria-label="Week of ${label(weeks[i])}: ${c} workouts">
        <i style="height:${(c / max) * 100}%"></i></button>`).join('')}
    </div>
    <div class="xaxis">${weeks.map((wk, i) => `<span>${i === 7 ? 'Now' : i % 2 ? '' : label(wk)}</span>`).join('')}</div>
  </section>`;
}

const allPrograms = (name) => all().find((x) => x.name === name);

function profileView() {
  return `<header class="home-head pad"><h1 class="h1">Settings</h1></header><div class="pad">
    <h2 class="label">Weight unit</h2>
    <div class="seg">${['lb', 'kg'].map((u) => `<button data-act="unit" data-u="${u}" class="${S.unit === u ? 'on' : ''}" aria-pressed="${S.unit === u}">${u === 'lb' ? 'Pounds' : 'Kilograms'}</button>`).join('')}</div>
    <h2 class="label">Your data</h2>
    <p class="muted">Everything is saved on this device only. Export a backup to keep it safe or move it to another phone.</p>
    <button class="btn primary" data-act="export">Export backup</button>
    <p class="muted small center">${S.lastExport ? `Last backup: ${new Date(S.lastExport + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} (${daysSince(S.lastExport) === 0 ? 'today' : daysSince(S.lastExport) === 1 ? 'yesterday' : daysSince(S.lastExport) + ' days ago'})` : 'No backup yet'}</p>
    <h2 class="label">Backup reminder</h2>
    <div class="seg">${[[7, 'Weekly'], [14, 'Every 2 wks'], [30, 'Monthly'], [0, 'Off']].map(([d, t]) => `<button data-act="every" data-d="${d}" class="${(S.backupEvery ?? 14) === d ? 'on' : ''}" aria-pressed="${(S.backupEvery ?? 14) === d}">${t}</button>`).join('')}</div>
    <p class="muted small">A reminder card shows on the Train screen when a backup is due.</p>
    <h2 class="label">More</h2>
    <label class="btn">Import backup<input type="file" accept="application/json" data-act="import" hidden></label>
    <button class="btn danger" data-act="wipe">Erase all data</button>
    <h2 class="label">Install</h2>
    <p class="muted">iPhone: Safari → Share → Add to Home Screen. Android: Chrome menu → Install app.</p>
  </div>`;
}

// ---------- render ----------
// Only a real page change moves the scroll position; refreshing the same page keeps it.
let lastHash = null;
function render() {
  const [, route, id, d] = location.hash.split('/'), moved = location.hash !== lastHash, y = scrollY;
  lastHash = location.hash;
  const tab = route === 'history' ? 'history' : route === 'profile' ? 'profile' : 'train';
  app.innerHTML = route === 'p' ? programView(id, d) : tab === 'history' ? historyView() : tab === 'profile' ? profileView() : trainView();
  document.querySelectorAll('.tabbar a').forEach((a) => { a.classList.toggle('on', a.dataset.tab === tab); a.toggleAttribute('aria-current', a.dataset.tab === tab); });
  if (!moved) scrollTo(0, y);
  else if (route === 'p' && d !== undefined) document.getElementById(`day-${d}`)?.scrollIntoView();
  else scrollTo(0, 0);
  if (searching) { const q = document.getElementById('q'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
}
const rerender = () => { const y = scrollY; render(); scrollTo(0, y); };
let editNext = false;
addEventListener('hashchange', () => { editing = editNext; editNext = false; render(); });

// ---------- exercise sheet ----------
let sheetFrom = null; // what had focus before the sheet opened, to return to it
function openSheet(html) {
  if (sheet.hidden) { const a = document.activeElement; sheetFrom = a?.dataset?.act ? { act: a.dataset.act, s: a.dataset.s, d: a.dataset.d, b: a.dataset.b, e: a.dataset.e } : null; }
  sheet.innerHTML = `<div class="backdrop" data-act="close"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="sheet-h">
    <div class="sheet-top"><div class="grab"></div><button class="x" data-act="close" aria-label="Close">${ic('x', 18)}</button></div>${html}</div>`;
  sheet.hidden = false; document.documentElement.classList.add('sheet-open');
  sheet.querySelector('#sheet-h')?.focus({ preventScroll: true });
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden && modal.hidden) closeSheet(); });

// Swipe the sheet down to close it: from the top bar any time, from the content when it's scrolled to the top.
// A short quick flick is enough. The page behind never moves while the sheet is open.
let drag = null;
sheet.addEventListener('touchstart', (e) => {
  const panel = e.target.closest('.panel');
  if (panel && (e.target.closest('.sheet-top') || panel.scrollTop <= 0) && !e.target.closest('input[type=range]'))
    drag = { y: e.touches[0].clientY, t: Date.now(), dy: 0, panel, top: !!e.target.closest('.sheet-top'), on: false };
}, { passive: true });
sheet.addEventListener('touchmove', (e) => {
  if (!e.target.closest('.panel')) { e.preventDefault(); return; } // backdrop: don't scroll the page behind
  if (!drag) return;
  const d = e.touches[0].clientY - drag.y;
  if (!drag.on) {
    if (d < 0 && !drag.top) { drag = null; return; } // moving up: let the content scroll
    if (Math.abs(d) < 6) return;
    drag.on = true; drag.panel.style.transition = 'none';
  }
  e.preventDefault();
  drag.dy = Math.max(0, d);
  drag.panel.style.transform = `translateY(${drag.dy}px)`;
}, { passive: false });
sheet.addEventListener('touchend', () => {
  if (!drag) return;
  const { panel, dy, t, on } = drag, fast = dy / Math.max(1, Date.now() - t) > 0.5;
  drag = null;
  if (!on) return;
  panel.style.transition = 'transform .2s ease-out';
  if (dy > 90 || (dy > 30 && fast)) { panel.style.transform = 'translateY(100%)'; setTimeout(closeSheet, 180); } else panel.style.transform = '';
});
function closeSheet() {
  if (timer && !timer.started) stopTimer(); formSave = null; sheet.hidden = true; document.documentElement.classList.remove('sheet-open'); sheet.innerHTML = ''; rerender();
  const f = sheetFrom; sheetFrom = null;
  if (f) document.querySelector(`[data-act="${f.act}"]${['s', 'd', 'b', 'e'].filter((k) => f[k] !== undefined).map((k) => `[data-${k}="${f[k]}"]`).join('')}`)?.focus({ preventScroll: true });
}

const logKey = (si, bi, ei) => `${bkey(ctx.pid, ctx.wk, ctx.v, si, bi)}|${ei}`;
// The most recent earlier log of the same exercise in the same program, with at least one ticked set.
function lastLog(prog, name, skip) {
  return Object.entries(S.logs).filter(([k, l]) => k !== skip && l.prog === prog && l.name === name && l.sets.some((s) => s.ok))
    .map(([, l]) => l).sort((a, b) => b.date.localeCompare(a.date))[0];
}
function exLog(si, di, bi, ei) {
  const p = get(ctx.pid), b = p.weeks[ctx.v][di].blocks[bi], e = b.ex[ei], kd = kind(e.target), k = logKey(si, bi, ei);
  if (S.logs[k]) return S.logs[k];
  const prev = lastLog(p.name, e.name, k)?.sets.filter((s) => s.ok) || [];
  return S.logs[k] = {
    date: today(), prog: p.name, day: `Day ${si + 1}`, name: e.name, note: '',
    // Weight carries over from last time; reps/time start from the program's target.
    sets: Array.from({ length: Math.max(1, parseInt(b.sets) || 1) }, (_, i) => ({ lb: (prev[i] || prev.at(-1))?.lb || '', val: kd === 'time' ? fmt(secs(e.target)) : defReps(e.target), ok: false })),
  };
}
// Ticks (or clears) every set of every exercise in a block: the program-page circle and the sets always agree.
function setBlock(si, di, bi, on) {
  get(ctx.pid).weeks[ctx.v][di].blocks[bi].ex.forEach((_, ei) => {
    const l = exLog(si, di, bi, ei);
    l.sets.forEach((s) => { s.ok = on; });
    if (on) l.date = today();
  });
  S.done[bkey(ctx.pid, ctx.wk, ctx.v, si, bi)] = on;
  if (on) S.last = today();
}
// Sets in a day not ticked yet (without creating logs for exercises never opened).
function setsLeft(si, di) {
  return get(ctx.pid).weeks[ctx.v][di].blocks.reduce((n, b, bi) => n + b.ex.reduce((m, _, ei) => {
    const l = S.logs[logKey(si, bi, ei)];
    return m + (l ? l.sets.filter((s) => !s.ok).length : Math.max(1, parseInt(b.sets) || 1));
  }, 0), 0);
}

function openEx(si, di, bi, ei) {
  const day = get(ctx.pid).weeks[ctx.v][di], e = day.blocks[bi].ex[ei], kd = kind(e.target), log = exLog(si, di, bi, ei);
  const wd = sessions(get(ctx.pid), ctx.v)[si]?.wd;
  // Next exercise in this day: next one in the superset, else first of the next block.
  const nx = ei + 1 < day.blocks[bi].ex.length ? [bi, ei + 1] : bi + 1 < day.blocks.length ? [bi + 1, 0] : null;
  const pos = day.blocks.slice(0, bi).reduce((n, b) => n + b.ex.length, 0) + ei + 1, count = day.blocks.reduce((n, b) => n + b.ex.length, 0);
  ctx.ex = { si, di, bi, ei };
  const prev = lastLog(get(ctx.pid).name, e.name, logKey(si, bi, ei)), perSide = /per side/i.test(e.target);
  // Weight column only when it's useful: asked for, already filled, or used last time.
  const showLb = (S.wt ||= {})[e.name] || log.sets.some((s) => s.lb) || prev?.sets.some((s) => +s.lb);
  const untouched = !log.sets.some((s) => s.ok);
  const prevTxt = prev && `Last time (${new Date(prev.date + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}): ${prev.sets.filter((s) => s.ok).map((s) => (+s.lb ? `${s.lb} ${S.unit} × ` : '') + (s.val || '✓')).join(' · ')}`;
  openSheet(`
    <div class="eyebrow">Day ${si + 1}${wd ? ` · ${FULL_DAYS[DAYS.indexOf(wd)]}` : ''} · Exercise ${pos} of ${count}</div>
    <h2 class="sheet-title" id="sheet-h" tabindex="-1">${esc(e.name)}</h2>
    <div class="target">${esc(e.target)}${day.blocks[bi].ex.length > 1 ? ' · <span class="tag">Superset</span>' : ''}</div>
    ${day.blocks[bi].ex.length > 1 ? `<p class="muted small last">Superset: do one set of each exercise in this group, then repeat.</p>` : ''}
    ${prevTxt ? `<p class="muted small last">${esc(prevTxt)}</p>` : ''}
    ${kd === 'time' ? timerHTML(e, perSide) : ''}
    <div class="sets ${showLb ? '' : 'nolb'}">
      <div class="sh"><span>Set</span>${showLb ? `<span>${S.unit === 'lb' ? 'Pounds' : 'Kilograms'}</span>` : ''}<span>${kd === 'time' ? 'Time' : 'Reps'}</span><span class="c">Done</span></div>
      ${log.sets.map((s, i) => `<div class="sr ${s.ok ? 'ok' : ''}">
        <span class="sn">${i + 1}</span>
        ${showLb ? `<input inputmode="decimal" placeholder="0" aria-label="Set ${i + 1} weight" data-i="${i}" data-f="lb" value="${esc(s.lb)}">` : ''}
        <input inputmode="${kd === 'time' ? 'text' : 'numeric'}" placeholder="${kd === 'time' ? '0:00' : '0'}" aria-label="Set ${i + 1} ${kd === 'time' ? 'time' : 'reps'}" data-i="${i}" data-f="val" value="${esc(s.val)}">
        <button class="dot ${s.ok ? 'on' : ''}" data-act="setok" data-i="${i}" aria-label="Set ${i + 1} done" aria-pressed="${s.ok}">${ic('check', 24)}</button></div>`).join('')}
    </div>
    <div class="row set-links"><span><button class="link" data-act="addset">${ic('plus', 18)} Add set</button>${showLb ? '' : `<button class="link" data-act="addlb">${ic('plus', 18)} Weight</button>`}</span>
      ${log.sets.some((s) => !s.ok) ? `<button class="link" data-act="allok">${ic('check', 18)} Mark all done</button>` : ''}</div>
    <label class="note"><span>Note</span><input id="note" placeholder="How did it feel?" value="${esc(log.note)}"></label>
    ${nx ? `<button class="btn primary next" data-act="${untouched ? 'donenext' : 'next'}" data-b="${nx[0]}" data-e="${nx[1]}"><span><small>${untouched ? 'Done &amp; next' : 'Next'}</small>${esc(day.blocks[nx[0]].ex[nx[1]].name)}</span>${ic('right', 22)}</button>`
      : `<button class="btn primary next" data-act="finish"><span><small>Last exercise</small>Finish day</span>${ic('check', 22)}</button>`}`);
}

// Finish day: offer to tick whatever is left, so the day really ends up done.
async function finishDay() {
  const { si, di } = ctx.ex, left = setsLeft(si, di);
  if (left && await ask({ title: `${left} set${left === 1 ? '' : 's'} not ticked`, body: 'Mark them done with the planned reps and times, or leave them as they are?', ok: 'Mark all done', cancel: 'Leave as is' })) {
    get(ctx.pid).weeks[ctx.v][di].blocks.forEach((_, bi) => setBlock(si, di, bi, true));
  }
  save();
  const left2 = setsLeft(si, di);
  if (left2) { closeSheet(); toast(`Day ${si + 1} saved · ${left2} set${left2 === 1 ? '' : 's'} not ticked`); return; }
  stopTimer(); dayDone(si, di);
}

// The payoff: a short summary when every set of a day is ticked.
function dayDone(si, di) {
  const p = get(ctx.pid), day = p.weeks[ctx.v][di], ss = sessions(p, ctx.v);
  const exCount = day.blocks.reduce((n, b) => n + b.ex.length, 0);
  const sets = day.blocks.reduce((n, b, bi) => n + b.ex.reduce((m, _, ei) => m + (S.logs[logKey(si, bi, ei)]?.sets.filter((s) => s.ok).length || 0), 0), 0);
  const { done, total } = weekProgress(p, ctx.wk || 1);
  const nextI = ss.findIndex((s, i) => i > si && required(s) && !sessionDone(p, ctx.wk, ctx.v, i, s));
  const nextTxt = nextI >= 0 ? `Up next: Day ${nextI + 1}${ss[nextI].wd ? ` · ${FULL_DAYS[DAYS.indexOf(ss[nextI].wd)]}` : ''}` : done >= total ? 'That was the last day this week. Nice work.' : '';
  openSheet(`<div class="done-card">
    <span class="done-ic">${ic('check', 40)}</span>
    <h2 id="sheet-h" tabindex="-1">Day ${si + 1} done</h2>
    <p class="muted">${esc(p.name)} · ${exCount} exercise${exCount === 1 ? '' : 's'} · ${sets} set${sets === 1 ? '' : 's'}</p>
    ${ctx.wk ? `<div class="done-week"><div class="bar big"><i style="width:${total ? (done / total) * 100 : 0}%"></i></div><span>${done} of ${total} days done this week</span></div>` : ''}
    ${nextTxt ? `<p class="done-next">${esc(nextTxt)}</p>` : ''}
    <button class="btn primary" data-act="close">Done</button></div>`);
}

// Block circle follows the sets: all exercises' sets ticked -> block done.
function syncBlock() {
  const { si, di, bi } = ctx.ex, b = get(ctx.pid).weeks[ctx.v][di].blocks[bi];
  S.done[bkey(ctx.pid, ctx.wk, ctx.v, si, bi)] = b.ex.every((_, ei) => exLog(si, di, bi, ei).sets.every((s) => s.ok));
}

// ---------- timer ----------
// One timer at a time. It keeps running when the sheet closes or you change page; the bar above the tabs shows it.
// Keeps time from the clock (not by counting ticks), so it stays right if the phone sleeps or the app is in the background.
let timer = null, scrubbing = null;
const tbar = document.getElementById('tbar');
const exId = () => ctx?.ex ? [ctx.pid, ctx.wk, ctx.v, ctx.ex.si, ctx.ex.di, ctx.ex.bi, ctx.ex.ei].join('|') : null;
const timeLeft = () => timer.id ? Math.max(0, Math.ceil((timer.end - Date.now()) / 1000)) : timer.left;
const sheetOwns = () => !!timer && !sheet.hidden && timer.key === exId();

function timerHTML(e, perSide) {
  const full = secs(e.target), own = timer?.key === exId(), left = own ? timeLeft() : full, run = own && timer.id, side = own ? timer.side : 1;
  return `<div class="timer"><button class="play big" data-act="timer" aria-label="${run ? 'Pause' : 'Start'} timer">${ic(run ? 'pause' : 'play', 28)}</button><button id="clock" data-act="treset" aria-label="Reset timer when paused">${fmt(left)}</button>
      <input type="range" id="scrub" class="scrub" min="0" max="${full}" step="1" value="${full - left}" style="--p:${((full - left) / full) * 100}%" aria-label="Timer position" aria-valuetext="${fmt(left)} left">
      ${perSide ? `<span class="side muted small" id="side" aria-live="polite">${side === 1 ? 'Side 1 of 2 · switches automatically' : 'Side 2 of 2 · switch sides'}</span>` : ''}</div>`;
}

// Sound: each timer run gets one audio track, silence for the time left and then the chime, played by an <audio> element.
// iPhone plays <audio> with the silent switch on and keeps it playing when the screen locks (the app's own code is frozen then),
// so the chime rings on time. While it plays, iPhone shows it on the lock screen; that is cleared when the timer ends or stops.
const RATE = 8000, CHIME = 2.6; // samples per second; seconds of chime at the end
const track = new Audio();
let trackUrl = null;
function bell(pcm, at, times) { // soft two-note bell: quick fade in, long fade out
  for (let r = 0; r < times; r++) [659.25, 880].forEach((f, i) => {
    const t0 = Math.floor(RATE * (at + r * 1.1 + i * 0.22));
    for (let n = 0; n < RATE * 0.9 && t0 + n < pcm.length; n++) {
      const t = n / RATE;
      pcm[t0 + n] += Math.sin(2 * Math.PI * f * t) * Math.min(1, t / 0.02) * Math.exp(-t * 5) * 45;
    }
  });
}
function buildTrack() {
  const span = timer.perSide ? timer.full * 2 : timer.full;
  // shortcut: the whole track sits in memory (8 KB a second, ~2.4 MB for 5 min); fine for exercise timers, rethink past ~30 min
  const pcm = new Uint8ClampedArray(Math.ceil(RATE * (span + CHIME))).fill(128);
  if (timer.perSide) bell(pcm, timer.full, 1); // switch sides
  bell(pcm, span, 2);
  const v = new DataView(new ArrayBuffer(44)), str = (o, x) => [...x].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + pcm.length, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, RATE, true); v.setUint32(28, RATE, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, 'data'); v.setUint32(40, pcm.length, true);
  if (trackUrl) URL.revokeObjectURL(trackUrl);
  track.src = trackUrl = URL.createObjectURL(new Blob([v, pcm], { type: 'audio/wav' }));
  if (navigator.mediaSession && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: timer.name, artist: 'Workout timer' });
  timer.track = true;
}
const trackPos = () => (timer.side - 1) * timer.full + (timer.full - timeLeft());
function playTrack() {
  if (!timer.track) { buildTrack(); track.addEventListener('loadedmetadata', syncTrack, { once: true }); }
  track.currentTime = trackPos();
  track.play().catch(() => { /* sound blocked: the timer still works */ });
}
function syncTrack() { if (timer?.id && timer.track) track.currentTime = trackPos(); } // after the slider or ±10 s moved the time
function clearTrack() {
  track.pause(); track.removeAttribute('src'); track.load();
  if (trackUrl) { URL.revokeObjectURL(trackUrl); trackUrl = null; }
  if (timer) timer.track = false;
  if (navigator.mediaSession) { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = 'none'; }
}
track.addEventListener('ended', clearTrack);
// Lock-screen buttons control the timer: play/pause, and the ±10 s buttons add or take off time.
if (navigator.mediaSession) {
  const nudge = (s) => {
    if (!timer) return;
    const l = Math.max(0, Math.min(timer.full, timeLeft() + s));
    timer.left = l; if (timer.id) timer.end = Date.now() + l * 1000;
    syncTrack(); showTime();
  };
  for (const [a, f] of [['play', () => timer && !timer.id && toggleTimer(tbar)], ['pause', () => timer?.id && toggleTimer(tbar)],
    ['seekbackward', (d) => nudge(d.seekOffset || 10)], ['seekforward', (d) => nudge(-(d.seekOffset || 10))], ['seekto', null], ['previoustrack', null], ['nexttrack', null]]) {
    try { navigator.mediaSession.setActionHandler(a, f); } catch { /* not supported here */ }
  }
}

// While it runs, the screen is kept awake where the browser allows it.
async function keepAwake(on) {
  try {
    if (on && !timer.lock) timer.lock = await navigator.wakeLock?.request('screen');
    if (!on && timer?.lock) { timer.lock.release(); timer.lock = null; }
  } catch { /* not supported or refused: the clock-based timer still catches up */ }
}
// keepSound: let the track play out its chime (the timer just finished).
function stopTimer(keepSound) { if (!timer) return; clearInterval(timer.id); keepAwake(false); if (!keepSound) clearTrack(); timer = null; drawBar(); }

// The timer for the exercise open in the sheet (replaces another exercise's timer).
function newTimer() {
  if (timer && timer.key === exId()) return timer;
  stopTimer();
  const { si, di, bi, ei } = ctx.ex, e = get(ctx.pid).weeks[ctx.v][di].blocks[bi].ex[ei], full = secs(e.target);
  return timer = { key: exId(), c: { pid: ctx.pid, wk: ctx.wk, v: ctx.v, ex: { si, di, bi, ei } }, name: e.name, full, left: full, perSide: /per side/i.test(e.target), side: 1, id: null, started: false };
}

function drawBar() {
  const on = !!timer?.started;
  tbar.hidden = !on; document.body.classList.toggle('tbar-on', on);
  if (!on) { tbar.innerHTML = ''; return; }
  tbar.innerHTML = `<input type="range" class="scrub" id="tscrub" min="0" max="${timer.full}" step="1" aria-label="Timer position">
    <div class="tb-row"><button class="tb-open" data-act="topen" aria-label="Open ${esc(timer.name)}"><span class="tb-time" id="tclock"></span><span class="tb-name">${esc(timer.name)}${timer.perSide ? `<small id="tside">Side ${timer.side} of 2</small>` : ''}</span></button>
    <button class="tb-btn" data-act="timer" aria-label="${timer.id ? 'Pause' : 'Start'} timer">${ic(timer.id ? 'pause' : 'play', 26)}</button>
    <button class="tb-btn" data-act="tclose" aria-label="Stop timer">${ic('x', 18)}</button></div>`;
  showTime();
}
// Updates the clock and slider in the bar, and in the sheet when it shows the timer's exercise.
function showTime() {
  if (!timer) return;
  const left = timeLeft(), done = timer.full - left, pairs = [['tclock', 'tscrub']];
  if (sheetOwns()) pairs.push(['clock', 'scrub']);
  for (const [c, r] of pairs.map((ids) => ids.map((id) => document.getElementById(id)))) {
    if (c) c.textContent = fmt(left);
    if (r && r !== scrubbing) { r.value = done; r.style.setProperty('--p', `${(done / timer.full) * 100}%`); r.setAttribute('aria-valuetext', `${fmt(left)} left`); }
  }
}
// Slider: shows time gone by; drag it back or forward to change the time left, running or paused.
function scrubTo(el) {
  if (el.id === 'scrub') newTimer();
  if (!timer) return;
  const left = timer.full - +el.value;
  timer.left = left;
  if (timer.id) timer.end = Date.now() + left * 1000;
  el.style.setProperty('--p', `${(+el.value / timer.full) * 100}%`);
  syncTrack(); showTime();
}
addEventListener('pointerdown', (e) => { if (e.target.classList?.contains('scrub')) scrubbing = e.target; });
addEventListener('pointerup', () => { scrubbing = null; });
addEventListener('pointercancel', () => { scrubbing = null; });

function toggleTimer(el) {
  if (sheet.contains(el)) newTimer();
  if (!timer) return;
  if (timer.id) {
    timer.left = timeLeft(); clearInterval(timer.id); timer.id = null; keepAwake(false); track.pause();
  } else {
    timer.started = true; timer.end = Date.now() + timer.left * 1000; keepAwake(true);
    timer.id = setInterval(tick, 250);
    playTrack();
  }
  drawBar();
  const b = sheetOwns() && sheet.querySelector('[data-act=timer]');
  if (b) { b.innerHTML = ic(timer.id ? 'pause' : 'play', 28); b.ariaLabel = `${timer.id ? 'Pause' : 'Start'} timer`; }
}
// Runs fn as if the timer's exercise were the one open, so its set gets ticked even after you moved on.
function inCtx(c, fn) { const keep = ctx; ctx = { pid: c.pid, wk: c.wk, v: c.v, ex: { ...c.ex } }; try { fn(); } finally { ctx = keep; } }
function tick() {
  if (!timer?.id) return;
  showTime();
  if (timeLeft() > 0) return;
  if (timer.perSide && timer.side === 1) { // first side done: switch and keep going
    navigator.vibrate?.(200);
    timer.side = 2; timer.end = Date.now() + timer.full * 1000; showTime();
    const ts = document.getElementById('tside'), ss = sheetOwns() && document.getElementById('side');
    if (ts) ts.textContent = 'Side 2 of 2';
    if (ss) ss.textContent = 'Side 2 of 2 · switch sides';
    return;
  }
  navigator.vibrate?.([200, 100, 200]);
  const t = timer, here = sheetOwns();
  stopTimer(true);
  if (track.paused) clearTrack(); // no sound playing to finish
  try {
    inCtx(t.c, () => {
      const { si, di, bi, ei } = ctx.ex, log = exLog(si, di, bi, ei), next = log.sets.find((s) => !s.ok);
      if (next) { next.ok = true; log.date = S.last = today(); syncBlock(); save(); }
    });
  } catch { /* the program was deleted meanwhile */ }
  toast(`Time's up · ${t.name}`);
  if (here) openEx(t.c.ex.si, t.c.ex.di, t.c.ex.bi, t.c.ex.ei);
  else if (sheet.hidden) rerender();
}
// Coming back to the app: catch up at once instead of waiting for the next tick.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !timer?.id) return;
  if (timer.lock?.released) { timer.lock = null; keepAwake(true); } // the browser drops the lock when the app is hidden
  tick();
});

// ---------- edit forms ----------
function exForm(di, bi, ei) {
  const b = bi === undefined ? null : get(ctx.pid).weeks[ctx.v][di].blocks[bi], e = b ? b.ex[ei] : { name: '', target: '' };
  const canSuperset = !b && get(ctx.pid).weeks[ctx.v][di].blocks.length;
  openSheet(`<h2 id="sheet-h" tabindex="-1">${b ? 'Edit exercise' : 'Add exercise'}</h2>
    <form class="form" data-d="${di}" data-b="${bi ?? ''}" data-e="${ei ?? ''}">
      <label>Name<input name="name" required value="${esc(e.name)}" placeholder="e.g. Tibialis Raise"></label>
      <label>Target<input name="target" required value="${esc(e.target)}" placeholder="e.g. 20 Reps, 30 Secs Per Side"></label>
      <label>Sets<input name="sets" required value="${esc(b ? b.sets : '2')}" placeholder="e.g. 3 or 1-2"></label>
      ${canSuperset ? '<label class="check"><input type="checkbox" name="ss"> Superset with the exercise above</label>' : ''}
      <p class="muted">Put "Secs" or "Min" in the target (and no "Reps") to get a timer.</p>
      <button class="btn primary">Save</button>
    </form>`);
}

function saveExForm(f) {
  const weeks = editableWeeks(get(ctx.pid)), day = weeks[ctx.v][f.dataset.d], val = (n) => f.elements[n].value.trim();
  const e = { name: val('name'), target: val('target') };
  if (f.dataset.b !== '') {
    const b = day.blocks[f.dataset.b];
    b.ex[f.dataset.e] = e; b.sets = val('sets');
  } else if (f.elements.ss?.checked) {
    day.blocks.at(-1).ex.push(e);
  } else {
    day.blocks.push({ sets: val('sets'), ex: [e] });
  }
  save(); closeSheet();
}

// Remove from Up next. Week progress is kept, so Start (or Undo) picks up where you left off.
const toastEl = document.getElementById('toast');
let toastTimer, undoFn = null;
function toast(msg, undo) {
  undoFn = undo || null;
  toastEl.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button data-act="undo">Undo</button>' : ''}`;
  toastEl.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastEl.hidden = true; }, 5000);
}
function unpin(id) {
  (S.paused ||= {})[id] = S.act[id]; delete S.act[id];
  toast(`Removed ${get(id).name}`, () => { S.act[id] = S.paused[id]; delete S.paused[id]; });
}

// Small form in the bottom sheet, used instead of the browser's prompt().
let formSave = null;
function formSheet(title, fields, onSave) {
  openSheet(`<h2 id="sheet-h" tabindex="-1">${esc(title)}</h2><form class="form" data-kind="custom">${fields}<button class="btn primary">Save</button></form>`);
  formSave = onSave;
}

// Small confirm pop-up (styled like the app instead of the browser's own dialog).
const modal = document.getElementById('modal');
function ask({ title, body, ok, danger, cancel = 'Cancel' }) {
  return new Promise((resolve) => {
    const last = document.activeElement;
    modal.innerHTML = `<div class="backdrop" data-r="0"></div>
      <div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" aria-describedby="dlg-b">
        <h2 id="dlg-t">${esc(title)}</h2><p id="dlg-b">${esc(body)}</p>
        <div class="dlg-btns"><button class="btn" data-r="0">${esc(cancel)}</button><button class="btn ${danger ? 'warn' : 'primary'}" data-r="1">${esc(ok)}</button></div>
      </div>`;
    modal.hidden = false;
    modal.querySelector('[data-r="0"].btn').focus();
    const done = (v) => { modal.hidden = true; modal.innerHTML = ''; modal.onclick = modal.onkeydown = null; last?.focus?.(); resolve(v); };
    modal.onclick = (e) => { const b = e.target.closest('[data-r]'); if (b) done(b.dataset.r === '1'); };
    modal.onkeydown = (e) => { if (e.key === 'Escape') done(false); };
  });
}
async function askUnpin(p) {
  const w = weekNo(p.id);
  if (!await ask({ title: `Remove ${p.name}?`, body: `It will leave Up next and stop tracking weeks. You're on week ${w}: your progress and logged sets are kept, and tapping Start on this program later picks up at week ${w}.`, ok: 'Remove', danger: true })) return;
  unpin(p.id); save(); rerender();
}

// ---------- events ----------
const actions = {
  search: () => { searching = !searching; query = ''; render(); },
  newprog: () => formSheet('New program', '<label>Name<input name="v" required maxlength="60" placeholder="e.g. Morning mobility"></label>', (f) => {
    const id = 'my-' + Date.now();
    S.mine.push({ id, name: f.elements.v.value.trim(), group: null, category: 'My Programs', color: '#6d5df5', desc: '', weeks: { A: [] } });
    save(); closeSheet(); editNext = true; location.hash = `#/p/${id}`;
  }),
  start: () => {
    const p = get(ctx.pid);
    if (S.act[p.id]) {
      return askUnpin(p);
    } else {
      S.act[p.id] = (S.paused ||= {})[p.id] || { start: mondayOf(new Date()).toISOString(), shift: 0 };
      delete S.paused[p.id];
    }
    save(); render();
  },
  unpin: (el) => askUnpin(get(el.dataset.id)),
  undo: () => { toastEl.hidden = true; undoFn?.(); undoFn = null; save(); rerender(); },
  // Tapping a week circle cycles auto -> done -> missed; a toast says what changed and offers Undo.
  wk: (el) => {
    const n = el.dataset.n, k = `${ctx.pid}|${n}`, order = [undefined, 'done', 'miss'], before = S.marks[k];
    S.marks[k] = order[(order.indexOf(before) + 1) % 3];
    if (!S.marks[k]) delete S.marks[k];
    save(); rerender();
    toast(`Week ${n}: ${S.marks[k] === 'done' ? 'marked done' : S.marks[k] === 'miss' ? 'marked missed' : 'back to automatic'}`, () => { if (before) S.marks[k] = before; else delete S.marks[k]; });
  },
  setweek: () => formSheet('Which week are you on?', `<label>Week<input name="v" type="number" inputmode="numeric" min="1" max="520" required value="${weekNo(ctx.pid)}"></label>`, (f) => {
    const n = parseInt(f.elements.v.value), cur = weekNo(ctx.pid);
    if (n > 0) S.act[ctx.pid].shift += n - cur;
    save(); closeSheet();
  }),
  tick: (el) => {
    const si = +el.dataset.s, di = +el.dataset.d, bi = +el.dataset.b;
    setBlock(si, di, bi, !S.done[bkey(ctx.pid, ctx.wk, ctx.v, si, bi)]); save(); rerender();
  },
  open: (el) => !editing && openEx(+el.dataset.s, +el.dataset.d, +el.dataset.b, +el.dataset.e),
  edit: () => { editing = !editing; rerender(); },
  addex: (el) => exForm(+el.dataset.d),
  editex: (el) => exForm(+el.dataset.d, +el.dataset.b, +el.dataset.e),
  delex: (el) => {
    const day = editableWeeks(get(ctx.pid))[ctx.v][el.dataset.d], b = day.blocks[el.dataset.b];
    const name = b.ex[el.dataset.e].name;
    ask({ title: `Remove ${name}?`, body: 'It comes out of this program for every week. Sets you already logged stay in History.', ok: 'Remove', danger: true }).then((yes) => {
      if (!yes) return;
      b.ex.splice(el.dataset.e, 1);
      if (!b.ex.length) day.blocks.splice(el.dataset.b, 1);
      save(); rerender();
    });
  },
  addday: () => formSheet('Add day', `<label>Name<input name="v" required maxlength="60" value="Workout"></label>
      <fieldset class="wdays"><legend>Weekdays <span class="muted">(optional: one numbered day per weekday)</span></legend>
      ${DAYS.slice(1).concat('Sun').map((d) => `<label><input type="checkbox" name="wd" value="${d}"><span>${d}</span></label>`).join('')}</fieldset>`, (f) => {
    const wd = [...f.querySelectorAll('[name=wd]:checked')].map((x) => x.value), name = f.elements.v.value.trim().replace(WD_RE, '');
    (editableWeeks(get(ctx.pid))[ctx.v] ||= []).push({ title: wd.length ? `${name}: ${wd.join(', ')}` : name, wd, blocks: [] });
    save(); closeSheet();
  }),
  delday: async (el) => {
    const days = editableWeeks(get(ctx.pid))[ctx.v];
    if (await ask({ title: `Delete ${plainTitle(days[el.dataset.d].title)}?`, body: 'The day and its exercises come out of this program. Sets you already logged stay in History.', ok: 'Delete', danger: true })) { days.splice(el.dataset.d, 1); save(); rerender(); }
  },
  delprog: async () => {
    if (!await ask({ title: `Delete ${get(ctx.pid).name}?`, body: 'The program is removed from this phone. Sets you already logged stay in History.', ok: 'Delete', danger: true })) return;
    S.mine = S.mine.filter((p) => p.id !== ctx.pid);
    delete S.act[ctx.pid];
    save(); location.hash = '#/';
  },
  resetprog: async () => { if (await ask({ title: 'Reset to original?', body: 'All your edits to this program are undone. Logged sets stay in History.', ok: 'Reset', danger: true })) { delete S.custom[ctx.pid]; save(); rerender(); } },
  close: closeSheet,
  finish: finishDay,
  allok: () => {
    const { si, di, bi, ei } = ctx.ex, log = exLog(si, di, bi, ei);
    log.sets.forEach((s) => { s.ok = true; }); log.date = S.last = today(); syncBlock(); save(); openEx(si, di, bi, ei);
  },
  donenext: (el) => {
    const { si, di, bi, ei } = ctx.ex, log = exLog(si, di, bi, ei);
    log.sets.forEach((s) => { s.ok = true; }); log.date = S.last = today(); syncBlock(); save();
    actions.next(el);
  },
  addlb: () => { const { si, di, bi, ei } = ctx.ex; S.wt[get(ctx.pid).weeks[ctx.v][di].blocks[bi].ex[ei].name] = true; save(); openEx(si, di, bi, ei); },
  next: (el) => { if (timer && !timer.started) stopTimer(); openEx(ctx.ex.si, ctx.ex.di, +el.dataset.b, +el.dataset.e); sheet.querySelector('.panel').scrollTop = 0; },
  bar: (el) => { document.getElementById('readout').textContent = el.dataset.txt; },
  sample: () => { showSample = !showSample; render(); },
  catpick: (el) => { S.cat = el.dataset.c; save(); render(); },
  timer: toggleTimer,
  tclose: () => stopTimer(),
  topen: () => {
    const { pid, ex } = timer.c, [, route, id] = location.hash.split('/');
    if (!get(pid)) return stopTimer();
    if (route !== 'p' || id !== pid) { location.hash = `#/p/${pid}`; render(); }
    openEx(ex.si, ex.di, ex.bi, ex.ei);
  },
  treset: () => { if (timer && !timer.id && timer.key === exId()) { stopTimer(); const { si, di, bi, ei } = ctx.ex; openEx(si, di, bi, ei); } },
  setok: (el) => {
    const { si, di, bi, ei } = ctx.ex, log = exLog(si, di, bi, ei), s = log.sets[el.dataset.i];
    s.ok = !s.ok; log.date = today(); if (s.ok) S.last = today(); syncBlock(); save();
    el.classList.toggle('on', s.ok); el.ariaPressed = s.ok; el.parentElement.classList.toggle('ok', s.ok);
  },
  addset: () => {
    const { si, di, bi, ei } = ctx.ex, log = exLog(si, di, bi, ei);
    log.sets.push({ ...log.sets.at(-1), ok: false }); syncBlock(); save(); openEx(si, di, bi, ei);
  },
  unit: (el) => { S.unit = el.dataset.u; save(); render(); },
  // iPhone: opens the share sheet (Save to Files, AirDrop, email...). Elsewhere: downloads the file.
  export: async () => {
    const name = `workout-backup-${today()}.json`, file = new File([JSON.stringify(S)], name, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Workout backup' }); } catch { return; } // cancelled
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(file); a.download = name; a.click();
    }
    S.lastExport = today(); delete S.snooze; save(); rerender();
  },
  snooze: () => { const d = new Date(); d.setDate(d.getDate() + 2); S.snooze = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; save(); rerender(); },
  every: (el) => { S.backupEvery = +el.dataset.d; save(); rerender(); },
  wipe: async () => { if (await ask({ title: 'Erase all data?', body: 'All program edits, logged sets and progress on this phone are deleted. Export a backup first if you might want them back.', ok: 'Erase everything', danger: true })) { localStorage.removeItem('wt'); location.reload(); } },
};

for (const root of [app, sheet, toastEl, tbar]) {
  root.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el || el.tagName === 'SELECT' || el.type === 'file') return;
    ev.preventDefault();
    actions[el.dataset.act]?.(el);
  });
}
// Remember which day dropdowns are open across re-renders.
app.addEventListener('toggle', (ev) => { if (ev.target.dataset?.k) openState[ev.target.dataset.k] = ev.target.open; }, true);
app.addEventListener('change', async (ev) => {
  const el = ev.target;
  if (el.dataset.act === 'cat') { S.cat = el.value; save(); render(); }
  if (el.dataset.act === 'import' && el.files[0]) {
    const file = el.files[0];
    el.value = ''; // so picking the same file again still fires
    let data;
    try { data = JSON.parse(await file.text()); } catch { data = null; }
    const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
    if (!isObj(data) || !isObj(data.act) || !isObj(data.logs)) { toast(`${file.name} isn't a workout backup. Pick a file made with Export backup.`); return; }
    const sets = Object.values(data.logs).filter((l) => l?.sets?.some?.((s) => s.ok)).length;
    if (!await ask({ title: 'Replace all data on this phone?', body: `The backup${data.lastExport ? ` from ${data.lastExport}` : ''} has ${sets} logged exercise${sets === 1 ? '' : 's'}. Everything currently on this phone is replaced. Export a backup first if you want to keep it.`, ok: 'Replace', danger: true })) return;
    localStorage.setItem('wt', JSON.stringify(data)); location.reload();
  }
});
app.addEventListener('input', (ev) => { if (ev.target.id === 'q') { query = ev.target.value; render(); } });
sheet.addEventListener('input', (ev) => {
  const el = ev.target;
  if (!ctx?.ex || el.closest('form')) return; // edit forms save on submit
  if (el.id === 'scrub') return scrubTo(el);
  const { si, di, bi, ei } = ctx.ex, log = exLog(si, di, bi, ei);
  if (el.id === 'note') log.note = el.value;
  else if (el.dataset.f) log.sets[el.dataset.i][el.dataset.f] = el.value;
  save();
});
tbar.addEventListener('input', (ev) => { if (ev.target.id === 'tscrub') scrubTo(ev.target); });
sheet.addEventListener('submit', (ev) => { ev.preventDefault(); if (formSave) formSave(ev.target); else saveExForm(ev.target); });

save();
render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // A new version took over: reload once so it shows right away instead of on the next launch.
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
}
// Keyboard: Enter/Space opens exercise rows (role="button").
app.addEventListener('keydown', (ev) => {
  if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('.ex[data-act]')) { ev.preventDefault(); ev.target.click(); }
});
// Chart: hovering a column with a mouse shows its value too (tap/focus already do); leaving the chart resets it.
app.addEventListener('pointerover', (ev) => { const c = ev.target.closest('.col'); if (c && ev.pointerType === 'mouse') actions.bar(c); });
app.addEventListener('pointerout', (ev) => {
  if (ev.pointerType !== 'mouse' || !ev.target.closest('.plot') || ev.relatedTarget?.closest?.('.plot')) return;
  const r = document.getElementById('readout'); if (r) r.textContent = r.dataset.def;
});
