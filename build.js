// Run `node build.js` after changing data.js. It writes the pages search engines read:
// papers/*.html, sitemap.xml, 404.html and the starting list inside index.html.
const fs = require('fs'), path = require('path');
const SITE = 'https://limitlessneverdies.github.io/kmc-papers/';
const ME = { name: 'Bishowdeep Bhusal', url: 'https://bishowdeepbhusal.com.np/' };
const at = f => path.join(__dirname, f);
const SUBJECTS = ['Physics', 'Chemistry', 'Mathematics', 'Computer Science', 'English', 'Nepali', 'Social Studies', 'Mixed'];

const w = {}; new Function('window', fs.readFileSync(at('data.js'), 'utf8'))(w);
const K = w.KMC, { items, terms } = K;
const term = id => terms.find(t => t.id === id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[^\x00-\x7f]/g, c => `&#${c.codePointAt(0)};`);
const json = o => JSON.stringify(o).replace(/</g, '\\u003c').replace(/[^\x00-\x7f]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
const plural = (n, x) => `${n} ${x}${n === 1 ? '' : 's'}`;
const size = i => i.pdfKB >= 1000 ? (i.pdfKB / 1024).toFixed(1) + ' MB' : i.pdfKB + ' KB';
const bySubject = (a, b) => SUBJECTS.indexOf(a.subject) - SUBJECTS.indexOf(b.subject);
const sorted = terms.flatMap(t => items.filter(i => i.term === t.id).sort(bySubject));
const slugify = s => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Same naming as app.js
const rest = i => i.title.split(' \u00b7 ').map((p, n) => n ? p : p.replace(i.subject, '').replace(/^Computer$/, '').trim()).filter(Boolean).join(', ');
const full = i => {
  const r = rest(i);
  if (i.subject === 'Mixed') return r;
  if (i.term === 'pre-term-2082') return 'Pre-Term 2082, ' + r;
  if (i.term === 'past-years' && r === '2082') return 'First Term 2082, past years copy';
  if (i.term === 'past-years') return /^\d/.test(r) ? 'First Term ' + r : 'First Term, ' + r;
  return r;
};
const name = i => i.subject === 'Mixed' ? full(i) : `${i.subject}, ${full(i)}`;
const plain = i => name(i).replace(/, /g, ' ');

items.forEach(i => { i.slug = 'kmc-class-11-' + slugify(name(i)); });
if (new Set(items.map(i => i.slug)).size !== items.length) throw Error('two papers share a web address');
fs.writeFileSync(at('data.js'), 'window.KMC=' + JSON.stringify(K) + ';\n');

const DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 20h14"/></svg>';
const FOOT = up => `<footer>Made by <a href="${ME.url}" rel="author">${ME.name}</a>. Free to read, download and share. <a href="${up}papers/index.html">Full list of papers</a>. Papers belong to KMC and their setters.</footer>`;
const row = (i, base) => `<li><a class="row" href="${base}${i.slug}.html"><b>${esc(i.subject)}</b><span class="d">${esc(full(i))}${i.note ? `<small>${esc(i.note)}</small>` : ''}</span><span class="n">${plural(i.pages.length, 'page')}</span></a><a class="dl" href="${base ? '' : '../'}dl/${i.id}.pdf" aria-label="Download ${esc(name(i))}, PDF, ${size(i)}">${size(i)}${DOWN}</a></li>`;
const person = { '@type': 'Person', name: ME.name, url: ME.url };
const crumbs = list => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([n, u], k) => ({ '@type': 'ListItem', position: k + 1, name: n, item: SITE + u })) });

function page({ file, title, desc, body, ld }) {
  const url = SITE + 'papers/' + (file === 'index.html' ? '' : file);
  fs.writeFileSync(at('papers/' + file), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="${ME.name}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="KMC Paper Archive">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}share.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="../icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400..700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../style.css">
<script>try{var t=localStorage.getItem('kmc-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': ld })}</script>
</head>
<body data-view="paper">
<header class="top"><a href="../" class="mark">KMC <span>Paper Archive</span></a></header>
<main id="paper">${body}</main>
</body>
</html>
`);
  return url;
}

fs.mkdirSync(at('papers'), { recursive: true });
const urls = [SITE];

const subjects = SUBJECTS.filter(s => items.some(i => i.subject === s));
const subjectFile = s => `kmc-class-11-${s === 'Mixed' ? 'syllabus-and-collections' : slugify(s) + '-question-papers'}.html`;
const subjectTitle = s => s === 'Mixed' ? 'Syllabus and collections' : s;
const groups = list => terms.map(t => { const l = list.filter(i => i.term === t.id).sort(bySubject); return l.length ? `<section><h2>${esc(t.name)}</h2><ul class="rows">${l.map(i => row(i, '')).join('')}</ul></section>` : ''; }).join('');

urls.push(page({
  file: 'index.html', title: 'All KMC Class 11 Science question papers',
  desc: `The full list of ${items.length} KMC (Kathmandu Model Secondary School) Class 11 Science question papers, by exam, with free PDF downloads.`,
  body: `<div class="plain"><h1>All KMC Class 11 Science question papers</h1><p class="note">By subject: ${subjects.map(s => `<a href="${subjectFile(s)}">${subjectTitle(s)}</a>`).join(', ')}.</p>${groups(items)}${FOOT('../')}</div>`,
  ld: [crumbs([['KMC Paper Archive', ''], ['All papers', 'papers/']])]
}));

for (const s of subjects) {
  const l = items.filter(i => i.subject === s), f = subjectFile(s), t = s === 'Mixed' ? 'KMC Class 11 syllabus and question collections' : `KMC Class 11 ${s} question papers`;
  urls.push(page({
    file: f, title: t,
    desc: `${plural(l.length, s === 'Mixed' ? 'collection' : s + ' paper')} from KMC (Kathmandu Model Secondary School), Class XI Science: ${terms.filter(x => l.some(i => i.term === x.id)).map(x => x.name).join(', ')}. Read online or download the PDF.`,
    body: `<div class="plain"><a class="back" href="index.html">All papers</a><h1>${esc(t)}</h1>${groups(l)}${FOOT('../')}</div>`,
    ld: [crumbs([['KMC Paper Archive', ''], ['All papers', 'papers/'], [subjectTitle(s), 'papers/' + f]])]
  }));
}

for (const i of items) {
  const f = i.slug + '.html', n = i.pages.length, mixed = i.subject === 'Mixed';
  const sib = items.filter(x => x.term === i.term).sort(bySubject), k = sib.indexOf(i), prev = sib[k - 1], next = sib[k + 1];
  const more = mixed ? [] : items.filter(x => x !== i && x.subject === i.subject);
  const head = mixed ? full(i) : i.subject;
  urls.push(page({
    file: f, title: `KMC Class 11 ${plain(i)}${mixed || /pack|test|question|list/i.test(full(i)) ? '' : ' question paper'}`,
    desc: `KMC (Kathmandu Model Secondary School) Class XI Science: ${name(i)}. ${i.note ? i.note + '. ' : ''}${plural(n, 'page')}, read online or download the PDF (${size(i)}) free.`,
    ld: [crumbs([['KMC Paper Archive', ''], [subjectTitle(i.subject), 'papers/' + subjectFile(i.subject)], [full(i), 'papers/' + f]]), {
      '@type': 'LearningResource', name: `KMC Class 11 ${plain(i)}`, url: SITE + 'papers/' + f, learningResourceType: i.id === 'r-syllabus' ? 'Syllabus' : 'Question paper',
      educationalLevel: 'Grade 11', ...(mixed ? {} : { about: i.subject }), isAccessibleForFree: true, image: `${SITE}p/${i.id}/001.webp`,
      encoding: { '@type': 'MediaObject', encodingFormat: 'application/pdf', contentUrl: `${SITE}dl/${i.id}.pdf` },
      isPartOf: { '@type': 'WebSite', name: 'KMC Paper Archive', url: SITE, creator: person }
    }],
    body: `<div class="reader"><div class="info">
<a class="back" href="${subjectFile(i.subject)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>${subjectTitle(i.subject)}${mixed ? '' : ' papers'}</a>
<h1${head.length > 18 ? ' class="long"' : ''}>${esc(head)}${mixed ? '' : ` <span class="what">${esc(full(i))}</span>`}</h1>
<p class="note">KMC Class 11 Science${i.note ? '. ' + esc(i.note) : ''}</p>
<div class="acts"><a class="btn main" href="../dl/${i.id}.pdf" download="KMC ${esc(name(i).replace(/[\\/:*?"<>|]/g, '-'))}.pdf">${DOWN}Download PDF <span>${size(i)}</span></a><a class="btn" id="share" href="../#/p/${i.id}">Open in reader</a></div>
${n > 1 ? `<nav class="jump" aria-label="Pages"><p>${n} pages</p><div>${i.pages.map((_, m) => `<a href="#page-${m + 1}" aria-label="Page ${m + 1}">${m + 1}</a>`).join('')}</div></nav>` : ''}
</div><div><div class="desk">${i.pages.map(([a, b], m) => `<a id="page-${m + 1}" class="pg${b > a ? ' tall' : ''}${a < 700 ? ' small' : ''}" href="../#/p/${i.id}${m ? '/' + (m + 1) : ''}"><img${m ? ' loading="lazy"' : ''} src="../p/${i.id}/${String(m + 1).padStart(3, '0')}.webp" width="${a}" height="${b}" alt="KMC Class 11 ${esc(plain(i))}, page ${m + 1}"></a>`).join('')}</div>
<div class="after"><nav class="sib" aria-label="Nearby papers">${prev ? `<a href="${prev.slug}.html"><small>Previous paper</small><b>${esc(name(prev))}</b></a>` : ''}${next ? `<a href="${next.slug}.html"><small>Next paper</small><b>${esc(name(next))}</b></a>` : ''}</nav>
${more.length ? `<section><h2>More ${esc(i.subject)}</h2><ul class="rows">${more.map(x => row(x, '')).join('')}</ul></section>` : ''}${FOOT('../')}</div></div></div>`
  }));
}

fs.writeFileSync(at('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${u}</loc><lastmod>${K.built}</lastmod></url>`).join('\n')}\n</urlset>\n`);

fs.writeFileSync(at('404.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | KMC Paper Archive</title><link rel="stylesheet" href="/kmc-papers/style.css"></head>
<body data-view="paper"><main class="plain empty"><h1>This page doesn't exist</h1><p class="note">The paper may have moved. Every paper is in the archive.</p><p><a class="btn main" href="/kmc-papers/">Show all papers</a></p></main></body></html>
`);

// Starting content of the home page, replaced by app.js once it runs
let h = fs.readFileSync(at('index.html'), 'utf8');
const list = terms.map(t => `<section><h2>${esc(t.name)}</h2><p>${esc(t.desc)}</p><ul class="rows">${sorted.filter(i => i.term === t.id).map(i => row(i, 'papers/')).join('')}</ul></section>`).join('');
h = h.replace(/<div id="list">[\s\S]*?<!--\/list-->/, () => `<div id="list">${list}</div><!--/list-->`);
h = h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': [
  { '@type': 'WebSite', name: 'KMC Paper Archive', url: SITE, inLanguage: 'en', creator: person },
  { '@type': 'ItemList', name: 'KMC Class 11 Science question papers', numberOfItems: items.length, itemListElement: sorted.map((i, k) => ({ '@type': 'ListItem', position: k + 1, name: name(i), url: `${SITE}papers/${i.slug}.html` })) }] })}</script>`);
fs.writeFileSync(at('index.html'), h);
console.log(urls.length, 'pages in the sitemap');
