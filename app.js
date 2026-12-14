// Keep this file ASCII-only (use \u escapes) so no editor can garble the punctuation.
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const SUBJECTS = ['Physics', 'Chemistry', 'Mathematics', 'Computer Science', 'English', 'Nepali', 'Social Studies', 'Mixed'];
const ALIAS = {
  Mathematics: 'maths', 'Computer Science': 'cs comp', 'Social Studies': 'sst', Mixed: 'all multiple',
  'first-term-2082': '1st', 'third-term': '3rd', 'past-years': 'first 1st term old', 'pre-term-2082': 'preterm', weekly: 'qotw question week', 'exam-pack': 'most powerful'
};
const { items, terms: allTerms } = window.KMC;
const byId = Object.fromEntries(items.map(i => [i.id, i]));
const terms = allTerms.filter(t => items.some(i => i.term === t.id));
const subjects = SUBJECTS.filter(s => items.some(i => i.subject === s));
const term = id => terms.find(t => t.id === id);

/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const src = (i, n) => `p/${i.id}/${String(n).padStart(3, '0')}.webp`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const size = i => i.pdfKB >= 1000 ? (i.pdfKB / 1024).toFixed(1) + ' MB' : i.pdfKB + ' KB';
const bySubject = (a, b) => SUBJECTS.indexOf(a.subject) - SUBJECTS.indexOf(b.subject);
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };

// "Physics \u00b7 Third Term 2081 \u00b7 Set B" -> "Third Term 2081, Set B"
const rest = i => i.title.split(' \u00b7 ')
  .map((p, n) => n ? p : p.replace(i.subject, '').replace(/^Computer$/, '').trim())
  .filter(Boolean).join(', ');
// The same, without what the section heading already says
const detail = i => rest(i).replace(term(i.term).name, '').replace(/^(Third Term|Exam Pack|Pre-Term,)\s*/, '').trim();
// Full description, for use away from its section
const full = i => {
  const r = rest(i);
  if (i.subject === 'Mixed') return r;
  if (i.term === 'pre-term-2082') return 'Pre-Term 2082, ' + r;
  if (i.term === 'past-years' && r === '2082') return 'First Term 2082, past years copy';
  if (i.term === 'past-years') return /^\d/.test(r) ? 'First Term ' + r : 'First Term, ' + r;
  return r;
};
const name = i => i.subject === 'Mixed' ? full(i) : `${i.subject}, ${full(i)}`;
const pdf = i => `href="dl/${i.id}.pdf" download="KMC ${esc(name(i).replace(/[\\/:*?"<>|]/g, '-'))}.pdf"`;
const DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-4.500-4.500L12 15l4.500-4.500M5 20h14"/></svg>';

function row(i, away) {
  const only = !away && f.s;                    // inside one subject, lead with the paper instead
  const t = only ? detail(i) || full(i) : i.subject, d = only ? '' : away ? full(i) : detail(i);
  const mark = away ? '' : GLYPH[i.subject];
  return `<li data-id="${i.id}"><a class="row" href="papers/${i.slug}.html">${mark}<b>${esc(t)}</b><span class="d">${esc(d)}${i.note ? `<small>${esc(i.note)}</small>` : ''}</span><span class="n">${plural(i.pages.length, 'page')}</span></a>` +
    `<a class="dl" ${pdf(i)} aria-label="Download ${esc(name(i))}, PDF, ${size(i)}">${size(i)}${DOWN}</a></li>`;
}

const g = (c, body) => `<svg class="glyph" viewBox="0 0 32 32" aria-hidden="true" style="color:${c}">${body}</svg>`;
const letter = (c, ch) => g(c, `<rect x="2" y="2" width="28" height="28" rx="9" fill="currentColor"/><text x="16" y="22.500" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">${ch}</text>`);
const GLYPH = {
  '': g('#0a8bff', '<rect x="3" y="3" width="11.500" height="11.500" rx="4" fill="currentColor"/><rect x="17.500" y="3" width="11.500" height="11.500" rx="4" fill="currentColor" opacity=".45"/><rect x="3" y="17.500" width="11.500" height="11.500" rx="4" fill="currentColor" opacity=".45"/><rect x="17.500" y="17.500" width="11.500" height="11.500" rx="4" fill="currentColor"/>'),
  Physics: g('#f0443a', '<path d="M4 4h8v12a4 4 0 0 0 8 0V4h8v12a12 12 0 0 1-24 0z" fill="currentColor"/><path d="M4 4h8v6H4zM20 4h8v6h-8z" fill="#c9ced8"/>'),
  Chemistry: g('#8a4be0', '<path d="M11 3h10v8.500l7 12.500a3.500 3.500 0 0 1-3 5H7a3.500 3.500 0 0 1-3-5l7-12.500z" fill="currentColor" opacity=".35"/><path d="M8.500 18h15L28 25a3 3 0 0 1-3 4H7a3 3 0 0 1-3-4z" fill="currentColor"/><rect x="9" y="2" width="14" height="4" rx="2" fill="currentColor"/>'),
  Mathematics: g('#0a8bff', '<rect x="2" y="2" width="28" height="28" rx="9" fill="currentColor"/><path d="M7.500 12h7M11 8.500v7M18 12h6.500M8.500 19.500l5 5M13.500 19.500l-5 5M18 20.500h6.500M18 24h6.500" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>'),
  'Computer Science': g('#3b4252', '<rect x="1" y="4" width="30" height="24" rx="7" fill="currentColor"/><path d="m8 12 4.500 4L8 20M16 21h7" stroke="#5ff0b0" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'),
  English: letter('#f59a0b', 'A'),
  Nepali: letter('#e0265f', '\u0915'),
  'Social Studies': g('#12a37f', '<circle cx="16" cy="16" r="14" fill="currentColor"/><path d="M2 16h28M16 2c-9 8-9 20 0 28M16 2c9 8 9 20 0 28" stroke="#fff" stroke-width="2" fill="none"/>'),
  Mixed: g('#13b3d1', '<rect x="9" y="2" width="20" height="23" rx="5" fill="currentColor" opacity=".4"/><rect x="3" y="7" width="20" height="23" rx="5" fill="currentColor"/><path d="M8 14h10M8 19h10M8 24h6" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>')
};

/* ---------- index ---------- */
const f = { s: '', t: '' };
let query = '';
const listHash = (s, t) => '#/' + [s && 's/' + encodeURIComponent(s), t && 't/' + t].filter(Boolean).join('/');
const hay = new Map(items.map(i => [i, ` ${i.title} ${i.subject} ${i.note} ${i.year} ${term(i.term).name} ${ALIAS[i.subject] || ''} ${ALIAS[i.term] || ''}`.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')]));
const matches = i => query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).every(w => hay.get(i).includes(' ' + w));

$('#sum').textContent = `${items.length} papers from Kathmandu Model Secondary School, Science stream. Read here or download as PDF.`;
$('#exam').innerHTML = '<option value="">All exams</option>' + terms.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('');
$('#subjects').innerHTML = ['', ...subjects].map(s => `<a data-s="${s}">${GLYPH[s]}<b>${s || 'All subjects'}</b><small>${plural(items.filter(i => !s || i.subject === s).length, 'paper')}</small></a>`).join('');

function drawList() {
  const found = items.filter(i => (!f.s || i.subject === f.s) && (!f.t || i.term === f.t) && matches(i));
  $$('#subjects a').forEach(a => {
    a.href = listHash(a.dataset.s, f.t);
    if (a.dataset.s === f.s) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
  document.body.dataset.mode = f.s || f.t || query ? 'results' : 'browse';
  $('#h').textContent = query ? `Results for \u201c${query}\u201d` : f.s || term(f.t)?.name || 'Class XI question papers';
  const chips = $('#subjects'), on = chips.querySelector('[aria-current]');
  if (chips.scrollWidth > chips.clientWidth) chips.scrollLeft = on.offsetLeft - (chips.clientWidth - on.offsetWidth) / 2;
  $('#list').classList.toggle('only', !!f.s);
  $('#exam').value = f.t;
  $('#count').textContent = plural(found.length, 'paper');
  $('#list').innerHTML = terms.map(t => {
    const l = found.filter(i => i.term === t.id).sort(bySubject);
    return l.length ? `<section><h2>${esc(t.name)}</h2>${f.s ? '' : `<p>${esc(t.desc)}</p>`}<ul class="rows">${l.map(i => row(i)).join('')}</ul></section>` : '';
  }).join('') || `<div class="empty"><h2>No papers found</h2><p>${query ? `Nothing here matches \u201c${esc(query)}\u201d.` : `There is no ${esc(f.s)} paper under ${esc(term(f.t)?.name)} yet.`}</p><button id="clear">Show all papers</button></div>`;
  const c = $('#clear');
  if (c) c.onclick = () => { query = $('#q').value = ''; if (location.hash === '#/' || !location.hash) drawList(); else location.hash = '#/'; };
  preview(terms.flatMap(t => found.filter(i => i.term === t.id).sort(bySubject))[0]);
}
$('#exam').onchange = e => { location.hash = listHash(f.s, e.target.value); };

/* preview of the row under the pointer, wide screens only */
const wide = matchMedia('(min-width:1020px)');
let shown = null, wait;
function preview(i) {
  if (!wide.matches) return;
  $$('#list li.on').forEach(l => l.classList.remove('on'));
  if (i) $(`#list li[data-id="${i.id}"]`)?.classList.add('on');
  if (shown === i) return;
  shown = i;
  $('#pvt').textContent = i ? name(i) : '';
  $('#pvi').innerHTML = i ? i.pages.slice(0, 3).map((p, n) => `<img src="${src(i, n + 1)}" width="${p[0]}" height="${p[1]}" alt="">`).join('') : '';
}
const aim = e => { const li = e.target.closest('li[data-id]'); if (!li) return; clearTimeout(wait); wait = setTimeout(() => preview(byId[li.dataset.id]), e.type === 'focusin' ? 0 : 90); };
$('#list').addEventListener('pointerover', aim);
$('#list').addEventListener('focusin', aim);
wide.addEventListener('change', () => { if (!cur) drawList(); });

function drawResume() {
  const r = store.get('kmc-last'), i = r && byId[r.id], a = $('#resume');
  a.hidden = !i;
  if (i) { a.href = `#/p/${i.id}${r.n > 1 ? '/' + r.n : ''}`; a.textContent = `Continue ${name(i)}${r.n > 1 ? `, page ${r.n}` : ''}`; }
}

/* ---------- paper ---------- */
let cur = null, page = 1, io, lastList = '#/';
function drawPaper(i, n) {
  cur = i; page = n;
  const sib = items.filter(x => x.term === i.term).sort(bySubject), k = sib.indexOf(i), prev = sib[k - 1], next = sib[k + 1];
  const more = i.subject === 'Mixed' ? [] : items.filter(x => x !== i && x.subject === i.subject);
  const title = i.subject === 'Mixed' ? full(i) : i.subject, many = i.pages.length > 1;
  $('#paper').innerHTML = `<div class="reader"><div class="info">
    <a class="back" href="${lastList}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>All papers</a>
    <h1${title.length > 18 ? ' class="long"' : ''}>${esc(title)}</h1>
    ${i.subject === 'Mixed' ? '' : `<p class="what">${esc(full(i))}</p>`}
    ${i.note ? `<p class="note">${esc(i.note)}</p>` : ''}
    <div class="acts"><a class="btn main" ${pdf(i)}>${DOWN}Download PDF <span>${size(i)}</span></a><button class="btn" id="share">Copy link</button></div>
    ${many ? `<nav class="jump" aria-label="Pages"><p>${i.pages.length} pages</p><div>${i.pages.map((_, n) => `<a href="#/p/${i.id}/${n + 1}" data-n="${n + 1}" aria-label="Page ${n + 1}">${n + 1}</a>`).join('')}</div></nav>` : ''}
  </div><div><div class="desk">${i.pages.map(([w, h], n) => `<button class="pg${h > w ? ' tall' : ''}${w < 700 ? ' small' : ''}" data-n="${n + 1}" aria-label="Enlarge page ${n + 1}"><img loading="${Math.abs(n + 1 - page) < 2 ? 'eager' : 'lazy'}" src="${src(i, n + 1)}" width="${w}" height="${h}" alt="${esc(name(i))}, page ${n + 1}"></button>`).join('')}</div>
  <div class="after"><nav class="sib" aria-label="Nearby papers">${prev ? `<a href="#/p/${prev.id}"><small>Previous paper</small><b>${esc(name(prev))}</b></a>` : ''}${next ? `<a href="#/p/${next.id}"><small>Next paper</small><b>${esc(name(next))}</b></a>` : ''}</nav>
  ${more.length ? `<section><h2>More ${esc(i.subject)}</h2><ul class="rows">${more.map(x => row(x, true)).join('')}</ul></section>` : ''}<footer>Made by <a href="https://bishowdeepbhusal.com.np/" rel="author">Bishowdeep Bhusal</a>. Papers belong to KMC and their setters.</footer></div></div></div>`;
  $('#share').onclick = async () => {
    const url = new URL(`papers/${i.slug}.html${page > 1 ? '#page-' + page : ''}`, document.baseURI).href;  // a real page, so shared links get a preview
    try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch { toast(url); }
  };
  $$('.jump a').forEach(a => a.onclick = e => { e.preventDefault(); goPage(+a.dataset.n); });
  $$('.pg').forEach(b => b.onclick = () => openZoom(+b.dataset.n));
  io?.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setPage(+e.target.dataset.n); }), { rootMargin: '-35% 0px -64% 0px' });
  if (page > 1) goPage(page); else scrollTo(0, 0);
  $$('.pg').forEach(b => io.observe(b));
  setPage(page);
}
const goPage = n => { $(`.pg[data-n="${n}"]`)?.scrollIntoView(); setPage(n); };
function setPage(n) {
  if (!cur) return;
  page = n;
  $$('.jump a').forEach(a => {
    const on = +a.dataset.n === n;
    if (!on) return a.removeAttribute('aria-current');
    a.setAttribute('aria-current', 'true');
    const box = a.parentNode;
    if (box.scrollWidth > box.clientWidth) box.scrollLeft = a.offsetLeft - box.offsetLeft - box.clientWidth / 2 + 22;
  });
  store.set('kmc-last', { id: cur.id, n });
  const h = `#/p/${cur.id}${n > 1 ? '/' + n : ''}`;
  if (location.hash !== h) try { history.replaceState(history.state, '', h); } catch {}
}

/* ---------- zoom ---------- */
const zoom = $('#zoom'), stage = $('#stage'), sheet = $('#sheet'), zi = $('#zi');
let z = 1, rot = 0, zn = 1;
const STEPS = [1, 1.5, 2, 3, 4.5];
// Size the sheet to the page after rotation, so scrolling always reaches every edge.
function layout(next, cx = stage.clientWidth / 2, cy = stage.clientHeight / 2) {
  const [w, h] = cur.pages[zn - 1], side = rot % 180, rw = side ? h : w, rh = side ? w : h;
  const a = sheet.getBoundingClientRect(), b = stage.getBoundingClientRect();
  const fx = a.width ? (b.left + cx - a.left) / a.width : .5, fy = a.height ? (b.top + cy - a.top) / a.height : .5;
  z = Math.min(6, Math.max(1, next));
  const k = Math.min(stage.offsetWidth / rw, stage.offsetHeight / rh) * z;
  sheet.style.width = rw * k + 'px'; sheet.style.height = rh * k + 'px';
  zi.style.width = w * k + 'px'; zi.style.height = h * k + 'px';
  zi.style.transform = `translate(-50%,-50%) rotate(${rot}deg)`;
  sheet.classList.toggle('in', z > 1);
  stage.style.overflow = z > 1 ? 'auto' : 'hidden';
  stage.scrollLeft = sheet.offsetLeft - stage.offsetLeft + fx * rw * k - cx;
  stage.scrollTop = sheet.offsetTop - stage.offsetTop + fy * rh * k - cy;
  $('#zout').disabled = z <= 1;
}
function showZoom(n) {
  if (n < 1 || n > cur.pages.length) return;
  zn = n; rot = 0;
  zi.src = src(cur, n); zi.alt = `${name(cur)}, page ${n}`;
  $('#zt').textContent = `${n} of ${cur.pages.length}  ${name(cur)}`;
  $('#zp').disabled = n === 1; $('#zn').disabled = n === cur.pages.length;
  layout(1);
}
function openZoom(n) {
  zoom.showModal(); document.documentElement.style.overflow = 'hidden';
  history.pushState({ zoom: 1 }, '');           // so the phone's back button closes the viewer
  showZoom(n); stage.focus();
}
function shutZoom() {
  if (!zoom.open) return;
  zoom.close(); document.documentElement.style.overflow = '';
  if (cur && zn !== page) goPage(zn);
  $(`.pg[data-n="${zn}"]`)?.focus({ preventScroll: true });
}
const closeZoom = () => history.state?.zoom ? history.back() : shutZoom();
const bump = d => layout(d > 0 ? STEPS.find(s => s > z + .01) || 6 : [...STEPS].reverse().find(s => s < z - .01) || 1);
$('#zx').onclick = closeZoom;
$('#zp').onclick = () => showZoom(zn - 1);
$('#zn').onclick = () => showZoom(zn + 1);
$('#zin').onclick = () => bump(1);
$('#zout').onclick = () => bump(-1);
$('#zrot').onclick = () => { rot = (rot + 90) % 360; layout(1); };
zoom.addEventListener('cancel', e => { e.preventDefault(); closeZoom(); });
addEventListener('resize', () => { if (zoom.open) layout(z); });
stage.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); const b = stage.getBoundingClientRect(); layout(z * Math.exp(-e.deltaY / 200), e.clientX - b.left, e.clientY - b.top); }, { passive: false });

// Touch: pinch to zoom, swipe to turn. Mouse: drag to pan. Either: tap to zoom.
let touch = null, drag = null, moved = false;
const gap = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
stage.addEventListener('touchstart', e => {
  const t = e.touches;
  touch = t.length === 2 ? { pinch: gap(t), z } : t.length === 1 ? { x: t[0].clientX, y: t[0].clientY } : null;
  moved = t.length > 1;
}, { passive: true });
stage.addEventListener('touchmove', e => {
  if (!touch?.pinch || e.touches.length !== 2) return;
  e.preventDefault();
  const t = e.touches, b = stage.getBoundingClientRect();
  layout(touch.z * gap(t) / touch.pinch, (t[0].clientX + t[1].clientX) / 2 - b.left, (t[0].clientY + t[1].clientY) / 2 - b.top);
}, { passive: false });
stage.addEventListener('touchend', e => {
  if (touch && !touch.pinch && z === 1) {
    const dx = e.changedTouches[0].clientX - touch.x, dy = e.changedTouches[0].clientY - touch.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { moved = true; showZoom(zn + (dx < 0 ? 1 : -1)); }
  }
  if (!e.touches.length) touch = null;
});
stage.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button) return;
  moved = false; drag = { x: e.clientX, y: e.clientY, l: stage.scrollLeft, t: stage.scrollTop };
});
addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.hypot(dx, dy) > 4) moved = true;
  stage.scrollLeft = drag.l - dx; stage.scrollTop = drag.t - dy;
});
addEventListener('pointerup', () => { drag = null; });
stage.addEventListener('click', e => {
  if (moved) { moved = false; return; }
  if (!sheet.contains(e.target)) return closeZoom();
  const b = stage.getBoundingClientRect();
  layout(z > 1 ? 1 : 2.5, e.clientX - b.left, e.clientY - b.top);
});

/* ---------- search, keys, theme ---------- */
const q = $('#q');
q.addEventListener('input', () => {
  query = q.value.trim();
  if (cur) location.hash = '#/'; else { drawList(); scrollTo(0, 0); }
});
q.addEventListener('keydown', e => {
  if (e.key === 'Escape') { q.value = query = ''; q.blur(); if (!cur) drawList(); e.preventDefault(); }
  if (e.key === 'Enter') { const a = !cur && query && $('#list .row'); if (a) { q.blur(); a.click(); } }
});
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (zoom.open) {
    if (e.key === 'ArrowRight' && z === 1) showZoom(zn + 1);
    else if (e.key === 'ArrowLeft' && z === 1) showZoom(zn - 1);
    else if (e.key === '+' || e.key === '=') bump(1);
    else if (e.key === '-') bump(-1);
    else if (e.key === 'r') $('#zrot').click();
    return;
  }
  if (e.key === '/' && !/INPUT|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); q.select(); }
});
const isDark = () => getComputedStyle(document.documentElement).colorScheme === 'dark';
const tint = () => { $('meta[name=theme-color]').content = isDark() ? '#0f1012' : '#ffffff'; };
$('#theme').onclick = () => { const n = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = n; try { localStorage.setItem('kmc-theme', n); } catch {} tint(); };
tint();
let tt;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); }

/* ---------- routes: #/  #/s/Physics  #/t/third-term  #/s/Physics/t/third-term  #/p/id  #/p/id/3 ---------- */
history.scrollRestoration = 'manual';
const spots = {};                               // where each list was scrolled to
let clicked = false;
addEventListener('scroll', () => { if (!cur) spots[lastList] = scrollY; }, { passive: true });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#/"]'); clicked = !!a && !a.matches('.back'); }, true);
// Rows link to real pages (for search engines and new tabs); a plain click opens the reader here instead.
document.addEventListener('click', e => {
  const a = e.target.closest('li[data-id] > a.row');
  if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault(); clicked = true; location.hash = '#/p/' + a.parentNode.dataset.id;
});

function route() {
  const p = location.hash.slice(2).split('/').map(x => { try { return decodeURIComponent(x); } catch { return x; } });
  const i = p[0] === 'p' && byId[p[1]];
  const n = i ? Math.min(i.pages.length, Math.max(1, parseInt(p[2], 10) || 1)) : 0;
  if (i && cur === i) { if (n !== page) goPage(n); return; }
  shutZoom();
  const fromPaper = !!cur;
  document.body.dataset.view = i ? 'paper' : 'home';
  $('#home').hidden = !!i; $('#paper').hidden = !i;
  if (i) { drawPaper(i, n); document.title = `${name(i)} | KMC Paper Archive`; clicked = false; return; }
  cur = null; io?.disconnect(); $('#paper').innerHTML = '';
  f.s = f.t = '';
  for (let k = 0; k < p.length - 1; k += 2) {
    if (p[k] === 's' && subjects.includes(p[k + 1])) f.s = p[k + 1];
    if (p[k] === 't' && term(p[k + 1])) f.t = p[k + 1];
  }
  const y = spots[listHash(f.s, f.t)] || 0;
  lastList = listHash(f.s, f.t);
  document.title = [[f.s, f.t && term(f.t).name].filter(Boolean).join(', ') || 'KMC Class 11 Science question papers', 'KMC Paper Archive'].join(' | ');
  drawList(); drawResume();
  if (fromPaper) scrollTo(0, clicked ? 0 : y);  // back returns to the same place; filtering stays put
  clicked = false;
}
addEventListener('hashchange', route);
addEventListener('popstate', () => { if (zoom.open && !history.state?.zoom) shutZoom(); });
route();
})();
