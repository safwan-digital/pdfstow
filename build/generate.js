/* PDFStow v4.7.4 page generator.
   Builds the 32 per-tool pages, the 4 trust pages, the trust.html stub,
   sitemap.xml and llms.txt from index.html's own chrome (head / sprite /
   header / toolView / footer) + build/tools-data.js copy.
   Run: node build/generate.js   (idempotent) */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const TOOLS = require('./tools-data.js');
const BASE = 'https://pdfstow.com';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escA = s => esc(s).replace(/"/g, '&quot;');
const ldjson = obj => JSON.stringify(obj).replace(/<\//g, '<\\/');

/* ---- slice index.html into reusable chrome ----
   Anchored on content, NOT line numbers (v4.7.10): the old fixed-line
   slices silently truncated the head mid-comment after v4.7.5 added
   head lines, shipping duplicate <body> tags and visible comment text
   on every generated page. Anchors + hard throws prevent a repeat:
   if index.html's structure changes, generation stops loudly. */
const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').split('\n');
const findA = (pred, what) => { const i = idx.findIndex(pred); if (i < 0) throw new Error('generate: anchor not found: ' + what); return i; };
const headEnd = findA(l => l.trim() === '</head>', 'head end');
const bodyIdx = findA(l => l.startsWith('<body>'), 'body');
const headerStart = findA(l => l.startsWith('<header'), 'header start');
const headerEnd = findA(l => l.trim() === '</header>', 'header end');
const toolViewStart = findA(l => l.includes('id="toolView"'), 'toolView');
const footerStart = findA(l => l.startsWith('<footer>'), 'footer start');
const footerEnd = findA(l => l.trim() === '</footer>', 'footer end');
const headTpl = idx.slice(0, headEnd + 1).join('\n');            // doctype .. </head>
/* Same CSP meta as index.html, reused verbatim on every generated page
   that does not inherit headTpl (trust/blog/comparison/stubs) so the
   policy can never drift between pages. */
const cspMeta = (headTpl.match(/<meta http-equiv="Content-Security-Policy"[^>]*>/) || [])[0];
if (!cspMeta) throw new Error('generate: CSP meta not found in index.html head');
const sprite = idx.slice(bodyIdx + 1, headerStart).join('\n');  // svg sprite block
const header = idx.slice(headerStart, headerEnd + 1).join('\n');
const toolView = idx.slice(toolViewStart, footerStart - 1).join('\n'); // toolView .. </section> (before </main>)
const footer = idx.slice(footerStart, footerEnd + 1).join('\n');
const toast = idx[footerEnd + 1];

function subHead(html, { title, desc, url, bodyAttr, jsonld }) {
  let h = html;
  h = h.replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`);
  h = h.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escA(desc)}">`);
  h = h.replace('<link rel="canonical" href="https://pdfstow.com/">', `<link rel="canonical" href="${url}">`);
  h = h.replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${escA(title)}">`);
  h = h.replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${escA(desc)}">`);
  h = h.replace('<meta property="og:url" content="https://pdfstow.com/">', `<meta property="og:url" content="${url}">`);
  h = h.replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${escA(title)}">`);
  h = h.replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${escA(desc)}">`);
  h = h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  if (jsonld) h = h.replace('<link rel="manifest"', `<script type="application/ld+json">\n${jsonld}\n</script>\n<link rel="manifest"`);
  h = h.replace(/href="\/?styles\.css\?v=\d+"/, 'href="/styles.css?v=93"');
  h = h.replace('href="favicon.ico"', 'href="/favicon.ico"');
  h = h.replace('href="favicon-32.png"', 'href="/favicon-32.png"');
  h = h.replace('href="apple-touch-icon.png"', 'href="/apple-touch-icon.png"');
  h = h.replace('href="icon-192.png"', 'href="/icon-192.png"');
    return h;
}
const subHeader = header
  .replace('src="logo-icon-sm.webp"', 'src="/logo-icon-sm.webp"')
  .replace('<a href="#tools">Tools</a>', '<a href="/#tools">Tools</a>');

/* ---- tool pages ---- */
/* Lucide icon per tool (mirrors app.js TOOLS) for the tool-page H1 chip. */
const ICONS = { 'scan': 'scan', 'merge': 'combine', 'split': 'scissors', 'remove-pages': 'file-x-2', 'extract-pages': 'file-output', 'organize': 'layers', 'rotate': 'rotate-cw', 'crop': 'crop', 'compress': 'minimize-2', 'repair': 'wrench', 'ocr': 'scan-text', 'images-to-pdf': 'images', 'html-to-pdf': 'globe', 'word-to-pdf': 'file-type-2', 'pdf-to-jpg': 'image', 'pdf-to-png': 'image-down', 'pdf-to-text': 'align-left', 'pdf-to-word': 'file-text', 'pdf-to-excel': 'table-2', 'pdf-to-markdown': 'file-code-2', 'pdf-editor': 'pencil', 'edit-pdf': 'pen-line', 'annotate': 'sticky-note', 'page-numbers': 'hash', 'watermark': 'stamp', 'sign-pdf': 'signature', 'redact': 'eye-off', 'protect': 'lock', 'unlock': 'lock-open', 'metadata': 'tags', 'compare': 'git-compare-arrows', 'summarize': 'sparkles', 'form-fill': 'clipboard-list', 'qr-pdf': 'qr-code', 'pdf-to-ppt': 'presentation', 'translate-pdf': 'languages', 'pdf-a': 'archive' };
const bySlug = Object.fromEntries(TOOLS.map(t => [t.slug, t]));
const nameOf = slug => bySlug[slug].h1;
let made = 0;
for (const t of TOOLS) {
  const url = `${BASE}/${t.slug}/`;
  const jsonld = ldjson([
    { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: `${t.h1} — PDFStow`, url, applicationCategory: 'BusinessApplication', operatingSystem: 'Any (web browser)', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: t.desc, publisher: { '@type': 'Organization', name: 'Safwan.Digital', url: 'https://safwan.digital', logo: `${BASE}/icon-512.png` } },
    { '@context': 'https://schema.org', '@type': 'HowTo', name: t.howName, step: t.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, text: s })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' }, { '@type': 'ListItem', position: 2, name: t.h1, item: url }] }
  ]);
  const head = subHead(headTpl, { title: t.title, desc: t.desc, url, bodyAttr: `data-tool="${t.id}"`, jsonld });
  const steps = t.steps.map(s => `      <li>${esc(s)}</li>`).join('\n');
  const know = t.know.map(s => `      <li>${esc(s)}</li>`).join('\n');
  const faqs = t.faqs.map(f => `    <div class="faqitem"><h3>${esc(f.q)}</h3><p>${esc(f.a)}</p></div>`).join('\n');
  const mid = (t.mid || []).map(s => `    <div class="seo-sec">\n    <h2>${esc(s.h)}</h2>\n${s.ps.map(p => `    <p>${esc(p)}</p>`).join('\n')}\n    </div>`).join('\n');
  const rel = t.related.map(s => `<a href="/${s}/">${esc(nameOf(s))}</a>`).join('') + (t.extraLinks||[]).map(r => `<a href="${r[0]}">${esc(r[1])}</a>`).join('');
  const main = `<main class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span class="sep" aria-hidden="true">/</span> <span>${esc(t.h1)}</span></nav>
  <div class="toolpage-head">
    <h1><span class="title-ic"><svg class="ic" width="22" height="22" aria-hidden="true"><use href="#i-${ICONS[t.id] || 'file-text'}"/></svg></span>${esc(t.h1)}</h1>
  </div>
${toolView.replace('<section id="toolView" class="hidden">', '<section id="toolView" class="pagetool">')}
  <section id="homeView" class="hidden" aria-hidden="true">
    <input id="searchInput" type="search" class="hidden" tabindex="-1">
    <p id="searchMeta" class="hidden"></p>
    <div id="tools"></div>
  </section>
  <details class="seo-collapse glass">
    <summary>How it works &amp; questions</summary>
    <div class="seo-inner">
    <p class="answer">${esc(t.answer)}</p>
${mid ? mid + '\n' : ''}    <div class="seo-sec">
    <h2>${esc(t.howName)}</h2>
    <ol>
${steps}
    </ol>
    </div>
    <div class="seo-sec">
    <h2>Good to know</h2>
    <ul>
${know}
    </ul>
    </div>
    <div class="seo-sec">
    <h2>Questions</h2>
${faqs}
    </div>
    </div>
  </details>
  <section class="related">
    <h2>Related tools</h2>
    <div class="relrow">${rel}</div>
  </section>
</main>`;
  const page = [head, `<body data-tool="${t.id}">`, sprite, subHeader, main, footer, toast, '<script src="/app.js?v=91" defer></script><script src="/demo.js?v=5" defer></script>', '</body></html>', ''].join('\n');
  const dir = path.join(ROOT, t.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page);
  made++;
}
console.log('tool pages:', made);

/* ---- trust pages ---- */
const trustStyle = `<style>
.trust{display:block;max-width:820px;margin:0 auto;padding:8px 20px 30px}
.trust section{margin:0 0 26px;padding:26px 28px;border-radius:var(--r-lg)}
.trust h1{margin:0 0 12px;font-size:30px;letter-spacing:-.01em}
.trust h2{margin:0 0 12px;font-size:20px}
.trust p,.trust li{color:var(--muted);line-height:1.7;font-size:16px}
.trust p{margin:0 0 12px}
.trust ul{margin:0 0 12px;padding-left:20px}
.trust li{margin-bottom:8px}
.trust strong{color:var(--ink)}
.trust a{color:var(--accent);font-weight:600}
.backrow{max-width:820px;margin:0 auto;padding:18px 20px 0}
.backlink{display:inline-flex;align-items:center;gap:7px;min-height:44px;color:var(--accent);font-weight:600;text-decoration:none}
.backlink:hover{text-decoration:underline}
</style>`;
function trustHead(title, desc, slug) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${cspMeta}
<title>${esc(title)}</title>
<meta name="description" content="${escA(desc)}">
<link rel="canonical" href="${BASE}/${slug}/">
<meta name="theme-color" content="#1A365D">
<meta property="og:title" content="${escA(title)}">
<meta property="og:description" content="${escA(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${BASE}/${slug}/">
<meta property="og:image" content="${BASE}/og-image.png?v=3">
<meta property="og:image:alt" content="PDFStow — free online PDF tools that keep your files private">
<meta name="twitter:image:alt" content="PDFStow — free online PDF tools that keep your files private">
<script type="application/ld+json">
${ldjson({ '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, url: `${BASE}/${slug}/`, isPartOf: { '@type': 'WebSite', name: 'PDFStow', url: BASE + '/' }, publisher: { '@type': 'Organization', name: 'Safwan.Digital', url: 'https://safwan.digital', logo: `${BASE}/icon-512.png` } })}
</script>
<script>try{if(/^https?:$/.test(location.protocol)&&/\\/index\\.html$/.test(location.pathname)){history.replaceState(null,'',location.pathname.replace(/\\/index\\.html$/,'/')+location.search+location.hash)}}catch(e){}try{localStorage.removeItem('aurelia-palette');var _t=localStorage.getItem('aurelia-theme');if(_t==='dark')document.documentElement.dataset.theme='dark'}catch(e){}</script>
<link rel="stylesheet" href="/styles.css?v=93">
<link rel="manifest" href="/manifest.json">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${trustStyle}
</head>`;
}
/* Trust pages carry the SAME header as the rest of the site (v4.5.2, F11),
   theme toggle included — the logo just links home instead of calling the
   SPA's showHome(), and a small inline script wires the toggle (trust pages
   do not load app.js). */
const trustHeader = subHeader.replace('href="/" onclick="showHome();return false"', 'href="/"');
const trustThemeScript = `<script>
(function(){var b=document.getElementById('themeBtn');if(!b)return;function sync(){var d=document.documentElement.dataset.theme==='dark';b.innerHTML='<svg class="ic" width="16" height="16" aria-hidden="true"><use href="#i-'+(d?'sun':'moon')+'"/></svg> '+(d?'Light':'Dark')}sync();b.addEventListener('click',function(){var h=document.documentElement;var d=h.dataset.theme!=='dark';h.dataset.theme=d?'dark':'light';try{localStorage.setItem('aurelia-theme',d?'dark':'light')}catch(e){}sync()});try{var mq=matchMedia('(prefers-color-scheme: dark)');var fol=function(e){var sv=null;try{sv=localStorage.getItem('aurelia-theme')}catch(err){}if(sv)return;document.documentElement.dataset.theme=e.matches?'dark':'light';sync()};if(mq.addEventListener)mq.addEventListener('change',fol);else if(mq.addListener)mq.addListener(fol)}catch(e){}})();
</script>`;
const SECTIONS = {
  about: `<section class="glass" id="about">
      <h1>About PDFStow</h1>
      <p>PDFStow is a free set of PDF tools — merge, split, compress, convert, edit, sign, protect and more — that runs entirely in your web browser. It is made by <strong>Safwan Digital</strong>.</p>
      <p>There is no account to create and nothing to install. You open a tool, pick your file, and download the result.</p>
      <p>PDFStow is built and run by <a href="https://safwan.digital" target="_blank" rel="noopener">Safwan.Digital</a>.</p>
      <h2>PDFStow, PDF Stow, pdfstow.com — same thing</h2>
      <p>PDFStow is spelled P-D-F-S-T-O-W and lives at <a href="https://pdfstow.com/">pdfstow.com</a>. Some people write it with a space — “PDF Stow” — and search engines sometimes misread the name. Either way, it is this site: free online PDF tools that run in your browser with no upload and no sign-up. Popular starting points are <a href="/compress-pdf/">compress PDF to 200KB</a>, <a href="/merge-pdf/">merge PDF online free</a> and the <a href="/pdf-editor/">PDF editor without uploading</a>. PDFStow also works with Arabic, Urdu and Hindi documents, and OCR covers 17 languages. Comparing options? Read the honest <a href="/pdfstow-vs-ilovepdf/">PDFStow vs iLovePDF</a> comparison.</p>
      <h2>Questions about PDFStow</h2>
      <p><strong>What is PDFStow?</strong> A free set of online PDF tools at pdfstow.com — merge, split, compress, convert, edit, sign and OCR — that never upload your files.</p>
      <p><strong>Is PDFStow free?</strong> Yes. All tools are free, with no account, no trial and no watermark.</p>
      <p><strong>Does PDFStow upload my documents?</strong> No. Everything runs on your own device, in your browser tab.</p>
      <p>Don’t just take our word for the privacy promise: the complete source code is public on <a href="https://github.com/safwan-digital/pdfstow" target="_blank" rel="noopener">GitHub</a>, so anyone can check that files are never uploaded.</p>
    </section>
    <section class="glass" id="how">
      <h2>How PDFStow works</h2>
      <p>1. You pick a tool and choose a file from your device.</p>
      <p>2. The work happens in your browser tab, on your own device.</p>
      <p>3. You download the finished file. Nothing is sent anywhere in between.</p>
    </section>`,
  privacy: `<section class="glass" id="privacy">
      <h1>Privacy</h1>
      <p><strong>Your files are never uploaded.</strong> Every tool runs 100% in your browser, so your documents never leave your device. When you close the tab, nothing remains anywhere.</p>
      <p>So there is nothing to hide — but a web page still loads things, and you deserve the full picture:</p>
      <ul>
        <li><strong>Hosting:</strong> this page is hosted on GitHub Pages. Like any website host, GitHub can see normal visit data (such as your IP address) when your browser loads the page. That is about the page itself — never about your files, which are not sent.</li>
        <li><strong>Code libraries:</strong> PDFStow's tools are built on open-source libraries, loaded from public code servers (unpkg, cdnjs and jsDelivr) — the same way most websites load shared code. Those servers receive a normal file request, never your documents.</li>
        <li><strong>First-use downloads:</strong> a few tools load their library only when you first open them. The first time you use OCR, your browser also downloads the English language data (about 10 MB) from jsDelivr; after that it is cached on your device.</li>
        <li><strong>Analytics:</strong> PDFStow uses Google Analytics and Microsoft Clarity to count visits and see how people use the pages — which tools are popular, and where people click and scroll — so the site can be improved. They never receive your files or anything inside them: your documents still never leave your device. Like the hosting and library servers above, these services receive a normal visit request (such as your IP address and browser type) — about your visit, never about your documents.</li>
        <li><strong>No accounts, no adverts:</strong> PDFStow has no accounts and no advertising. Your light/dark theme choice is stored only on your own device.</li>
        <li><strong>Check it yourself:</strong> the complete source code is public — read it, or watch what your browser sends, at <a href="https://github.com/safwan-digital/pdfstow" target="_blank" rel="noopener">github.com/safwan-digital/pdfstow</a>. Anyone can verify that files are never uploaded.</li>
      </ul>
    </section>`,
  terms: `<section class="glass" id="terms">
      <h1>Terms</h1>
      <ul>
        <li>PDFStow is free to use, for personal and business documents.</li>
        <li>Only use Unlock, Protect and Redact on documents you own or have permission to change.</li>
        <li>Keep your own copies of important files. Because nothing is uploaded, PDFStow cannot recover a file for you.</li>
        <li>The tools are provided “as is”, without warranty. A few conversions are marked Beta on their tool pages — they are text-based, so complex layouts may come out simplified.</li>
      </ul>
    </section>`,
  contact: `<section class="glass" id="contact">
      <h1>Contact</h1>
      <p>Questions, feedback, or a bug to report? Email us at <a href="mailto:info@pdfstow.com">info@pdfstow.com</a>, reach out on Instagram, or open an issue on GitHub — where you can also read every line of code and suggest a tool:</p>
      <p><a href="https://www.instagram.com/safwan.digital" target="_blank" rel="noopener">@safwan.digital on Instagram</a></p>
      <p><a href="https://github.com/safwan-digital/pdfstow" target="_blank" rel="noopener">PDFStow on GitHub</a></p>
      <h2>Send a message</h2>
      <form id="contactForm">
        <p><label>Your name<br><input name="name" type="text" autocomplete="name" style="width:100%;margin-top:6px;padding:10px 12px;border-radius:10px;border:1px solid var(--stroke);background:var(--glass2);color:var(--ink)"></label></p>
        <p><label>Your email<br><input name="email" type="email" required autocomplete="email" style="width:100%;margin-top:6px;padding:10px 12px;border-radius:10px;border:1px solid var(--stroke);background:var(--glass2);color:var(--ink)"></label></p>
        <p><label>Subject<br><input name="subject" type="text" required style="width:100%;margin-top:6px;padding:10px 12px;border-radius:10px;border:1px solid var(--stroke);background:var(--glass2);color:var(--ink)"></label></p>
        <p><label>Message<br><textarea name="message" rows="5" required style="width:100%;margin-top:6px;padding:10px 12px;border-radius:10px;border:1px solid var(--stroke);background:var(--glass2);color:var(--ink)"></textarea></label></p>
        <p><button class="btn primary" type="submit">Send message</button> <button class="btn" type="button" id="copyEmailBtn">Copy our email address</button></p>
        <p id="contactNote">How this works: pressing Send message opens your own email app with your message filled in, addressed to us — you press Send there. Nothing is stored on this site, and no form service is involved.</p>
      </form>
      <script>(function(){var form=document.getElementById('contactForm');var note=document.getElementById('contactNote');var copyBtn=document.getElementById('copyEmailBtn');copyBtn.addEventListener('click',function(){var done=function(){copyBtn.textContent='Copied — info@pdfstow.com';};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText('info@pdfstow.com').then(done,done);}else{done();}});form.addEventListener('submit',function(e){e.preventDefault();var v=function(n){var el=form.elements.namedItem(n);return el?el.value.trim():'';};var subject=v('subject')||'Message from the pdfstow.com contact form';var body='Name: '+(v('name')||'-')+'\\nEmail: '+v('email')+'\\n\\n'+v('message');note.textContent='Your email app should now open with your message ready — press Send there to finish. If nothing opened, use the Copy button and write to info@pdfstow.com.';window.location.href='mailto:info@pdfstow.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);});})();</script>
    </section>`
};
const TRUST_PAGES = [
  { slug: 'about', title: 'About PDFStow — Free PDF Tools That Run in Your Browser', desc: 'PDFStow is a free set of PDF tools that runs entirely in your browser — no uploads, no account. Made by Safwan Digital. Here is how it works.', sections: ['about'] },
  { slug: 'privacy', title: 'PDFStow Privacy — Your Files Never Leave Your Device', desc: 'Your files are never uploaded: every PDFStow tool runs 100% in your browser. What the hosting, library and analytics services can see, in plain words.', sections: ['privacy'] },
  { slug: 'terms', title: 'Terms of Use — PDFStow', desc: 'The simple terms for using PDFStow\u2019s free tools: free for personal and business use, only change documents you own, and keep your own copies.', sections: ['terms'] },
  { slug: 'contact', title: 'Contact — PDFStow', desc: 'Questions, feedback or a bug to report? Email PDFStow at info@pdfstow.com, reach out on Instagram at @safwan.digital, or open an issue on GitHub — the full source code is public.', sections: ['contact'] }
];
for (const p of TRUST_PAGES) {
  const body = p.sections.map(s => SECTIONS[s]).join('\n    ');
  const page = `${trustHead(p.title, p.desc, p.slug)}
<body>
${sprite}
${trustHeader}
<main>
  <div class="backrow"><a class="backlink" href="/"><svg class="ic" width="16" height="16" aria-hidden="true"><use href="#i-arrow-left"/></svg> Back to the tools</a></div>
  <div class="trust">
    ${body}
  </div>
</main>
${footer}
${trustThemeScript}
</body>
</html>
`;
  const dir = path.join(ROOT, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page);
}
console.log('trust pages:', TRUST_PAGES.length);

/* ---- trust.html redirect stub ---- */
fs.writeFileSync(path.join(ROOT, 'trust.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
${cspMeta}
<title>Privacy — PDFStow</title>
<meta name="description" content="This page has moved to the PDFStow Privacy page.">
<link rel="canonical" href="${BASE}/privacy/">
<meta http-equiv="refresh" content="0; url=/privacy/">
<meta name="robots" content="noindex">
</head>
<body>
<p>This page has moved. <a href="/privacy/">Continue to the Privacy page</a> — or see <a href="/about/">About</a>, <a href="/terms/">Terms</a> and <a href="/contact/">Contact</a>.</p>
</body>
</html>
`);
console.log('trust.html stub written');

/* ---- text-to-pdf redirect stub (v4.7.0: the tool became PDF Editor) ---- */
fs.mkdirSync(path.join(ROOT, 'text-to-pdf'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'text-to-pdf', 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
${cspMeta}
<title>PDF Editor — PDFStow</title>
<meta name="description" content="Text to PDF has moved: PDFStow's PDF Editor now covers it — edit a PDF's words, add text, images and a signature in one place.">
<link rel="canonical" href="${BASE}/pdf-editor/">
<meta http-equiv="refresh" content="0; url=/pdf-editor/">
<meta name="robots" content="noindex">
</head>
<body>
<p>Text to PDF has moved. <a href="/pdf-editor/">Continue to the PDF Editor</a> — edit a PDF's words, add text, images and a signature, all in one place.</p>
</body>
</html>
`);
console.log('text-to-pdf stub written');


/* ---- comparison / answer pages (SEO/AEO/GEO, 2026-12-16) ---- */
const compareStyle = `<style>
.cmp table{width:100%;min-width:540px;border-collapse:collapse;margin:0 0 12px;font-size:15px}
.cmp th,.cmp td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--stroke);vertical-align:top;line-height:1.55}
.cmp th{color:var(--ink)}
.cmp td{color:var(--muted)}
.cmp td strong{color:var(--ink)}
.cmp .tblwrap{overflow-x:auto}
</style>`;
function comparePage({ slug, title, desc, h1, answer, sections, faqs, related, disclaimer }) {
  const faqLd = ldjson({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  const head = trustHead(title, desc, slug).replace('</head>', `${compareStyle}\n<script type="application/ld+json">\n${faqLd}\n</script>\n</head>`);
  const secs = sections.map(x => `    <section class="glass">\n      <h2>${esc(x.h)}</h2>\n${x.html}\n    </section>`).join('\n');
  const faqHtml = faqs.map(f => `      <div class="faqitem"><h3>${esc(f.q)}</h3><p>${esc(f.a)}</p></div>`).join('\n');
  const rel = related.map(r => `<a href="/${r[0]}/">${esc(r[1])}</a>`).join('');
  const page = `${head}
<body>
${sprite}
${trustHeader}
<main>
  <div class="backrow"><a class="backlink" href="/"><svg class="ic" width="16" height="16" aria-hidden="true"><use href="#i-arrow-left"/></svg> Back to the tools</a></div>
  <div class="trust cmp">
    <section class="glass">
      <h1>${esc(h1)}</h1>
      <p>${esc(answer)}</p>
    </section>
${secs}
    <section class="glass">
      <h2>Questions</h2>
${faqHtml}
    </section>
${disclaimer ? `    <section class="glass">
      <h2>Trademark disclaimer</h2>
      <p>${esc(disclaimer)}</p>
    </section>
` : ''}    <section class="glass">
      <h2>Try the tools</h2>
      <div class="relrow">${rel}</div>
    </section>
  </div>
</main>
${footer}
${trustThemeScript}
</body>
</html>
`;
  const dir = path.join(ROOT, slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page);
}
const cmpTable = rows => `      <div class="tblwrap"><table>\n${rows.map((r, i) => `        <tr>${r.map(c => i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`).join('')}</tr>`).join('\n')}\n      </table></div>`;
comparePage({
  slug: 'pdfstow-vs-ilovepdf',
  title: 'PDFStow vs iLovePDF — Honest Comparison | PDFStow',
  desc: 'PDFStow vs iLovePDF, compared honestly: uploads vs no uploads, free limits, sign-up and price. PDFStow runs in your browser; iLovePDF processes on its servers.',
  h1: 'PDFStow vs iLovePDF',
  answer: 'The short answer: iLovePDF is the bigger, older service with more tools, and it processes your files on its servers with free-plan limits. PDFStow is smaller and newer, but every tool runs entirely in your browser — your files are never uploaded — with no account and no paid tier. If privacy or free limits matter most, PDFStow fits; if you need a tool PDFStow does not have, iLovePDF may.',
  sections: [
    { h: 'Side by side', html: cmpTable([
      ['', 'PDFStow', 'iLovePDF'],
      ['<strong>Where files are processed</strong>', 'In your browser, on your device. Files are never uploaded.', 'On iLovePDF servers — you upload the file and download the result.'],
      ['<strong>Account</strong>', 'None. No sign-up for any tool.', 'Free use is offered; Premium is an account plan.'],
      ['<strong>Price</strong>', 'Free. All tools, no paid tier, no watermark.', 'Free plan with limited document processing; Premium listed at $5/month billed annually ($60/year) on their pricing page, checked December 2026.'],
      ['<strong>Free limits</strong>', 'No task or file-count limits. Very large files are limited by your device, not by a plan.', 'Free plan limits batch sizes and file sizes per task (for example, fewer files per merge or compress task); Premium removes those limits.'],
      ['<strong>Tools</strong>', 'Tools: merge, split, compress, edit text, OCR, sign, redact and more. Some Office conversions are text-based Beta.', 'A larger catalog of tools overall.'],
      ['<strong>Editing existing text</strong>', 'Yes, free — field by field in the PDF Editor. Edits cover the old words; they do not erase them.', 'Edit PDF is included in the free plan, with free-plan file limits.'],
      ['<strong>Open source</strong>', 'Yes — the full source code is public on GitHub, so the no-upload claim can be checked.', 'No.'],
      ['<strong>Ads</strong>', 'No advertising.', 'Premium is sold as ad-free.'],
    ]) + '\n      <p>iLovePDF details above are from their public pricing page, checked in December 2026. Plans and limits can change — check their site for the latest.</p>' },
    { h: 'When PDFStow is the better pick', html: '      <p>Choose PDFStow when the document is private — contracts, IDs, bank statements, medical forms — and you do not want it on anyone\u2019s server. Choose it when you hit a free limit elsewhere: there is no task counter, no batch cap and no account wall here. And choose it when you want proof, not promises: the source code is public, so anyone can verify that files never leave the device.</p>' },
    { h: 'When iLovePDF is the better pick', html: '      <p>Honestly: iLovePDF is the more established service, and its server-side processing can handle very large files your device might struggle with. It is also the more established service, with desktop and mobile apps on Premium. If you need one of those tools, or your file is too big for your browser, iLovePDF is a reasonable choice — just know the file is uploaded to their servers.</p>' },
    { h: 'The privacy difference, in plain words', html: '      <p>With a server-based tool, your document travels to a company\u2019s computer, is processed there, and comes back. Good companies encrypt that journey and delete files afterwards, but you are trusting their word and their security. With PDFStow there is no journey: the tool code comes to your browser, the work happens on your device, and the file never moves. For everyday documents either way works; for sensitive ones, not uploading is simply one less risk.</p>' },
  ],
  faqs: [
    { q: 'Is PDFStow really free, with no catch?', a: 'Yes. All tools are free, with no account, no trial, no watermark and no paid tier. The tools run in your browser, which is also why there are no server costs to pass on.' },
    { q: 'Does iLovePDF upload my files?', a: 'Yes — iLovePDF processes documents on its servers, so files are uploaded for processing and the result is downloaded. Their pricing page describes regional file processing and encrypted handling. PDFStow never uploads: processing happens in your browser.' },
    { q: 'Can PDFStow replace iLovePDF for everything?', a: 'For the common jobs — merge, split, compress, convert, edit, sign, OCR — yes for most people. iLovePDF still offers server processing for very large files and a more established app ecosystem.' },
    { q: 'Which is better for private documents?', a: 'PDFStow, because the file never leaves your device. There is nothing to intercept, store or leak, and the public source code lets anyone check that claim.' },
  ],
  related: [['merge-pdf', 'Merge PDF'], ['compress-pdf', 'Compress PDF'], ['pdf-editor', 'PDF Editor'], ['ocr-pdf', 'OCR PDF'], ['pdf-editor-without-uploading', 'PDF editor without uploading']],
  disclaimer: 'iLovePDF is a trademark of its respective owner. PDFStow is not affiliated with, sponsored by, or endorsed by iLovePDF. This page is an independent, factual comparison based on publicly available information checked in December 2026; plans, prices and features can change, so check the official site for the latest details. No iLovePDF logo or copied text is used on this page.',
});
comparePage({
  slug: 'pdf-editor-without-uploading',
  title: 'PDF Editor Without Uploading — Free, No Sign-Up | PDFStow',
  desc: 'Edit a PDF without uploading it: change words, add text, sign and redact in your browser. Free, no sign-up — your document never leaves your device.',
  h1: 'PDF editor without uploading',
  answer: 'Most online PDF editors work by uploading your document to their server. PDFStow\u2019s PDF Editor runs entirely in your browser instead: you change the words field by field, add text, images and a signature, and save — and the file never leaves your device. It is free, with no sign-up and no watermark.',
  sections: [
    { h: 'How to edit a PDF without uploading it', html: '      <p>1. Open the <a href="/pdf-editor/">PDF Editor</a> and add your PDF from your device.</p>\n      <p>2. Tap a field to retype its words, or use the tools above the page — Add text, Add image, Sign, Mark, Shapes, Stamps, Form fields, Link, Find &amp; Replace.</p>\n      <p>3. Select Save edited PDF and download the finished file. Nothing was sent anywhere in between.</p>' },
    { h: 'What you can do in the editor', html: '      <ul>\n        <li><strong>Change existing words</strong> field by field — on a form or receipt, each value is its own field, re-typed in the closest standard font.</li>\n        <li><strong>Add new content</strong> — text, images or a logo, a signature, highlights, underlines, shapes and stamps.</li>\n        <li><strong>Make it fillable</strong> — real form fields and checkboxes, plus clickable links.</li>\n        <li><strong>Find &amp; Replace</strong> across every page, and page numbers stamped on save.</li>\n      </ul>' },
    { h: 'The honest limits', html: '      <p>Edits cover the old words and re-type the field — the old words are hidden, but still inside the file. If sensitive text must be gone for good, use <a href="/redact-pdf/">Redact PDF</a>, which removes it properly. A scanned PDF is a picture of a page, so its words cannot be edited; run it through <a href="/ocr-pdf/">OCR PDF</a> first, or add text and a signature on top. Rotated pages are paused in the editor rather than guessed at, and words in scripts the standard fonts cannot print, such as Arabic, can be covered but not re-typed.</p>' },
    { h: 'Why no-upload editing matters', html: '      <p>The documents people edit are exactly the ones that should not travel: contracts, job applications, invoices, medical forms, ID documents. A server-based editor asks you to upload those to a stranger\u2019s computer and trust what happens there. Here, the editor code comes to your browser and the document stays with you — and because the source code is public on GitHub, that claim can be checked by anyone, not just believed.</p>' },
  ],
  faqs: [
    { q: 'Is there a free PDF editor that does not upload files?', a: 'Yes — PDFStow\u2019s PDF Editor runs 100% in your browser. Your document is never uploaded, there is no sign-up, and editing existing text is free with no watermark.' },
    { q: 'Can I change the words already in a PDF without uploading it?', a: 'Yes. Tap a field to retype it; the field is covered and re-typed in the closest standard font, and the rest of the page is untouched. The old words are hidden, not erased — for true removal, use Redact PDF.' },
    { q: 'Does it work on my phone?', a: 'Yes. The editor runs in your phone\u2019s browser with no app and no sign-up. Very large files work best on a computer.' },
    { q: 'How do I know my file is really not uploaded?', a: 'The complete source code is public on GitHub, so anyone can read it or watch what the browser sends. The tools work offline after first load, which is only possible because processing happens on your device.' },
  ],
  related: [['pdf-editor', 'PDF Editor'], ['edit-pdf', 'Add Text'], ['sign-pdf', 'Sign PDF'], ['redact-pdf', 'Redact PDF'], ['pdfstow-vs-ilovepdf', 'PDFStow vs iLovePDF']],
});

comparePage({
  slug: 'pdfstow-vs-smallpdf',
  title: 'PDFStow vs Smallpdf — Honest Comparison | PDFStow',
  desc: 'PDFStow vs Smallpdf, compared honestly: uploads, free daily limits, sign-up and exact-size compression. PDFStow runs in your browser with no counter.',
  h1: 'PDFStow vs Smallpdf',
  answer: 'The short answer: Smallpdf is a polished, established service, and its free plan limits how many documents you can process per day and uploads files to its servers. PDFStow runs in your browser instead — no upload, no sign-up and no daily counter, so your files never leave your device.',
  sections: [
    { h: 'Side by side', html: cmpTable([
      ['', 'PDFStow', 'Smallpdf free'],
      ['<strong>Where files are processed</strong>', 'In your browser, on your device. Files are never uploaded.', 'On Smallpdf servers — you upload the file and download the result.'],
      ['<strong>Account</strong>', 'None. No sign-up for any tool.', 'Free use is limited; more use needs an account/paid plan.'],
      ['<strong>Free limits</strong>', 'No daily counter and no task cap. Very large files are limited by your device, not by a plan.', 'Free plan limits documents per day.'],
      ['<strong>Compress to an exact size</strong>', 'Target sizes built in — compress toward 100KB, 200KB, 500KB or 1MB for upload forms.', 'Quality presets rather than an exact-size target.'],
      ['<strong>Languages</strong>', 'Arabic, Urdu and Hindi documents supported; OCR covers 17 languages.', 'Interface in many languages; document-language depth varies by tool.'],
      ['<strong>Image tools</strong>', 'ImageStow twin site for image conversion, resizing and compression.', 'Separate image tools under the same brand family.'],
      ['<strong>Open source</strong>', 'Yes — the full source code is public on GitHub, so the no-upload claim can be checked.', 'No.'],
    ]) + '\n      <p>Smallpdf details above are from their public pages, checked in December 2026. Plans and limits can change — check their site for the latest.</p>' },
    { h: 'When PDFStow is the better pick', html: '      <p>Choose PDFStow when the document is private — contracts, IDs, statements, forms — and you do not want it on anyone\u2019s server. Choose it when you hit the daily free limit elsewhere: there is no counter here. And choose it when a portal asks for a file under an exact size, such as 200KB — that target is built into Compress PDF.</p>' },
    { h: 'When Smallpdf is the better pick', html: '      <p>Honestly: Smallpdf is stronger for polished Office conversion, AI features and team workflows, and its server processing can handle very large files your device might struggle with. If you need those, Smallpdf is a reasonable choice — just know the file is uploaded to their servers and the free plan counts your documents.</p>' },
  ],
  faqs: [
    { q: 'Is PDFStow free with no daily limit?', a: 'Yes. The tools are free, with no account, no watermark and no daily counter. Very large files are limited by your device, not by a plan.' },
    { q: 'Does Smallpdf upload my files?', a: 'Yes — Smallpdf processes documents on its servers, so files are uploaded for processing and the result is downloaded. PDFStow never uploads: processing happens in your browser.' },
    { q: 'Is there a Smallpdf alternative with no sign-up?', a: 'PDFStow is one: merge, split, compress to an exact size, edit, sign, convert and OCR in your browser, with no account and no upload.' },
  ],
  related: [['compress-pdf', 'Compress PDF'], ['merge-pdf', 'Merge PDF'], ['pdf-editor', 'PDF Editor'], ['sign-pdf', 'Sign PDF'], ['pdfstow-vs-ilovepdf', 'PDFStow vs iLovePDF']],
  disclaimer: 'Smallpdf is a trademark of its respective owner. PDFStow is not affiliated with, sponsored by, or endorsed by Smallpdf. This page is an independent, factual comparison based on publicly available information checked in December 2026; plans, prices and features can change, so check the official site for the latest details. No Smallpdf logo or copied text is used on this page.',
});
comparePage({
  slug: 'pdfstow-vs-sejda',
  title: 'PDFStow vs Sejda — Honest Comparison | PDFStow',
  desc: 'PDFStow vs Sejda, compared honestly: uploads, free hourly limits, sign-up and exact-size compression. PDFStow runs in your browser with no counter.',
  h1: 'PDFStow vs Sejda',
  answer: 'The short answer: Sejda is a capable, established editor, and its free plan limits how many tasks you can run per hour and uploads files for most online tools. PDFStow runs in your browser instead — no upload, no sign-up and no hourly counter, so your files never leave your device.',
  sections: [
    { h: 'Side by side', html: cmpTable([
      ['', 'PDFStow', 'Sejda free'],
      ['<strong>Where files are processed</strong>', 'In your browser, on your device. Files are never uploaded.', 'On Sejda servers for most online tools (their desktop app works locally).'],
      ['<strong>Account</strong>', 'None. No sign-up for any tool.', 'Free use is limited; more use needs an account/paid plan.'],
      ['<strong>Free limits</strong>', 'No hourly counter and no task cap. Very large files are limited by your device, not by a plan.', 'Free plan limits tasks per hour.'],
      ['<strong>Compress to an exact size</strong>', 'Target sizes built in — compress toward 100KB, 200KB, 500KB or 1MB for upload forms.', 'Quality presets rather than an exact-size target.'],
      ['<strong>Languages</strong>', 'Arabic, Urdu and Hindi documents supported; OCR covers 17 languages.', 'Interface in many languages; document-language depth varies by tool.'],
      ['<strong>Open source</strong>', 'Yes — the full source code is public on GitHub, so the no-upload claim can be checked.', 'No.'],
    ]) + '\n      <p>Sejda details above are from their public pages, checked in December 2026. Plans and limits can change — check their site for the latest.</p>' },
    { h: 'When PDFStow is the better pick', html: '      <p>Choose PDFStow when the document is private and you do not want it uploaded, when you hit the hourly free limit elsewhere, or when a form asks for a file under an exact size such as 200KB. It is also built to stay easy on a phone: big tap targets, plain words, no account wall.</p>' },
    { h: 'When Sejda is the better pick', html: '      <p>Honestly: Sejda\u2019s editor has deeper true-editing features than PDFStow\u2019s field-by-field editor, and its desktop app processes files locally for people who prefer installed software. If you need that editing depth, Sejda is a reasonable choice — just know the online tools upload files and the free plan counts your tasks.</p>' },
  ],
  faqs: [
    { q: 'Is PDFStow free with no hourly limit?', a: 'Yes. The tools are free, with no account, no watermark and no hourly counter. Very large files are limited by your device, not by a plan.' },
    { q: 'Does Sejda upload my files?', a: 'For most online tools, yes — files are uploaded to Sejda servers for processing and the result is downloaded; their desktop app works locally. PDFStow never uploads: processing happens in your browser.' },
    { q: 'Is there a Sejda alternative with no sign-up?', a: 'PDFStow is one: merge, split, compress to an exact size, edit, sign, convert and OCR in your browser, with no account and no upload.' },
  ],
  related: [['pdf-editor', 'PDF Editor'], ['compress-pdf', 'Compress PDF'], ['merge-pdf', 'Merge PDF'], ['sign-pdf', 'Sign PDF'], ['pdfstow-vs-smallpdf', 'PDFStow vs Smallpdf']],
  disclaimer: 'Sejda is a trademark of its respective owner. PDFStow is not affiliated with, sponsored by, or endorsed by Sejda. This page is an independent, factual comparison based on publicly available information checked in December 2026; plans, prices and features can change, so check the official site for the latest details. No Sejda logo or copied text is used on this page.',
});

console.log('comparison pages: 4');


/* ---- blog (2026-12-16): index + posts from build/blog-data.js ---- */
const POSTS = require('./blog-data.js');
function blogHead(title, desc, urlPath, jsonld) {
  return trustHead(title, desc, urlPath.replace(/^\//, '').replace(/\/$/, ''))
    .replace('</head>', `<script type="application/ld+json">\n${jsonld}\n</script>\n</head>`);
}
for (const post of POSTS) {
  const url = `${BASE}/blog/${post.slug}/`;
  const jsonld = ldjson([
    { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description: post.desc, datePublished: post.date, dateModified: post.date, url, mainEntityOfPage: url, author: { '@type': 'Organization', name: 'Safwan.Digital', url: 'https://safwan.digital' }, publisher: { '@type': 'Organization', name: 'Safwan.Digital', url: 'https://safwan.digital', logo: `${BASE}/icon-512.png` } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: post.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: BASE + '/blog/' }, { '@type': 'ListItem', position: 3, name: post.title, item: url }] }
  ]);
  const secs = post.sections.map(x => `    <section class="glass">\n      <h2>${esc(x.h)}</h2>\n${x.ps.map(t => `      <p>${esc(t)}</p>`).join('\n')}\n    </section>`).join('\n');
  const faqHtml = post.faqs.map(f => `      <div class="faqitem"><h3>${esc(f.q)}</h3><p>${esc(f.a)}</p></div>`).join('\n');
  const rel = post.related.map(r => `<a href="/${r[0]}/">${esc(r[1])}</a>`).join('');
  const page = `${blogHead(post.title + ' | PDFStow Blog', post.desc, `/blog/${post.slug}/`, jsonld)}
<body>
${sprite}
${trustHeader}
<main>
  <div class="backrow"><a class="backlink" href="/blog/"><svg class="ic" width="16" height="16" aria-hidden="true"><use href="#i-arrow-left"/></svg> All blog posts</a></div>
  <div class="trust">
    <section class="glass">
      <h1>${esc(post.title)}</h1>
      <p>${esc(post.intro)}</p>
    </section>
${secs}
    <section class="glass">
      <h2>Questions</h2>
${faqHtml}
    </section>
    <section class="glass">
      <h2>Tools in this guide</h2>
      <div class="relrow">${rel}</div>
    </section>
  </div>
</main>
${footer}
${trustThemeScript}
</body>
</html>
`;
  const dir = path.join(ROOT, 'blog', post.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page);
}
{
  const items = POSTS.map(post => `      <div class="faqitem"><h3><a href="/blog/${post.slug}/">${esc(post.title)}</a></h3><p>${esc(post.desc)}</p></div>`).join('\n');
  const jsonld = ldjson({ '@context': 'https://schema.org', '@type': 'Blog', name: 'PDFStow Blog', url: BASE + '/blog/', publisher: { '@type': 'Organization', name: 'Safwan.Digital', url: 'https://safwan.digital', logo: `${BASE}/icon-512.png` } });
  const page = `${blogHead('PDFStow Blog — Plain Guides to PDF Tasks', 'Plain-words guides to everyday PDF tasks: compress to a size limit, edit without uploading, and more. Free tools, no sign-up, files never leave your device.', '/blog/', jsonld)}
<body>
${sprite}
${trustHeader}
<main>
  <div class="backrow"><a class="backlink" href="/"><svg class="ic" width="16" height="16" aria-hidden="true"><use href="#i-arrow-left"/></svg> Back to the tools</a></div>
  <div class="trust">
    <section class="glass">
      <h1>PDFStow Blog</h1>
      <p>Plain-words guides to everyday PDF tasks — how to do them free, without sign-up, and without uploading your documents anywhere.</p>
${items}
    </section>
  </div>
</main>
${footer}
${trustThemeScript}
</body>
</html>
`;
  fs.mkdirSync(path.join(ROOT, 'blog'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'blog', 'index.html'), page);
}
console.log('blog pages:', POSTS.length + 1);

/* ---- sitemap.xml (39 URLs) ---- */
const ORDER = ['merge-pdf', 'compress-pdf', 'jpg-to-pdf', 'pdf-to-word', 'pdf-to-jpg', 'word-to-pdf', 'split-pdf', 'pdf-to-excel', 'sign-pdf', 'ocr-pdf', 'edit-pdf', 'pdf-to-png', 'pdf-to-text', 'rotate-pdf', 'watermark-pdf', 'protect-pdf', 'unlock-pdf', 'remove-pages', 'extract-pages', 'organize-pdf', 'crop-pdf', 'page-numbers', 'annotate-pdf', 'html-to-pdf', 'pdf-editor', 'pdf-metadata', 'repair-pdf', 'compare-pdf', 'pdf-to-markdown', 'summarize-pdf', 'redact-pdf', 'scan-pdf', 'fill-pdf-form', 'add-qr-code-to-pdf', 'pdf-to-ppt', 'translate-pdf', 'pdf-to-pdfa'];
const TOP = new Set(ORDER.slice(0, 10));
/* Per-page lastmod: set a page's date here when its own content changes;
   pages touched by a site-wide release take that release's date. */
const RELEASE_DATE = '2026-11-27';
const CHANGED_DATE = '2026-12-25';
const CHANGED = new Set(['extract-pages', 'edit-pdf', 'pdf-editor', 'pdf-to-jpg', 'watermark-pdf', 'ocr-pdf', 'fill-pdf-form', 'add-qr-code-to-pdf', 'pdf-to-ppt', 'translate-pdf', 'pdf-to-pdfa']);
const EXPANSION_DATE = '2026-12-26';
const EXPANDED = new Set(['remove-pages', 'pdf-to-png']);
const TRUST_DATES = { about: '2026-12-25', privacy: '2026-11-27', terms: '2026-11-17', contact: '2026-11-22' };
const urls = [{ loc: BASE + '/', pr: '1.0', cf: 'weekly', dt: RELEASE_DATE }]
  .concat(ORDER.map(s => ({ loc: `${BASE}/${s}/`, pr: TOP.has(s) ? '0.9' : '0.8', cf: 'weekly', dt: EXPANDED.has(s) ? EXPANSION_DATE : (CHANGED.has(s) ? CHANGED_DATE : RELEASE_DATE) })))
  .concat(['pdfstow-vs-ilovepdf', 'pdf-editor-without-uploading'].map(s => ({ loc: `${BASE}/${s}/`, pr: '0.7', cf: 'monthly', dt: CHANGED_DATE })))
  .concat(['pdfstow-vs-smallpdf', 'pdfstow-vs-sejda'].map(s => ({ loc: `${BASE}/${s}/`, pr: '0.7', cf: 'monthly', dt: EXPANSION_DATE })))
  .concat([{ loc: BASE + '/blog/', pr: '0.6', cf: 'weekly', dt: POSTS[0].date }])
  .concat(POSTS.map(p => ({ loc: `${BASE}/blog/${p.slug}/`, pr: '0.6', cf: 'monthly', dt: p.date })))
  .concat(['about', 'privacy', 'terms', 'contact'].map(s => ({ loc: `${BASE}/${s}/`, pr: '0.3', cf: 'monthly', dt: TRUST_DATES[s] })));
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
  + urls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${u.dt}</lastmod><changefreq>${u.cf}</changefreq><priority>${u.pr}</priority></url>`).join('\n')
  + `\n</urlset>\n`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap);
console.log('sitemap URLs:', urls.length);

/* ---- llms.txt (draft adapted to the final structure) ---- */
let llms = fs.readFileSync(path.join(ROOT, 'seo-drafts', 'llms.txt'), 'utf8');
llms = llms.replace('- [All PDFStow tools](https://pdfstow.com/tools/): The full list of tools.',
  '- [All PDFStow tools](https://pdfstow.com/): The home page lists all tools, with search.');
llms = llms.replace('- [About, Privacy and Terms](https://pdfstow.com/trust/): How PDFStow works, why files are never uploaded, and the terms of use. PDFStow is made by Safwan Digital (safwan.digital). Contact: Instagram @safwan.digital or the GitHub repo.',
  '- [About PDFStow](https://pdfstow.com/about/): What PDFStow is and how it works. PDFStow is made by Safwan Digital (safwan.digital).\n- [Privacy](https://pdfstow.com/privacy/): Why files are never uploaded, and what hosting, library and analytics services can see.\n- [Terms](https://pdfstow.com/terms/): The simple terms of use.\n- [Contact](https://pdfstow.com/contact/): Email info@pdfstow.com, Instagram @safwan.digital or the GitHub repo.');
llms = llms.replace('- [Text to PDF](https://pdfstow.com/text-to-pdf/): Turn plain text into a clean PDF.',
  '- [PDF Editor](https://pdfstow.com/pdf-editor/): Edit the words in a PDF line by line, add text, images and a signature — all in one place.');
llms = llms.replace('https://github.com/safwan-digital/aurelia-pdf', 'https://github.com/safwan-digital/pdfstow');
llms += '\n- [PDFStow vs Smallpdf](https://pdfstow.com/pdfstow-vs-smallpdf/): Honest comparison — uploads, free daily limits, exact-size compression.\n- [PDFStow vs Sejda](https://pdfstow.com/pdfstow-vs-sejda/): Honest comparison — uploads, free hourly limits, editing depth.\n- [Fill PDF Form](https://pdfstow.com/fill-pdf-form/): Fill form fields, checkboxes and dropdowns inside a PDF.\n- [Add QR Code to PDF](https://pdfstow.com/add-qr-code-to-pdf/): Stamp a QR code or barcode onto PDF pages.\n- [PDF to PowerPoint](https://pdfstow.com/pdf-to-ppt/): Turn PDF pages into PowerPoint slides with editable text.\n- [Translate PDF](https://pdfstow.com/translate-pdf/): Translate PDF text Arabic, English and more, on-device.\n- [PDF to PDF/A](https://pdfstow.com/pdf-to-pdfa/): Make an archival PDF/A copy for long-term storage.\n';
fs.writeFileSync(path.join(ROOT, 'llms.txt'), llms);
console.log('llms.txt written');
