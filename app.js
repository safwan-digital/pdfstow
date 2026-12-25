/* PDFStow — 100% client-side PDF tools. No uploads. */
'use strict';
/* Performance (v4.7.2): NO library loads with the page any more. pdf-lib,
   PDF.js and JSZip moved from eager <head> tags into LAZY_LIBS below and
   are injected by loadLib() the first time a tool needs them — the home
   page used to wait on ~360 KB of tool stack before it could paint.
   pdf-lib's helpers are bound lazily by bindPdfLib() once it arrives;
   a library that FAILS to load is reported by loadLib itself, in context
   (the old boot-time LIBS_OK check is gone — "not loaded yet" is now the
   normal state until a tool starts). */
let PDFDocument, StandardFonts, rgb, degrees;
function bindPdfLib(){if(window.PDFLib&&!PDFDocument)({PDFDocument, StandardFonts, rgb, degrees} = PDFLib)}
function showLibFailure(what){let p=document.getElementById('libFail');if(!p){p=document.createElement('div');p.id='libFail';p.className='libfail glass';p.setAttribute('role','alert');const m=document.querySelector('main');if(m)m.prepend(p);else document.body.prepend(p)}p.innerHTML='<strong>A library failed to load.</strong> '+(what||'Part of PDFStow')+' could not be loaded — check your connection and reload the page. <button type="button" class="btn sm" onclick="location.reload()">Reload</button>';p.classList.remove('hidden')}
/* pdf.js is only ever called through GD, which sets isEvalSupported:false
   on every call (deep-audit #1 — the switch that closes the CVE-2024-4367
   code path in pdf.js 3.11.174). */
const GD=opts=>pdfjsLib.getDocument({isEvalSupported:false,...opts});
/* Lazy libraries (deep-audit #20–22): SheetJS is vendored same-origin at a
   current 0.20.3 (vendor/ — fixes the frozen-0.18.5 CVEs of #21); the
   rest load from their pinned CDNs. EVERY library is lazy since v4.7.2:
   pdf-lib, PDF.js and JSZip joined this registry and load on first use
   of a tool that needs them, each with the same SRI integrity hash its
   old eager <head> tag carried. loadLib dedupes concurrent calls
   through libPromises; a failed load surfaces the plain failure panel
   and rejects, so the calling tool stops with a clear message instead
   of running half-equipped. */
const PDFJS_WORKER='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
/* Same-origin lazy files (wide-font.js, xlsx) must resolve against
   app.js's own location, NOT the page: tool pages live in subfolders
   (/pdf-editor/, /edit-pdf/…), so a bare 'wide-font.js' 404s there
   and ₹ text failed with a misleading "font doesn't have it" —
   found by the Editor ₹ harness (2026-12-10), which drives the real
   /pdf-editor/ page instead of the homepage SPA. Homepage and
   file:// keep working: there app.js sits beside the files. */
const APP_BASE=(()=>{try{const src=document.currentScript&&document.currentScript.src;return src?src.replace(/[^/]*$/,''):''}catch(e){return ''}})();
const LAZY_LIBS={
 pdflib:{url:'https://unpkg.com/pdf-lib-plus-encrypt@1.1.0/dist/pdf-lib-plus-encrypt.min.js',integrity:'sha384-3Vtx+d/EbRfd0HOhIWT43lRjbbmpzXlIjVW9jorWQoodg/CiZLtori41Pt0Klz5P',global:'PDFLib',label:'The PDF library'},
 pdfjs:{url:'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',integrity:'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e',global:'pdfjsLib',label:'The PDF viewer library',after:()=>{if(window.pdfjsLib)pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS_WORKER}},
 jszip:{url:'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',integrity:'sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG',global:'JSZip',label:'The ZIP library'},
 xlsx:{url:APP_BASE+'xlsx.full.min.js',integrity:'sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT',global:'XLSX',label:'The spreadsheet library'},
 mammoth:{url:'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js',integrity:'sha384-nFoSjZIoH3CCp8W639jJyQkuPHinJ2NHe7on1xvlUA7SuGfJAfvMldrsoAVm6ECz',global:'mammoth',label:'The Word library'},
 tesseract:{url:'https://cdn.jsdelivr.net/npm/tesseract.js@5.0.4/dist/tesseract.min.js',integrity:'sha384-Ptw8HCYAWF6vIop6WuGxfSCiDCIzUWqjrHYfx8Vd0S4CMBaicAdBh2y+Ufle664A',global:'Tesseract',label:'The OCR library'},
 fontkit:{url:'https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js',integrity:'sha384-2p6U+1mmqF10USehFeRiyG2ESG9FwIqN+jxULn5w9jjQIihSn9Pt13dVCn/Hawjn',global:'fontkit',label:'The font library'},
 regen:{url:APP_BASE+'regen-runtime.js',global:'regeneratorRuntime',label:'The text shaping runtime'},
  hebrewfont:{url:APP_BASE+'font-hebrew.js',global:'PDFSTOW_FONT_HEBREW_B64',label:'The Hebrew font'},
 thaifont:{url:APP_BASE+'font-thai.js',global:'PDFSTOW_FONT_THAI_B64',label:'The Thai font'},
 cyrillicfont:{url:APP_BASE+'font-cyrillic.js',global:'PDFSTOW_FONT_CYRILLIC_B64',label:'The Russian font'},
 kanafont:{url:APP_BASE+'font-kana.js',global:'PDFSTOW_FONT_KANA_B64',label:'The Japanese kana font'},
 arabfont:{url:APP_BASE+'arabic-font.js',global:'PDFSTOW_ARAB_FONT_B64',label:'The Arabic font'},
 qrcode:{url:'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js',integrity:'sha384-lQXOAyZwHXE55JFyrOMB7nY2Wv+m5ZWNtJcHrd1rceRQXAYNLak8ukN5TjBTcIwz',global:'qrcode',label:'The QR library'},
 pptx:{url:'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js',integrity:'sha384-Cck14aA9cifjYolcnjebXRfWGkz5ltHMBiG4px/j8GS+xQcb7OhNQWZYyWjQ+UwQ',global:'PptxGenJS',label:'The PowerPoint library'},
 widefont:{url:APP_BASE+'wide-font.js',integrity:'sha384-TOrWu01FkOjFTjyZZZOWq31eFkuxC6ycuoqD2DqJV5dEFwRCoI0aFYy5TjOUmqrN',global:'PDFSTOW_WIDE_FONT_B64',label:'The wide-coverage font'}};
const libPromises={};
function loadLib(key){const L=LAZY_LIBS[key];if(!L)return Promise.resolve();if(window[L.global]){if(L.after)L.after();return Promise.resolve()}if(libPromises[key])return libPromises[key];libPromises[key]=new Promise((res,rej)=>{const s=document.createElement('script');s.src=L.url;/* SRI + CORS only for CDN (remote) libraries: a same-origin script
   (xlsx, wide-font) with integrity/crossOrigin fails on file:// — Chrome
   blocks the CORS fetch from origin 'null'. Same-origin files are ours,
   so skipping SRI there loses nothing. */if(L.integrity&&/^https?:\/\//.test(L.url)){s.integrity=L.integrity;s.crossOrigin='anonymous'}s.onload=()=>{if(L.after)L.after();res()};s.onerror=()=>{delete libPromises[key];showLibFailure(L.label);rej(userError(L.label+' failed to load — check your connection and reload the page.'))};document.head.appendChild(s)});return libPromises[key]}
/* Per-tool library needs (v4.7.2). processTool() awaits ensureToolLibs()
   before dispatching; the preview paths (buildVisual, probePdf) await
   ensurePdfJs() themselves; openTool() prefetches the set in the
   background so a library is usually already here when it is needed;
   zipOut() self-ensures JSZip. A tool missing from the map gets the
   safe default of both core libraries. */
async function ensurePdfLib(){await loadLib('pdflib');bindPdfLib()}
async function ensurePdfJs(){await loadLib('pdfjs')}
async function ensureZip(){await loadLib('jszip')}
const TOOL_LIBS={'scan':['pdflib'],'merge':['pdflib'],'split':['pdflib','jszip'],'remove-pages':['pdflib'],'extract-pages':['pdflib'],'organize':['pdflib'],'rotate':['pdflib'],'crop':['pdflib'],'compress':['pdflib','pdfjs'],'repair':['pdflib'],'ocr':['pdflib','pdfjs'],'images-to-pdf':['pdflib'],'html-to-pdf':['pdflib'],'word-to-pdf':['pdflib'],'pdf-to-jpg':['pdfjs','jszip'],'pdf-to-png':['pdfjs','jszip'],'pdf-to-text':['pdfjs'],'pdf-to-word':['pdfjs','jszip'],'pdf-to-excel':['pdfjs'],'pdf-to-markdown':['pdfjs'],'pdf-editor':['pdflib','pdfjs'],'edit-pdf':['pdflib','pdfjs'],'annotate':['pdflib','pdfjs'],'page-numbers':['pdflib'],'watermark':['pdflib','pdfjs'],'sign-pdf':['pdflib','pdfjs','jszip'],'redact':['pdflib','pdfjs'],'protect':['pdflib'],'unlock':['pdflib','pdfjs'],'metadata':['pdflib'],'compare':['pdfjs'],'summarize':['pdfjs'],'form-fill':['pdflib'],'qr-pdf':['pdflib','qrcode'],'pdf-to-ppt':['pdfjs','pptx'],'translate-pdf':['pdflib','pdfjs'],'pdf-a':['pdflib']};
async function ensureToolLibs(id){const needs=TOOL_LIBS[id]||['pdflib','pdfjs'];await Promise.all(needs.map(k=>k==='pdflib'?ensurePdfLib():k==='pdfjs'?ensurePdfJs():loadLib(k)))}
/* Analytics (v4.4.0, DEC-2; v4.5.0: GA fires via Tag Manager):
   Google Tag Manager + Microsoft Clarity. Loaded ONLY on http(s) —
   on file:// (the test suites, local previews) this stays completely
   silent: no requests, no errors, exactly like the manifest /
   service-worker guards. Everything is wrapped so an analytics
   failure can never affect the tools. The service worker bypasses
   these hosts entirely, so nothing here is ever cached or
   stale-served. Google Analytics is NOT loaded directly any more:
   the GTM container (GTM-MDP3TXXV) holds the Google tag, which fires
   GA4 property G-PQVM1CRD02 — Safwan's separate PDFStow account.
   What is collected is disclosed on the Privacy page: visits and
   usage only — analytics never receives files or anything inside
   them. */
/* v4.7.2: analytics no longer competes with first paint. GTM + Clarity
   start only after the window load event, on an idle callback with a
   bounded timeout (plain-timer fallback), so measurement still fires
   on every page — just never before the page itself has rendered. */
function startAnalytics(){
  try{
    if(!/^https?:$/.test(location.protocol))return;
    const add=u=>{const s=document.createElement('script');s.async=true;s.src=u;document.head.appendChild(s)};
    window.dataLayer=window.dataLayer||[];
    window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
    add('https://www.googletagmanager.com/gtm.js?id=GTM-MDP3TXXV');
    add('https://www.clarity.ms/tag/zf09zdj8dk');
    tagAppMode();
  }catch(e){}
}
/* App-mode marker (v4.7.27): label every analytics session as
   'installed' when the site runs as an installed app (Microsoft Store
   app, installed PWA, home-screen app) or 'browser' otherwise, so
   Store-app usage can be told apart from website visits in both GA4
   (user property app_mode) and Microsoft Clarity (custom tag
   app_mode). Detection uses the standard display-mode signals; the
   label is applied with a bounded retry because GTM's Google tag and
   the Clarity tag finish loading after this script injects them. No
   files or file contents are involved — same promise as all analytics
   here. */
function tagAppMode(){
  try{
    let installed=false;
    try{
      installed=!!((window.matchMedia&&((matchMedia('(display-mode: standalone)').matches)||(matchMedia('(display-mode: window-controls-overlay)').matches)))||navigator.standalone===true||(document.referrer&&document.referrer.indexOf('android-app://')===0));
    }catch(e){}
    const mode=installed?'installed':'browser';
    try{window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'app_mode',app_mode:mode});}catch(e){}
    let tries=0,clarityDone=false,gtagDone=false;
    const timer=setInterval(()=>{
      tries++;
      try{
        if(!clarityDone&&typeof window.clarity==='function'){window.clarity('set','app_mode',mode);clarityDone=true;}
      }catch(e){clarityDone=true;}
      try{
        if(!gtagDone&&typeof window.gtag==='function'){window.gtag('set','user_properties',{app_mode:mode});gtagDone=true;}
      }catch(e){gtagDone=true;}
      if((clarityDone&&gtagDone)||tries>=20)clearInterval(timer);
    },500);
  }catch(e){}
}
/* Error tracking (v4.7.6): Sentry, errors only — no session replay,
   no performance tracing, no PII (sendDefaultPii off) and a beforeSend
   scrub that strips URLs' query strings, headers and user data. It
   receives exception stack traces only — never files or their contents,
   same promise as analytics. Loaded on the same idle schedule as
   analytics so it never competes with first paint. The SDK comes from
   Sentry's own CDN, browser.sentry-cdn.com (added to the CSP
   script-src in v4.7.7 — the jsDelivr path first tried in v4.7.6 does
   not exist for v8 bundles, which is why the first self-test never
   arrived); events go to *.ingest.sentry.io
   (added to connect-src in v4.7.6). A one-time self-test fires when
   the URL carries ?sentrytest=1. */
function startErrorTracking(){
  try{
    if(!/^https?:$/.test(location.protocol))return;
    const s=document.createElement('script');s.async=true;
    s.src='https://browser.sentry-cdn.com/8.42.0/bundle.min.js';
    s.onload=()=>{
      try{
        if(!window.Sentry)return;
        Sentry.init({
          dsn:'https://383305095000e8bf3b265d0181b099f0@o4512462711357440.ingest.us.sentry.io/4512462714503168',
          sendDefaultPii:false,
          tracesSampleRate:0,
          beforeSend(event){
            try{
              /* v4.7.25: drop errors that live entirely inside Microsoft
                 Clarity's own tag (e.g. PDFSTOW-2) — not our code, and
                 Safwan only wants alerts about real PDFStow errors. */
              const vals=(event.exception&&event.exception.values)||[];
              for(const v of vals){const fr=(v.stacktrace&&v.stacktrace.frames)||[];if(fr.length&&fr.every(f=>String(f.filename||f.abs_path||'').indexOf('clarity.ms')>=0))return null;}
              if(event.request){delete event.request.headers;if(event.request.url)event.request.url=event.request.url.split('?')[0];}
              delete event.user;delete event.extra;
              /* Filename scrub: library errors can embed the user's file
                 name — it must never reach Sentry. Replace every known
                 selected-file name (and its base) in messages, and any
                 remaining quoted document-like filename. */
              const scrub=t=>{if(typeof t!=='string')return t;let o=t;
                try{(typeof files!=='undefined'?files:[]).forEach(f=>{[f&&f.name,f&&f.name&&f.name.replace(/\.[^.]+$/,'')].forEach(n=>{if(n&&n.length>2)o=o.split(n).join('[file]')})})}catch(_){}
                return o.replace(/["'\u201c][^"'\u201d\n]{1,120}\.(?:pdf|docx?|xlsx?|csv|html?|txt|md|jpe?g|png|webp)["'\u201d]/gi,'[file]')};
              if(event.message)event.message=scrub(event.message);
              vals.forEach(v=>{if(v.value)v.value=scrub(v.value)});
              if(event.breadcrumbs)event.breadcrumbs=event.breadcrumbs.map(b=>({timestamp:b.timestamp,type:b.type,level:b.level,category:b.category}));
            }catch(e){}
            return event;
          }
        });
        if(/[?&]sentrytest=1/.test(location.search))Sentry.captureException(new Error('PDFStow Sentry self-test (v4.7.7)'));
      }catch(e){}
    };
    document.head.appendChild(s);
  }catch(e){}
}
(function scheduleAnalytics(){
  try{
    if(!/^https?:$/.test(location.protocol))return;
    /* v4.7.9: trackers start on first interaction, or on an idle
       callback with a 3.5s bound after load — whichever comes first.
       The v4.7.6-era 2s bound let GTM/Clarity/Sentry main-thread work
       land inside Lighthouse's blocking-time window (TBT 20ms -> 260ms
       in the 2026-11-20 fresh run); real visits still get measured,
       because any scroll, tap or keypress starts them instantly. */
    let done=false;
    const start=()=>{if(done)return;done=true;startAnalytics();startErrorTracking()};
    const idle=()=>{if('requestIdleCallback' in window)requestIdleCallback(start,{timeout:3500});else setTimeout(start,3500)};
    if(document.readyState==='complete')idle();
    else addEventListener('load',idle);
    ['pointerdown','keydown','scroll'].forEach(ev=>addEventListener(ev,start,{once:true,passive:true}));
  }catch(e){}
})();
/* Service worker registration (v4.3.0; moved here from the index.html
   inline init in v4.5.0 so EVERY page that loads app.js — home and
   all 32 tool pages — registers the same root worker). Guarded to
   http(s) exactly like the analytics above: on file:// it stays
   silent. The absolute path '/sw.js' matters: on a tool page
   (/merge-pdf/) a relative 'sw.js' would resolve inside the folder
   and 404. */
try{if(/^https?:$/.test(location.protocol)&&'serviceWorker' in navigator){addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js').catch(()=>{})})}}catch(e){}

const F=(key,label,type='text',def='',extra={})=>({key,label,type,def,...extra});
const O=(v,l)=>({v,l}); // select option with separate value/label
const TOOLS=[
 // Organize
 {id:'merge',cat:'Organize',icon:'combine',name:'Merge PDF',desc:'Combine multiple PDFs into one, in the order you arrange them.',accept:'.pdf',multiple:true},
 {id:'split',cat:'Organize',icon:'scissors',name:'Split PDF',desc:'Split by page ranges, into one PDF per page, or tap pages to pull them out together.',accept:'.pdf',multiple:true,opts:[F('mode','How to split','select','ranges',{options:[O('ranges','By page ranges'),O('each','Every page as its own PDF'),O('pick','Pick pages (tap below)')]}),F('ranges','Ranges (for “By page ranges”)','text','',{placeholder:'e.g. 1-3, 4-6'})]},
 {id:'remove-pages',cat:'Organize',icon:'file-x-2',name:'Remove Pages',desc:'Tap page thumbnails to choose the pages to delete.',accept:'.pdf',multiple:true,opts:[F('pages','Pages to remove (e.g. 2, 4-5)','text','')]},
 {id:'extract-pages',cat:'Organize',icon:'file-output',name:'Extract Pages',desc:'Tap page thumbnails to choose the pages to pull out into a new PDF.',accept:'.pdf',multiple:true,opts:[F('pages','Pages to extract (e.g. 1, 3-5)','text','')]},
 {id:'organize',cat:'Organize',icon:'layers',name:'Organize / Reorder',desc:'Drag page thumbnails into a new order, remove pages, or add a blank page.',accept:'.pdf',multiple:true,opts:[F('order','New order (e.g. 3,1,2)','text','')]},
 {id:'rotate',cat:'Organize',icon:'rotate-cw',name:'Rotate PDF',desc:'Tap [[rotate-cw]] on any page thumbnail to rotate just that page — or rotate every page at once.',accept:'.pdf',multiple:true,opts:[F('angle','Angle (for rotate-all)','select','90',{options:['90','180','270']}),F('pages','Pages for rotate-all (blank = all)','text','')]},
 {id:'crop',cat:'Organize',icon:'crop',name:'Crop PDF',desc:'Drag on the preview to select the part of the page to keep. The same selection is applied to every page.',accept:'.pdf',multiple:true,opts:[F('left','Left trim','number','36'),F('right','Right trim','number','36'),F('top','Top trim','number','36'),F('bottom','Bottom trim','number','36')]},
 // Optimize
 {id:'compress',cat:'Optimize',icon:'minimize-2',name:'Compress PDF',desc:'Shrink a PDF by level, or pick a target size like 200KB and we get as close as we honestly can.',accept:'.pdf',multiple:true,opts:[F('target','Target size','select','none',{options:[O('none','No target — use the level below'),O('100','Under 100KB'),O('200','Under 200KB'),O('500','Under 500KB'),O('1024','Under 1MB'),O('custom','Custom size (KB) below')]}),F('customkb','Custom target (KB, if chosen above)','number','',{placeholder:'e.g. 250'}),F('level','Level (when no target)','select','recommended',{options:[O('recommended','Recommended — good quality, much smaller'),O('extreme','Extreme — smallest file, lower quality'),O('low','Light — best quality, a bit smaller')]})]},
 {id:'pdf-a',cat:'Optimize',icon:'archive',name:'PDF to PDF/A',desc:'Make an archival PDF/A-2b copy with embedded document info for long-term storage.',accept:'.pdf',multiple:true,note:'Archival copy — check with your archive if strict validation is required',opts:[F('level','Archive level','select','2b',{options:[O('2b','PDF/A-2b — recommended'),O('1b','PDF/A-1b — older standard')]})]},
 {id:'repair',cat:'Optimize',icon:'wrench',name:'Repair PDF',desc:'Load and cleanly re-save a damaged PDF. If a file is too damaged to fix, we will tell you plainly.',accept:'.pdf',multiple:true},
 {id:'ocr',cat:'Optimize',icon:'scan-text',name:'OCR PDF',desc:'Recognize text in scanned PDFs in 17 languages and build a searchable text PDF. Pick the document language; its data downloads once, then it is cached.',accept:'.pdf',multiple:true,note:'Best effort OCR. First use of a language downloads its data once (size shown), then cached. Clear printed text reads best; handwriting is not recognized.',opts:[F('lang','Document language','select','eng',{options:[O('eng','English (~11 MB)'),O('ara','Arabic العربية (~2 MB)'),O('urd','Urdu اردو (~1 MB)'),O('hin','Hindi हिन्दी (~1 MB)'),O('mal','Malayalam മലയാളം (~3 MB)'),O('tam','Tamil தமிழ் (~1 MB)'),O('ben','Bengali বাংলা (~1 MB)'),O('chi_sim','Chinese 中文 (~20 MB)'),O('jpn','Japanese 日本語 (~16 MB)'),O('kor','Korean 한국어 (~7 MB)'),O('rus','Russian Русский (~9 MB)'),O('heb','Hebrew עברית (~2 MB)'),O('tha','Thai ไทย (~1 MB)'),O('spa','Spanish (~8 MB)'),O('fra','French (~6 MB)'),O('deu','German (~7 MB)'),O('tur','Turkish (~8 MB)')]}),F('pages','Max pages to OCR','number','5')]},
 // Convert to PDF
 {id:'scan',cat:'Convert to PDF',icon:'scan',name:'Scan to PDF',desc:'Take a photo of each paper page with your camera — or add photos you already have — and turn them into one clean PDF. Your photos are processed on this device and never uploaded.',accept:'.jpg,.jpeg,.png,.webp',multiple:true,note:'Photos never leave your device',opts:[F('enhance','Look','select','bw',{options:[O('color','Color — as photographed'),O('gray','Grayscale'),O('bw','Black & white — clean document')]}),F('size','Page size','select','a4',{options:[O('a4','A4 — fit each page'),O('original','Original photo size')]})]},
 {id:'images-to-pdf',cat:'Convert to PDF',icon:'images',name:'Images to PDF',desc:'Convert JPG & PNG images into one polished PDF.',accept:'.jpg,.jpeg,.png',multiple:true,opts:[F('size','Page size','select','A4',{options:['A4','Letter','Fit image']}),F('margin','Margin around each image','select','18',{options:[O('0','No margin'),O('18','Small'),O('36','Comfortable')]})]},
 {id:'html-to-pdf',cat:'Convert to PDF',icon:'globe',name:'HTML to PDF',desc:'Upload an .html file — its text becomes a clean PDF.',accept:'.html,.htm',note:'Beta — text-based, layout is simplified'},
 {id:'word-to-pdf',cat:'Convert to PDF',icon:'file-type-2',name:'Word to PDF',desc:'Convert a .docx file into a PDF.',accept:'.docx',note:'Beta — text-based, layout is simplified'},
 // Convert from PDF
 {id:'pdf-to-jpg',cat:'Convert from PDF',icon:'image',name:'PDF to JPG',desc:'Turn each page into a JPG image (ZIP if there are many).',accept:'.pdf',multiple:true,opts:[F('scale','Image quality','select','2',{options:[O('1','Standard — smaller files'),O('2','High — recommended'),O('3','Maximum — largest files')]})]},
 {id:'pdf-to-png',cat:'Convert from PDF',icon:'image-down',name:'PDF to PNG',desc:'Turn each page into a crisp PNG image (ZIP if there are many).',accept:'.pdf',multiple:true,opts:[F('scale','Image quality','select','2',{options:[O('1','Standard — smaller files'),O('2','High — recommended'),O('3','Maximum — largest files')]})]},
 {id:'pdf-to-text',cat:'Convert from PDF',icon:'align-left',name:'PDF to Text',desc:'Extract all readable text as a .txt file.',accept:'.pdf',multiple:true},
 {id:'pdf-to-word',cat:'Convert from PDF',icon:'file-text',name:'PDF to Word',desc:'Extract the text into an editable .docx file.',accept:'.pdf',multiple:true,note:'Beta — text-based, layout is simplified'},
 {id:'pdf-to-excel',cat:'Convert from PDF',icon:'table-2',name:'PDF to Excel',desc:'Turn PDF text into a spreadsheet (.xlsx) — one row per line, split into columns where the spacing allows.',accept:'.pdf',multiple:true,note:'Beta — text into rows/columns, table layout not preserved'},
 {id:'pdf-to-markdown',cat:'Convert from PDF',icon:'file-code-2',name:'PDF to Markdown',desc:'Extract text as Markdown, page by page.',accept:'.pdf',multiple:true,note:'Beta — text-based, structure is approximate'},
 {id:'pdf-to-ppt',cat:'Convert from PDF',icon:'presentation',name:'PDF to PowerPoint',desc:'Turn each PDF page into a PowerPoint slide — page image plus editable text.',accept:'.pdf',multiple:true,note:'Beta — slides keep the page look; text is editable',opts:[F('mode','Slide style','select','image-text',{options:[O('image-text','Page image + editable text — recommended'),O('text','Editable text only'),O('image','Page image only')]})]},
 {id:'translate-pdf',cat:'Convert from PDF',icon:'languages',name:'Translate PDF',desc:'Translate PDF text between Arabic, English and more — on your device, no upload.',accept:'.pdf',multiple:true,note:'On-device translation in supported Chrome; text-based output',opts:[F('from','From language','select','en',{options:[O('en','English'),O('ar','Arabic العربية'),O('ur','Urdu اردو'),O('hi','Hindi हिन्दी'),O('es','Spanish'),O('fr','French'),O('de','German'),O('tr','Turkish')]}),F('to','To language','select','ar',{options:[O('ar','Arabic العربية'),O('en','English'),O('ur','Urdu اردو'),O('hi','Hindi हिन्दी'),O('es','Spanish'),O('fr','French'),O('de','German'),O('tr','Turkish')]})]},
 // Edit
 {id:'pdf-editor',cat:'Edit',icon:'pencil',name:'PDF Editor',desc:'Edit the words in a PDF, add text, images and a signature — all in one place.',accept:'.pdf'},
 {id:'edit-pdf',cat:'Edit',icon:'pen-line',name:'Add Text',desc:'Click on the page preview to place your text exactly there. (To change words already in the PDF, use the PDF Editor.)',accept:'.pdf',opts:[F('text','Text to add','text','',{placeholder:'Type the text to add…'}),F('page','Page number','number','1'),F('size','Font size','number','18')]},
 {id:'annotate',cat:'Edit',icon:'sticky-note',name:'Annotate PDF',desc:'Drag a rectangle on the page preview to place a highlighted note, stamped onto the page.',accept:'.pdf',opts:[F('text','Note text','text','',{placeholder:'Type your note…'}),F('page','Page number','number','1')]},
 {id:'page-numbers',cat:'Edit',icon:'hash',name:'Add Page Numbers',desc:'Stamp page numbers on every page — tap a square to choose where they go.',accept:'.pdf',multiple:true,opts:[F('position','Position','posgrid','bottom-right'),F('format','Number style','select','n',{options:[O('n','Just the number (1, 2, 3…)'),O('Page n','Page 1, Page 2…'),O('n / total','1 / 14, 2 / 14…')]}),F('first','First number','number','1')]},
 {id:'watermark',cat:'Edit',icon:'stamp',name:'Watermark',desc:'Add a translucent text watermark — tap a square to choose where it sits.',accept:'.pdf',multiple:true,opts:[F('text','Watermark text','text','',{placeholder:'e.g. CONFIDENTIAL'}),F('position','Position','posgrid','center'),F('opacity','Strength','select','0.25',{options:[O('0.12','Faint'),O('0.25','Clear — recommended'),O('0.4','Strong')]}),F('size','Font size','number','42')]},
 {id:'form-fill',cat:'Edit',icon:'clipboard-list',name:'Fill PDF Form',desc:'Fill the form fields inside a PDF — name, date, checkboxes and dropdowns — then download.',accept:'.pdf',multiple:true,opts:[F('flatten','Lock answers in (flatten)','checkbox','')]},
 {id:'qr-pdf',cat:'Edit',icon:'qr-code',name:'Add QR / Barcode',desc:'Stamp a QR code or barcode (link, text, phone, Wi-Fi) onto your PDF pages.',accept:'.pdf',multiple:true,opts:[F('kind','Code type','select','qr',{options:[O('qr','QR code'),O('barcode','Barcode (Code 128)')]}),F('content','Link or text for the code','text','',{placeholder:'https://example.com'}),F('position','Position','select','bottom-right',{options:[O('bottom-right','Bottom right'),O('bottom-left','Bottom left'),O('top-right','Top right'),O('top-left','Top left'),O('center','Center')]}),F('size','Size','select','90',{options:[O('60','Small'),O('90','Medium — recommended'),O('130','Large')]}),F('pages','Stamp on','select','first',{options:[O('first','First page only'),O('all','Every page'),O('last','Last page only')]})]},
 {id:'sign-pdf',cat:'Edit',icon:'signature',name:'Sign PDF',desc:'Draw, type or upload your signature, then drag it anywhere on any page preview.',accept:'.pdf',sig:true,multiple:true},
 {id:'redact',cat:'Edit',icon:'eye-off',name:'Redact PDF',desc:'Drag rectangles on the page preview to permanently black out sensitive areas. Pages with boxes are flattened into images, so the hidden text is truly removed — not just covered.',accept:'.pdf',multiple:true,opts:[F('page','Page number','number','1')]},
 // Security
 {id:'protect',cat:'Security',icon:'lock',name:'Protect PDF',desc:'Encrypt your PDF with a password you choose. There is no recovery if you forget it — keep it safe.',accept:'.pdf',multiple:true,opts:[F('password','Password','password',''),F('confirm','Confirm password','password','')]},
 {id:'unlock',cat:'Security',icon:'lock-open',name:'Unlock PDF',desc:'Remove password protection from a PDF you own. If the file has an open password, you will need to enter it — protection can\'t (and shouldn\'t) be bypassed without it.',accept:'.pdf',multiple:true,note:'Works on permission-protected files, and on password files when you know the password',opts:[F('password','Current password (if the file asks for one)','password','')]},
 {id:'metadata',cat:'Security',icon:'tags',name:'Metadata Editor',desc:'See and edit the title, author, subject & keywords stored inside your PDF.',accept:'.pdf',multiple:true,opts:[F('title','Title','text',''),F('author','Author','text',''),F('subject','Subject','text',''),F('keywords','Keywords (comma separated)','text',''),F('clearmeta','Clear all metadata instead','checkbox','')]},
 // Other
 {id:'compare',cat:'Compare & AI',icon:'git-compare-arrows',name:'Compare PDF',desc:'Upload 2 PDFs — get a text difference report. (If you add more, the first two are compared.)',accept:'.pdf',multiple:true},
 {id:'summarize',cat:'Compare & AI',icon:'sparkles',name:'Summarize PDF',desc:'Local extractive summary — picks the key sentences from the document itself. Nothing is uploaded.',accept:'.pdf',multiple:true,note:'Extractive summary runs 100% locally'},
];
let current=null, files=[];
/* Scan to PDF: per-photo rotation, keyed by the File object itself. */
const scanState=new Map();
function rotateScanFile(i){const f=files[i];if(!f)return;const st=scanState.get(f)||{rot:0};st.rot=(st.rot+90)%360;scanState.set(f,st);renderFileList()}
const $=id=>document.getElementById(id);
function toast(m){const t=$('toast');t.textContent=m;t.classList.remove('hidden');setTimeout(()=>t.classList.add('hidden'),4200)}
function showHome(){if(PAGE_TOOL){location.href='/';return}cleanUrl('/');$('homeView').classList.remove('hidden');$('toolView').classList.add('hidden');window.scrollTo({top:0,behavior:'smooth'})}
function fmt(n){return n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB'}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const icon=(n,s=20)=>`<svg class="ic" width="${s}" height="${s}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const expandDesc=d=>d.replace(/\[\[([\w-]+)\]\]/g,(m,n)=>icon(n,14));
const pillHTML=note=>{if(!note)return '';const txt=note.split('—')[0].trim();const cls=txt.split(/\s+/).filter(Boolean).length<=3?'pill tag':'pill';return `<span class="${cls}">${txt}</span>`};
const POPULAR=['compress','merge','pdf-editor','split','pdf-to-word','sign-pdf'];
/* Short card blurbs (v4.5.2, F9): cards get one plain line each — the full
   desc stays on the tool panel and the tool pages, where there is room. */
const CARD_BLURBS={'scan':'Photograph paper pages and turn them into one clean PDF.','merge':'Combine several PDFs into one file, in your order.','split':'Split by page ranges, one PDF per page, or by tapping pages.','remove-pages':'Tap the pages you do not want and delete them.','extract-pages':'Pull the pages you pick out into a new PDF.','organize':'Drag pages into a new order, remove pages, or add a blank one.','rotate':'Rotate single pages, or every page at once.','crop':'Select the part of the page to keep — just drag on the preview.','compress':'Make a PDF smaller. Best for scans and photo-heavy files.','repair':'Re-save a damaged PDF cleanly so it opens again.','ocr':'Make scanned PDFs searchable in 17 languages, on your device.','images-to-pdf':'Turn JPG and PNG images into one polished PDF.','html-to-pdf':'Turn an HTML file into a clean, readable PDF.','word-to-pdf':'Convert a Word (.docx) file into a PDF.','pdf-to-jpg':'Save each page as a JPG image.','pdf-to-png':'Save each page as a crisp PNG image.','pdf-to-text':'Pull all the readable text out as a .txt file.','pdf-to-word':'Extract the text into an editable Word file.','pdf-to-excel':'Turn PDF text into a spreadsheet, row by row.','pdf-to-markdown':'Extract the text as Markdown, page by page.','pdf-editor':'Change the words in a PDF, and add text, images and a signature.','edit-pdf':'Click the page preview to place new text on it.','annotate':'Add a highlighted note anywhere on a page.','page-numbers':'Stamp page numbers where you want them.','watermark':'Add a faint text watermark across your pages.','sign-pdf':'Draw, type or upload a signature and place it.','redact':'Black out sensitive areas — removed for good, not just covered.','protect':'Lock a PDF with a password you choose.','unlock':'Remove a password from a PDF you own.','metadata':'See and edit the title, author and keywords inside a PDF.','compare':'Compare two PDFs and get a text difference report.','summarize':'Get the key sentences from a document, on your device.','form-fill':'Fill form fields, checkboxes and dropdowns inside a PDF.','qr-pdf':'Stamp a QR code or barcode onto PDF pages.','pdf-to-ppt':'Turn PDF pages into PowerPoint slides.','translate-pdf':'Translate PDF text Arabic, English and more, on-device.','pdf-a':'Make an archival PDF/A copy for long-term storage.'};
const cardText=t=>CARD_BLURBS[t.id]||t.desc;
const CAT_SUB={'Organize':'Merge, split, reorder and clean up pages','Optimize':'Smaller files, rescued documents, scanned text','Convert to PDF':'Bring documents and images into PDF','Convert from PDF':'Turn PDFs into images, text and Office files','Edit':'Mark up, sign and add to your pages','Security':'Locks, passwords and document details','Compare & AI':'Read, compare and summarize documents'};
const SLUGS={'scan':'scan-pdf','merge':'merge-pdf','split':'split-pdf','remove-pages':'remove-pages','extract-pages':'extract-pages','organize':'organize-pdf','rotate':'rotate-pdf','crop':'crop-pdf','compress':'compress-pdf','repair':'repair-pdf','ocr':'ocr-pdf','images-to-pdf':'jpg-to-pdf','html-to-pdf':'html-to-pdf','word-to-pdf':'word-to-pdf','pdf-to-jpg':'pdf-to-jpg','pdf-to-png':'pdf-to-png','pdf-to-text':'pdf-to-text','pdf-to-word':'pdf-to-word','pdf-to-excel':'pdf-to-excel','pdf-to-markdown':'pdf-to-markdown','pdf-editor':'pdf-editor','edit-pdf':'edit-pdf','annotate':'annotate-pdf','page-numbers':'page-numbers','watermark':'watermark-pdf','sign-pdf':'sign-pdf','redact':'redact-pdf','protect':'protect-pdf','unlock':'unlock-pdf','metadata':'pdf-metadata','compare':'compare-pdf','summarize':'summarize-pdf','form-fill':'fill-pdf-form','qr-pdf':'add-qr-code-to-pdf','pdf-to-ppt':'pdf-to-ppt','translate-pdf':'translate-pdf','pdf-a':'pdf-to-pdfa'};
/* Per-tool pages (v4.5.0): <body data-tool="<id>"> marks a static tool
   page (/<slug>/). app.js opens that tool at boot and never rewrites the
   URL there — the address already names the tool. On the home SPA,
   openTool mirrors that same clean /<slug>/ path (v4.6.1). */
const PAGE_TOOL=(document.body&&document.body.dataset&&document.body.dataset.tool)||null;function clearSearch(){const si=$('searchInput');if(si)si.value='';renderTools('')}
let activeCat='All';
const EASY_CATS={'All':null,'Organize':['Organize','Optimize'],'Convert':['Convert to PDF','Convert from PDF'],'Edit & Sign':['Edit'],'Security & more':['Security','Compare & AI']};
function setCat(c){activeCat=c;renderTools(($('searchInput')||{}).value||'')}
function renderTools(filter=''){
  const q=filter.trim().toLowerCase();
  const card=t=>`<a class="card glass" href="/${SLUGS[t.id]}/" onclick="openTool('${t.id}');return false"><span class="icchip"><span class="ic-in">${icon(t.icon,22)}</span></span><span class="cardtxt"><h3>${t.name}</h3><p>${expandDesc(cardText(t))}</p></span><span class="cardarr" aria-hidden="true">${icon('chevron-right',18)}</span></a>`;
  let html='';
  if(!q){
    const pop=POPULAR.map(id=>TOOLS.find(t=>t.id===id)).filter(Boolean);
    const rest=TOOLS;
    try{const rec=JSON.parse(localStorage.getItem('pdfstow-recent')||'[]').map(id=>TOOLS.find(t=>t.id===id)).filter(Boolean).slice(0,6);if(rec.length)html+=`<section class="cat" id="recent"><h2>Recent tools</h2><div class="grid popgrid">${rec.map(card).join('')}</div></section>`}catch(e){}
    html+=`<section class="cat" id="popular"><h2>Popular tools</h2><div class="grid popgrid">${pop.map(card).join('')}</div></section>`;
    const SECTIONS=[['Organize PDF',['Organize']],['Compress & Repair',['Optimize']],['Convert PDF',['Convert to PDF','Convert from PDF']],['Edit & Sign',['Edit']],['Security & More',['Security','Compare & AI']]];
    for(const [title,cats] of SECTIONS){const list=rest.filter(t=>cats.includes(t.cat));if(list.length)html+=`<section class="cat"><h2>${title}</h2><div class="grid">${list.map(card).join('')}</div></section>`}
  }else{
    const list=TOOLS.filter(t=>searchMatch(t,q));
    if(list.length)html=`<section class="cat"><div class="shead"><h2>${list.length} matching tool${list.length===1?'':'s'}</h2></div><div class="grid">${list.map(card).join('')}</div></section>`;
  }
  const sm=$('searchMeta');if(sm)sm.classList.add('hidden');
  $('tools').innerHTML=html||`<div class="emptystate glass"><p>No tools match \u201c${esc(filter.trim())}\u201d. Try a shorter word — or browse them all.</p><button class="btn" type="button" onclick="clearSearch()">Show all tools</button></div>`;
}
$('searchInput').addEventListener('input',e=>renderTools(e.target.value));
/* B-Easy hero drop: file stays in memory, user picks what to do with it. */
(function(){const dz=$('heroDrop'),fi=$('heroFile'),ch=$('heroChoose');if(!dz||!fi||!ch)return;let pending=[];
function offer(list){pending=[...list].filter(f=>/\.pdf$/i.test(f.name));if(!pending.length){toast('Please choose a PDF file.');return}
 ch.innerHTML='<b>'+esc(pending[0].name)+'</b><span>What do you want to do?</span>'+POPULAR.map(id=>{const t=TOOLS.find(x=>x.id===id);return '<button type="button" class="choosebtn" data-tool="'+id+'">'+t.name+'</button>'}).join('');
 ch.classList.remove('hidden');ch.querySelectorAll('.choosebtn').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const fs2=pending;openTool(b.dataset.tool);addFiles(fs2)}))}
dz.addEventListener('click',e=>{if(e.target.closest('.choosebtn'))return;fi.click()});
dz.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.target.closest('.choosebtn')){e.preventDefault();fi.click()}});
fi.addEventListener('change',()=>{offer(fi.files);fi.value=''});
['dragover','dragenter'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add('drag')}));
['dragleave','drop'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove('drag')}));
dz.addEventListener('drop',e=>offer(e.dataTransfer.files));
const sb=$('searchBtn');if(sb)sb.addEventListener('click',()=>{const si=$('searchInput');si.focus();si.dispatchEvent(new Event('input',{bubbles:true}))});})();
/* ===== V4.6.0: real search — results dropdown under the hero bar =====
   Matches name, card blurb, category and a synonym map; a result behaves
   exactly like its card (same /<slug>/ anchor + openTool intercept). The
   grid filter above still runs; the dropdown is the primary surface, so
   it owns the match / no-match messaging (searchMeta stays hidden). */
const SEARCH_KEYS={'scan':'camera photo scanner photograph paper document snap picture to pdf','merge':'combine join together add append attach stitch bind multiple two files into one','split':'separate apart divide cut break extract pages ranges','remove-pages':'delete pages erase drop blank remove page','extract-pages':'pull out pages save selected copy pages','organize':'reorder arrange pages order sort move shuffle sequence','rotate':'turn sideways upside down flip orientation landscape portrait','crop':'trim cut margins resize page edges','compress':'shrink smaller reduce size squeeze optimize optimise lighter 100kb 200kb 500kb 1mb target under kb mb email size','repair':'fix broken damaged corrupt recover wont open error','ocr':'scan scanned searchable recognition text from image arabic hindi language','images-to-pdf':'picture photo image jpg jpeg png convert photos into','html-to-pdf':'html web page website convert','word-to-pdf':'word doc docx convert document','pdf-to-jpg':'picture photo image jpg jpeg convert pages','pdf-to-png':'picture photo image png convert pages','pdf-to-text':'text txt words extract copy text','pdf-to-word':'word doc docx editable convert','pdf-to-excel':'excel spreadsheet xlsx table rows csv convert','pdf-to-markdown':'markdown md convert','pdf-editor':'edit change fix words typo editor write fill form fillable add image logo stamp highlight draw shape link replace find','edit-pdf':'add text write on type fill','annotate':'note comment highlight sticky markup draw','page-numbers':'number numbering stamp footer header pagination','watermark':'stamp overlay faint text draft confidential background','sign-pdf':'sign signature autograph esign e-sign electronic add signature signed','redact':'black out hide censor sensitive remove text cover mask','protect':'password lock encrypt secure add password','unlock':'password remove password decrypt unprotect open locked','metadata':'title author keywords properties info details rename','compare':'diff difference versus vs changes two versions','summarize':'summary key points tldr shorten brief ai','form-fill':'fill form fields checkbox dropdown application fillable complete','qr-pdf':'qr code barcode stamp link wifi scan code128','pdf-to-ppt':'powerpoint ppt pptx presentation slides convert','translate-pdf':'translate translation arabic english language convert text','pdf-a':'pdfa archive archival long term storage iso'};
const SEARCH_STOP=new Set(['pdf','pdfs','file','files','tool','tools','online','free','make','how','to','a','an','the','my','i','want','need','please','can','you','me','for','of','in','on','with','and','or','do','does','get','give','turn']);
function searchWords(q){const raw=q.toLowerCase().replace(/e-sign/g,'esign').split(/[^a-z0-9]+/).filter(Boolean);const kept=raw.filter(w=>!SEARCH_STOP.has(w));return (kept.length?kept:raw).map(w=>w.length>3&&w.endsWith('s')?w.slice(0,-1):w)}
function searchMatch(t,q){const words=searchWords(q);if(!words.length)return true;const h=(t.name+' '+t.desc+' '+cardText(t)+' '+t.cat+' '+(SEARCH_KEYS[t.id]||'')).toLowerCase();return words.every(w=>h.includes(w))}
(function(){
  const bar=document.querySelector('.search');const input=$('searchInput');
  if(!bar||!input||!bar.contains(input))return;
  const drop=document.createElement('div');drop.className='sdrop glass hidden';drop.setAttribute('role','listbox');drop.setAttribute('aria-label','Matching tools');document.body.appendChild(drop);
  const place=()=>{const r=bar.getBoundingClientRect();drop.style.left=r.left+'px';drop.style.top=(r.bottom+8)+'px';drop.style.width=r.width+'px'};
  let rows=[],sel=-1;
  const hay=t=>(t.name+' '+cardText(t)+' '+t.cat+' '+(SEARCH_KEYS[t.id]||'')).toLowerCase();
  function matches(q){
    const words=searchWords(q);if(!words.length)return[];
    const scored=[];
    TOOLS.forEach(t=>{if(!searchMatch(t,q))return;const nm=t.name.toLowerCase();scored.push({t,s:nm.includes(words[0])?0:(SEARCH_KEYS[t.id]||'').split(' ').includes(words[0])?1:2})});
    return scored.sort((a,b)=>a.s-b.s).slice(0,7).map(x=>x.t);
  }
  function close(){drop.classList.add('hidden');sel=-1;rows=[]}
  function open(q){
    const list=matches(q);
    if(!list.length){drop.innerHTML='<div class="snone">No tool matches \u201c'+esc(q.trim())+'\u201d \u2014 try \u201cmerge\u201d or \u201ccompress\u201d.</div>';rows=[];sel=-1}
    else{drop.innerHTML=list.map(t=>'<a class="sresult" role="option" href="/'+SLUGS[t.id]+'/" data-tool="'+t.id+'" onclick="openTool(\''+t.id+'\');return false"><span class="ic-in">'+icon(t.icon,20)+'</span><span class="st"><span class="sn">'+t.name+'</span><span class="sb">'+cardText(t)+'</span></span></a>').join('');rows=[...drop.querySelectorAll('.sresult')];sel=-1}
    place();drop.classList.remove('hidden');
  }
  function mark(){rows.forEach((r,i)=>{r.classList.toggle('sel',i===sel);r.setAttribute('aria-selected',i===sel?'true':'false')});input.setAttribute('aria-expanded','true');if(sel>=0&&rows[sel])rows[sel].scrollIntoView({block:'nearest'})}
  input.addEventListener('input',()=>{const sm=$('searchMeta');if(sm)sm.classList.add('hidden');const q=input.value;if(!q.trim()){close();return}open(q)});
  input.addEventListener('focus',()=>{if(input.value.trim())open(input.value)});
  input.addEventListener('keydown',e=>{
    if(e.key==='Escape'){close();return}
    if(drop.classList.contains('hidden'))return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!rows.length)return;sel=e.key==='ArrowDown'?(sel+1)%rows.length:(sel-1+rows.length)%rows.length;mark();return}
    if(e.key==='Enter'){const list=matches(input.value);if(list.length){e.preventDefault();const t=list[sel>=0?sel:0];close();input.blur();openTool(t.id)}}
  });
  drop.addEventListener('click',()=>close());
  window.addEventListener('scroll',()=>{if(drop.classList.contains('hidden'))return;const r=bar.getBoundingClientRect();if(r.bottom<0||r.top>window.innerHeight)close();else place()},{capture:true,passive:true});
  window.addEventListener('resize',()=>{if(!drop.classList.contains('hidden'))place()});
  document.addEventListener('pointerdown',e=>{if(!bar.contains(e.target)&&!drop.contains(e.target))close()});
})();
/* ===== V4.1 motion: scroll reveal for tool cards =====
   Cards start hidden ONLY under .js-anim (added pre-paint by the head init
   when motion is allowed), so no-JS / reduced-motion always sees content.
   IntersectionObserver reveals each card once, staggered per row via --rd;
   the reveal classes are removed after the transition so the normal card
   hover physics take over cleanly. Search re-renders reveal instantly. */
const reduceMotion=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
let revealIO=null;
function revealClean(el){el.classList.remove('rv','in','snap')}
function revealScan(instant){
  const els=[...document.querySelectorAll('.rv:not(.in)')];
  if(!els.length)return;
  if(instant||reduceMotion||!('IntersectionObserver' in window)){els.forEach(el=>{el.classList.add('in','snap');setTimeout(()=>revealClean(el),90)});return}
  if(!revealIO){revealIO=new IntersectionObserver(entries=>{entries.forEach(en=>{if(!en.isIntersecting)return;const el=en.target;revealIO.unobserve(el);el.classList.add('in');el.addEventListener('transitionend',function h(ev){if(ev.propertyName==='transform'){revealClean(el);el.removeEventListener('transitionend',h)}});setTimeout(()=>revealClean(el),1600)})},{threshold:.05,rootMargin:'0px 0px -2% 0px'})}
  els.forEach(el=>revealIO.observe(el));
}
/* Theme: a saved choice ('aurelia-theme') wins; until one exists, the theme follows the device (prefers-color-scheme), including live system switches. The pre-paint resolution lives in the inline init in index.html. */
const themeBtn=$('themeBtn');
function syncThemeBtn(){const d=document.documentElement.dataset.theme==='dark';themeBtn.innerHTML=icon(d?'sun':'moon',16)+' '+(d?'Light':'Dark')}
syncThemeBtn();
themeBtn.addEventListener('click',()=>{const h=document.documentElement;h.classList.add('theme-anim');setTimeout(()=>h.classList.remove('theme-anim'),520);const d=h.dataset.theme!=='dark';h.dataset.theme=d?'dark':'light';try{localStorage.setItem('aurelia-theme',d?'dark':'light')}catch(e){}syncThemeBtn()});
/* Auto theme: follow live system switches only while no choice is saved. */
try{const schemeMq=matchMedia('(prefers-color-scheme: dark)');const followScheme=e=>{let saved=null;try{saved=localStorage.getItem('aurelia-theme')}catch(err){}if(saved)return;document.documentElement.dataset.theme=e.matches?'dark':'light';syncThemeBtn()};if(schemeMq.addEventListener)schemeMq.addEventListener('change',followScheme);else if(schemeMq.addListener)schemeMq.addListener(followScheme)}catch(e){}

/* ================= Job / progress system (v3) =================
   Every run goes through startJob/endJob: the button locks with a
   "Working…" label (no double-runs, no lost clicks with zero feedback),
   long jobs report real per-page progress, OCR + page loops can be
   cancelled, and ANY failure — sync or async — surfaces a friendly
   error and unlocks the button. A watchdog keeps the user informed
   instead of staring at a frozen bar. */
let busy=false, jobCancelled=false, jobWatchdog=null, ocrWorker=null, ocrCancelReject=null;
const JOB_LABELS={'scan':'Building your PDF…','merge':'Merging PDFs…','split':'Splitting PDF…','remove-pages':'Removing pages…','extract-pages':'Extracting pages…','organize':'Reordering pages…','rotate':'Rotating pages…','crop':'Cropping PDF…','compress':'Compressing PDF…','repair':'Repairing PDF…','ocr':'Reading text (OCR)…','images-to-pdf':'Building your PDF…','html-to-pdf':'Converting HTML…','word-to-pdf':'Converting Word file…','pdf-to-jpg':'Converting pages to JPG…','pdf-to-png':'Converting pages to PNG…','pdf-to-text':'Extracting text…','pdf-to-word':'Converting to Word…','pdf-to-excel':'Building spreadsheet…','pdf-to-markdown':'Converting to Markdown…','pdf-editor':'Saving your edited PDF…','edit-pdf':'Adding your text…','annotate':'Adding your note…','page-numbers':'Adding page numbers…','watermark':'Adding watermark…','sign-pdf':'Stamping your signature…','redact':'Redacting — flattening pages…','protect':'Encrypting PDF…','unlock':'Unlocking PDF…','metadata':'Saving metadata…','compare':'Comparing PDFs…','summarize':'Summarizing…','form-fill':'Filling your form…','qr-pdf':'Stamping your code…','pdf-to-ppt':'Building slides…','translate-pdf':'Translating…','pdf-a':'Making archival copy…'};
function cancelError(){const e=new Error('Cancelled.');e.__cancelled=true;return e}
function setProg(p,text){const w=$('progWrap');if(w)w.classList.remove('hidden');if(typeof p==='number'){const pct=Math.round(Math.min(1,Math.max(0,p))*100);$('progBar').style.width=pct+'%';const pb=$('progBar').parentElement;if(pb){pb.setAttribute('role','progressbar');pb.setAttribute('aria-valuemin','0');pb.setAttribute('aria-valuemax','100');pb.setAttribute('aria-valuenow',String(pct));pb.setAttribute('aria-label','Progress')} const pr=$('progBar').parentElement;if(pr)pr.classList.remove('indet')}if(text)$('progText').textContent=text}
function tick(i,total,label){if(jobCancelled)throw cancelError();if(total>0)setProg(.05+.9*(i/total),(label||'Working')+' — '+i+' of '+total)}
function startJob(){busy=true;jobCancelled=false;const btn=$('processBtn');btn.disabled=true;btn.classList.remove('pulse');btn.textContent='Working…';$('resultBox').innerHTML='';setProg(.03,JOB_LABELS[current.id]||'Working…');$('status').textContent=JOB_LABELS[current.id]||'Working locally in your browser…';
  const cb=$('cancelBtn');if(cb)cb.classList.toggle('hidden',!CANCELLABLE.has(current.id));
  const pr0=$('progBar').parentElement;if(pr0)pr0.classList.add('indet');
  clearTimeout(jobWatchdog);jobWatchdog=setTimeout(()=>{if(busy)$('status').textContent='Still working — large files can take a while on this device. You can keep waiting, or Cancel and try a smaller file.'},45000)}
function endJob(){const pr1=$('progBar')&&$('progBar').parentElement;if(pr1)pr1.classList.remove('indet');$('cancelBtn')&&$('cancelBtn').classList.add('hidden');busy=false;clearTimeout(jobWatchdog);const btn=$('processBtn');btn.disabled=false;updateActionLabel()}
const CANCELLABLE=new Set(['scan','compress','pdf-to-jpg','pdf-to-png','ocr','images-to-pdf','unlock','pdf-to-word','pdf-to-excel','pdf-to-text','pdf-to-markdown','summarize','compare']);
$('cancelBtn').addEventListener('click',()=>{jobCancelled=true;$('status').textContent='Cancelling…';if(ocrWorker){const w=ocrWorker;ocrWorker=null;try{w.terminate()}catch(e){}}if(ocrCancelReject){const r=ocrCancelReject;ocrCancelReject=null;r(cancelError())}});
window.addEventListener('unhandledrejection',e=>{if(busy){reportError(e.reason);const fe=friendlyError(e.reason);setErrorStatus(fe);setProg(0);$('progWrap').classList.add('hidden');endJob()}});
function setErrorStatus(fe){$('status').innerHTML=icon('triangle-alert',16)+' '+esc(fe)}
/* Plain-words errors everywhere (Safwan, 2026-12-10 — ease-of-use item 1).
   The old friendlyError passed any short message through unless it matched
   a denylist, so raw library text ("WinAnsi cannot encode \u20B9", pdf-lib
   and pdf.js internals) could still reach the user. Now it is an ALLOWLIST:
   only messages WE wrote — thrown via userError() — are shown as-is. Every
   other error is mapped to a plain sentence saying what happened and what
   to do next; the raw text never reaches the screen. The real error still
   goes to the console and to Sentry (reportError), so debugging and error
   tracking keep the truth — only the user-facing words change. */
function userError(msg){const e=new Error(msg);e.__user=true;return e}
function reportError(e){if(!e||e.__cancelled||e.__user)return;try{console.error(e)}catch(_){}try{if(window.Sentry&&Sentry.captureException)Sentry.captureException(e)}catch(_){}}
function friendlyError(e){
  if(e&&e.__cancelled)return 'Cancelled — nothing was changed.';
  if(e&&e.__user&&e.message)return e.message;
  const m=String((e&&e.message)||e||''),name=(e&&e.name)||'',tool=(typeof current!=='undefined'&&current&&current.id)||'';
  if(/incorrect password|invalid password|wrong password/i.test(m))return 'That password didn\'t work. Check it and try again.';
  if(name==='PasswordException'||/no password given|needs? (a |its )?password|password[- ]protected|is encrypted|EncryptedPDF/i.test(m))return 'This PDF is password-protected. Remove the password first — the Unlock PDF tool can help if you know it — then try again.';
  if(/cannot encode|WinAnsi|encodeText|no glyph|glyph.*(missing|not)|character.*not (supported|available)/i.test(m))return 'Some characters in this text can\'t be printed by this tool\'s fonts. Remove special symbols or emoji and try again.';
  if(name==='RangeError'||/out of memory|allocation failed|invalid array length|array buffer|too large|maximum (call stack|size)|memory/i.test(m))return 'This file is too large for this device to handle here. Try a smaller file — under about 50 MB works best on phones.';
  if(/failed to fetch|network|load script|importScripts|fake worker|failed to load|loading chunk|dynamically imported/i.test(m))return 'Part of PDFStow couldn\'t load. Check your connection, reload the page, and try again.';
  if(/timed? ?out/i.test(m))return 'That took too long on this device. Try again with a smaller file, or fewer pages.';
  if(tool==='word-to-pdf'&&/central directory|zip|docx|mammoth|not a valid/i.test(m))return 'We couldn\'t read this Word file. It may be damaged, or it may not really be a .docx file — save it again as .docx and try again.';
  if((tool==='images-to-pdf'||tool==='scan')&&/image|decode|jpg|jpeg|png|soi|signature/i.test(m))return 'We couldn\'t read that image. Try a JPG or PNG photo instead.';
  if(/invalid pdf|no pdf header|failed to load pdf|InvalidPDF|missing pdf|not a pdf|corrupt|damaged|unexpected (eof|end)|invalid object|xref|trailer|parse|structure|header|object|dictionary|stream|font/i.test(m))return 'We couldn\'t read this file. It may be damaged — try another copy, or the Repair PDF tool.';
  return 'Something went wrong with this file. Please try again — or try a different copy of the file.'}

/* ================= Tool setup & options ================= */
function optFieldHTML(o){
  if(o.type==='select')return `<div class="field"><label for="opt_${o.key}">${o.label}</label><select id="opt_${o.key}">${o.options.map(v=>{const val=typeof v==='object'?v.v:v,lab=typeof v==='object'?v.l:v;return `<option value="${esc(val)}" ${val===o.def?'selected':''}>${esc(lab)}</option>`}).join('')}</select></div>`;
  if(o.type==='posgrid')return `<div class="field"><label>${o.label}</label><div class="posgrid" id="posgrid_${o.key}" role="radiogroup" aria-label="${o.label}"></div><input type="hidden" id="opt_${o.key}" value="${o.def}"><p class="pos-sentence" id="possent_${o.key}"></p></div>`;
  if(o.type==='checkbox')return `<div class="field checkfield"><label class="checkline"><input id="opt_${o.key}" type="checkbox"> ${o.label}</label></div>`;
  if(o.type==='password')return `<div class="field"><label for="opt_${o.key}">${o.label}</label><div class="pwwrap"><input id="opt_${o.key}" type="password" value="" autocomplete="new-password"><button type="button" class="eye" data-eye="${o.key}" aria-label="Show or hide password">${icon('eye',18)}</button></div><div id="pwhelp_${o.key}"></div></div>`;
  return `<div class="field"><label for="opt_${o.key}">${o.label}</label><input id="opt_${o.key}" type="${o.type}" value="${o.def||''}" placeholder="${o.placeholder||o.label}"></div>`;
}
const POS_WORDS={'top-left':'top left','top-center':'top center','top-right':'top right','middle-left':'middle left','center':'center','middle-right':'middle right','bottom-left':'bottom left','bottom-center':'bottom center','bottom-right':'bottom right'};
const POS_DOTS={'top-left':[14,14],'top-center':[50,14],'top-right':[86,14],'middle-left':[14,50],'center':[50,50],'middle-right':[86,50],'bottom-left':[14,86],'bottom-center':[50,86],'bottom-right':[86,86]};
function buildPosGrid(o){const g=$('posgrid_'+o.key);if(!g)return;g.innerHTML=Object.keys(POS_DOTS).map(v=>{const[x,y]=POS_DOTS[v];return `<button type="button" role="radio" aria-checked="${v===o.def}" data-pos="${v}" class="${v===o.def?'sel':''}" title="${POS_WORDS[v]}"><span class="dot" style="left:calc(${x}% - 4px);top:calc(${y}% - 4px)"></span></button>`}).join('');
  g.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{g.querySelectorAll('button').forEach(x=>{x.classList.remove('sel');x.setAttribute('aria-checked','false')});b.classList.add('sel');b.setAttribute('aria-checked','true');$('opt_'+o.key).value=b.dataset.pos;updatePosSentence(o.key)}));updatePosSentence(o.key)}
function updatePosSentence(key){const s=$('possent_'+key);if(!s||!current)return;const v=opt(key);if(current.id==='page-numbers')s.textContent='Number '+(parseInt(opt('first'))||1)+' will be placed on '+POS_WORDS[v]+' of the first page.';else if(current.id==='watermark')s.textContent='The watermark will sit at the '+POS_WORDS[v]+' of every page.'}
function wirePasswordWidgets(){document.querySelectorAll('[data-eye]').forEach(b=>b.addEventListener('click',()=>{const inp=$('opt_'+b.dataset.eye);if(inp){inp.type=inp.type==='password'?'text':'password';b.innerHTML=icon(inp.type==='text'?'eye-off':'eye',18)}}));
  if(current.id!=='protect')return;const pw=$('opt_password'),cf=$('opt_confirm'),help=$('pwhelp_password');
  if(help)help.innerHTML='<ul class="strength"><li data-k="len">At least 8 characters</li><li data-k="num">A number</li><li data-k="up">An UPPERCASE letter</li><li data-k="low">a lowercase letter</li></ul>';
  const check=()=>{const v=pw.value;const rules={len:v.length>=8,num:/\d/.test(v),up:/[A-Z]/.test(v),low:/[a-z]/.test(v)};if(help)help.querySelectorAll('li').forEach(li=>li.classList.toggle('ok',!!rules[li.dataset.k]));
    const ch=$('pwhelp_confirm');if(ch){if(cf.value&&v!==cf.value)ch.innerHTML='<div class="pwmatch bad">Passwords don\'t match yet</div>';else if(cf.value&&v===cf.value)ch.innerHTML='<div class="pwmatch good">'+icon('check',14)+' Passwords match</div>';else ch.innerHTML=''}};
  if(pw)pw.addEventListener('input',check);if(cf)cf.addEventListener('input',check)}
const LAZY_FOR={'word-to-pdf':'mammoth','pdf-to-excel':'xlsx','ocr':'tesseract','qr-pdf':'qrcode','pdf-to-ppt':'pptx'};
/* One-line deal under the dropzone (Safwan, 2026-12-10): the same plain
   promise on every tool, plus that tool's honest limit where it has one. */
const DEAL_LIMITS={'ocr':'17 languages, 5 pages at a time by default. Pick the document language first.','compress':'The smaller copy is image-based.','html-to-pdf':'Beta — text-based, layout is simplified.','word-to-pdf':'Beta — text-based, layout is simplified.','pdf-to-word':'Beta — text-based, layout is simplified.','pdf-to-excel':'Beta — table layout is not preserved.','pdf-to-markdown':'Beta — structure is approximate.','pdf-editor':'Editing is paused on rotated pages.','protect':'There is no recovery if you forget the password.','unlock':'You need the current password for a locked file.','form-fill':'Works on PDFs with real form fields. Flat scans: use Add Text.','qr-pdf':'Test-scan the code before printing.','pdf-to-ppt':'Beta — page image plus editable text.','translate-pdf':'On-device only — needs supported Chrome; nothing is uploaded.','pdf-a':'Archival copy; strict archives may still validate.'};
function openTool(id){current=TOOLS.find(t=>t.id===id);try{const rec=[id,...JSON.parse(localStorage.getItem('pdfstow-recent')||'[]').filter(x=>x!==id)].slice(0,6);localStorage.setItem('pdfstow-recent',JSON.stringify(rec))}catch(e){}files=[];scanState.clear();metaLoaded=false;if(!PAGE_TOOL){/* v4.6.1: the address bar takes the tool's clean path, exactly like
     its standalone page — never a hash. file:// (local QC harness only)
     cannot change path via the History API, so it keeps the legacy hash
     write there; production is https-only. */
    try{if(/^https?:$/.test(location.protocol))history.pushState({tool:id},'','/'+SLUGS[id]+'/');else history.replaceState(null,'','#/'+id)}catch(e){}}if(LAZY_FOR[id])loadLib(LAZY_FOR[id]).catch(()=>{});ensureToolLibs(id).catch(()=>{});/* v4.7.2: also prefetch this tool's core libraries in the background — opening a tool is the earliest signal of intent, and the fetch then overlaps choosing a file instead of blocking the run. */$('homeView').classList.add('hidden');$('toolView').classList.remove('hidden');
  $('toolTitle').innerHTML='<span class="title-ic">'+icon(current.icon,24)+'</span>'+esc(current.name);$('toolDesc').innerHTML=expandDesc(current.desc);
  const n=$('toolNote'); if(current.note){n.textContent=current.note;n.classList.toggle('tag',current.note.trim().split(/\s+/).length<=3);n.classList.remove('hidden')}else n.classList.add('hidden');
  $('fileInput').accept=current.accept;$('fileInput').multiple=!!current.multiple;
  $('acceptHint').textContent='Accepts: '+current.accept+(current.multiple?' · multiple files':' · single file')+' · works best under ~50 MB per file on phones';
  const deal=$('dealLine');if(deal)deal.textContent='Free. No sign-up. Your files never leave your device.'+(DEAL_LIMITS[current.id]?' '+DEAL_LIMITS[current.id]:'');
  $('sigWrap').classList.toggle('hidden',!current.sig); if(current.sig){initSig();const sw=$('sigWrap'),vw=$('visualWrap');if(sw&&vw&&vw.parentNode&&vw.previousElementSibling!==sw)vw.parentNode.insertBefore(sw,vw)}
  let optsHtml=(current.opts||[]).map(optFieldHTML).join('');
  if(current.id==='scan')optsHtml='<div class="scan-actions"><label class="btn primary" for="scanCamInput">'+icon('camera',16)+' Take a photo</label><input id="scanCamInput" type="file" accept="image/*" capture="environment" class="hidden"><label class="btn secondary" for="fileInput">'+icon('plus',16)+' Add photos</label><p class="pm-hint">On a phone, “Take a photo” opens your camera. Your photos are processed on this device and never uploaded.</p></div>'+optsHtml;
  if(current.id==='form-fill')optsHtml='<div class="meta-view" id="formView">Choose a PDF form above — its fields will appear here, ready to fill.</div>'+optsHtml;
  if(current.id==='metadata')optsHtml='<div class="meta-view" id="metaView">Choose a PDF above — its current title, author, subject & keywords will appear here, ready to edit.</div>'+optsHtml;
  $('toolOpts').className='opts'+(current.id==='metadata'?' meta-opts':'');$('toolOpts').innerHTML=optsHtml;
  (current.opts||[]).filter(o=>o.type==='posgrid').forEach(buildPosGrid);
  wirePasswordWidgets();
  if(current.id==='scan'){const ci=$('scanCamInput');if(ci)ci.addEventListener('change',e=>{addFiles([...e.target.files]);e.target.value=''})}
  if(current.id==='split'){const m=$('opt_mode');if(m)m.addEventListener('change',()=>{updateActionLabel();refreshToolInfo()})}
  if(current.id==='page-numbers'){const fnum=$('opt_first');if(fnum)fnum.addEventListener('input',()=>updatePosSentence('position'))}
  wrapAdvanced();$('toolOpts').onchange=()=>{if($('resultBox').innerHTML){$('resultBox').innerHTML='';$('status').textContent='Options changed — run the tool again for a fresh result.'}}; updateActionLabel(); refreshToolInfo();
  resetTool(false); window.scrollTo({top:0,behavior:'smooth'});}
/* File-bound state must never leak into the next file: page selections,
   order text, editor ops (via buildVisual), signature pad visibility and
   metadata values all belong to the previous document. User preferences
   (angle, watermark text, level…) deliberately survive. */
function resetPerFileState(){['pages','order'].forEach(k=>{const el=$('opt_'+k);if(el)el.value=''});const pg=$('opt_page');if(pg)pg.value='1';metaLoaded=false;
  const sw=$('sigWrap');if(sw&&!(current&&current.sig))sw.classList.add('hidden')}
function resetTool(clear=true){if(clear){files=[];resetPerFileState()}renderFileList();clearVisual();$('resultBox').innerHTML='';$('status').textContent='';setProg(0);$('progWrap').classList.add('hidden');refreshToolInfo();if(clear){$('fileInput').value='';const dz2=$('dropZone');if(dz2)dz2.scrollIntoView({behavior:'smooth',block:'center'})}}
function opt(k){const el=$('opt_'+k);if(!el)return '';return el.type==='checkbox'?el.checked:el.value}
const dz=$('dropZone');['dragover','dragenter'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.add('drag')}));['dragleave','drop'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.remove('drag')}));
dz.addEventListener('drop',e=>addFiles([...e.dataTransfer.files]));
/* The whole dropzone is the button (audit fix #8): tapping anywhere in the
   dashed box opens the picker — the label inside already triggers it, so
   skip clicks that land on the label to avoid a double-open. */
dz.addEventListener('click',e=>{if(e.target.closest('label')||e.target===$('fileInput'))return;$('fileInput').click()});
dz.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('fileInput').click()}});
$('fileInput').addEventListener('change',e=>{addFiles([...e.target.files]);e.target.value=''});
/* Enter in a text/number/password option runs the tool (keyboard users
   should not have to tab to the button). */
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||busy)return;const t=e.target;if(!t||!t.closest||!t.closest('#toolOpts'))return;if(t.tagName==='TEXTAREA'||t.type==='checkbox'||t.type==='range')return;e.preventDefault();const b=$('processBtn');if(b&&!b.disabled)b.click()});
/* Dropping a file anywhere else must not navigate the browser to it
   (work lost); on a tool page, treat it as adding the file. Paste too. */
['dragover','drop'].forEach(ev=>document.addEventListener(ev,e=>{e.preventDefault();if(ev==='drop'&&current&&!$('toolView').classList.contains('hidden')&&e.dataTransfer&&e.dataTransfer.files.length&&!e.target.closest('#dropZone'))addFiles([...e.dataTransfer.files])}));
document.addEventListener('paste',e=>{if(!current||$('toolView').classList.contains('hidden'))return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;const fs2=e.clipboardData&&[...e.clipboardData.files];if(fs2&&fs2.length){e.preventDefault();addFiles(fs2)}});
function addFiles(list){if(!list||!list.length)return;const acc=((current&&current.accept)||'').split(',').map(a=>a.trim().toLowerCase()).filter(Boolean);
  const bad=acc.length?list.find(f=>!acc.some(a=>f.name.toLowerCase().endsWith(a))):null;
  if(bad){const ext=(bad.name.split('.').pop()||'').toUpperCase();toast('That tool needs '+acc.map(a=>a.replace('.','').toUpperCase()).join(' or ')+' — \u201c'+bad.name+'\u201d is a '+ext+' file, so it was not added.')}
  let good=acc.length?list.filter(f=>acc.some(a=>f.name.toLowerCase().endsWith(a))):list.slice();
  const empty=good.find(f=>!f.size);
  if(empty){toast('\u201c'+empty.name+'\u201d is empty (0 bytes), so it was not added. Choose the real file and try again.');good=good.filter(f=>f.size)}
  if(!good.length)return;
  const big=good.find(f=>f.size>100*1048576),big50=good.find(f=>f.size>50*1048576);
  if(big)toast('\u201c'+big.name+'\u201d is very large ('+fmt(big.size)+') — processing may be slow or run out of memory on this device.');
  else if(big50)toast('\u201c'+big50.name+'\u201d is '+fmt(big50.size)+' — large files can be slow on a phone. Works best under ~50 MB per file.');
  if(current&&current.multiple){const dup=good.find(f=>files.some(x=>x.name===f.name&&x.size===f.size));if(dup)toast('“'+dup.name+'” is already in the list — it was added again. Remove one copy if that was a mistake.')}
  else if(files.length&&good[0]!==files[0])toast('Replaced “'+files[0].name+'” with “'+good[0].name+'”.');
  if(!(current&&current.multiple))resetPerFileState();
  files=current&&current.multiple?files.concat(good):good.slice(0,1);$('resultBox').innerHTML='';$('status').textContent='';renderFileList();onFilesChanged()}
/* ---------- File cards: real first-page thumbnail + page count (benchmark A) ---------- */
const probeCache=new WeakMap();
function probePdf(f){if(probeCache.has(f))return probeCache.get(f);const p=(async()=>{try{await ensurePdfJs();const raw=await bytes(f);const pdf=await GD({data:raw.slice()}).promise;let thumb='';try{const pg=await pdf.getPage(1);const base=pg.getViewport({scale:1});const vp=pg.getViewport({scale:176/base.width});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;thumb=c.toDataURL('image/jpeg',.82)}catch(e){}return{pages:pdf.numPages,thumb}}catch(e){return{pages:0,thumb:'',err:(e&&(e.name==='PasswordException'||/password/i.test(e.message||'')))?'password':'damaged'}}})();probeCache.set(f,p);return p}
function renderFileList(){const el=$('fileList');if(!el)return;const dzc=$('dropZone');if(dzc)dzc.classList.toggle('compact',files.length>0);if(!files.length){el.innerHTML='';return}const multi=current&&current.multiple;
  el.innerHTML=files.map((f,i)=>{const isImg=/\.(jpe?g|png|webp)$/i.test(f.name)||/^image\//.test(f.type);const isPdf=/\.pdf$/i.test(f.name);
    return `<div class="fileitem" data-idx="${i}">${multi&&files.length>1?`<span class="draghandle" data-drag title="Drag to reorder" aria-hidden="true">${icon('grip',18)}</span>`:``}${isPdf?`<img class="fthumb" data-thumb alt="">`:isImg?`<img class="fthumb" data-thumb src="${URL.createObjectURL(f)}" alt=""${current&&current.id==='scan'?` style="transform:rotate(${((scanState.get(f)||{}).rot||0)}deg)"`:''}>`:`<span class="fthumb-ic">${icon(current?current.icon:'file-text',24)}</span>`}<span class="fname" title="${esc(f.name)}">${i+1}. ${esc(f.name)}<span class="fmeta" data-meta>${fmt(f.size)}</span></span><span class="fbtns">${current&&current.id==='scan'?`<button type="button" class="chipbtn" title="Rotate this page 90 degrees" onclick="rotateScanFile(${i})">${icon('rotate-cw',15)}</button>`:''}${multi&&files.length>1?`<button type="button" class="chipbtn" title="Move up" onclick="moveFile(${i},-1)">${icon('arrow-up',15)}</button><button type="button" class="chipbtn" title="Move down" onclick="moveFile(${i},1)">${icon('arrow-down',15)}</button>`:''}<button type="button" class="chipbtn rm" title="Remove file" onclick="removeFile(${i})">${icon('x',15)}</button></span></div>`}).join('')
  +`<div class="filebar"><span id="fileCount">${files.length} file${files.length>1?'s':''} ready</span><button type="button" class="chipbtn wide" onclick="resetTool()">${icon('x',15)} Clear all</button>${multi?`<label class="btn secondary addmore" for="fileInput">${icon('plus',15)} Add more files</label>`:''}</div>`;
  el.querySelectorAll('.fileitem').forEach(item=>attachFileDrag(item));
  files.forEach((f,i)=>{if(!/\.pdf$/i.test(f.name))return;probePdf(f).then(info=>{if(files[i]!==f)return;const item=el.querySelector(`.fileitem[data-idx="${i}"]`);if(!item)return;const img=item.querySelector('[data-thumb]');if(img&&info.thumb)img.src=info.thumb;const meta=item.querySelector('[data-meta]');if(meta&&info.pages)meta.textContent=fmt(f.size)+' · '+info.pages+' page'+(info.pages>1?'s':'');else if(meta&&info.err){meta.textContent=fmt(f.size)+' · '+(info.err==='password'?'🔒 password-protected':'⚠ couldn\u2019t read this PDF');item.classList.add('filebad')}refreshToolInfo()})});
  updateActionLabel()}
function clearStaleResult(){if($('resultBox').innerHTML){$('resultBox').innerHTML='';$('status').textContent='Files changed — run the tool again for a fresh result.'}}
function removeFile(i){files.splice(i,1);clearStaleResult();renderFileList();onFilesChanged()}
function moveFile(i,d){const j=i+d;if(j<0||j>=files.length)return;const t=files[i];files[i]=files[j];files[j]=t;clearStaleResult();renderFileList();onFilesChanged()}
/* Drag-to-reorder for multi-file lists (merge/scan/images/compare):
   grip handle only, touch-action:none on the handle so a phone drag
   never fights page scroll; arrows stay for keyboard/precise moves.
   DOM order is rearranged live; files[] commits on release. */
function attachFileDrag(item){
  const handle=item.querySelector('[data-drag]');if(!handle)return;
  handle.addEventListener('pointerdown',e=>{
    e.preventDefault();const startY=e.clientY,grabOff=e.clientY-item.getBoundingClientRect().top;let dragging=false,moved=false;
    try{handle.setPointerCapture(e.pointerId)}catch(_){}
    const move=ev=>{const dy=ev.clientY-startY;
      if(!dragging&&Math.abs(dy)>4){dragging=true;item.classList.add('dragging')}
      if(!dragging)return;
      /* geometric target: elementFromPoint would hit the dragged item itself */
      const sibs=[...item.parentNode.querySelectorAll('.fileitem')].filter(x=>x!==item);
      for(const tEl of sibs){const r=tEl.getBoundingClientRect();const mid=r.top+r.height/2;
        const before=item.compareDocumentPosition(tEl)&Node.DOCUMENT_POSITION_PRECEDING;
        if(before&&ev.clientY<mid){item.parentNode.insertBefore(item,tEl);moved=true;break}
        if(!before&&ev.clientY>mid){item.parentNode.insertBefore(item,tEl.nextSibling);moved=true;break}}
      item.style.transform='';const ir=item.getBoundingClientRect();
      item.style.transform=`translateY(${ev.clientY-grabOff-ir.top}px)`};
    const up=()=>{item.classList.remove('dragging');item.style.transform='';
      window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);
      if(moved){const order=[...item.parentNode.querySelectorAll('.fileitem')].map(x=>parseInt(x.dataset.idx));
        if(order.length===files.length&&order.every(n=>files[n])){files=order.map(n=>files[n]);clearStaleResult();renderFileList();onFilesChanged()}}};
    window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)});
}
let lastResult=null,batchCollect=null;
function download(blob,name,label,cls){if(batchCollect){if(!cls)batchCollect.push({blob,name});return null}const a=document.createElement('a');lastResult={blob,name,a};a.href=URL.createObjectURL(blob);a.download=name;
  if(cls){a.className=cls;a.textContent=label||('Download '+name);$('resultBox').appendChild(a);return a}
  a.innerHTML=icon('download',18);a.appendChild(document.createTextNode(' '+(label||('Download '+name))));a.className='btn dlbtn';const b=document.createElement('div');b.className='dlrow';b.appendChild(a);const s=document.createElement('span');s.className='dlmeta';s.textContent=fmt(blob.size);b.appendChild(s);$('resultBox').appendChild(b);return a}
/* Result panel (benchmark C): tool-specific success line, sizes, a
   "Continue to" row of related tools, and the privacy line. The download
   anchor stays the FIRST <a> in #resultBox. */
const SUCCESS_LINES={'scan':()=>'Your PDF is ready!','merge':()=>'PDFs merged!','split':()=>'PDF split!','remove-pages':m=>m,'extract-pages':()=>'Pages extracted!','organize':()=>'Pages reorganized!','rotate':()=>'Pages rotated!','crop':()=>'PDF cropped!','compress':()=>'PDF compressed!','repair':()=>'PDF repaired!','ocr':()=>'Text recognized!','images-to-pdf':()=>'Your PDF is ready!','html-to-pdf':()=>'Your PDF is ready!','word-to-pdf':()=>'Your PDF is ready!','pdf-to-jpg':()=>'Images created!','pdf-to-png':()=>'Images created!','pdf-to-text':()=>'Text extracted!','pdf-to-word':()=>'Word file created!','pdf-to-excel':()=>'Spreadsheet created!','pdf-to-markdown':()=>'Markdown created!','pdf-editor':m=>m,'edit-pdf':()=>'Text added!','annotate':()=>'Note added!','page-numbers':()=>'Page numbers added!','watermark':()=>'Watermark added!','sign-pdf':()=>'Document signed!','redact':()=>'Redaction complete — the hidden text is gone for good.','protect':()=>'PDF protected!','unlock':()=>'PDF unlocked!','metadata':()=>'Metadata saved!','compare':()=>'Comparison ready!','summarize':()=>'Summary ready!','form-fill':()=> 'Form filled!','qr-pdf':()=> 'Code stamped!','pdf-to-ppt':()=> 'Slides created!','translate-pdf':()=> 'Translation ready!','pdf-a':()=> 'Archival copy ready!'};
function done(msg,extraHtml,headOpt){if(batchCollect)return msg;setProg(1,'Done');$('status').textContent=msg;toast(msg);
  const rb=$('resultBox');const head=document.createElement('div');head.className='result-head';head.innerHTML=icon(headOpt&&headOpt.icon?headOpt.icon:'circle-check',22)+' '+esc(headOpt&&headOpt.text?headOpt.text:(SUCCESS_LINES[current.id]||(()=> 'Done!'))(msg));if(headOpt&&headOpt.flat){const hi=head.querySelector('svg');if(hi)hi.style.color='var(--muted)'}rb.insertBefore(head,rb.firstChild);
  if(extraHtml){const x=document.createElement('div');x.className='result-extra';x.innerHTML=extraHtml;rb.appendChild(x)}
  if(lastResult&&rb.querySelector('a[download]')){const lr=lastResult;const act=document.createElement('div');act.className='result-actions';act.style.cssText='display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0';
    const rn=document.createElement('input');rn.type='text';rn.value=lr.name.replace(/\.[^.]+$/,'');rn.setAttribute('aria-label','Rename file before download');rn.style.cssText='flex:1;min-width:160px;max-width:320px';rn.title='Rename before download';
    rn.addEventListener('input',()=>{const ext=(lr.name.match(/\.[^.]+$/)||[''])[0];const nn=(rn.value.trim()||'download')+ext;lr.a.download=nn;lr.name=nn;const tn=[...lr.a.childNodes].find(n=>n.nodeType===3);if(tn)tn.textContent=' Download '+nn});
    const mkBtn=(label,fn)=>{const b=document.createElement('button');b.type='button';b.className='chipbtn wide';b.textContent=label;b.addEventListener('click',fn);return b};
    act.appendChild(rn);
    act.appendChild(mkBtn('Share',async()=>{const file=new File([lr.blob],lr.name,{type:lr.blob.type||'application/octet-stream'});if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:lr.name})}catch(e){}}else{const txt=encodeURIComponent('I made this with PDFStow — free PDF tools, no uploads: https://pdfstow.com');window.open('https://wa.me/?text='+txt,'_blank');toast('Download the file first, then attach it in WhatsApp or email.')}}));
    act.appendChild(mkBtn('WhatsApp',()=>{window.open('https://wa.me/?text='+encodeURIComponent('I made this with PDFStow — free PDF tools, no uploads: https://pdfstow.com'),'_blank');toast('Download the file first, then attach it in WhatsApp.')}));
    act.appendChild(mkBtn('Email',()=>{location.href='mailto:?subject='+encodeURIComponent(lr.name)+'&body='+encodeURIComponent('Made with PDFStow — free PDF tools, no uploads: https://pdfstow.com\n\nDownload the file first, then attach it to this email.')}));
    if(/pdf|image/.test(lr.blob.type))act.appendChild(mkBtn('Print',()=>{const w=window.open(URL.createObjectURL(lr.blob),'_blank');if(w)setTimeout(()=>{try{w.print()}catch(e){}},1200)}));
    rb.appendChild(act);
    /* thumbnail preview */
    (async()=>{try{let url='';if(lr.blob.type.startsWith('image/'))url=URL.createObjectURL(lr.blob);
      else if(lr.blob.type==='application/pdf'&&window.pdfjsLib){const pdf=await GD({data:new Uint8Array(await lr.blob.arrayBuffer())}).promise;const pg=await pdf.getPage(1);const vp=pg.getViewport({scale:.6});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:g,viewport:vp}).promise;url=c.toDataURL('image/jpeg',.8)}
      if(url){const fig=document.createElement('figure');fig.className='wm-preview';fig.innerHTML='<img alt="Preview of your result" style="max-width:260px;border:1px solid var(--card-stroke);border-radius:10px"><figcaption>Preview — page 1 of your download.</figcaption>';fig.querySelector('img').src=url;rb.insertBefore(fig,act)}}catch(e){}})();}
  const rel=TOOLS.filter(t=>t.cat===current.cat&&t.id!==current.id).slice(0,4);
  const cont=document.createElement('div');cont.className='continue';cont.innerHTML='<span class="cont-label">Continue to</span>'+rel.map(t=>PAGE_TOOL?`<a class="cont-chip" href="/${SLUGS[t.id]}/">${icon(t.icon,15)} ${t.name}</a>`:`<button type="button" class="cont-chip" onclick="openTool('${t.id}')">${icon(t.icon,15)} ${t.name}</button>`).join('')+`<button type="button" class="cont-chip" onclick="resetTool()">${icon('rotate-ccw',15)} New task</button>`;rb.appendChild(cont);
  const pv=document.createElement('p');pv.className='privacy-note';pv.innerHTML=icon('lock',13)+' Processed 100% locally — your file never left this device.';rb.appendChild(pv);setTimeout(()=>rb.scrollIntoView({behavior:'smooth',block:'start'}),60)}
function infoDone(msg){if(batchCollect)throw userError(msg);setProg(0);$('progWrap').classList.add('hidden');$('status').textContent=msg;toast(msg)}
async function bytes(f){return new Uint8Array(await f.arrayBuffer())}
function parseRanges(str,total){const out=new Set(); if(!str||!str.trim())return null; str.split(',').map(s=>s.trim()).filter(Boolean).forEach(p=>{if(p.includes('-')){let[a,b]=p.split('-').map(x=>parseInt(x)); if(isNaN(a))a=1; if(isNaN(b)||p.trim().endsWith('-'))b=total; for(let i=Math.max(1,a);i<=Math.min(total,b);i++)out.add(i-1)}else{const n=parseInt(p);if(n>=1&&n<=total)out.add(n-1)}});return [...out].sort((a,b)=>a-b)}
function wrapText(text,font,size,maxW){
  if(needsCanvasText(text))font={widthOfTextAtSize:(t,s)=>measureScriptText(t,s)};
  /* A single word wider than the line is split into fitting chunks first,
     so it wraps instead of running off the page (Add Text long text fix). */
  const words=[];text.split(/\s+/).forEach(w=>{
    if(!w||font.widthOfTextAtSize(w,size)<=maxW){words.push(w);return}
    let rest=w;while(rest&&font.widthOfTextAtSize(rest,size)>maxW){
      let n=1;while(n<rest.length&&font.widthOfTextAtSize(rest.slice(0,n+1),size)<=maxW)n++;
      words.push(rest.slice(0,n));rest=rest.slice(n)}
    if(rest)words.push(rest)});
  const lines=[];let line='';for(const w of words){const t=line?line+' '+w:w;if(font.widthOfTextAtSize(t,size)>maxW&&line){lines.push(line);line=w}else line=t}if(line)lines.push(line);return lines}
/* Add Text long text overflow (Bug Queue): edit-pdf used to draw the whole
   string on one line, so long text ran off the page with a success message.
   drawWrappedText wraps it to the room left from the anchor point to the
   page edge — in the direction the text runs, given the page rotation —
   and shifts the block so no line crosses the opposite edge either.
   rot is the page rotation (0/90/180/270); the text is drawn rotated by
   it, exactly as displayToPdfPoint + drawText did before. */

/* Complex scripts (Indic, CJK, Hangul): pdf-lib/fontkit glyph
   positioning breaks conjuncts and matras (verified visually
   2026-12-22), and a CJK font subset measures 8.8 MB. The browser
   shapes these scripts perfectly with system fonts, so added text
   in them is rendered to a transparent PNG at 4x and placed as an
   image — visually correct in every language, no download. Trade-off
   stated honestly: that added text is a picture, not selectable. */
const COMPLEX_SCRIPT_RE=/[\u0900-\u0D7F\u0F00-\u0FFF\u1000-\u109F\u1780-\u17FF\u3400-\u9FFF\uAC00-\uD7A3]/;
const SCRIPT_RE=/[\u0400-\u04FF\u0590-\u08FF\u0E00-\u0E7F\u3040-\u30FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
/* Mixed script+Latin (e.g. Arabic + CONFIDENTIAL): the bundled script
   subsets have no Latin glyphs, so shape the whole string on canvas
   like complex scripts. Pure script keeps its embedded font. */
function needsCanvasText(text){return COMPLEX_SCRIPT_RE.test(text)||(SCRIPT_RE.test(text)&&/[A-Za-z]/.test(text))}
function measureScriptText(text,size){
  const c=document.createElement('canvas').getContext('2d');
  c.font=size+'px "Noto Sans Devanagari","Noto Sans Malayalam","Noto Sans Tamil","Noto Sans Bengali","Noto Sans CJK SC","Noto Sans KR","Noto Naskh Arabic","Noto Sans Arabic","Noto Sans Hebrew","Noto Sans Thai",sans-serif';
  return c.measureText(text).width;
}
async function drawTextSmart(p,text,opts){
  if(!needsCanvasText(text)){p.drawText(text,opts);return}
  const size=opts.size||12,scale=4;
  const wPt=Math.max(1,measureScriptText(text,size));
  const c=document.createElement('canvas');
  c.width=Math.ceil(wPt*scale)+8;c.height=Math.ceil(size*scale*1.6);
  const g=c.getContext('2d');
  g.font=(size*scale)+'px "Noto Sans Devanagari","Noto Sans Malayalam","Noto Sans Tamil","Noto Sans Bengali","Noto Sans CJK SC","Noto Sans KR","Noto Naskh Arabic","Noto Sans Arabic","Noto Sans Hebrew","Noto Sans Thai",sans-serif';
  const col=opts.color||rgb(0,0,0);
  g.fillStyle='rgb('+Math.round((col.red??0)*255)+','+Math.round((col.green??0)*255)+','+Math.round((col.blue??0)*255)+')';
  g.textBaseline='alphabetic';
  g.fillText(text,4,size*scale*1.15);
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));
  const img=await p.doc.embedPng(await blob.arrayBuffer());
  const hPt=c.height/scale,descent=hPt-size*1.15;
  const rot=opts.rotate?opts.rotate.angle:0;
  const rad=rot*Math.PI/180;
  p.drawImage(img,{x:opts.x+Math.sin(rad)*descent,y:opts.y-Math.cos(rad)*descent,width:c.width/scale,height:hPt,rotate:degrees(rot),opacity:opts.opacity});
}
async function drawWrappedText(p,text,font,size,x,y,rot,color){
  const {width:W,height:H}=p.getSize();const M=36;const lh=size*1.2;
  /* Run direction (along the text) and line direction (to the next line),
     in unrotated page space: a rotated page's text runs up / left / down. */
  const run=rot===90?[0,1]:rot===180?[-1,0]:rot===270?[0,-1]:[1,0];
  const ln=rot===90?[1,0]:rot===180?[0,1]:rot===270?[-1,0]:[0,-1];
  const dimRun=run[0]?W:H,dimLine=ln[0]?W:H;
  const aRun=run[0]?x:y,aLine=ln[0]?x:y;
  /* Room from the anchor to the page edge along the run direction. */
  let avail=(run[0]>0||run[1]>0)?dimRun-aRun-M:aRun-M;
  let ax=x,ay=y;
  if(avail<120){ /* Clicked too close to the edge: pull the anchor back so
      at least a word's worth of line fits, instead of starting off the
      page (a word wider than the line still breaks — see wrapText). */
    if(run[0]>0)ax=W-M-120;else if(run[0]<0)ax=M+120;
    else if(run[1]>0)ay=H-M-120;else ay=M+120;
    avail=120}
  const lines=wrapText(text,font,size,Math.max(20,avail));
  /* Shift the whole block along the line direction so the first line's
     ascenders and the last line's descenders both stay on the page.
     s is the coordinate along the line direction (s = d * u, where u is
     x or y and d is +1/-1): the block spans s0-size*.8 .. s0+(n-1)*lh,
     and the page spans sMin..sMax along that axis. */
  const d=ln[0]||ln[1];
  const s0=d*aLine,sMin=d>0?M:-(dimLine-M),sMax=d>0?dimLine-M:-M;
  const lo=s0-size*.8,hi=s0+(lines.length-1)*lh+size*.2;
  let shift=0;if(lo<sMin)shift+=sMin-lo;if(hi+shift>sMax)shift-=hi+shift-sMax;
  const ox=ax+ln[0]*shift,oy=ay+ln[1]*shift;
  for(let li=0;li<lines.length;li++)await drawTextSmart(p,lines[li],{x:ox+ln[0]*li*lh,y:oy+ln[1]*li*lh,size,font,color,rotate:degrees(rot)});
  return lines}
async function textToPdfDoc(text,title='Document'){const doc=await PDFDocument.create();let font=await doc.embedFont(StandardFonts.Helvetica);font=await fontForText(doc,text,font);let page=doc.addPage([595,842]);let y=800;const addPage=()=>{page=doc.addPage([595,842]);y=800}; for(const raw of text.split(/\n/)){const lines=raw===''?['']:wrapText(raw,font,11,495);for(const l of lines){if(y<50)addPage();await drawTextSmart(page,l,{x:50,y,size:11,font,color:rgb(.1,.1,.1)});y-=16}}doc.setTitle(title);return doc}
/* Scanned image-only PDFs have no text layer: extraction returns empty
   pages. Never hand back an empty file with a success message (Meera
   watch 2026-12-11) — say so in plain words and point at OCR. */
const NO_TEXT_MSG='No readable text found in this PDF \u2014 it looks like scanned images rather than text. Try the \u201cOCR PDF\u201d tool first to turn the scans into text.';
function hasReadableText(pages){return pages.some(p=>p.trim())}
function scannedPagesNote(pages){const n=pages.filter(p=>!p.trim()).length;return n?' Note: '+n+' page(s) had no readable text (they look scanned) \u2014 the OCR PDF tool can read those.':''}
/* Arabic/RTL extraction (2026-12-22, Safwan report): Chrome-printed and
   many gov-style Arabic PDFs store glyphs in VISUAL order as Arabic
   presentation-form code points, glyph by glyph. Joining pdf.js items
   left-to-right (the old code) reversed every word and spaced every
   letter in Text/Word/Markdown/Excel/Compare/Summarize. Fix at the
   source, same approach the Editor already used (peComputeLines):
   group items into baseline lines; an RTL-dominant line is read in
   mirrored-x order (rightmost item first — digits/Latin runs stay whole
   items, so their internal order survives), then NFKC maps presentation
   forms back to plain letters. LibreOffice-style logical-order Arabic
   reads correctly the same way (its phrases are whole items placed
   right-to-left). LTR lines keep the old left-to-right join and the
   wide-gap column breaks PDF to Excel splits on. */
const EXTRACT_RTL_RE=/[\u0590-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
function extractLineText(items){
  const joined=items.map(it=>it.str).join('');
  let rc=0,letters=0;for(const ch of joined){if(EXTRACT_RTL_RE.test(ch))rc++;if(/\p{L}/u.test(ch))letters++}
  const rtl=rc>0&&letters>0&&rc/letters>.3;
  let sorted=items.slice().filter(it=>!(rtl&&it.w<0.01&&!it.str.trim())).sort((a,b)=>rtl?(b.x-a.x)||(b.w-a.w):a.x-b.x);
  /* Lam-alef ligatures arrive as one item whose presentation-form
     chars are in visual order (alef then lam); logical order is lam
     then alef. Reverse presentation-form chars inside an item —
     plain-letter items (LibreOffice phrases, Chrome word fragments)
     are already logical and must not be touched. */
  sorted=sorted.map(it=>/[\uFB50-\uFDFF\uFE70-\uFEFF]/.test(it.str)&&[...it.str].length>1
    ?{...it,str:[...it.str].reverse().join('')}:it);
  if(!rtl){
    /* Arabic words embedded in an LTR line (mixed invoice lines):
       their items sit in visual order, so flip each run of RTL items
       and NFKC it, leaving the Latin around it untouched. */
    const out=[];let run=[];
    const flush=()=>{run.reverse().forEach(it=>out.push({...it,str:it.str.normalize('NFKC')}));run=[]};
    sorted.forEach((it,i)=>{if(EXTRACT_RTL_RE.test(it.str)||(run.length&&!it.str.trim()&&sorted[i+1]&&EXTRACT_RTL_RE.test(sorted[i+1].str)))run.push(it);else{flush();out.push(it)}});flush();
    sorted=out;
  }
  let line='',prev=null;
  for(const it of sorted){
    if(prev){
      const fontH=prev.size||10;
      const gap=rtl?prev.x-(it.x+it.w):it.x-(prev.x+prev.w);
      if(gap>fontH*.8&&!/\s$/.test(line)&&!/^\s/.test(it.str))line+='   ';
      else if(!rtl&&gap>fontH*(/[\u0900-\u0D7F\u0E00-\u0E7F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7A3]/.test(joined)?.8:.25)&&!/\s$/.test(line)&&!/^\s/.test(it.str)&&line)line+=' ';
    }
    line+=it.str;prev=it;
  }
  line=line.replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g,'');
  if(rtl)line=line.normalize('NFKC');
  /* CJK radical forms (Chrome print) -> ordinary ideographs. */
  line=line.replace(/[\u2F00-\u2FD5\u31C0-\u31EF]/g,c=>c.normalize('NFKC'));
  /* Indic pre-base vowel signs are stored before their consonant in
     visual order (Malayalam/Bengali/Tamil Chrome prints): swap back
     to logical consonant+sign, then NFC composes two-part signs. */
  line=line.replace(/([\u09BF\u09C7\u09C8\u0B92\u0BC6\u0BC7\u0BC8\u0D46\u0D47\u0D48])([\u0900-\u0D7F])/g,'$2$1').normalize('NFC');
  return line.replace(/[ \t]+$/,'');
}
async function extractText(pdfBytes,onProg){const pdf=await GD({data:pdfBytes.slice()}).promise;let pages=[];for(let i=1;i<=pdf.numPages;i++){const pg=await pdf.getPage(i);const tc=await pg.getTextContent();
  const raw=[];tc.items.forEach(it=>{if(typeof it.str!=='string')return;raw.push({str:it.str,x:it.transform[4],y:it.transform[5],w:it.width||0,size:Math.hypot(it.transform[1],it.transform[3])||10})});
  const groups=[];raw.forEach(r=>{if(!r.str&&!r.w)return;let g=groups.find(g=>Math.abs(g.y-r.y)<=Math.max(2,r.size*.55));if(!g){g={y:r.y,items:[]};groups.push(g)}g.items.push(r)});
  groups.sort((a,b)=>b.y-a.y);
  pages.push(groups.map(g=>extractLineText(g.items)).join('\n'));
  if(onProg)onProg(i,pdf.numPages)}return pages}
async function firstPagePreview(pdfBytes){try{const pdf=await GD({data:pdfBytes.slice()}).promise;const pg=await pdf.getPage(1);const vp=pg.getViewport({scale:1.3});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;const cx=c.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:cx,viewport:vp}).promise;const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));if(!blob)return '';return '<figure class="wm-preview"><img src="'+URL.createObjectURL(blob)+'" alt="Preview of page 1 with your watermark"><figcaption>Page 1 with your watermark — your download looks exactly like this.</figcaption></figure>'}catch(e){return ''}}
async function renderPages(pdfBytes,scale=2,type='image/jpeg',quality=.85,onProg){const pdf=await GD({data:pdfBytes.slice()}).promise;const out=[];for(let i=1;i<=pdf.numPages;i++){if(jobCancelled)throw cancelError();const pg=await pdf.getPage(i);const vp=pg.getViewport({scale});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;out.push(await new Promise(r=>c.toBlob(r,type,quality)));if(onProg)onProg(i,pdf.numPages)}return out}
function baseName(f){return f.name.replace(/\.[^.]+$/,'')}

/* ================= Signature: draw / type / upload, transparent art =================
   The stamped image is sigArt — an offscreen canvas cropped to the ink, with a
   TRANSPARENT background (the pad is never filled), so no white box can land
   on the document. Draw, Type and Upload all produce sigArt. */
let sigCtx, sigArt=null, sigDrawn=false, stampArt=null, sigPenColor='#111111', sigTypeFont="'Segoe Script','Brush Script MT',cursive", sigTypeColor='#111111', sigWired=false;
function cropToInk(src,padPx=8){try{const w=src.width,h=src.height;if(!w||!h)return null;const g=src.getContext('2d');const d=g.getImageData(0,0,w,h).data;let minX=w,minY=h,maxX=-1,maxY=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(d[(y*w+x)*4+3]>10){if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y}}if(maxX<0)return null;minX=Math.max(0,minX-padPx);minY=Math.max(0,minY-padPx);maxX=Math.min(w-1,maxX+padPx);maxY=Math.min(h-1,maxY+padPx);const out=document.createElement('canvas');out.width=maxX-minX+1;out.height=maxY-minY+1;out.getContext('2d').drawImage(src,minX,minY,out.width,out.height,0,0,out.width,out.height);return out}catch(e){return src}}
function makeTransparent(src){try{const out=document.createElement('canvas');out.width=src.width;out.height=src.height;const g=out.getContext('2d');g.drawImage(src,0,0);const d=g.getImageData(0,0,out.width,out.height);for(let i=0;i<d.data.length;i+=4){const r=d.data[i],gg=d.data[i+1],b=d.data[i+2];const m=Math.min(r,gg,b);if(m>235)d.data[i+3]=0;else if(m>200)d.data[i+3]=Math.round(d.data[i+3]*(235-m)/35)}g.putImageData(d,0,0);return cropToInk(out,6)||out}catch(e){return src}}
function setSigArt(canvas){sigArt=canvas;sigDrawn=!!canvas;const sv=$('sigSaveLocal');if(sv&&sv.checked&&canvas){try{localStorage.setItem('pdfstow-sig',canvas.toDataURL('image/png'))}catch(e){}}const ss=$('signSize');if(ss)ss.disabled=!sigDrawn;if(ed&&ed.kind==='sign-pdf')drawEdOverlay();updateActionLabel()}
function refreshSigArtFromPad(){const c=$('sigpad');if(!c)return;setSigArt(cropToInk(c))}
function initSig(){const c=$('sigpad');if(!c)return;sigCtx=c.getContext('2d');sigCtx.lineWidth=($('sigPenWidth')?+$('sigPenWidth').value:3);sigCtx.lineCap='round';sigCtx.lineJoin='round';sigCtx.strokeStyle=sigPenColor;let down=false,last;
  const pos=e=>{const r=c.getBoundingClientRect();const p=e.touches?e.touches[0]:e;return{x:(p.clientX-r.left)*(c.width/r.width),y:(p.clientY-r.top)*(c.height/r.height)}};
  const strokeMove=e=>{if(!down)return;const p=pos(e);sigCtx.beginPath();sigCtx.moveTo(last.x,last.y);sigCtx.lineTo(p.x,p.y);sigCtx.stroke();last=p;if(e.cancelable)e.preventDefault()};
  const strokeEnd=()=>{if(!down)return;down=false;window.removeEventListener('mousemove',strokeMove);window.removeEventListener('mouseup',strokeEnd);window.removeEventListener('touchmove',strokeMove);window.removeEventListener('touchend',strokeEnd);refreshSigArtFromPad()};
  // Move/up are tracked on the WINDOW during a stroke: if the layout shifts
  // mid-draw (a heavy preview finishing rendering above the pad), the stroke
  // still completes instead of silently losing its end.
  c.onmousedown=c.ontouchstart=e=>{down=true;last=pos(e);e.preventDefault();window.addEventListener('mousemove',strokeMove);window.addEventListener('mouseup',strokeEnd);window.addEventListener('touchmove',strokeMove,{passive:false});window.addEventListener('touchend',strokeEnd)};
  if(sigWired)return;sigWired=true;
  document.querySelectorAll('.sigtab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.sigtab').forEach(x=>{const on=x===b;x.classList.toggle('sel',on);x.setAttribute('aria-pressed',on?'true':'false')});$('sigDrawPane').classList.toggle('hidden',b.dataset.sigtab!=='draw');$('sigTypePane').classList.toggle('hidden',b.dataset.sigtab!=='type');$('sigUploadPane').classList.toggle('hidden',b.dataset.sigtab!=='upload')}));
  document.querySelectorAll('[data-sigcolor]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-sigcolor]').forEach(x=>x.classList.toggle('sel',x===b));sigPenColor=b.dataset.sigcolor;if(sigCtx)sigCtx.strokeStyle=sigPenColor}));
  document.querySelectorAll('[data-sigfont]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-sigfont]').forEach(x=>x.classList.toggle('sel',x===b));sigTypeFont=b.dataset.sigfont;syncSigTypePrev()}));
  document.querySelectorAll('[data-sigtype-color]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-sigtype-color]').forEach(x=>x.classList.toggle('sel',x===b));sigTypeColor=b.dataset.sigtypeColor;syncSigTypePrev()}));
  const nm=$('sigName');if(nm)nm.addEventListener('input',syncSigTypePrev);
  const use=$('sigTypeUse');if(use)use.addEventListener('click',()=>{const name=(nm?nm.value:'').trim();if(!name){toast('Type your name first.');return}const t=document.createElement('canvas');const g=t.getContext('2d');const size=110;g.font=size+'px '+sigTypeFont;const w=Math.max(10,Math.ceil(g.measureText(name).width));t.width=w+24;t.height=size*1.5;const g2=t.getContext('2d');g2.font=size+'px '+sigTypeFont;g2.fillStyle=sigTypeColor;g2.textBaseline='middle';g2.fillText(name,12,t.height/2);setSigArt(cropToInk(t,6)||t);toast('Signature ready — drag it into place on the preview above.')});
  const sf=$('sigFile');if(sf)sf.addEventListener('change',()=>{const f=sf.files&&sf.files[0];if(!f)return;const img=new Image();img.onload=()=>{const t=document.createElement('canvas');const maxW=900;const sc=Math.min(1,maxW/img.width);t.width=Math.round(img.width*sc);t.height=Math.round(img.height*sc);t.getContext('2d').drawImage(img,0,0,t.width,t.height);setSigArt(($('sigTransparent')&&$('sigTransparent').checked)?makeTransparent(t):(cropToInk(t,6)||t));URL.revokeObjectURL(img.src);toast('Signature image ready — drag it into place on the preview above.')};img.src=URL.createObjectURL(f);sf.value=''});
  const pw=$('sigPenWidth');if(pw)pw.addEventListener('input',()=>{if(sigCtx)sigCtx.lineWidth=+pw.value});
  const tr=$('sigTransparent');if(tr)tr.addEventListener('change',()=>{if(tr.checked&&sigArt)setSigArt(makeTransparent(sigArt))});
  const sv=$('sigSaveLocal');if(sv){try{const saved=localStorage.getItem('pdfstow-sig');if(saved){sv.checked=true;const im=new Image();im.onload=()=>{const t=document.createElement('canvas');t.width=im.width;t.height=im.height;t.getContext('2d').drawImage(im,0,0);setSigArt(t);const h=$('sigSaveHint');if(h)h.textContent='Saved signature loaded from this device. Untick to delete it.'};im.src=saved}}catch(e){}
    sv.addEventListener('change',()=>{try{if(sv.checked&&sigArt)localStorage.setItem('pdfstow-sig',sigArt.toDataURL('image/png'));else if(!sv.checked)localStorage.removeItem('pdfstow-sig')}catch(e){}toast(sv.checked?'Signature will be saved on this device only.':'Saved signature deleted from this device.')})}
  const stf=$('sigStampFile');if(stf)stf.addEventListener('change',()=>{const f=stf.files&&stf.files[0];if(!f)return;const img=new Image();img.onload=()=>{const t=document.createElement('canvas');const maxW=900;const sc=Math.min(1,maxW/img.width);t.width=Math.round(img.width*sc);t.height=Math.round(img.height*sc);t.getContext('2d').drawImage(img,0,0,t.width,t.height);stampArt=($('sigTransparent')&&$('sigTransparent').checked)?makeTransparent(t):t;$('sigStampPrev').innerHTML='<img alt="Company stamp" style="max-width:180px;max-height:90px;border:1px solid var(--card-stroke);border-radius:8px;padding:6px" src="'+stampArt.toDataURL('image/png')+'">';$('sigStampRemove').classList.remove('hidden');URL.revokeObjectURL(img.src);toast('Company stamp ready — it goes under your signature.')};img.src=URL.createObjectURL(f);stf.value=''});
  const strm=$('sigStampRemove');if(strm)strm.addEventListener('click',()=>{stampArt=null;$('sigStampPrev').innerHTML='';strm.classList.add('hidden')});
}
function syncSigTypePrev(){const p=$('sigTypePrev');if(!p)return;const name=($('sigName')&&$('sigName').value.trim())||'Your name';p.textContent=name;p.style.fontFamily=sigTypeFont;p.style.color=sigTypeColor}
function clearSig(){const c=$('sigpad');sigCtx&&sigCtx.clearRect(0,0,c.width,c.height);setSigArt(null)}

/* ================= Visual page manager + placement editors =================
   All overlay positions are stored as fractions of the page (0..1), so preview
   size / device width never matter. PDF y-axis is flipped at stamp time:
   pdfY = pageH - (fy + fh) * pageH. Edit and Annotate are rotation-aware
   (displayToPdfPoint, below) — Sign, Redact and the PDF Editor still
   assume page rotation 0 (the editor pauses on rotated pages). */
const VISUAL_PM={'remove-pages':'remove','extract-pages':'extract','organize':'organize','rotate':'rotate'};
const EDITOR_TOOLS=['crop','sign-pdf','edit-pdf','annotate','redact','pdf-editor'];
let pm=null, ed=null, pe=null, peFail=null, visualSeq=0;
/* clearVisual is the chokepoint where pm/ed state dies — Reset and
   last-file removal both pass through here, and renderFileList's empty
   branch never refreshes the label. Recompute the action label from the
   cleared state, or state-dependent labels (Redact's "Cover N area(s)",
   Merge's "Merge N PDFs", selection counts…) keep their stale text. */
function clearVisual(){visualSeq++;pm=null;ed=null;pe=null;peFail=null;const w=$('visualWrap');if(w){w.innerHTML='';w.classList.add('hidden')}const sw=$('sigWrap');if(sw&&!(current&&current.sig))sw.classList.add('hidden');updateActionLabel()}
function onFilesChanged(){if(!current)return;const needs=VISUAL_PM[current.id]||current.id==='split'||EDITOR_TOOLS.includes(current.id);if(needs&&files.length&&/\.pdf$/i.test(files[0].name))buildVisual();else if(!files.length)clearVisual();
  if(current.id==='metadata'&&files.length)loadMetadataView();if(current.id==='form-fill'&&files.length)loadFormFields();refreshToolInfo()}
async function loadMetadataView(){const view=$('metaView');if(!view||!files.length)return;const srcFile=files[0];metaLoaded=false;try{await ensurePdfLib();const doc=await PDFDocument.load(await bytes(srcFile));if(files[0]!==srcFile)return;const cur={title:doc.getTitle()||'',author:doc.getAuthor()||'',subject:doc.getSubject()||'',keywords:doc.getKeywords()||''};metaLoaded=true;
  const row=(k,v)=>'<div class="meta-row"><b>'+k+'</b><span>'+(esc(v)||'<em>— empty —</em>')+'</span></div>';
  view.innerHTML='<div class="meta-head">Currently stored in this PDF</div><div class="meta-rows">'+row('Title',cur.title)+row('Author',cur.author)+row('Subject',cur.subject)+row('Keywords',cur.keywords)+'</div><div class="meta-note">The fields below are filled in with these values — edit them, blank a field to clear it, then save.</div>';
  const set=(k,v)=>{const el=$('opt_'+k);if(el)el.value=v};set('title',cur.title);set('author',cur.author);set('subject',cur.subject);set('keywords',cur.keywords)}catch(e){view.textContent='Could not read this PDF\'s metadata — it may be damaged or password-protected.'}}
function refreshToolInfo(){const el=$('toolInfo');if(!el||!current)return;let txt='';
  // Page count arrives asynchronously via the file-card probe; read it back
  // from the card's meta line ("1.0 MB · 14 pages") once it lands.
  const metaEl=document.querySelector('.fileitem [data-meta]');const m=metaEl?/· (\d+) page/.exec(metaEl.textContent):null;const pages=m?parseInt(m[1]):0;
  if(current.id==='pdf-to-jpg'&&pages)txt=pages+' JPG image'+(pages>1?'s':'')+' will be created — one per page'+(pages>1?', delivered as a ZIP file.':'.');
  else if(current.id==='pdf-to-png'&&pages)txt=pages+' PNG image'+(pages>1?'s':'')+' will be created — one per page'+(pages>1?', delivered as a ZIP file.':'.');
  else if(current.id==='split'&&pages){const mode=opt('mode');if(mode==='each')txt=pages+' PDFs will be created — one per page, delivered as a ZIP file.';else if(mode==='pick')txt='Tap pages in the preview — the ones you pick are combined into 1 PDF.'}
  el.textContent=txt;el.classList.toggle('hidden',!txt)}
/* ---------- Plain labels, collapsed advanced, friendly errors ---------- */
const HIDE_OPTS={'remove-pages':['pages'],'extract-pages':['pages'],'organize':['order'],'rotate':['angle','pages'],'edit-pdf':['page'],'annotate':['page'],'redact':['page'],'crop':['left','right','top','bottom']};
function wrapAdvanced(){if(!current)return;const hide=HIDE_OPTS[current.id];if(!hide)return;const box=$('toolOpts');if(!box)return;
  const fields=[...box.querySelectorAll('.field')].filter(f=>{const inp=f.querySelector('input,select,textarea');return inp&&hide.includes(inp.id.replace('opt_',''))});
  if(!fields.length)return;const det=document.createElement('details');det.className='adv';det.innerHTML='<summary>Advanced options — type instead of tapping</summary>';
  const grid=document.createElement('div');grid.className='opts';fields.forEach(f=>grid.appendChild(f));det.appendChild(grid);box.appendChild(det)}
function updateActionLabel(){const btn=$('processBtn');if(!btn||!current||busy)return;const n=files.length;const sel=pm?pm.sel.size:0;let label=current.name;
  if(current.id==='merge')label=n>1?'Merge '+n+' PDFs':'Merge PDF';
  else if(current.id==='remove-pages')label=sel?'Remove '+sel+' page'+(sel>1?'s':''):'Remove pages';
  else if(current.id==='extract-pages')label=sel?'Extract '+sel+' page'+(sel>1?'s':''):'Extract pages';
  else if(current.id==='split'){const m=opt('mode');label=m==='pick'?(sel?'Extract '+sel+' pages as one PDF':'Extract picked pages'):'Split PDF'}
  else if(current.id==='organize')label='Save new order';
  else if(current.id==='rotate')label=(pm&&Object.values(pm.rot).some(a=>a))?'Save rotated PDF':'Rotate all pages';
  else if(current.id==='sign-pdf')label='Place signature & download';
  else if(current.id==='pdf-editor')label='Save edited PDF';
  else if(current.id==='edit-pdf')label='Add text & download';
  else if(current.id==='annotate')label='Add note & download';
  else if(current.id==='redact')label=ed&&ed.boxes.length?'Cover '+ed.boxes.length+' area'+(ed.boxes.length>1?'s':'')+' & download':'Cover areas & download';
  else if(current.id==='scan')label=n?'Make PDF from '+n+' photo'+(n>1?'s':''):'Make PDF';
  else if(current.id==='images-to-pdf')label=n>1?'Make PDF from '+n+' images':'Make PDF';
  else if(current.id==='compare')label='Compare the 2 PDFs';
  btn.textContent=label;btn.classList.toggle('pulse',n>0);btn.disabled=current.id==='pdf-editor'&&!(pe&&(pe.ops.length||pe.pn.on));const pfh=$('preFileHint');if(pfh)pfh.classList.toggle('hidden',n>0)}
async function buildVisual(){
  const seq=++visualSeq;pm=null;ed=null;pe=null;peFail=null;const w=$('visualWrap');if(!w)return;const wasHidden=w.classList.contains('hidden');w.classList.remove('hidden');w.innerHTML='<p class="vload">Rendering page previews…</p>';
  try{await ensurePdfJs()}catch(e){if(seq===visualSeq)w.innerHTML='<p class="vload">The preview library could not be loaded — check your connection and reload the page.</p>';return}
  let pdf;try{const raw=await bytes(files[0]);pdf=await GD({data:raw.slice()}).promise}catch(e){if(seq===visualSeq){const pwErr=e&&(e.name==='PasswordException'||/password/i.test(e.message||''));
    if(current&&current.id==='pdf-editor'){peFail=pwErr?'password':'render';w.innerHTML='<p class="vload">'+(pwErr?'This PDF is password-protected, so the editor can\u2019t open it. If you know the password, take the protection off with the Unlock PDF tool first — then editing works as normal.':'Could not render a preview of this file, so the editor can\u2019t open it. The file may be damaged — the Repair PDF tool may help.')+'</p>'}
    else w.innerHTML='<p class="vload">'+(pwErr?'This PDF is password-protected. If the tool has a password field, enter it there — or take the protection off first with the Unlock PDF tool.':'Could not render previews for this file. The options below still work.')+'</p>'}return}
  if(seq!==visualSeq||!current)return;
  if(VISUAL_PM[current.id])buildPageManager(pdf,VISUAL_PM[current.id]);
  else if(current.id==='split'){buildPageManager(pdf,'pick');const m=$('opt_mode');if(m)m.addEventListener('change',updateActionLabel)}
  else if(current.id==='pdf-editor')buildPdfEditor(pdf);
  else buildEditor(pdf,current.id);
  updateActionLabel();
  if(wasHidden&&VISUAL_PM[current.id])setTimeout(()=>{const vw=$('visualWrap');if(vw&&visualSeq===seq)vw.scrollIntoView({behavior:'smooth',block:'start'})},80);
}
/* ---------- Page Manager (Remove / Extract / Organize / Rotate / Split-pick) ---------- */
function buildPageManager(pdf,mode){
  pm={mode,pdf,count:pdf.numPages,sel:new Set(),order:[...Array(pdf.numPages).keys()],rot:{},deleted:new Set(),blanks:0,rendered:new Set(),thumbEls:{}};
  const hints={remove:'Tap pages to mark them for removal.',extract:'Tap pages to extract.',organize:'Drag the grip handle on a page — or use '+icon('chevron-left',13)+' '+icon('chevron-right',13)+' — to reorder. Tap '+icon('trash-2',13)+' to take a page out, or add a blank page.',rotate:'Tap '+icon('rotate-cw',13)+' on a page to rotate just that page 90°.',pick:'If “How to split” is set to “Pick pages”, tap the pages to pull out together as one PDF.'};
  $('visualWrap').innerHTML=`<div class="pm"><div class="pm-toolbar"><strong>Pages (${pm.count})</strong><span class="pm-hint">${hints[mode]||''}</span>${(mode==='remove'||mode==='extract'||mode==='pick')?'<button type="button" class="chipbtn wide" onclick="pmSelectAll()">Select all</button><button type="button" class="chipbtn wide" onclick="pmClearSel()">Clear</button>':''}${mode==='organize'?'<button type="button" class="chipbtn wide" onclick="pmAddBlank()">+ Add blank page</button>':''}<span id="pmSelInfo" class="pm-info"></span></div><div class="thumbgrid mode-${mode}" id="thumbGrid"></div></div>`;
  const grid=$('thumbGrid');
  for(let i=0;i<pm.count;i++)grid.appendChild(makeThumb(i));
  pmSync();pmInfo();
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting){renderThumb(parseInt(en.target.dataset.idx));io.unobserve(en.target)}})},{rootMargin:'240px'});Object.values(pm.thumbEls).forEach(d=>{if(d.dataset.idx>=0)io.observe(d)})}else for(let i=0;i<pm.count;i++)renderThumb(i);
}
function makeThumb(i){const mode=pm.mode;const d=document.createElement('div');d.className='thumb';d.dataset.idx=i;
  d.innerHTML=`<div class="thumb-wrap"><canvas></canvas><div class="thumb-fallback" style="display:none">${icon('file',30)}<span>Preview unavailable</span></div>${mode==='remove'?'<div class="thumb-x">'+icon('x',46)+'</div>':''}${(mode==='extract'||mode==='pick')?'<div class="thumb-check">'+icon('check',38)+'</div>':''}${mode==='rotate'?'<button type="button" class="rotbtn" title="Rotate this page 90°">'+icon('rotate-cw',18)+'</button>':''}${mode==='organize'?'<span class="thumb-drag" data-drag title="Drag to reorder" aria-hidden="true">'+icon('grip',16)+'</span><button type="button" class="thumb-del" title="Remove this page from the new document">'+icon('trash-2',15)+'</button>':''}</div>${mode==='organize'?'<div class="thumb-move"><button type="button" class="chipbtn" data-mv="first" title="Move to first">'+icon('chevrons-left',15)+'</button><button type="button" class="chipbtn" data-mv="-1" title="Move earlier">'+icon('chevron-left',15)+'</button><button type="button" class="chipbtn" data-mv="1" title="Move later">'+icon('chevron-right',15)+'</button><button type="button" class="chipbtn" data-mv="last" title="Move to last">'+icon('chevrons-right',15)+'</button></div>':''}<div class="thumb-label">Page ${i+1}</div>`;
  pm.thumbEls[i]=d;
  if(mode==='remove'||mode==='extract'||mode==='pick'){d.addEventListener('click',()=>{if(pm.sel.has(i))pm.sel.delete(i);else pm.sel.add(i);d.classList.toggle('sel',pm.sel.has(i));pmSync();pmInfo()})}
  if(mode==='rotate'){d.querySelector('.rotbtn').addEventListener('click',ev=>{ev.stopPropagation();pm.rot[i]=((pm.rot[i]||0)+90)%360;d.querySelector('canvas').style.transform='rotate('+pm.rot[i]+'deg)';pmInfo()})}
  if(mode==='remove'||mode==='extract'||mode==='pick'||mode==='organize'){d.tabIndex=0;d.setAttribute('role','button');
    d.setAttribute('aria-label','Page '+(i+1)+(mode==='organize'?'. Arrow keys move it, Home and End send it to the start or end.':'. Press Enter to select or clear it.'));
    d.addEventListener('keydown',ev=>{if(mode==='organize'){if(ev.key==='ArrowLeft'){ev.preventDefault();moveThumb(i,-1);d.focus()}else if(ev.key==='ArrowRight'){ev.preventDefault();moveThumb(i,1);d.focus()}else if(ev.key==='Home'){ev.preventDefault();moveThumb(i,'first');d.focus()}else if(ev.key==='End'){ev.preventDefault();moveThumb(i,'last');d.focus()}}
      else if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();d.click();d.setAttribute('aria-pressed',pm.sel.has(i)?'true':'false')}});
    if(mode!=='organize')d.setAttribute('aria-pressed','false')}
  if(mode==='organize'){d.querySelectorAll('[data-mv]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();moveThumb(i,b.dataset.mv)}));d.querySelector('.thumb-del').addEventListener('click',ev=>{ev.stopPropagation();pmToggleDelete(i)});attachThumbDrag(d)}
  return d}
/* V4.6.1: thumbnail renders are SERIALIZED through one promise chain and
   retried once. The old code fired every visible page render at once and
   swallowed any failure in an empty catch after marking the page rendered —
   on a phone with a 21+ page file, one dropped render left a permanently
   empty white box (Safwan's Page 20). Renders now happen at 300px wide
   (>= 2x the card's CSS width, retina-crisp), and a page that genuinely
   fails twice shows the in-card "Preview unavailable" fallback instead of
   an empty box. */
let pmRenderChain=Promise.resolve();
function renderThumb(i){if(!pm||i<0||pm.rendered.has(i))return;const pmRef=pm;pm.rendered.add(i);const job=async()=>{if(pm!==pmRef)return;const el=pmRef.thumbEls?pmRef.thumbEls[i]:null;if(!el)return;let ok=false;for(let attempt=0;attempt<2&&!ok;attempt++){try{const pg=await pmRef.pdf.getPage(i+1);if(pm!==pmRef)return;const base=pg.getViewport({scale:1});const vp=pg.getViewport({scale:300/base.width});const c=el.querySelector('canvas');if(!c)break;c.width=Math.max(1,Math.round(vp.width));c.height=Math.max(1,Math.round(vp.height));await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;if(c.width>0&&c.height>0)ok=true}catch(e){}}if(!ok&&pm===pmRef){pm.rendered.delete(i);const c=el.querySelector('canvas');if(c)c.style.display='none';const fb=el.querySelector('.thumb-fallback');if(fb)fb.style.display='grid'}};pmRenderChain=pmRenderChain.then(job,job)}
function pmToggleDelete(i){if(!pm)return;if(pm.deleted.has(i)){pm.deleted.delete(i);pm.thumbEls[i].classList.remove('deleted')}else{pm.deleted.add(i);pm.thumbEls[i].classList.add('deleted')}pmSync();pmInfo()}
function pmAddBlank(){if(!pm)return;pm.blanks++;const id=-pm.blanks;const d=document.createElement('div');d.className='thumb';d.dataset.idx=id;
  d.innerHTML=`<div class="thumb-wrap"><div class="thumb-blank">${icon('file',32)}</div><span class="thumb-drag" data-drag title="Drag to reorder" aria-hidden="true">${icon('grip',16)}</span><button type="button" class="thumb-del" title="Remove this blank page">${icon('trash-2',15)}</button></div><div class="thumb-move"><button type="button" class="chipbtn" data-mv="first" title="Move to first">${icon('chevrons-left',15)}</button><button type="button" class="chipbtn" data-mv="-1" title="Move earlier">${icon('chevron-left',15)}</button><button type="button" class="chipbtn" data-mv="1" title="Move later">${icon('chevron-right',15)}</button><button type="button" class="chipbtn" data-mv="last" title="Move to last">${icon('chevrons-right',15)}</button></div><div class="thumb-label">Blank page</div>`;
  pm.thumbEls[id]=d;pm.order.push(id);$('thumbGrid').appendChild(d);
  d.querySelectorAll('[data-mv]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();moveThumb(id,b.dataset.mv)}));
  d.querySelector('.thumb-del').addEventListener('click',ev=>{ev.stopPropagation();pm.order=pm.order.filter(x=>x!==id);delete pm.thumbEls[id];d.remove();pmSync();pmInfo()});
  attachThumbDrag(d);pmSync();pmInfo()}
function pmSync(){if(!pm)return;const sorted=[...pm.sel].sort((a,b)=>a-b).map(i=>i+1).join(',');
  if(pm.mode==='remove'||pm.mode==='extract'){const el=$('opt_pages');if(el)el.value=sorted}
  if(pm.mode==='organize'){const el=$('opt_order');if(el)el.value=pm.order.filter(i=>i>=0&&!pm.deleted.has(i)).map(i=>i+1).join(',')}}
function pmInfo(){if(!pm)return;const el=$('pmSelInfo');if(!el)return;let t='';
  if(pm.mode==='remove')t=pm.sel.size?pm.sel.size+' marked for removal':'None marked';
  else if(pm.mode==='extract'||pm.mode==='pick')t=pm.sel.size?pm.sel.size+' selected':'None selected';
  else if(pm.mode==='rotate'){const n=Object.values(pm.rot).filter(a=>a).length;t=n?n+' page(s) rotated':''}
  else if(pm.mode==='organize'){const kept=pm.order.filter(i=>i<0||!pm.deleted.has(i));t='New document: '+kept.length+' page'+(kept.length===1?'':'s')+(pm.deleted.size?' · '+pm.deleted.size+' removed':'')}
  el.textContent=t;updateActionLabel()}
function pmSelectAll(){if(!pm)return;for(let i=0;i<pm.count;i++){pm.sel.add(i);pm.thumbEls[i].classList.add('sel')}pmSync();pmInfo()}
function pmClearSel(){if(!pm)return;pm.sel.clear();Object.values(pm.thumbEls).forEach(d=>d.classList.remove('sel'));pmSync();pmInfo()}
function moveThumb(pageIdx,dir){if(!pm)return;const pos=pm.order.indexOf(pageIdx);if(dir==='first'||dir==='last'){pm.order.splice(pos,1);if(dir==='first')pm.order.unshift(pageIdx);else pm.order.push(pageIdx)}else{const j=pos+parseInt(dir);if(j<0||j>=pm.order.length)return;const t=pm.order[pos];pm.order[pos]=pm.order[j];pm.order[j]=t}const grid=$('thumbGrid');pm.order.forEach(pi=>grid.appendChild(pm.thumbEls[pi]));clearStaleResult();pmSync();pmInfo()}
function attachThumbDrag(d){
  d.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;
    const onHandle=!!e.target.closest('[data-drag]');
    if(e.pointerType==='touch'&&!onHandle)return; /* thumb body scrolls the page on phones; grip drags */
    const startX=e.clientX,startY=e.clientY;let dragging=false;
    if(onHandle){e.preventDefault();try{d.setPointerCapture(e.pointerId)}catch(_){}}
    const move=ev=>{const dx=ev.clientX-startX,dy=ev.clientY-startY;
      if(!dragging&&Math.hypot(dx,dy)>9){dragging=true;d.classList.add('dragging');d.style.pointerEvents='none';try{d.setPointerCapture(e.pointerId)}catch(_){}}
      if(!dragging)return;ev.preventDefault();d.style.transform=`translate(${dx}px,${dy}px)`;
      const over=document.elementFromPoint(ev.clientX,ev.clientY);const tEl=over&&over.closest?over.closest('.thumb'):null;
      if(tEl&&tEl!==d&&pm){const from=pm.order.indexOf(parseInt(d.dataset.idx));const to=pm.order.indexOf(parseInt(tEl.dataset.idx));if(from>-1&&to>-1&&from!==to){pm.order.splice(from,1);pm.order.splice(to,0,parseInt(d.dataset.idx));const grid=$('thumbGrid');pm.order.forEach(pi=>grid.appendChild(pm.thumbEls[pi]));pmSync();pmInfo()}}};
    const up=()=>{if(dragging)clearStaleResult();d.classList.remove('dragging');d.style.transform='';d.style.pointerEvents='';window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up)};
    window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)});
}
/* ---------- Placement editor (Sign / Edit / Annotate / Redact / Crop) ---------- */
function buildEditor(pdf,kind){
  ed={kind,pdf,count:pdf.numPages,page:0,pageW:0,pageH:0,boxes:[],marker:null,rect:null,signPos:{fx:.52,fy:.76},signW:.38,signScope:'this',signRange:'',signSel:[],signMode:'same',signBase:{fx:.52,fy:.76,w:.38,rot:0},signCustom:{},signRot:0,signHist:[],crop:{fx:.07,fy:.07,fw:.86,fh:.86}};
  const titles={'crop':'Crop — drag on the page to select what to keep','sign-pdf':'Place your signature — drag it anywhere on the page','edit-pdf':'Click on the page to place your text','annotate':'Drag a rectangle for your note','redact':'Drag rectangles to cover sensitive areas'};
  $('visualWrap').innerHTML=`<div class="pm"><div class="pm-toolbar"><strong>${titles[kind]||''}</strong><span class="pm-nav"><button type="button" class="chipbtn wide" id="edPrev" onclick="edNav(-1)">${icon('chevron-left',15)} Prev</button><span id="edPageInfo" class="pm-info"></span><button type="button" class="chipbtn wide" id="edNext" onclick="edNav(1)">Next ${icon('chevron-right',15)}</button></span></div><div class="stage" id="edStage"><canvas id="edCanvas"></canvas><div id="edOverlay"></div></div><div id="edExtra"></div></div>`;
  if(kind==='sign-pdf'){$('edExtra').innerHTML=`<div class="field" style="margin-top:12px;max-width:560px"><label>Sign on</label><div role="radiogroup" aria-label="Sign on" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="chipbtn wide sign-scope sel" data-scope="this" aria-pressed="true">This page</button><button type="button" class="chipbtn wide sign-scope" data-scope="all" aria-pressed="false">All pages</button><button type="button" class="chipbtn wide sign-scope" data-scope="range" aria-pressed="false">Selected pages</button></div><div id="signRangeWrap" class="hidden" style="margin-top:10px"><label>Pages to sign — tap page numbers</label><div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"><button type="button" class="chipbtn wide sign-quick" data-q="all">All</button><button type="button" class="chipbtn wide sign-quick" data-q="first">First</button><button type="button" class="chipbtn wide sign-quick" data-q="last">Last</button><button type="button" class="chipbtn wide sign-quick" data-q="odd">Odd</button><button type="button" class="chipbtn wide sign-quick" data-q="even">Even</button><button type="button" class="chipbtn wide sign-quick" data-q="clear">Clear</button></div><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0"><input type="search" id="signPageSearch" inputmode="numeric" placeholder="Find page…" aria-label="Find page number" style="width:120px"><span class="pm-hint">From</span><input type="number" id="signFrom" min="1" style="width:70px" aria-label="From page"><span class="pm-hint">To</span><input type="number" id="signTo" min="1" style="width:70px" aria-label="To page"><button type="button" class="chipbtn wide" id="signAddRange">Add range</button></div><div id="signChips" role="group" aria-label="Page numbers" style="display:flex;gap:6px;flex-wrap:wrap;max-height:168px;overflow-y:auto;padding:8px;border:1px solid var(--border,#ddd);border-radius:12px"></div><p class="pm-hint" id="signRangeHint"></p></div><p class="pm-hint" id="signScopeHint">Signature goes on the page shown above.</p><label style="margin-top:10px">Position</label><div role="radiogroup" aria-label="Signature position" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="chipbtn wide sign-mode sel" data-mode="same" aria-pressed="true">Same on every page</button><button type="button" class="chipbtn wide sign-mode" data-mode="custom" aria-pressed="false">Custom per page</button><button type="button" class="chipbtn wide hidden" id="signResetCustom">Reset page positions</button></div><p class="pm-hint" id="signModeHint">One position and size for every signed page.</p></div><div class="field" style="margin-top:12px;max-width:420px"><label>Signature size — <span id="signSizeVal">38%</span> of page width</label><div style="display:flex;align-items:center;gap:10px"><span class="pm-hint">Small</span><input type="range" id="signSize" min="8" max="90" value="38" style="flex:1" aria-label="Signature size"><span class="pm-hint">Big</span></div></div><div class="field" style="margin-top:12px;max-width:560px"><label>Rotate — <span id="signRotVal">0°</span></label><div style="display:flex;align-items:center;gap:10px"><span class="pm-hint">-45°</span><input type="range" id="signRot" min="-45" max="45" value="0" style="flex:1" aria-label="Rotate signature"><span class="pm-hint">45°</span></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="chipbtn wide" id="signUndo">Undo placement</button><button type="button" class="chipbtn wide" id="signDupAll">Duplicate position to all pages</button></div></div><p class="pm-hint">Create your signature with Draw, Type or Upload (below the preview) — drag it to move, drag a corner or use the size slider to scale. Same position and size on every signed page. Keyboard: click the signature, arrow keys move, + / − resize. Placement assumes unrotated pages.</p>`;
    const ss=$('signSize');ss.disabled=!sigDrawn;ss.addEventListener('input',e=>{setSignW(e.target.value/100)});ss.addEventListener('change',()=>pushSignHist());
    const renderChips=()=>{const q=($('signPageSearch').value||'').trim();const box=$('signChips');box.innerHTML='';for(let i=0;i<ed.count;i++){if(q&&!String(i+1).startsWith(q))continue;const b=document.createElement('button');b.type='button';b.className='chipbtn sign-chip'+(ed.signSel.includes(i)?' sel':'');b.textContent=i+1;b.dataset.page=i;b.setAttribute('aria-pressed',ed.signSel.includes(i)?'true':'false');b.setAttribute('aria-label','Page '+(i+1));b.style.minWidth='44px';b.style.minHeight='44px';b.addEventListener('click',()=>{const k=ed.signSel.indexOf(i);if(k>-1)ed.signSel.splice(k,1);else ed.signSel.push(i);clearStaleResult();renderChips();syncScope()});box.appendChild(b)}if(!box.children.length)box.innerHTML='<span class="pm-hint">No page matches.</span>'};
    document.querySelectorAll('.sign-quick').forEach(b=>b.addEventListener('click',()=>{const q=b.dataset.q;if(q==='all')ed.signSel=[...Array(ed.count).keys()];else if(q==='first')ed.signSel=[0];else if(q==='last')ed.signSel=[ed.count-1];else if(q==='odd')ed.signSel=[...Array(ed.count).keys()].filter(i=>i%2===0);else if(q==='even')ed.signSel=[...Array(ed.count).keys()].filter(i=>i%2===1);else ed.signSel=[];clearStaleResult();renderChips();syncScope()}));
    $('signPageSearch').addEventListener('input',renderChips);
    $('signAddRange').addEventListener('click',()=>{let a=parseInt($('signFrom').value),b=parseInt($('signTo').value);if(!a||!b){toast('Enter From and To page numbers.');return}if(a>b){toast('From page must be before To page — nothing added.');$('signFrom').focus();return}if(a<1||b>ed.count){toast('Pages must be between 1 and '+ed.count+' — nothing added.');return}for(let i=a-1;i<b;i++)if(!ed.signSel.includes(i))ed.signSel.push(i);clearStaleResult();renderChips();syncScope()});
    renderChips();
    const syncScope=()=>{document.querySelectorAll('.sign-scope').forEach(b=>{const on=b.dataset.scope===ed.signScope;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on?'true':'false')});$('signRangeWrap').classList.toggle('hidden',ed.signScope!=='range');const hint=$('signScopeHint');if(ed.signScope==='all')hint.textContent='Signature goes on all '+ed.count+' page'+(ed.count===1?'':'s')+', same place and size on each.';else if(ed.signScope==='range'){const idx=ed.signSel.slice().sort((a,b)=>a-b);ed.signRange=idx.map(i=>i+1).join(',');hint.textContent=idx.length?('Signature goes on '+idx.length+' selected page'+(idx.length===1?'':'s')+': '+(idx.length>20?idx.slice(0,20).map(i=>i+1).join(', ')+'…':idx.map(i=>i+1).join(', '))+'.'):'Tap page numbers to select pages to sign.';$('signRangeHint').textContent=idx.length+' of '+ed.count+' pages selected. This document has '+ed.count+' page'+(ed.count===1?'':'s')+'.'}else hint.textContent='Signature goes on the page shown above.'};
    const syncMode=()=>{document.querySelectorAll('.sign-mode').forEach(b=>{const on=b.dataset.mode===ed.signMode;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on?'true':'false')});$('signResetCustom').classList.toggle('hidden',ed.signMode!=='custom'||!Object.keys(ed.signCustom).length);const mh=$('signModeHint');if(ed.signMode==='custom'){const n=Object.keys(ed.signCustom).length;mh.textContent='Use Prev/Next, drag and resize on each page — position and size are remembered per page. '+(ed.signCustom[ed.page]?('Page '+(ed.page+1)+' has its own position.'):('Page '+(ed.page+1)+' uses the shared position until you move it.'))+(n?' Custom pages: '+Object.keys(ed.signCustom).map(k=>+k+1).sort((a,b)=>a-b).join(', ')+'.':'')}else mh.textContent='One position and size for every signed page.'};
    window.__syncSignMode=syncMode;
    document.querySelectorAll('.sign-mode').forEach(b=>b.addEventListener('click',()=>{ed.signMode=b.dataset.mode;if(ed.signMode==='custom')ed.signCustom[ed.page]={fx:ed.signPos.fx,fy:ed.signPos.fy,w:ed.signW,rot:ed.signRot||0};else ed.signBase={fx:ed.signPos.fx,fy:ed.signPos.fy,w:ed.signW,rot:ed.signRot||0};clearStaleResult();syncMode()}));
    $('signResetCustom').addEventListener('click',()=>{ed.signCustom={};ed.signPos={fx:ed.signBase.fx,fy:ed.signBase.fy};ed.signW=ed.signBase.w;clearStaleResult();syncSignSize();drawEdOverlay();syncMode()});
    document.querySelectorAll('.sign-scope').forEach(b=>b.addEventListener('click',()=>{ed.signScope=b.dataset.scope;clearStaleResult();syncScope();if(ed.signScope==='range')$('signPageSearch').focus()}));
const rotEl=$('signRot');rotEl.addEventListener('input',e=>{ed.signRot=+e.target.value;$('signRotVal').textContent=ed.signRot+'°';saveSignPage();drawEdOverlay()});rotEl.addEventListener('change',()=>pushSignHist());
    $('signUndo').addEventListener('click',undoSign);
    $('signDupAll').addEventListener('click',()=>{pushSignHist();ed.signMode='custom';for(let i=0;i<ed.count;i++)ed.signCustom[i]={fx:ed.signPos.fx,fy:ed.signPos.fy,w:ed.signW,rot:ed.signRot};clearStaleResult();syncMode();toast('This position and size duplicated to all '+ed.count+' pages.')});
    syncScope();syncMode()}
  if(kind==='redact'){$('edExtra').innerHTML='<div id="boxList" style="margin-top:10px"></div>';renderBoxList()}
  if(kind==='crop'){$('edExtra').innerHTML='<p class="pm-hint">Drag on the page to draw the area to keep — drag its edges or corners to adjust it. The same selection is applied to every page. You can also type exact trims under “Advanced options” below.</p>';['left','right','top','bottom'].forEach(k=>{const el=$('opt_'+k);if(el&&!el.dataset.cropW){el.dataset.cropW='1';el.addEventListener('input',syncCropFromOpts)}})}
  if(kind==='edit-pdf'||kind==='annotate'){$('edExtra').innerHTML='<p class="pm-hint">Page selector above and the “Page number” field under Advanced options stay in sync.</p>'}
  renderEdPage();attachStageHandlers();
}
function edNav(d){if(!ed)return;ed.page=Math.min(ed.count-1,Math.max(0,ed.page+d));loadSignPage();renderEdPage()}
async function renderEdPage(){
  if(!ed)return;const info=$('edPageInfo');if(info)info.textContent='Page '+(ed.page+1)+' of '+ed.count;
  const pv=$('edPrev'),nx=$('edNext');if(pv)pv.disabled=ed.page<=0;if(nx)nx.disabled=ed.page>=ed.count-1;
  const pageField=$('opt_page');if(pageField&&(ed.kind==='edit-pdf'||ed.kind==='annotate'||ed.kind==='redact'))pageField.value=ed.page+1;
  try{const pg=await ed.pdf.getPage(ed.page+1);const base=pg.getViewport({scale:1});ed.pageW=base.width;ed.pageH=base.height;
    const wrap=$('visualWrap');const targetW=Math.min(960,Math.max(280,(wrap?wrap.clientWidth:960)-16));const dpr=Math.min(2,window.devicePixelRatio||1);const vp=pg.getViewport({scale:(targetW/base.width)*dpr});
    const c=$('edCanvas');if(!c)return;c.width=vp.width;c.height=vp.height;c.style.width=(vp.width/dpr)+'px';c.style.height=(vp.height/dpr)+'px';await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise}catch(e){}
  drawEdOverlay();if(ed&&ed.kind==='crop')syncCropOpts();
}
function fracFromEvent(e){const r=$('edOverlay').getBoundingClientRect();return{fx:Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),fy:Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))}}
/* Rotation-aware placement (Bug Queue: Add Text on rotated pages).
   The preview canvas is rendered by PDF.js with the page's /Rotate
   applied, so a click's fractions are DISPLAY fractions; pdf-lib
   stamps in UNROTATED page space, and text drawn unrotated there
   reads sideways on a rotated page. Convert the display point to
   unrotated PDF points (y from the bottom) and return the page's
   rotation so the caller can draw the text rotated by it — it then
   reads left-to-right exactly where the user clicked. */
function displayToPdfPoint(page,fx,fy){
  const {width:W,height:H}=page.getSize();
  const rot=((page.getRotation&&page.getRotation().angle)||0)%360;
  let ux,uy; // unrotated fractions, uy measured from the TOP
  if(rot===90){ux=fy;uy=1-fx}
  else if(rot===180){ux=1-fx;uy=1-fy}
  else if(rot===270){ux=1-fy;uy=fx}
  else{ux=fx;uy=fy}
  return{x:ux*W,y:(1-uy)*H,rot};
}
/* Wide-coverage font (Bug Queue: Add Text special characters).
   Helvetica is WinAnsi-only, so ₹ (U+20B9), ✓ (U+2713) and friends
   throw "WinAnsi cannot encode …" — the raw library error users saw.
   When the text has a character Helvetica cannot encode, the whole
   string switches to a subset DejaVu Sans (wide-font.js, same origin,
   51 KB: ASCII + Latin-1 + punctuation + currency + arrows + ✓✔✗★)
   via @pdf-lib/fontkit. Both load lazily and only for such text, so
   plain text still uses Helvetica and normal files stay small.
   Characters neither font has (emoji, CJK…) still fail — with a
   plain-language message naming them, never the raw library error.
   ONE-FONT RULE (2026-12-10, same logic as the Editor's peEncodable):
   one font draws the whole string, so the string is drawn only if
   ONE font covers EVERY character. Checking only the non-WinAnsi
   characters against the wide font let a mix like "Š ₹" through —
   Š is WinAnsi-only (not in the DejaVu subset), ₹ is wide-only, so
   drawing the string in DejaVu printed Š as a missing-glyph box
   with a success message. Now every character is checked against
   the wide font's actual cmap (hasGlyphForCodePoint — the same
   coverage PE_WIDE_RANGES records for the Editor gate), and a mix
   neither font covers is refused in plain words instead. This is
   the single choke point: Add Text, Annotate, Watermark,
   textToPdfDoc (HTML/Word/Text → PDF) and Editor save all draw
   user text through here. */
let wideFontBytes=null,wideKitFont=null;const wideEmbedded=new WeakMap();
function unsupportedChars(text,font){const bad=[];for(const ch of text){if(bad.indexOf(ch)>=0)continue;if(ch.codePointAt(0)<32)continue;/* control chars (\n, \t…) are never drawn as glyphs — textToPdfDoc splits on \n and wrapText splits on \s+ — so they must not trip the font switch (else every multi-line doc fails: the \n itself has no glyph in either font) */try{font.encodeText(ch)}catch(e){bad.push(ch)}if(bad.length>=3)break}return bad}
function wideFontError(bad){const n=bad.length,shown=bad.map(c=>'"'+c+'"').join(', ');return 'The character'+(n>1?'s':'')+' '+shown+' can\'t be added — this font doesn\'t have '+(n>1?'them':'it')+'. Remove '+(n>1?'them':'it')+', or spell '+(n>1?'them':'it')+' out, and try again.'}
function mixedFontError(winOnly,wideOnly){const q=a=>a.slice(0,3).map(c=>'"'+c+'"').join(', ');return 'The characters '+q(winOnly)+' and '+q(wideOnly)+' can\'t be printed together — no single font here has both. Remove one kind, or spell it out, and try again. Symbols like ₹ and ✓ work on their own.'}

/* Arabic adding/editing (2026-12-22): pdf-lib draws code points in the
   order given with no shaping, so logical Arabic would print as
   disconnected isolated letters left-to-right. shapeArabic() converts
   logical text to presentation forms (initial/medial/final/isolated by
   joining rules, lam-alef ligatures) in VISUAL order — the same form
   Chrome-printed PDFs store — and fontForText patches the embedded
   Noto Naskh subset font's encode/width to shape first, so every draw
   site (Add Text, Watermark, Annotate, Editor, Text/Word/HTML to PDF)
   prints connected Arabic without changing call sites. Latin/digit
   runs keep their internal order; run order reverses only when the
   text is RTL-dominant. */
const ARABIC_FORMS={};'621:fe80,0,0,0;622:fe81,fe82,0,0;623:fe83,fe84,0,0;624:fe85,fe86,0,0;625:fe87,fe88,0,0;626:fe89,fe8a,fe8b,fe8c;627:fe8d,fe8e,0,0;628:fe8f,fe90,fe91,fe92;629:fe93,fe94,0,0;62a:fe95,fe96,fe97,fe98;62b:fe99,fe9a,fe9b,fe9c;62c:fe9d,fe9e,fe9f,fea0;62d:fea1,fea2,fea3,fea4;62e:fea5,fea6,fea7,fea8;62f:fea9,feaa,0,0;630:feab,feac,0,0;631:fead,feae,0,0;632:feaf,feb0,0,0;633:feb1,feb2,feb3,feb4;634:feb5,feb6,feb7,feb8;635:feb9,feba,febb,febc;636:febd,febe,febf,fec0;637:fec1,fec2,fec3,fec4;638:fec5,fec6,fec7,fec8;639:fec9,feca,fecb,fecc;63a:fecd,fece,fecf,fed0;641:fed1,fed2,fed3,fed4;642:fed5,fed6,fed7,fed8;643:fed9,feda,fedb,fedc;644:fedd,fede,fedf,fee0;645:fee1,fee2,fee3,fee4;646:fee5,fee6,fee7,fee8;647:fee9,feea,feeb,feec;648:feed,feee,0,0;649:feef,fef0,fbe8,fbe9;64a:fef1,fef2,fef3,fef4;671:fb50,fb51,0,0;679:fb66,fb67,fb68,fb69;67a:fb5e,fb5f,fb60,fb61;67b:fb52,fb53,fb54,fb55;67e:fb56,fb57,fb58,fb59;67f:fb62,fb63,fb64,fb65;680:fb5a,fb5b,fb5c,fb5d;683:fb76,fb77,fb78,fb79;684:fb72,fb73,fb74,fb75;686:fb7a,fb7b,fb7c,fb7d;687:fb7e,fb7f,fb80,fb81;688:fb88,fb89,0,0;68c:fb84,fb85,0,0;68d:fb82,fb83,0,0;68e:fb86,fb87,0,0;691:fb8c,fb8d,0,0;698:fb8a,fb8b,0,0;6a4:fb6a,fb6b,fb6c,fb6d;6a6:fb6e,fb6f,fb70,fb71;6a9:fb8e,fb8f,fb90,fb91;6ad:fbd3,fbd4,fbd5,fbd6;6af:fb92,fb93,fb94,fb95;6b1:fb9a,fb9b,fb9c,fb9d;6b3:fb96,fb97,fb98,fb99;6ba:fb9e,fb9f,0,0;6bb:fba0,fba1,fba2,fba3;6be:fbaa,fbab,fbac,fbad;6c0:fba4,fba5,0,0;6c1:fba6,fba7,fba8,fba9;6c5:fbe0,fbe1,0,0;6c6:fbd9,fbda,0,0;6c7:fbd7,fbd8,0,0;6c8:fbdb,fbdc,0,0;6c9:fbe2,fbe3,0,0;6cb:fbde,fbdf,0,0;6cc:fbfc,fbfd,fbfe,fbff;6d0:fbe4,fbe5,fbe6,fbe7;6d2:fbae,fbaf,0,0;6d3:fbb0,fbb1,0,0'.split(';').forEach(p=>{const[k,v]=p.split(':');ARABIC_FORMS[parseInt(k,16)]=v.split(',').map(x=>parseInt(x,16))});
const ARABIC_MARK=/[\u064B-\u065F\u0670\u06D6-\u06ED]/;
function shapeArabic(text){
  if(!/[\u0590-\u08FF]/.test(text))return text;
  const chars=[...String(text)];
  const formOf=c=>ARABIC_FORMS[c.codePointAt(0)];
  const dual=c=>{const f=formOf(c);return!!(f&&f[2])};
  const joins=c=>{const f=formOf(c);return!!(f&&(f[1]||f[2]))};
  const shaped=[];
  for(let i=0;i<chars.length;i++){
    const c=chars[i];
    /* lam-alef ligature */
    if(c==='\u0644'&&i+1<chars.length&&'\u0622\u0623\u0625\u0627'.includes(chars[i+1])){
      let p=i-1;while(p>=0&&ARABIC_MARK.test(chars[p]))p--;
      const prevJoin=p>=0&&dual(chars[p]);
      const lig={'\u0622':[0xFEF5,0xFEF6],'\u0623':[0xFEF7,0xFEF8],'\u0625':[0xFEF9,0xFEFA],'\u0627':[0xFEFB,0xFEFC]}[chars[i+1]];
      shaped.push(String.fromCodePoint(lig[prevJoin?1:0]));i++;continue;
    }
    const f=formOf(c);
    if(!f){shaped.push(c);continue}
    let p=i-1;while(p>=0&&ARABIC_MARK.test(chars[p]))p--;
    let n=i+1;while(n<chars.length&&ARABIC_MARK.test(chars[n]))n++;
    const prevJoin=p>=0&&dual(chars[p]);
    const nextJoin=dual(c)&&n<chars.length&&joins(chars[n]);
    const idx=prevJoin&&nextJoin?3:prevJoin?1:nextJoin?2:0;
    shaped.push(String.fromCodePoint(f[idx]||f[0]||c.codePointAt(0)));
  }
  /* Bidi visual order, simplified: runs of RTL / LTR / neutral. */
  const cls=c=>/[\u0590-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(c)&&!/[\u0660-\u0669\u06F0-\u06F9]/.test(c)?'R':/[\p{L}\p{N}]/u.test(c)?'L':'N';
  const runs=[];shaped.forEach(c=>{const k=cls(c);if(runs.length&&runs[runs.length-1].k===k)runs[runs.length-1].t+=c;else runs.push({k,t:c})});
  let rc=0,lc=0;shaped.forEach(c=>{const k=cls(c);if(k==='R')rc++;else if(k==='L')lc++});
  /* fontkit's layout (inside pdf-lib encodeText) applies its own bidi
     reordering to RTL glyphs — reversing here too double-reverses the
     words (verified visually 2026-12-22). Keep logical order; the
     presentation forms above are what fontkit cannot choose itself. */
  return shaped.join('');
}
let arabFontBytes=null,arabKitFont=null;const arabEmbedded=new WeakMap();
async function arabicFontForText(doc,text){
  await loadLib('arabfont');
  if(!arabFontBytes){const bin=atob(window.PDFSTOW_ARAB_FONT_B64||'');arabFontBytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)arabFontBytes[i]=bin.charCodeAt(i)}
  await loadLib('fontkit');doc.registerFontkit(window.fontkit);
  if(!arabKitFont)arabKitFont=await window.fontkit.create(arabFontBytes);
  const missing=[];for(const ch of shapeArabic(text)){if(ch.codePointAt(0)<32||missing.indexOf(ch)>=0)continue;if(!arabKitFont.hasGlyphForCodePoint(ch.codePointAt(0)))missing.push(ch)}
  if(missing.length)throw userError(wideFontError(missing.slice(0,3).map(c=>c.normalize('NFKC'))));
  if(!arabEmbedded.has(doc)){
    arabEmbedded.set(doc,doc.embedFont(arabFontBytes).then(font=>{
      const enc=font.encodeText.bind(font),wid=font.widthOfTextAtSize.bind(font);
      font.encodeText=t=>enc(shapeArabic(t));
      font.widthOfTextAtSize=(t,size)=>wid(shapeArabic(t),size);
      return font;
    }));
  }
  return await arabEmbedded.get(doc);
}

/* Other scripts (2026-12-22 language matrix): lazy Noto subsets, one
   per script, loaded only when added/edited text uses that script.
   fontkit layout shapes Indic/Thai clusters; Hebrew relies on its
   bidi reordering like Arabic. CJK ideographs/Hangul are NOT bundled
   (subset measured 8.8 MB / 1.5 MB) — they refuse plainly for now;
   converting/merging CJK PDFs works, only adding CJK text waits on a
   size decision. */
const SCRIPT_FONTS=[
 [/[\u0590-\u05FF]/,'hebrewfont','PDFSTOW_FONT_HEBREW_B64','Hebrew'],
 [/[\u0E00-\u0E7F]/,'thaifont','PDFSTOW_FONT_THAI_B64','Thai'],
 [/[\u0400-\u04FF]/,'cyrillicfont','PDFSTOW_FONT_CYRILLIC_B64','Russian'],
 [/[\u3040-\u30FF]/,'kanafont','PDFSTOW_FONT_KANA_B64','Japanese']];
const scriptFontCache={};
async function scriptFontForText(doc,text){
  const hit=SCRIPT_FONTS.find(f=>f[0].test(text));if(!hit)return null;
  const[,lib,global,label]=hit;
  await loadLib(lib);
  if(!scriptFontCache[lib]){
    const bin=atob(window[global]||'');const bytes=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    scriptFontCache[lib]={bytes,kit:null,embedded:new WeakMap()};
  }
  const cache=scriptFontCache[lib];
  await loadLib('regen');await loadLib('fontkit');doc.registerFontkit(window.fontkit);
  if(!cache.kit)cache.kit=await window.fontkit.create(cache.bytes);
  const missing=[];for(const ch of text){if(ch.codePointAt(0)<32||missing.indexOf(ch)>=0)continue;if(!cache.kit.hasGlyphForCodePoint(ch.codePointAt(0)))missing.push(ch)}
  if(missing.length)throw userError(wideFontError(missing.slice(0,3)));
  if(!cache.embedded.has(doc))cache.embedded.set(doc,doc.embedFont(cache.bytes).then(font=>{
    if(lib==='hebrewfont'){const enc=font.encodeText.bind(font),wid=font.widthOfTextAtSize.bind(font);
      const vis=t=>t.split(/(\s+)/).reverse().map(w=>/[\u0590-\u05FF]/.test(w)?[...w].reverse().join(''):w).join('');
      font.encodeText=t=>enc(vis(t));font.widthOfTextAtSize=(t,s)=>wid(vis(t),s)}
    return font}));
  return await cache.embedded.get(doc);
}
async function fontForText(doc,text,helv){
  if(needsCanvasText(text))return helv;/* canvas-rendered at draw time, see drawTextSmart */
  if(SCRIPT_FONTS.some(f=>f[0].test(text))){try{return await scriptFontForText(doc,text)}catch(e){if(e&&e.__user)throw e;throw userError('This text could not be added — its font failed to load. Check your connection and try again.')}}
  if(/[\u0590-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text)){try{return await arabicFontForText(doc,text)}catch(e){if(e&&e.__user)throw e;throw userError('Arabic text could not be added — the Arabic font failed to load. Check your connection and try again.')}}
  const bad=unsupportedChars(text,helv);if(!bad.length)return helv;
  try{
    await loadLib('widefont');
    if(!wideFontBytes){const bin=atob(window.PDFSTOW_WIDE_FONT_B64||'');wideFontBytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)wideFontBytes[i]=bin.charCodeAt(i)}
    await loadLib('fontkit');
    doc.registerFontkit(window.fontkit);
    if(!wideKitFont)wideKitFont=await window.fontkit.create(wideFontBytes);
    /* Every character against the wide font, not just the ones
       Helvetica rejected — a WinAnsi-only character hiding in a
       ₹ string is exactly the missing-glyph-box case. */
    const missingWide=[];for(const ch of text){if(ch.codePointAt(0)<32||missingWide.indexOf(ch)>=0)continue;if(!wideKitFont.hasGlyphForCodePoint(ch.codePointAt(0)))missingWide.push(ch)}
    if(missingWide.length){
      /* Characters NEITHER font has (emoji, CJK…) are named as
         before; if every missing character is one Helvetica CAN
         print, it is a pure mix ("Š ₹") — say so plainly instead
         of claiming Š can't be added (on its own it can). */
      const neither=missingWide.filter(ch=>{try{helv.encodeText(ch);return false}catch(e){return true}});
      if(neither.length)throw userError(wideFontError(neither.slice(0,3)));
      throw userError(mixedFontError(missingWide,bad));
    }
    /* One embedded copy per document, however many ₹ strings it
       draws (an Editor save can have many edit ops). */
    if(!wideEmbedded.has(doc))wideEmbedded.set(doc,doc.embedFont(wideFontBytes));
    return await wideEmbedded.get(doc);
  }catch(e){if(e&&e.__user)throw e;throw userError(wideFontError(bad))}
}
function signHf(w){if(!sigArt||!ed||!ed.pageW||!ed.pageH)return 0;return w*(sigArt.height/Math.max(1,sigArt.width))*ed.pageW/ed.pageH}
function clampSign(){ed.signW=Math.min(.9,Math.max(.08,ed.signW));ed.signPos.fx=Math.min(1-ed.signW,Math.max(0,ed.signPos.fx));ed.signPos.fy=Math.min(Math.max(0,1-signHf(ed.signW)),Math.max(0,ed.signPos.fy))}
function syncSignSize(){const ss=$('signSize'),v=$('signSizeVal');if(ss)ss.value=Math.round(ed.signW*100);if(v)v.textContent=Math.round(ed.signW*100)+'%'}
function pushSignHist(){if(!ed||ed.kind!=='sign-pdf')return;ed.signHist.push(JSON.stringify({page:ed.page,mode:ed.signMode,base:ed.signBase,custom:ed.signCustom,pos:ed.signPos,w:ed.signW,rot:ed.signRot}));if(ed.signHist.length>40)ed.signHist.shift()}
function undoSign(){if(!ed||!ed.signHist.length){toast('Nothing to undo.');return}const h=JSON.parse(ed.signHist.pop());ed.signMode=h.mode;ed.signBase=h.base;ed.signCustom=h.custom;ed.signPos=h.pos;ed.signW=h.w;ed.signRot=h.rot||0;const re=$('signRot');if(re){re.value=ed.signRot;$('signRotVal').textContent=ed.signRot+'°'}clearStaleResult();syncSignSize();drawEdOverlay();if(window.__syncSignMode)window.__syncSignMode();toast('Placement undone.')}
function saveSignPage(){if(!ed||ed.kind!=='sign-pdf')return;const cur={fx:ed.signPos.fx,fy:ed.signPos.fy,w:ed.signW,rot:ed.signRot||0};if(ed.signMode==='custom')ed.signCustom[ed.page]=cur;else ed.signBase=cur;if(window.__syncSignMode)window.__syncSignMode()}
function loadSignPage(){if(!ed||ed.kind!=='sign-pdf')return;const src=(ed.signMode==='custom'&&ed.signCustom[ed.page])?ed.signCustom[ed.page]:ed.signBase;ed.signPos={fx:src.fx,fy:src.fy};ed.signW=src.w;ed.signRot=src.rot||0;const re=$('signRot');if(re){re.value=ed.signRot;$('signRotVal').textContent=ed.signRot+'°'}syncSignSize();if(window.__syncSignMode)window.__syncSignMode()}
function setSignW(w){if(!ed)return;const cx=ed.signPos.fx+ed.signW/2,cy=ed.signPos.fy+signHf(ed.signW)/2;ed.signW=w;clampSign();ed.signPos.fx=cx-ed.signW/2;ed.signPos.fy=cy-signHf(ed.signW)/2;clampSign();syncSignSize();saveSignPage();drawEdOverlay()}
function drawEdOverlay(){
  if(!ed||ed._dragging)return;const ov=$('edOverlay');if(!ov)return;ov.innerHTML='';
  if(ed.kind==='sign-pdf'){if(!sigDrawn||!sigArt)return;clampSign();syncSignSize();const b=document.createElement('div');b.className='sigbox';b.id='sigBox';b.tabIndex=0;b.setAttribute('role','slider');b.setAttribute('aria-label','Signature — drag to move, drag a corner to resize, arrow keys move, plus and minus resize');b.style.left=(ed.signPos.fx*100)+'%';b.style.top=(ed.signPos.fy*100)+'%';b.style.width=(ed.signW*100)+'%';const img=document.createElement('img');img.src=sigArt.toDataURL('image/png');img.alt='Your signature';img.style.transform='rotate('+(ed.signRot||0)+'deg)';b.appendChild(img);ov.appendChild(b);
    const place=()=>{b.style.left=(ed.signPos.fx*100)+'%';b.style.top=(ed.signPos.fy*100)+'%';b.style.width=(ed.signW*100)+'%';syncSignSize();saveSignPage()};
    b.addEventListener('pointerdown',e=>{if(e.target.closest('.sig-handle'))return;pushSignHist();e.preventDefault();e.stopPropagation();b.focus();const start=fracFromEvent(e);const off={dx:start.fx-ed.signPos.fx,dy:start.fy-ed.signPos.fy};try{b.setPointerCapture(e.pointerId)}catch(_){}
      const move=ev=>{const p=fracFromEvent(ev);ed.signPos.fx=p.fx-off.dx;ed.signPos.fy=p.fy-off.dy;clampSign();place()};
      const up=()=>{b.removeEventListener('pointermove',move);b.removeEventListener('pointerup',up);b.removeEventListener('pointercancel',up)};b.addEventListener('pointermove',move);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)});
    ['nw','ne','sw','se'].forEach(k=>{const h=document.createElement('div');h.className='sig-handle sig-'+k;h.title='Drag to resize signature';b.appendChild(h);
      h.addEventListener('pointerdown',e=>{pushSignHist();e.preventDefault();e.stopPropagation();b.focus();const start=fracFromEvent(e);const o={fx:ed.signPos.fx,fy:ed.signPos.fy,w:ed.signW,h:signHf(ed.signW)};try{h.setPointerCapture(e.pointerId)}catch(_){}
        const move=ev=>{const p=fracFromEvent(ev);const dx=p.fx-start.fx;let nw=k.includes('e')?o.w+dx:o.w-dx;nw=Math.min(.9,Math.max(.08,nw));const nh=signHf(nw);
          ed.signW=nw;ed.signPos.fx=k.includes('w')?o.fx+o.w-nw:o.fx;ed.signPos.fy=k.includes('n')?o.fy+o.h-nh:o.fy;clampSign();place()};
        const up=()=>{h.removeEventListener('pointermove',move);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up)};h.addEventListener('pointermove',move);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)})});
    b.addEventListener('keydown',e=>{const st=e.shiftKey?.001:.01;let used=true;
      if(e.key==='ArrowLeft')ed.signPos.fx-=st;else if(e.key==='ArrowRight')ed.signPos.fx+=st;
      else if(e.key==='ArrowUp')ed.signPos.fy-=st;else if(e.key==='ArrowDown')ed.signPos.fy+=st;
      else if(e.key==='+'||e.key==='=')setSignW(ed.signW*1.05);
      else if(e.key==='-'||e.key==='_')setSignW(ed.signW/1.05);
      else used=false;
      if(used){e.preventDefault();if(e.key.indexOf('Arrow')===0){clampSign();place()}}});return}
  if(ed.kind==='edit-pdf'){if(ed.marker&&ed.marker.page===ed.page){const m=document.createElement('div');m.className='marker';m.style.left=(ed.marker.fx*100)+'%';m.style.top=(ed.marker.fy*100)+'%';m.textContent=($('opt_text')?$('opt_text').value:'')||'Text';ov.appendChild(m)}return}
  if(ed.kind==='annotate'){if(ed.rect&&ed.rect.page===ed.page){const r=ed.rect;const d=rectDiv(r,'notebox','');d.tabIndex=0;d.title='Drag to move — drag corner to resize';d.setAttribute('aria-label','Note box — drag to move, drag corner to resize, arrow keys move, plus and minus resize');ov.appendChild(d);
    const place=()=>{d.style.left=(r.fx*100)+'%';d.style.top=(r.fy*100)+'%';d.style.width=(r.fw*100)+'%';d.style.height=(r.fh*100)+'%'};
    const clampR=()=>{r.fw=Math.min(1,Math.max(.03,r.fw));r.fh=Math.min(1,Math.max(.02,r.fh));r.fx=Math.min(1-r.fw,Math.max(0,r.fx));r.fy=Math.min(1-r.fh,Math.max(0,r.fy))};
    d.addEventListener('pointerdown',e=>{if(e.target.closest('.sig-handle'))return;e.preventDefault();e.stopPropagation();d.focus();const start=fracFromEvent(e);const o={fx:r.fx,fy:r.fy};try{d.setPointerCapture(e.pointerId)}catch(_){}
      const move=ev=>{const p=fracFromEvent(ev);r.fx=o.fx+p.fx-start.fx;r.fy=o.fy+p.fy-start.fy;clampR();place()};
      const up=()=>{d.removeEventListener('pointermove',move);d.removeEventListener('pointerup',up);d.removeEventListener('pointercancel',up)};d.addEventListener('pointermove',move);d.addEventListener('pointerup',up);d.addEventListener('pointercancel',up)});
    ['nw','ne','sw','se'].forEach(k=>{const h=document.createElement('div');h.className='sig-handle sig-'+k;h.title='Drag to resize note';d.appendChild(h);
      h.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();d.focus();const start=fracFromEvent(e);const o={...r};try{h.setPointerCapture(e.pointerId)}catch(_){}
        const move=ev=>{const p=fracFromEvent(ev),dx=p.fx-start.fx,dy=p.fy-start.fy;
          if(k.includes('e'))r.fw=o.fw+dx;else{r.fw=o.fw-dx;r.fx=o.fx+dx}
          if(k.includes('s'))r.fh=o.fh+dy;else{r.fh=o.fh-dy;r.fy=o.fy+dy}
          clampR();place()};
        const up=()=>{h.removeEventListener('pointermove',move);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up)};h.addEventListener('pointermove',move);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)})});
    d.addEventListener('keydown',e=>{const st=e.shiftKey?.001:.01;let used=true;
      if(e.key==='ArrowLeft')r.fx-=st;else if(e.key==='ArrowRight')r.fx+=st;
      else if(e.key==='ArrowUp')r.fy-=st;else if(e.key==='ArrowDown')r.fy+=st;
      else if(e.key==='+'||e.key==='='){r.fw*=1.05;r.fh*=1.05}
      else if(e.key==='-'||e.key==='_'){r.fw/=1.05;r.fh/=1.05}
      else used=false;
      if(used){e.preventDefault();clampR();place()}})}return}
  if(ed.kind==='redact'){ed.boxes.forEach((bx,i)=>{if(bx.page!==ed.page)return;const d=rectDiv(bx,'rbox','');const x=document.createElement('button');x.type='button';x.className='rbox-x';x.innerHTML=icon('x',12);x.title='Remove this box';x.addEventListener('pointerdown',ev=>ev.stopPropagation());x.addEventListener('click',ev=>{ev.stopPropagation();ed.boxes.splice(i,1);drawEdOverlay();renderBoxList()});d.appendChild(x);ov.appendChild(d)});return}
  if(ed.kind==='crop'){const d=document.createElement('div');d.className='crop-rect';const place=()=>{d.style.left=(ed.crop.fx*100)+'%';d.style.top=(ed.crop.fy*100)+'%';d.style.width=(ed.crop.fw*100)+'%';d.style.height=(ed.crop.fh*100)+'%'};place();ov.appendChild(d);
    const MIN=.04;
    const drag=(el,fn)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const start=fracFromEvent(e);const orig={...ed.crop};try{el.setPointerCapture(e.pointerId)}catch(_){}
      const move=ev=>{const p=fracFromEvent(ev);fn(p.fx-start.fx,p.fy-start.fy,orig);place();syncCropOpts()};
      const up=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up)};el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)})};
    drag(d,(dx,dy,o)=>{ed.crop.fx=Math.min(1-o.fw,Math.max(0,o.fx+dx));ed.crop.fy=Math.min(1-o.fh,Math.max(0,o.fy+dy))});
    const edges={e:(dx,dy,o)=>{ed.crop.fw=Math.min(1-o.fx,Math.max(MIN,o.fw+dx))},w:(dx,dy,o)=>{const nx=Math.min(o.fx+o.fw-MIN,Math.max(0,o.fx+dx));ed.crop.fw=o.fw+(o.fx-nx);ed.crop.fx=nx},s:(dx,dy,o)=>{ed.crop.fh=Math.min(1-o.fy,Math.max(MIN,o.fh+dy))},n:(dx,dy,o)=>{const ny=Math.min(o.fy+o.fh-MIN,Math.max(0,o.fy+dy));ed.crop.fh=o.fh+(o.fy-ny);ed.crop.fy=ny}};
    const combos={nw:['w','n'],ne:['e','n'],sw:['w','s'],se:['e','s'],n:['n'],s:['s'],e:['e'],w:['w']};
    Object.keys(combos).forEach(k=>{const h=document.createElement('div');h.className='ch ch-'+k;h.title='Drag to resize';d.appendChild(h);drag(h,(dx,dy,o)=>{combos[k].forEach(en=>edges[en](dx,dy,o))})});return}
}
function rectDiv(r,cls){const d=document.createElement('div');d.className=cls;d.style.left=(r.fx*100)+'%';d.style.top=(r.fy*100)+'%';d.style.width=(r.fw*100)+'%';d.style.height=(r.fh*100)+'%';return d}
function renderBoxList(){const el=$('boxList');if(!el||!ed)return;el.innerHTML=ed.boxes.length?('<strong>'+ed.boxes.length+' box(es):</strong> '+ed.boxes.map((b,i)=>`<span class="boxitem">Page ${b.page+1} <button type="button" class="chipbtn rm" onclick="removeBox(${i})">${icon('x',13)}</button></span>`).join(' ')):'<span class="pm-hint">No boxes yet — drag on the page to add one. Nothing is redacted until you draw at least one box.</span>';updateActionLabel()}
function removeBox(i){if(!ed)return;ed.boxes.splice(i,1);drawEdOverlay();renderBoxList()}
function syncCropOpts(){if(!ed||!ed.pageW)return;const r=ed.crop;const set=(k,v)=>{const el=$('opt_'+k);if(el)el.value=Math.max(0,Math.round(v))};set('left',r.fx*ed.pageW);set('right',(1-r.fx-r.fw)*ed.pageW);set('top',r.fy*ed.pageH);set('bottom',(1-r.fy-r.fh)*ed.pageH)}
function syncCropFromOpts(){if(!ed||ed.kind!=='crop'||!ed.pageW||!ed.pageH)return;const g=k=>{const el=$('opt_'+k);const v=el?parseFloat(el.value):0;return isNaN(v)?0:Math.max(0,v)};const l=g('left'),r=g('right'),t=g('top'),b=g('bottom');const W=ed.pageW,H=ed.pageH;if(l+r>=W-10||t+b>=H-10)return;ed.crop={fx:l/W,fy:t/H,fw:(W-l-r)/W,fh:(H-t-b)/H};drawEdOverlay()}
function attachStageHandlers(){
  const ov=$('edOverlay');if(!ov||!ed)return;
  if(ed.kind==='edit-pdf'){const txt=$('opt_text');if(txt)txt.addEventListener('input',()=>drawEdOverlay());
    ov.addEventListener('pointerdown',e=>{const p=fracFromEvent(e);ed.marker={fx:p.fx,fy:p.fy,page:ed.page};drawEdOverlay()});return}
  if(ed.kind==='crop'){
    ov.addEventListener('pointerdown',e=>{if(e.target!==ov)return;const start=fracFromEvent(e);ed._dragging=true;try{ov.setPointerCapture(e.pointerId)}catch(_){}const ghost=rectDiv({fx:start.fx,fy:start.fy,fw:0,fh:0},'crop-rect');ov.appendChild(ghost);
      const move=ev=>{const p=fracFromEvent(ev);const r={fx:Math.min(start.fx,p.fx),fy:Math.min(start.fy,p.fy),fw:Math.abs(p.fx-start.fx),fh:Math.abs(p.fy-start.fy)};ghost.style.left=(r.fx*100)+'%';ghost.style.top=(r.fy*100)+'%';ghost.style.width=(r.fw*100)+'%';ghost.style.height=(r.fh*100)+'%';ghost.dataset.rect=JSON.stringify(r)};
      const up=()=>{ov.removeEventListener('pointermove',move);ov.removeEventListener('pointerup',up);ov.removeEventListener('pointercancel',up);ed._dragging=false;const r=ghost.dataset.rect?JSON.parse(ghost.dataset.rect):null;ghost.remove();if(r&&r.fw>.02&&r.fh>.02){ed.crop=r;syncCropOpts()}drawEdOverlay()};
      ov.addEventListener('pointermove',move);ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',up)});return}
  if(ed.kind==='annotate'||ed.kind==='redact'){
    ov.addEventListener('pointerdown',e=>{if(e.target.closest('.rbox-x'))return;const start=fracFromEvent(e);ed._dragging=true;try{ov.setPointerCapture(e.pointerId)}catch(_){}const ghost=rectDiv({fx:start.fx,fy:start.fy,fw:0,fh:0},ed.kind==='redact'?'rbox':'notebox');ov.appendChild(ghost);
      const move=ev=>{const p=fracFromEvent(ev);const r={fx:Math.min(start.fx,p.fx),fy:Math.min(start.fy,p.fy),fw:Math.abs(p.fx-start.fx),fh:Math.abs(p.fy-start.fy)};ghost.style.left=(r.fx*100)+'%';ghost.style.top=(r.fy*100)+'%';ghost.style.width=(r.fw*100)+'%';ghost.style.height=(r.fh*100)+'%';ghost.dataset.rect=JSON.stringify(r)};
      const up=()=>{ov.removeEventListener('pointermove',move);ov.removeEventListener('pointerup',up);ov.removeEventListener('pointercancel',up);ed._dragging=false;const r=ghost.dataset.rect?JSON.parse(ghost.dataset.rect):null;ghost.remove();if(r&&r.fw>.01&&r.fh>.01){r.page=ed.page;if(ed.kind==='redact'){ed.boxes.push(r);renderBoxList()}else ed.rect=r}drawEdOverlay()};
      ov.addEventListener('pointermove',move);ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',up)});return}
}

/* ================= PDF Editor (v4.7.0; v4.7.1 segment edits, pinned header, keyboard) =================
   One workspace over one PDF, modelled on the big editors (Sejda,
   iLovePDF, Smallpdf, Adobe, Xodo) but with their paid walls removed:
   editing existing text is free here (it is Pro at Smallpdf, trial-
   walled at Adobe, preview-only at Xodo, Premium-labelled at
   iLovePDF, capped at 3 saves/hour at Sejda). No caps, no sign-up,
   no watermark — and no upload wait, because everything is on-device.
   Tools: Edit text, Add text, Add image, Sign, Mark (highlight /
   underline / strike), Shapes, Draw, Cover, Stamps, Find & Replace,
   plus a page-numbers setting, Undo/Redo and Zoom.
   Every change is an op in pe.ops; the preview is pure overlay DOM —
   the rendered page canvas is never re-drawn for an op — so mode
   switches, drags and resizes run at pointer speed (drags mutate the
   element's style during the move and commit to the op on release).
   Save replays the ops with pdf-lib onto the original document:
   headers, footers, letterheads, images and untouched lines are
   never re-drawn.
   Positions are fractions of the page, like the other visual editors;
   placement assumes page rotation 0 (same stated limit as Sign;
   Edit and Annotate are rotation-aware since the Dec 2026 fix).
   Font mapping: the PDF.js font name picks the closest pdf-lib
   standard family (Courier/Times/Helvetica + Bold/Italic variants)
   and the detected size and baseline are reused, so a re-typed line
   sits where the original sat. Text COLOUR (v4.7.12): PDF.js exposes
   no colour for text items, so each field's ink colour is DETECTED
   from the rendered page — the pixels inside the field that differ
   most from the paper colour — and shown in the format bar as a hex
   code the user can keep, pick, or type over. Edits therefore keep
   the field's own colour unless the user changes it. The COVER
   colour is real data: sampled
   from the rendered page around the line (median of the rect's edge
   pixels), so covers blend on tinted paper.
   HONESTY: an edit COVERS the old words — they stay inside the file,
   hidden, not erased (the same is true of Sejda's whiteout). The tool
   page FAQ and the workspace say so, and point to Redact PDF for
   removal that is permanent. */
const PE_MODES=[
 {id:'edit',label:'Edit text',icon:'pencil'},
 {id:'text',label:'Add text',icon:'type'},
 {id:'image',label:'Add image',icon:'image-plus'},
 {id:'sign',label:'Sign',icon:'signature'},
 {id:'mark',label:'Mark',icon:'pen-line'},
 {id:'shapes',label:'Shapes',icon:'layers'},
 {id:'draw',label:'Draw',icon:'pencil'},
 {id:'cover',label:'Cover',icon:'eye-off'},
 {id:'stamps',label:'Stamps',icon:'stamp'},
 {id:'forms',label:'Form fields',icon:'table-2'},
 {id:'link',label:'Link',icon:'globe'},
 {id:'find',label:'Find & Replace',icon:'scan-text'}
];
const PE_TXT_COLORS=[{css:'#141414',rgb:[.08,.08,.08],name:'Ink'},{css:'#1a365d',rgb:[.10,.21,.36],name:'Navy'},{css:'#666666',rgb:[.40,.40,.40],name:'Grey'},{css:'#b03a2e',rgb:[.69,.23,.18],name:'Red'}];
const PE_HL_COLORS=[{css:'rgba(255,213,79,.5)',rgb:[1,.84,.3],name:'Yellow'},{css:'rgba(110,220,110,.5)',rgb:[.45,.85,.45],name:'Green'},{css:'rgba(255,150,180,.5)',rgb:[1,.6,.75],name:'Pink'},{css:'rgba(110,170,255,.5)',rgb:[.45,.7,1],name:'Blue'}];
const PE_STAMPS=[{text:'APPROVED',css:'#1e7d32',rgb:[.12,.49,.19]},{text:'DRAFT',css:'#666666',rgb:[.40,.40,.40]},{text:'CONFIDENTIAL',css:'#b03a2e',rgb:[.69,.23,.18]},{text:'FINAL',css:'#1a365d',rgb:[.10,.21,.36]},{text:'PAID',css:'#1e7d32',rgb:[.12,.49,.19]},{text:'REJECTED',css:'#b03a2e',rgb:[.69,.23,.18]}];
function peFontFam(fontName){const n=(fontName||'').toLowerCase();if(/courier|mono/.test(n))return 'Courier';if(/times|roman|serif|georgia|garamond/.test(n))return 'TimesRoman';return 'Helvetica'}
function peFontStd(fam,bold,ital){if(fam==='TimesRoman')return 'TimesRoman'+(bold?'Bold':'')+(ital?'Italic':'');return fam+(bold?'Bold':'')+(ital?'Oblique':'')}
function peFontCss(fontName){const n=(fontName||'').toLowerCase();if(/courier|mono/.test(n))return "'Courier New',monospace";if(/times|roman|serif|georgia|garamond/.test(n))return "'Times New Roman',Times,serif";return 'Helvetica,Arial,sans-serif'}
function peFontName(pg,it){try{const o=pg.commonObjs.get(it.fontName);if(o&&o.name)return o.name}catch(e){}return ''}
/* What the editor can print (Safwan, 2026-12-10: fix ₹ in the Editor
   too). One font draws the whole string at save time, so a string is
   printable only if ONE font covers every character:
   (a) the standard fonts' WinAnsi (CP1252) set, or
   (b) the wide font's set (subset DejaVu Sans, wide-font.js) — ₹ ✓ →
       and friends. PE_WIDE_RANGES is the wide font's ACTUAL cmap,
       read out of the font file itself (fontTools getBestCmap,
       2026-12-10: 414 code points) — not the subset request, which
       asked for U+20A0-20CF but the font has holes there (U+20B6,
       U+20B7, U+20BB, U+20BC, U+20BE-20CF have no glyph). A string
       mixing a WinAnsi-only character (Š Œ Ÿ ƒ…) with a wide-only
       one (₹) fits neither font and is refused in plain words,
       rather than printing a missing-glyph box. Scripts outside both
       (Arabic, Chinese, emoji…) likewise cannot be re-typed: drawing
       them would throw at save time and lose every change in that
       save, so the editor checks BEFORE an op is made and says so in
       plain words instead (v4.7.1 matrix find). */
const PE_WINANSI_EXTRA='€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
const PE_WIDE_RANGES=[[0x20,0x7E],[0xA0,0xFF],[0x2010,0x205F],[0x20A0,0x20B5],[0x20B8,0x20BA],[0x20BD,0x20BD],[0x2190,0x21FF],[0x2605,0x2606],[0x2713,0x2714],[0x2717,0x2717]];
function peEncodable(s){if(!s)return true;
  /* One font must cover EVERY character: WinAnsi, wide DejaVu, Arabic
     Naskh, or one script subset (each also carries ASCII/Latin-1/
     currency, so mixed script+Latin+digits+₹ works). */
  const fams=[
    c=>(c>=0x20&&c<=0x7E)||(c>=0xA0&&c<=0xFF)||PE_WINANSI_EXTRA.includes(String.fromCodePoint(c)),
    c=>PE_WIDE_RANGES.some(r=>c>=r[0]&&c<=r[1]),
    c=>(c>=0x20&&c<=0xFF)||(c>=0x590&&c<=0x8FF)||(c>=0xFB50&&c<=0xFDFF)||(c>=0xFE70&&c<=0xFEFF)||(c>=0x2000&&c<=0x20CF),
    ...[[0x900,0xD7F],[0x3400,0x9FFF],[0xAC00,0xD7A3],[0x590,0x5FF],[0xE00,0xE7F],[0x400,0x4FF],[0x3040,0x30FF]]
      .map(([a,b])=>c=>(c>=0x20&&c<=0xFF)||(c>=a&&c<=b)||(c>=0x2000&&c<=0x20CF))];
  const chars=[...s].filter(ch=>![9,10,13].includes(ch.codePointAt(0)));
  return fams.some(f=>chars.every(ch=>f(ch.codePointAt(0))))}
/* Right-to-left scripts (Hebrew, Arabic and their presentation forms).
   PDFs usually store RTL text as glyphs in VISUAL order, often as
   Arabic presentation-form code points, so a naive left-to-right read
   scrambles the words and search words typed normally never match.
   peComputeLines assembles RTL fields in reading order (mirrored x),
   and peLogical maps presentation forms back to plain letters (NFKC)
   so Find & Replace and the field editor work with the words as a
   person reads them. Re-typing the result is still gated by
   peEncodable: an edit that keeps any RTL wording is
   skipped/reported, never drawn broken. */
const PE_RTL_RE=/[\u0590-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
/* peComputeLines assembles RTL fields in reading order (below); what
   remains non-plain about them is the presentation-form code points,
   which NFKC maps back to ordinary letters for reading and search. */
function peLogical(t){return String(t).normalize('NFKC')}
function peFrac(e){const r=$('peOverlay').getBoundingClientRect();return{fx:Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),fy:Math.min(1,Math.max(0,(e.clientY-r.top)/r.height-((pe&&pe.pageDy)||0)))}}
let peSeq=0;
/* Median of the edge pixels of a page-fraction rect, sampled from a
   rendered canvas of the page — the colour covers blend with. */
function peSampleFrom(cv,fx,fy,fw,fh,pw,ph){try{const g=cv.getContext('2d',{willReadFrequently:true});const sx=cv.width/pw,sy=cv.height/ph;const x0=Math.max(0,Math.round(fx*pw*sx)),y0=Math.max(0,Math.round(fy*ph*sy)),w=Math.min(cv.width-x0,Math.max(2,Math.round(fw*pw*sx))),h=Math.min(cv.height-y0,Math.max(2,Math.round(fh*ph*sy)));if(w<2||h<2)return[1,1,1];const data=g.getImageData(x0,y0,w,h).data;const pts=[];const ring=(x,y)=>{const o=(y*w+x)*4;pts.push([data[o],data[o+1],data[o+2]])};
  for(let x=0;x<w;x++){ring(x,0);if(h>2)ring(x,h-1)}for(let y=1;y<h-1;y++){ring(0,y);if(w>2)ring(w-1,y)}
  if(!pts.length)return[1,1,1];const med=ch=>{const a=pts.map(p=>p[ch]).sort((a,b)=>a-b);return a[a.length>>1]/255};return[med(0),med(1),med(2)]}catch(e){return[1,1,1]}}
function peRgbHex(c){return '#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v*255))).toString(16).padStart(2,'0')).join('').toUpperCase()}
function peHexRgb(h){const s=(h||'').trim();const m=/^#?([0-9a-f]{6})$/i.exec(s);if(m){const n=parseInt(m[1],16);return[((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255]}const m3=/^#?([0-9a-f]{3})$/i.exec(s);if(m3){const t=m3[1];return[parseInt(t[0]+t[0],16)/255,parseInt(t[1]+t[1],16)/255,parseInt(t[2]+t[2],16)/255]}return null}
/* A field's real ink colour (v4.7.12): the pixels inside the field
   rect that differ MOST from the paper (cover) colour are the printed
   glyphs and their anti-aliasing; the median of the strongest 40% is
   the ink. Works for dark-on-light and light-on-dark alike. */
function peDetectInk(cv,l,pw,ph){try{const g=cv.getContext('2d',{willReadFrequently:true});const sx=cv.width/pw,sy=cv.height/ph;const x0=Math.max(0,Math.round(l.fx*pw*sx)),y0=Math.max(0,Math.round(l.fTop*ph*sy)),w=Math.min(cv.width-x0,Math.max(2,Math.round(l.fw*pw*sx))),h=Math.min(cv.height-y0,Math.max(2,Math.round(l.fh*ph*sy)));if(w<2||h<2)return null;const d=g.getImageData(x0,y0,w,h).data;const bg=l.cover||[1,1,1];const cand=[];
  for(let i=0;i<d.length;i+=4){const r=d[i]/255,gg=d[i+1]/255,b=d[i+2]/255;const dist=Math.abs(r-bg[0])+Math.abs(gg-bg[1])+Math.abs(b-bg[2]);if(dist>.35)cand.push([dist,r,gg,b])}
  if(cand.length<6)return null;cand.sort((a,b)=>b[0]-a[0]);const top=cand.slice(0,Math.max(6,Math.floor(cand.length*.4)));const med=ch=>{const a=top.map(p=>p[ch]).sort((a,b)=>a-b);return a[a.length>>1]};return[med(1),med(2),med(3)]}catch(e){return null}}
/* Embedded pictures as elements (v4.7.12): walk the page's operator
   list tracking the current transform; every painted image XObject
   yields its page-space rect. Lets the editor offer Cover / Replace
   for the PDF's own pictures — the practical edits people want —
   without pretending to rewrite content streams. */
async function peExtractImages(pg,pw,ph){const out=[];try{if(!window.pdfjsLib||!pdfjsLib.OPS)return out;const OPS=pdfjsLib.OPS;const ol=await pg.getOperatorList();let ctm=[1,0,0,1,0,0];const stack=[];
  const pt=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
  for(let i=0;i<ol.fnArray.length;i++){const fn=ol.fnArray[i],args=ol.argsArray[i];
    if(fn===OPS.save)stack.push(ctm.slice());
    else if(fn===OPS.restore){if(stack.length)ctm=stack.pop()}
    else if(fn===OPS.transform){const m=args;ctm=[ctm[0]*m[0]+ctm[2]*m[1],ctm[1]*m[0]+ctm[3]*m[1],ctm[0]*m[2]+ctm[2]*m[3],ctm[1]*m[2]+ctm[3]*m[3],ctm[0]*m[4]+ctm[2]*m[5]+ctm[4],ctm[1]*m[4]+ctm[3]*m[5]+ctm[5]]}
    else if(fn===OPS.paintImageXObject||fn===OPS.paintInlineImageXObject||(OPS.paintJpegXObject!==undefined&&fn===OPS.paintJpegXObject)){const cs=[[0,0],[1,0],[0,1],[1,1]].map(q=>pt(ctm,q[0],q[1]));const xs=cs.map(p=>p[0]),ys=cs.map(p=>p[1]);const x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs),y0=Math.min.apply(null,ys),y1=Math.max.apply(null,ys);if(x1-x0>4&&y1-y0>4)out.push({fx:x0/pw,fTop:(ph-y1)/ph,fw:(x1-x0)/pw,fh:(y1-y0)/ph})}}
  }catch(e){}
  return out}
function buildPdfEditor(pdf){
  pe={pdf,count:pdf.numPages,page:0,pageW:0,pageH:0,mode:'edit',ops:[],redo:[],sel:-1,lines:[],images:[],imgSel:-1,bmpCache:null,hasText:false,mostSize:12,lineCache:{},zoom:1,rot:0,rotCache:{},pn:{on:false,pos:'bottom-center',start:1},pageDy:0,txt:{text:'',size:18,color:0,custCss:null,custRgb:null,bold:false,sizeTouched:false},mark:{style:'highlight',hl:0,line:0},shape:{kind:'rect',color:0,width:1.5,fill:false},draw:{color:0,width:2},stamp:0,editLine:-1,editFmt:null,formKind:'text',linkUrl:'',newBox:null};
  const modes=PE_MODES.map(m=>`<button type="button" class="pe-tool${m.id==='edit'?' sel':''}" data-pemode="${m.id}" aria-pressed="${m.id==='edit'}">${icon(m.icon,17)} ${m.label}</button>`).join('');
  $('visualWrap').innerHTML=`<div class="pm pe"><div class="pe-head"><button type="button" class="pe-tool" id="peUndoH">${icon('rotate-ccw',17)} Undo</button><button type="button" class="pe-tool" id="peRedoH">${icon('rotate-cw',17)} Redo</button><span class="pe-count" id="peCountH">0 changes</span><span class="pe-spacer"></span><button type="button" class="btn sm" id="peSaveH">Save edited PDF</button></div><div class="pe-rotwarn hidden" id="peRotWarn">${icon('triangle-alert',15)}<span>This page is rotated — editing and placing are paused on rotated pages, so nothing can land in the wrong place. Other pages work as normal.</span></div><div class="pe-tools" role="toolbar" aria-label="Editor tools">${modes}<button type="button" class="pe-tool" id="pePnBtn" aria-pressed="false">${icon('hash',17)} Page numbers</button><span class="pe-spacer"></span><button type="button" class="pe-tool" id="peUndo">${icon('rotate-ccw',17)} Undo</button><button type="button" class="pe-tool" id="peRedo">${icon('rotate-cw',17)} Redo</button><span class="pe-count" id="peCount">0 changes</span></div><p class="pm-hint pe-keys">${icon('keyboard',14)}<span>Shortcuts: Ctrl+Z undo · Ctrl+Shift+Z redo · Ctrl+C / Ctrl+V copy &amp; paste · Delete removes the selected item</span></p><div class="pe-modebar" id="peModeBar"></div><div class="pe-pn hidden" id="pePn"></div><div class="pm-toolbar"><strong>Page preview</strong><span class="pm-nav"><button type="button" class="chipbtn wide" id="peZoomOut" aria-label="Zoom out">${icon('minimize-2',15)}</button><span id="peZoomPct" class="pm-info">100%</span><button type="button" class="chipbtn wide" id="peZoomIn" aria-label="Zoom in">${icon('plus',15)}</button></span><span class="pm-nav"><button type="button" class="chipbtn wide" id="pePrev">${icon('chevron-left',15)} Prev</button><span id="pePageInfo" class="pm-info"></span><button type="button" class="chipbtn wide" id="peNext">Next ${icon('chevron-right',15)}</button></span></div><div class="pe-zoomwrap"><div class="stage" id="peStage"><canvas id="peCanvas"></canvas><div id="peOverlay"></div></div></div><input type="file" id="peImgFile" accept="image/png,image/jpeg" class="hidden"><input type="file" id="peImgRepFile" accept="image/png,image/jpeg" class="hidden"></div>`;
  document.querySelectorAll('[data-pemode]').forEach(b=>b.addEventListener('click',()=>peSetMode(b.dataset.pemode)));
  $('peUndo').addEventListener('click',peDoUndo);
  $('peRedo').addEventListener('click',peDoRedo);
  $('peUndoH').addEventListener('click',peDoUndo);
  $('peRedoH').addEventListener('click',peDoRedo);
  $('peSaveH').addEventListener('click',()=>{const b=$('processBtn');if(b&&!b.disabled)b.click()});
  $('pePnBtn').addEventListener('click',()=>{const p=$('pePn');if(!p)return;const opening=p.classList.contains('hidden');p.classList.toggle('hidden',!opening);$('pePnBtn').classList.toggle('sel',opening);if(opening)peRenderPn()});
  $('pePrev').addEventListener('click',()=>peNav(-1));$('peNext').addEventListener('click',()=>peNav(1));
  $('peZoomIn').addEventListener('click',()=>peSetZoom(pe.zoom+.25));$('peZoomOut').addEventListener('click',()=>peSetZoom(pe.zoom-.25));
  $('peImgFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)peAddImageFile(f)});
  $('peImgRepFile').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f||!pe||pe.imgSel<0||!pe.images[pe.imgSel])return;const im=pe.images[pe.imgSel];
    try{const buf=new Uint8Array(await f.arrayBuffer());const isPng=/\.png$/i.test(f.name)||/png/.test(f.type);const url=URL.createObjectURL(f);const cv=$('peCanvas');const cov=cv?peSampleFrom(cv,im.fx,im.fTop,im.fw,im.fh,pe.pageW,pe.pageH):[1,1,1];
      pePushOp({type:'cover',page:pe.page,fx:im.fx,fy:im.fTop,fw:im.fw,fh:im.fh,cover:cov},false);
      pePushOp({type:'image',page:pe.page,fx:im.fx,fy:im.fTop,fw:im.fw,fh:im.fh,bytes:buf,format:isPng?'png':'jpg',url,aspect:(im.fw*pe.pageW)/Math.max(1,im.fh*pe.pageH),sign:false},true);
      pe.imgSel=-1;peDrawOverlay();toast('Picture replaced — drag it to adjust, resize from the corner dot.')}catch(err){toast('That image could not be read — try a PNG or JPG.')}});
  peAttachStage();peRenderModeBar();peSyncCount();peRenderPage();
}
function peShowSig(){const sw=$('sigWrap'),vw=$('visualWrap');if(sw&&vw&&vw.parentNode&&vw.previousElementSibling!==sw)vw.parentNode.insertBefore(sw,vw);if(sw)sw.classList.remove('hidden');initSig()}
function peSetMode(m){if(!pe)return;if(pe.newBox)peCommitTextBox();pe.mode=m;pe.editLine=-1;pe.imgSel=-1;document.querySelectorAll('[data-pemode]').forEach(b=>{const on=b.dataset.pemode===m;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on?'true':'false')});if(m==='sign')peShowSig();peRenderModeBar();peDrawOverlay()}
function peNav(d){if(!pe)return;const np=Math.min(pe.count-1,Math.max(0,pe.page+d));if(np===pe.page)return;if(pe.newBox)peCommitTextBox();pe.page=np;pe.editLine=-1;pe.sel=-1;pe.imgSel=-1;peRenderPage()}
function peSetZoom(z){if(!pe)return;const nz=Math.min(2,Math.max(.5,Math.round(z*4)/4));if(nz===pe.zoom)return;pe.zoom=nz;const el=$('peZoomPct');if(el)el.textContent=Math.round(nz*100)+'%';peRenderPage()}
/* Undo/Redo live in TWO places (v4.7.1): the pinned header row —
   always visible, even on a phone — and the end of the scrolling
   toolbar. In v4.7.0 they existed ONLY at the toolbar's end, off-
   screen on phones, so users reasonably concluded they did not
   exist. Both copies call these functions, and peSyncCount keeps
   every copy (and both Save buttons) in sync. Undo/Redo cover EVERY
   op type uniformly, text edits included. */
function peDoUndo(){if(!pe||!pe.ops.length)return;pe.redo.push(pe.ops.pop());pe.sel=-1;pe.editLine=-1;peDrawOverlay();if(pe.mode==='edit')peRenderModeBar();peSyncCount()}
function peDoRedo(){if(!pe||!pe.redo.length)return;pe.ops.push(pe.redo.pop());pe.sel=-1;pe.editLine=-1;peDrawOverlay();if(pe.mode==='edit')peRenderModeBar();peSyncCount()}
function peSyncCount(){if(!pe)return;const n=pe.ops.length+(pe.pn.on?1:0);const label=pe.ops.length+' change'+(pe.ops.length===1?'':'s')+(pe.pn.on?' · page numbers on':'');const el=$('peCount');if(el)el.textContent=label;const elh=$('peCountH');if(elh)elh.textContent=label;const u=$('peUndo'),r=$('peRedo'),uh=$('peUndoH'),rh=$('peRedoH');if(u)u.disabled=!pe.ops.length;if(r)r.disabled=!pe.redo.length;if(uh)uh.disabled=!pe.ops.length;if(rh)rh.disabled=!pe.redo.length;const sh=$('peSaveH');if(sh)sh.disabled=n===0;const pb=$('processBtn');if(pb)pb.disabled=n===0}
function pePushOp(op,select){if(!pe)return;pe.ops.push(op);pe.redo=[];pe.sel=select===false?-1:pe.ops.length-1;peDrawOverlay();peSyncCount()}
function peRenderPn(){if(!pe)return;const p=$('pePn');if(!p)return;
  p.innerHTML=`<div class="pe-row"><div class="field"><label class="checkline"><input type="checkbox" id="pePnOn" ${pe.pn.on?'checked':''}> Add page numbers when saving</label></div><div class="field"><label for="pePnPos">Position</label><select id="pePnPos"><option value="bottom-center" ${pe.pn.pos==='bottom-center'?'selected':''}>Bottom center</option><option value="bottom-left" ${pe.pn.pos==='bottom-left'?'selected':''}>Bottom left</option><option value="bottom-right" ${pe.pn.pos==='bottom-right'?'selected':''}>Bottom right</option></select></div><div class="field"><label for="pePnStart">Start at</label><input type="number" id="pePnStart" min="0" max="9999" value="${pe.pn.start}"></div></div><p class="pm-hint">Numbers are stamped on every page when you save — they are not placed by hand.</p>`;
  $('pePnOn').addEventListener('change',e=>{pe.pn.on=e.target.checked;const b=$('pePnBtn');if(b){b.classList.toggle('on',pe.pn.on);b.setAttribute('aria-pressed',pe.pn.on?'true':'false')}peSyncCount()});
  $('pePnPos').addEventListener('change',e=>{pe.pn.pos=e.target.value});
  $('pePnStart').addEventListener('input',e=>{const v=parseInt(e.target.value);pe.pn.start=isNaN(v)?1:Math.max(0,v)})}
function peColorDots(list,cur,attr){return list.map((c,i)=>`<button type="button" class="colordot ${i===cur?'sel':''}" data-${attr}="${i}" style="background:${c.css}" aria-label="${c.name}"></button>`).join('')}
function peWireDots(bar,attr,fn){bar.querySelectorAll('[data-'+attr+']').forEach(b=>b.addEventListener('click',()=>{fn(parseInt(b.dataset[attr]));bar.querySelectorAll('[data-'+attr+']').forEach(x=>x.classList.toggle('sel',x===b))}))}
function peRenderModeBar(){
  if(!pe)return;const bar=$('peModeBar');if(!bar)return;const m=pe.mode;
  if(m==='edit'){
    if(pe.rot){bar.innerHTML='<p class="pm-hint">This page is rotated '+pe.rot+'&deg;. Editing and placing are paused on rotated pages, so nothing can land in the wrong place — the other pages of this file work as normal.</p>';return}
    if(pe.editLine>=0&&pe.lines[pe.editLine]&&pe.editFmt){const l=pe.lines[pe.editLine];const f=pe.editFmt;const oi=pe.ops.findIndex(o=>o.type==='edit'&&o.page===pe.page&&o.lineIdx===pe.editLine);const cur=oi>=0?pe.ops[oi].newText:(PE_RTL_RE.test(l.text)?peLogical(l.text):l.text);
      bar.innerHTML=`<div class="pe-row"><div class="field grow"><label for="peEditInput">Change this field <span class="pm-hint">— font: ${esc(l.fontName||'standard')}, matched as closely as possible</span></label><input id="peEditInput" type="text" value="${esc(cur).replace(/"/g,'&quot;')}"></div><button type="button" class="btn sm" id="peEditUse">Use new text</button>${oi>=0?'<button type="button" class="btn secondary sm" id="peEditRemove">Remove this edit</button>':''}<button type="button" class="btn secondary sm" id="peEditHide">Remove field (hide it)</button><button type="button" class="btn secondary sm" id="peEditCancel">Cancel</button></div><div class="pe-row" style="margin-top:8px"><span class="pe-step"><button type="button" class="pe-stepbtn" id="peSizeDown" aria-label="Smaller text">−</button><span class="pm-info" id="peSizeVal">${f.size} pt</span><button type="button" class="pe-stepbtn" id="peSizeUp" aria-label="Bigger text">+</button></span><button type="button" class="pe-chip ${f.bold?'sel':''}" id="peFmtBold" aria-pressed="${f.bold}">Bold</button><button type="button" class="pe-chip ${f.italic?'sel':''}" id="peFmtItalic" aria-pressed="${f.italic}">Italic</button><span class="sigrow">${peColorDots(PE_TXT_COLORS,PE_TXT_COLORS.findIndex(c=>c.css===f.css),'pefmtcolor')}</span><span class="pe-colorbox"><input type="color" id="peFmtPick" value="${f.css.toLowerCase()}" aria-label="Pick a colour"><input type="text" id="peFmtHex" value="${f.css}" maxlength="7" aria-label="Colour code, for example #1A365D"><span class="pm-hint">the field's own colour, detected from the page</span></span></div>${!peEncodable(l.text)?'<p class="pm-hint" style="margin-top:8px">This field is in a script the editor can\u2019t re-type yet (such as Arabic). You can replace it with wording it can print (₹ and ✓ work), or Cancel and cover it instead.</p>':''}`;
      $('peEditUse').addEventListener('click',peUseEdit);
      const rm=$('peEditRemove');if(rm)rm.addEventListener('click',()=>{const ix=pe.ops.findIndex(o=>o.type==='edit'&&o.page===pe.page&&o.lineIdx===pe.editLine);if(ix>=0){pe.ops.splice(ix,1);pe.redo=[]}pe.editLine=-1;peRenderModeBar();peDrawOverlay();peSyncCount()});
      const hd=$('peEditHide');if(hd)hd.addEventListener('click',()=>{const l2=pe.lines[pe.editLine];if(!l2)return;/* The field's edit op (if any) is KEPT (v4.7.39): the hide cover draws after it, so the field still saves blank — but Undo of the hide now brings the edit back instead of the splice silently destroying the user's earlier work (found on Safwan's customs letter: hiding the "hereby" line killed its company-name edit for good). */pe.ops.push({type:'cover',page:pe.page,fx:l2.fx,fy:l2.fTop,fw:l2.fw,fh:l2.fh,cover:l2.cover||[1,1,1]});pe.redo=[];pe.editLine=-1;pe.sel=pe.ops.length-1;peRenderModeBar();peDrawOverlay();peSyncCount();toast('Field hidden — Undo brings it back. To remove words for good, use the Redact PDF tool.')});
      $('peEditCancel').addEventListener('click',()=>{pe.editLine=-1;peRenderModeBar();peDrawOverlay()});
      const inp=$('peEditInput');if(inp)inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();peUseEdit()}});
      $('peSizeDown').addEventListener('click',()=>{f.size=Math.max(6,f.size-1);f.sizeTouched=true;$('peSizeVal').textContent=f.size+' pt'});
      $('peSizeUp').addEventListener('click',()=>{f.size=Math.min(72,f.size+1);f.sizeTouched=true;$('peSizeVal').textContent=f.size+' pt'});
      $('peFmtBold').addEventListener('click',e=>{f.bold=!f.bold;e.currentTarget.classList.toggle('sel',f.bold);e.currentTarget.setAttribute('aria-pressed',f.bold?'true':'false')});
      $('peFmtItalic').addEventListener('click',e=>{f.italic=!f.italic;e.currentTarget.classList.toggle('sel',f.italic);e.currentTarget.setAttribute('aria-pressed',f.italic?'true':'false')});
      peWireDots(bar,'pefmtcolor',i=>{f.css=PE_TXT_COLORS[i].css;f.rgb=PE_TXT_COLORS[i].rgb;const pk=$('peFmtPick'),hx=$('peFmtHex');if(pk)pk.value=f.css;if(hx)hx.value=f.css});
      const pkF=$('peFmtPick');if(pkF)pkF.addEventListener('input',()=>{f.css=pkF.value.toUpperCase();f.rgb=peHexRgb(pkF.value)||f.rgb;const hx=$('peFmtHex');if(hx)hx.value=f.css;bar.querySelectorAll('[data-pefmtcolor]').forEach(x=>x.classList.remove('sel'))});
      const hxF=$('peFmtHex');if(hxF)hxF.addEventListener('change',()=>{const rgb=peHexRgb(hxF.value);if(rgb){f.rgb=rgb;f.css=peRgbHex(rgb);hxF.value=f.css;if(pkF)pkF.value=f.css;bar.querySelectorAll('[data-pefmtcolor]').forEach(x=>x.classList.toggle('sel',(PE_TXT_COLORS[parseInt(x.dataset.pefmtcolor)]||{}).css===f.css))}else hxF.value=f.css});
      return}
    bar.innerHTML=pe.hasText?'<p class="pm-hint">Tap a field to change its words — its colour is detected automatically and shown as a code in the editing bar. Drag a field to move it somewhere else; its words stay the same unless you change them. Editing is field by field: everything else on the page stays exactly as it is. Dashed boxes are the page\u2019s pictures — tap one to move, cover or replace it. Edits cover the old words: hidden, not erased. To remove sensitive text for good, use the Redact PDF tool.</p>':'<p class="pm-hint">This page is a scanned picture, so its words can\'t be edited as text.'+(pe.images&&pe.images.length?' The dashed box is the page\u2019s picture — tap it to cover or replace it.':'')+' Add text, images, highlights and signatures still work on it.</p>';return}
  if(m==='text'){
    if(!pe.txt.sizeTouched)pe.txt.size=pe.mostSize||12;
    bar.innerHTML=`<div class="pe-row"><div class="field grow"><label for="peTxtInput">Text to add</label><input id="peTxtInput" type="text" placeholder="Type the text, then tap the page" value="${esc(pe.txt.text).replace(/"/g,'&quot;')}"></div><div class="field"><label for="peTxtSize">Size</label><select id="peTxtSize">${[10, 12, 14, 18, 24, 30, 36].map(s=>`<option value="${s}" ${s===pe.txt.size?'selected':''}>${s} pt</option>`).join('')}</select></div><div class="field"><label>Color</label><div class="sigrow" style="margin-top:2px">${peColorDots(PE_TXT_COLORS,pe.txt.custCss?-1:pe.txt.color,'pecolor')}<span class="pe-colorbox"><input type="color" id="peTxtPick" value="${(pe.txt.custCss||PE_TXT_COLORS[pe.txt.color].css).toLowerCase()}" aria-label="Pick a colour"><input type="text" id="peTxtHex" value="${pe.txt.custCss||PE_TXT_COLORS[pe.txt.color].css}" maxlength="7" aria-label="Colour code, for example #1A365D"></span></div></div><div class="field"><label class="checkline"><input type="checkbox" id="peTxtBold" ${pe.txt.bold?'checked':''}> Bold</label></div></div><p class="pm-hint">Tap the page — a text box opens right where you tap. Type inside it, drag it by its edge to move it, then tap Done. Add as many as you like, anywhere. (You can also type the words here first — the box opens with them inside.)</p>`;
    $('peTxtInput').addEventListener('input',e=>{pe.txt.text=e.target.value});
    $('peTxtSize').addEventListener('change',e=>{pe.txt.size=parseInt(e.target.value)||12;pe.txt.sizeTouched=true});
    peWireDots(bar,'pecolor',i=>{pe.txt.color=i;pe.txt.custCss=null;pe.txt.custRgb=null;const pk=$('peTxtPick'),hx=$('peTxtHex');if(pk)pk.value=PE_TXT_COLORS[i].css;if(hx)hx.value=PE_TXT_COLORS[i].css});
    const pkT=$('peTxtPick');if(pkT)pkT.addEventListener('input',()=>{pe.txt.custCss=pkT.value.toUpperCase();pe.txt.custRgb=peHexRgb(pkT.value);const hx=$('peTxtHex');if(hx)hx.value=pe.txt.custCss;bar.querySelectorAll('[data-pecolor]').forEach(x=>x.classList.remove('sel'))});
    const hxT=$('peTxtHex');if(hxT)hxT.addEventListener('change',()=>{const rgb=peHexRgb(hxT.value);if(rgb){pe.txt.custRgb=rgb;pe.txt.custCss=peRgbHex(rgb);hxT.value=pe.txt.custCss;if(pkT)pkT.value=pe.txt.custCss}else hxT.value=pe.txt.custCss||PE_TXT_COLORS[pe.txt.color].css});
    $('peTxtBold').addEventListener('change',e=>{pe.txt.bold=e.target.checked});return}
  if(m==='image'){bar.innerHTML='<div class="pe-row"><label class="btn secondary sm" for="peImgFile">'+icon('image-plus',16)+' Choose an image</label><span class="pm-hint">PNG or JPG — a logo, stamp or photo. Drag it on the page; resize it from the corner dot.</span></div>';return}
  if(m==='sign'){bar.innerHTML=`<div class="pe-row"><button type="button" class="btn sm" id="pePlaceSig">${icon('signature',16)} Place signature on this page</button><span class="pm-hint">${sigDrawn?'Your signature is ready — place it, then drag it into position.':'Create your signature below first — draw it, type it, or upload a picture.'}</span></div>`;$('pePlaceSig').addEventListener('click',pePlaceSig);return}
  if(m==='mark'){const st=pe.mark.style;
    bar.innerHTML=`<div class="pe-row"><button type="button" class="pe-chip ${st==='highlight'?'sel':''}" data-pemarkstyle="highlight">Highlight</button><button type="button" class="pe-chip ${st==='underline'?'sel':''}" data-pemarkstyle="underline">Underline</button><button type="button" class="pe-chip ${st==='strike'?'sel':''}" data-pemarkstyle="strike">Strike through</button><span class="sigrow">${st==='highlight'?peColorDots(PE_HL_COLORS,pe.mark.hl,'pemarkhl'):peColorDots([PE_TXT_COLORS[0],PE_TXT_COLORS[3],PE_TXT_COLORS[1]],pe.mark.line,'pemarkline')}</span></div><p class="pm-hint">Drag across the words to ${st==='highlight'?'highlight them':st==='underline'?'underline them':'strike through them'}. Tap a mark to move or remove it.</p>`;
    bar.querySelectorAll('[data-pemarkstyle]').forEach(b=>b.addEventListener('click',()=>{pe.mark.style=b.dataset.pemarkstyle;peRenderModeBar()}));
    peWireDots(bar,'pemarkhl',i=>{pe.mark.hl=i});peWireDots(bar,'pemarkline',i=>{pe.mark.line=i});return}
  if(m==='shapes'){const k=pe.shape.kind;
    bar.innerHTML=`<div class="pe-row">${[['rect','Rectangle'],['ellipse','Ellipse'],['line','Line'],['arrow','Arrow']].map(([v,l])=>`<button type="button" class="pe-chip ${k===v?'sel':''}" data-peshape="${v}">${l}</button>`).join('')}<span class="sigrow">${peColorDots(PE_TXT_COLORS,pe.shape.color,'peshapecolor')}</span><button type="button" class="pe-chip ${pe.shape.width===1.5?'sel':''}" data-peshapew="1.5">Thin line</button><button type="button" class="pe-chip ${pe.shape.width===3?'sel':''}" data-peshapew="3">Thick line</button><button type="button" class="pe-chip ${pe.shape.fill?'sel':''}" data-peshapefill="1">Fill</button></div><p class="pm-hint">Drag on the page to draw the shape. Tap a shape to move it, or use Duplicate / Delete above it.</p>`;
    bar.querySelectorAll('[data-peshape]').forEach(b=>b.addEventListener('click',()=>{pe.shape.kind=b.dataset.peshape;peRenderModeBar()}));
    bar.querySelectorAll('[data-peshapefill]').forEach(b=>b.addEventListener('click',()=>{pe.shape.fill=!pe.shape.fill;peRenderModeBar()}));
    bar.querySelectorAll('[data-peshapew]').forEach(b=>b.addEventListener('click',()=>{pe.shape.width=parseFloat(b.dataset.peshapew);peRenderModeBar()}));
    peWireDots(bar,'peshapecolor',i=>{pe.shape.color=i});return}
  if(m==='draw'){
    bar.innerHTML=`<div class="pe-row"><span class="sigrow">${peColorDots(PE_TXT_COLORS,pe.draw.color,'pedrawcolor')}</span><button type="button" class="pe-chip ${pe.draw.width===2?'sel':''}" data-pedraww="2">Thin line</button><button type="button" class="pe-chip ${pe.draw.width===4?'sel':''}" data-pedraww="4">Thick line</button></div><p class="pm-hint">Draw on the page with your finger or mouse — a signature flourish, a circle around a figure, an arrow by hand.</p>`;
    bar.querySelectorAll('[data-pedraww]').forEach(b=>b.addEventListener('click',()=>{pe.draw.width=parseFloat(b.dataset.pedraww);peRenderModeBar()}));
    peWireDots(bar,'pedrawcolor',i=>{pe.draw.color=i});return}
  if(m==='cover'){bar.innerHTML='<p class="pm-hint">Drag a box over anything to cover it — the box takes the page\'s own background colour. Covering HIDES what is underneath; it does not erase it from the file. For sensitive text, use the Redact PDF tool instead.</p>';return}
  if(m==='stamps'){
    bar.innerHTML=`<div class="pe-row">${PE_STAMPS.map((s,i)=>`<button type="button" class="pe-chip pe-stampchip ${i===pe.stamp?'sel':''}" data-pestamp="${i}" style="color:${s.css};border-color:${s.css}">${s.text}</button>`).join('')}</div><p class="pm-hint">Pick a stamp, then tap the page to place it. Drag to move it; resize it from the corner dot.</p>`;
    bar.querySelectorAll('[data-pestamp]').forEach(b=>b.addEventListener('click',()=>{pe.stamp=parseInt(b.dataset.pestamp);peRenderModeBar()}));return}
  if(m==='find'){
    bar.innerHTML=`<div class="pe-row"><div class="field grow"><label for="peFindText">Find</label><input id="peFindText" type="text" placeholder="Words to find, exactly as written"></div><div class="field grow"><label for="peReplaceText">Replace with</label><input id="peReplaceText" type="text" placeholder="New wording"></div><button type="button" class="btn sm" id="peFindGo">Replace all</button></div><p class="pm-hint">Searches the words on every page and re-types each field that contains them — every changed field counts as one edit, and Undo can take them back. Exact match, case-sensitive. <span id="peFindResult" style="font-weight:700"></span></p>`;
    $('peFindGo').addEventListener('click',peFindReplace);return}
  if(m==='forms'){
    bar.innerHTML=`<div class="pe-row"><button type="button" class="pe-chip ${pe.formKind==='text'?'sel':''}" data-peform="text">Text field — a box people type in</button><button type="button" class="pe-chip ${pe.formKind==='check'?'sel':''}" data-peform="check">Checkbox</button></div><p class="pm-hint">Pick a kind, then tap the page to place it. Drag to move it, resize from the corner dot. These are REAL fillable fields in the saved PDF — anyone opening the file can type in them.</p>`;
    bar.querySelectorAll('[data-peform]').forEach(b=>b.addEventListener('click',()=>{pe.formKind=b.dataset.peform;peRenderModeBar()}));return}
  if(m==='link'){
    bar.innerHTML=`<div class="pe-row"><div class="field grow"><label for="peLinkUrl">Web address</label><input id="peLinkUrl" type="text" placeholder="example.com or https://..." value="${esc(pe.linkUrl).replace(/"/g,'&quot;')}"></div></div><p class="pm-hint">Type the address, then drag a box on the page — that area becomes a clickable link in the saved PDF.</p>`;
    $('peLinkUrl').addEventListener('input',e=>{pe.linkUrl=e.target.value});return}
  bar.innerHTML='';
}
async function peRenderPage(){
  if(!pe)return;const seq=++peSeq;const pageIdx=pe.page;
  const info=$('pePageInfo');if(info)info.textContent='Page '+(pageIdx+1)+' of '+pe.count;
  const pv=$('pePrev'),nx=$('peNext');if(pv)pv.disabled=pageIdx<=0;if(nx)nx.disabled=pageIdx>=pe.count-1;
  let pg;try{pg=await pe.pdf.getPage(pageIdx+1)}catch(e){return}
  if(!pe||seq!==peSeq)return;
  /* Rotated pages (v4.7.1): placement math assumes rotation 0 — on a
     rotated page, edits would land in the wrong place SILENTLY. The
     editor now detects the rotation, shows a banner, and pauses
     editing/placing on that page instead of guessing. */
  pe.rot=pg.rotate||0;pe.rotCache[pageIdx]=pe.rot;
  const rw=$('peRotWarn');if(rw)rw.classList.toggle('hidden',pe.rot===0);
  const base=pg.getViewport({scale:1});pe.pageW=base.width;pe.pageH=base.height;
  const wrap=$('visualWrap');const targetW=Math.min(960,Math.max(280,(wrap?wrap.clientWidth:960)-16))*pe.zoom;const dpr=Math.min(1.5,window.devicePixelRatio||1);const vp=pg.getViewport({scale:(targetW/base.width)*dpr});
  const c=$('peCanvas');if(!c)return;c.width=vp.width;c.height=vp.height;c.style.width=(vp.width/dpr)+'px';c.style.height=(vp.height/dpr)+'px';
  /* Speed (v4.7.12): rendered page bitmaps are cached per page+zoom,
     so moving back and forth between pages is instant instead of a
     full re-render every time; the preview also paints at up to 1.5x
     device pixels instead of 2x — far fewer pixels on big pages, no
     visible difference on screen. */
  const bkey=pageIdx+'|'+pe.zoom+'|'+Math.round(vp.width)+'x'+Math.round(vp.height);
  if(pe.bmpCache&&pe.bmpCache.key===bkey){try{c.getContext('2d').drawImage(pe.bmpCache.canvas,0,0)}catch(e){}}
  else{try{await pg.render({canvasContext:c.getContext('2d',{willReadFrequently:true}),viewport:vp}).promise;const bc=document.createElement('canvas');bc.width=c.width;bc.height=c.height;bc.getContext('2d').drawImage(c,0,0);pe.bmpCache={key:bkey,canvas:bc}}catch(e){}}
  if(!pe||seq!==peSeq)return;
  await peBuildLines(pg,pageIdx);
  if(!pe||seq!==peSeq)return;
  peDrawOverlay();if(pe.mode==='edit'||pe.mode==='text')peRenderModeBar();
}
/* Lines for one page: PDF.js text items grouped by baseline proximity.
   Each line keeps its rect + baseline as page fractions, its detected
   size and font name; the cover colour is sampled separately. */
function peComputeLines(tc){
  const raw=[];
  tc.items.forEach(it=>{if(typeof it.str!=='string')return;const size=Math.hypot(it.transform[1],it.transform[3])||Math.abs(it.transform[0])||10;raw.push({str:it.str,x:it.transform[4],base:it.transform[5],w:it.width||0,size,fontName:it._fontName||''})});
  const grouped=[];
  raw.forEach(r=>{if(!r.str.trim()&&!r.w)return;let line=grouped.find(l=>Math.abs(l.base-r.base)<=Math.max(2,r.size*.4));if(!line){line={base:r.base,size:r.size,fontName:r.fontName,items:[]};grouped.push(line)}line.items.push(r);if(r.size>line.size){line.size=r.size;line.fontName=r.fontName}});
  /* V4.7.1 — SEGMENTS: each baseline group is split into separately
     editable FIELDS wherever the layout itself separates them: a
     horizontal gap wider than 1.0x the font size (a column gap —
     normal word spaces are ~0.3em, well clear of the threshold), or
     a font-size change over 20% between neighbours. A receipt row
     like "Student Name | Abu Mohammed Safwan | Mobile No | +91..." is
     therefore four tappable fields, not one line, and editing one
     field covers and re-types only that field's own rectangle — the
     rest of the row is never redrawn. (In this codebase a "line"
     object IS one segment; lineIdx indexes segments.) */
  const lines=[];
  grouped.forEach(l=>{
    /* RTL fields (Arabic, Hebrew): the text layer stores glyphs in
       visual order, so reading order is x DESCENDING. Mirror the x
       axis for RTL-dominant groups and the whole segment pipeline —
       sorting, gap splits, space rebuilding — works unchanged in
       reading order; geometry is un-mirrored when the line is built.
       Without this, an Arabic field's words come out scrambled and
       Find & Replace can never match words as a person types them. */
    const joinedAll=l.items.map(r=>r.str).join('');let rc=0;for(const ch of joinedAll)if(PE_RTL_RE.test(ch))rc++;
    const rtl=joinedAll.length>0&&rc/joinedAll.length>.3;
    const items=rtl?l.items.map(r=>({str:r.str,x:-r.x-r.w,w:r.w,size:r.size,fontName:r.fontName,base:r.base})):l.items;
    items.sort((a,b)=>a.x-b.x);
    const segs=[];let cur=null;
    const flush=()=>{if(cur)segs.push(cur);cur=null};
    items.forEach(r=>{
      /* Whitespace-only items are layout filler, never field content:
         wkhtmltopdf emits space runs whose width SPANS the column gap
         (one measured 120pt wide), so counting them would bridge every
         field back into one line. They never start, extend or split a
         segment; word spaces inside a segment are rebuilt from the ink
         items' geometry when the segment text is joined. */
      if(!r.str.trim())return;
      if(cur){const gap=r.x-cur.end;const ref=Math.max(cur.size,r.size);
        if(gap>ref||Math.abs(r.size-cur.size)/ref>.2)flush()}
      if(!cur)cur={base:l.base,size:r.size,fontName:r.fontName,items:[],end:r.x+r.w};
      cur.items.push(r);if(r.x+r.w>cur.end)cur.end=r.x+r.w;
      if(r.size>cur.size){cur.size=r.size;cur.fontName=r.fontName}});
    flush();
    segs.forEach(sg=>{let text='',endX=null;sg.items.forEach(r=>{if(endX!==null&&r.x-endX>sg.size*.25&&!/\s$/.test(text)&&!/^\s/.test(r.str))text+=' ';text+=r.str;if(endX===null||r.x+r.w>endX)endX=r.x+r.w});
      /* Invisible bidi / zero-width controls (Chromium-printed RTL
         files embed them) are formatting, not words — never re-type
         them into the saved file. */
      text=text.replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g,'');
      if(!text.trim())return;const mx0=Math.min(...sg.items.map(r=>r.x)),mx1=Math.max(...sg.items.map(r=>r.x+r.w));const x0=rtl?-mx1:mx0,x1=rtl?-mx0:mx1;const top=sg.base+sg.size*.85,bot=sg.base-sg.size*.3;
      lines.push({text,base:sg.base,size:sg.size,fontName:sg.fontName,fx:x0/pe.pageW,fw:Math.max(.008,(x1-x0)/pe.pageW),fTop:(pe.pageH-top)/pe.pageH,fh:(top-bot)/pe.pageH,fBase:(pe.pageH-sg.base)/pe.pageH,cover:null})})});
  lines.sort((a,b)=>b.base-a.base);
  return lines;
}
function peMostSize(lines){if(!lines.length)return 12;const freq={};lines.forEach(l=>{const s=Math.max(6,Math.round(l.size));freq[s]=(freq[s]||0)+1});let best=12,n=0;Object.keys(freq).forEach(s=>{if(freq[s]>n){n=freq[s];best=parseInt(s)}});return best}
async function peBuildLines(pg,pageIdx){
  if(!pe)return;const peRef=pe;const cached=pe.lineCache[pageIdx];if(cached){pe.lines=cached.lines;pe.hasText=cached.hasText;pe.mostSize=cached.mostSize;pe.images=cached.images||[];pe.pageDy=cached.pageDy||0;return}
  let lines=[],hasText=false,mostSize=12,images=[],pageDy=0;
  if((pg.rotate||0)!==0){if(pe){pe.lineCache[pageIdx]={lines:[],hasText:false,mostSize:12,images:[],rot:pg.rotate};if(pe.page===pageIdx){pe.lines=[];pe.hasText=false;pe.mostSize=12;pe.images=[]}}return}
  try{const tc=await pg.getTextContent();if(pe!==peRef)return;tc.items.forEach(it=>{it._fontName=peFontName(pg,it)});lines=peComputeLines(tc);hasText=lines.length>0;mostSize=peMostSize(lines);
    const cv=$('peCanvas');if(cv)lines.forEach(l=>{l.cover=peSampleFrom(cv,l.fx,l.fTop,l.fw,l.fh,pe.pageW,pe.pageH);const ink=peDetectInk(cv,l,pe.pageW,pe.pageH);if(ink){l.ink=ink;l.inkCss=peRgbHex(ink)}});
    /* Ink snap (v4.7.41): some producers' fonts make the browser's
       preview paint the words LOWER than the text layer's baseline —
       Safwan's customs letter (IBM Plex Sans) paints ~0.8em low on
       screen while the saved file is perfectly placed. Boxes and
       covers drawn from the raw baseline then sit too high: drag a
       word away and the bottom half of the old word stays visible.
       So measure each field's real ink on the rendered page (iTop /
       iBot for its box and cover) and keep the page-wide median
       shift as pageDy: everything placed is drawn shifted by pageDy
       and peFrac converts taps back, so preview and saved file
       agree. Stored ops and the save path keep true PDF geometry. */
    if(cv&&cv.width&&lines.length){try{const g2=cv.getContext('2d',{willReadFrequently:true});const dys=[];
      lines.forEach(l=>{l.iTop=l.fTop;l.iBot=l.fTop+l.fh;l.iDy=0;
        try{const em=l.size/pe.pageH;const x0=Math.max(0,Math.round((l.fx+l.fw*.05)*cv.width)),x1=Math.min(cv.width,Math.round((l.fx+l.fw*.95)*cv.width));
          const y0=Math.max(0,Math.round((l.fTop-em*.8)*cv.height)),y1=Math.min(cv.height,Math.round((l.fTop+l.fh+em*.8)*cv.height));
          if(x1-x0<3||y1-y0<3)return;const img=g2.getImageData(x0,y0,x1-x0,y1-y0).data;const bg=l.cover||[1,1,1];const rows=new Array(y1-y0).fill(0);
          for(let y=0;y<y1-y0;y++)for(let x=0;x<x1-x0;x++){const o=(y*(x1-x0)+x)*4;if(Math.abs(img[o]/255-bg[0])+Math.abs(img[o+1]/255-bg[1])+Math.abs(img[o+2]/255-bg[2])>.35)rows[y]++}
          const boxY0=l.fTop*cv.height,boxY1=(l.fTop+l.fh)*cv.height;let best=null,cs=-1;
          for(let y=0;y<rows.length;y++){if(rows[y]>=2&&cs<0)cs=y;if((rows[y]<2||y===rows.length-1)&&cs>=0){const ce=rows[y]>=2?y:y-1;const ay0=y0+cs,ay1=y0+ce;const ovp=Math.max(0,Math.min(ay1,boxY1)-Math.max(ay0,boxY0));const score=ovp*100000-Math.abs((ay0+ay1)/2-(boxY0+boxY1)/2);if(!best||score>best.score)best={score,ay0,ay1};cs=-1}}
          if(best&&(best.ay1-best.ay0)>=1){l.iTop=best.ay0/cv.height-em*.14;l.iBot=best.ay1/cv.height+em*.2;l.iDy=((best.ay0+best.ay1)/2-(boxY0+boxY1)/2)/cv.height;dys.push(l.iDy)}}catch(e){}});
      if(dys.length>=3){dys.sort((a,b)=>a-b);const med=dys[dys.length>>1];const emMed=(mostSize||12)/pe.pageH;if(Math.abs(med)<=emMed*1.6)pageDy=med}}catch(e){}}
    images=await peExtractImages(pg,pe.pageW,pe.pageH);
  }catch(e){lines=[];hasText=false}
  if(pe===peRef){pe.lineCache[pageIdx]={lines,hasText,mostSize,images,pageDy};if(pe.page===pageIdx){pe.lines=lines;pe.hasText=hasText;pe.mostSize=mostSize;pe.images=images;pe.pageDy=pageDy}}
}
/* Lines for any page (Find & Replace): renders that page offscreen at
   scale 1.5 so its cover colours are sampled from the right page. */
async function peLinesForPage(i){
  if(!pe)return{lines:[],rotated:false};const peRef=pe;if(i===pe.page)return{lines:pe.lines,rotated:pe.rot!==0};const cached=pe.lineCache[i];if(cached)return{lines:cached.lines,rotated:!!cached.rot};
  const pg=await pe.pdf.getPage(i+1);const rot=pg.rotate||0;if(pe)pe.rotCache[i]=rot;
  if(rot){if(pe)pe.lineCache[i]={lines:[],hasText:false,mostSize:12,rot};return{lines:[],rotated:true}}
  const vp=pg.getViewport({scale:1});const save={w:pe.pageW,h:pe.pageH};pe.pageW=vp.width;pe.pageH=vp.height;
  let lines=[];
  try{const tc=await pg.getTextContent();tc.items.forEach(it=>{it._fontName=peFontName(pg,it)});lines=peComputeLines(tc);
    if(lines.length){const v2=pg.getViewport({scale:1.5});const cv=document.createElement('canvas');cv.width=v2.width;cv.height=v2.height;try{await pg.render({canvasContext:cv.getContext('2d',{willReadFrequently:true}),viewport:v2}).promise;lines.forEach(l=>{l.cover=peSampleFrom(cv,l.fx,l.fTop,l.fw,l.fh,vp.width,vp.height);const ink=peDetectInk(cv,l,vp.width,vp.height);if(ink){l.ink=ink;l.inkCss=peRgbHex(ink)}})}catch(e){lines.forEach(l=>{l.cover=[1,1,1]})}}
  }catch(e){lines=[]}
  if(pe===peRef){pe.pageW=save.w;pe.pageH=save.h;pe.lineCache[i]={lines,hasText:lines.length>0,mostSize:peMostSize(lines),rot:0}}
  return{lines,rotated:false};
}
function peMakeEditOp(pageIdx,l,lineIdx,newText,fmt){
  const fam=peFontFam(l.fontName);const bold=fmt?fmt.bold:/bold/i.test(l.fontName||'');const ital=fmt?fmt.italic:/italic|oblique/i.test(l.fontName||'');const col=fmt?{css:fmt.css,rgb:fmt.rgb}:(l.ink?{css:l.inkCss,rgb:l.ink}:PE_TXT_COLORS[0]);
  return {type:'edit',page:pageIdx,lineIdx,fx:l.fx,fTop:l.fTop,fw:l.fw,fh:l.fh,fBase:l.fBase,cfx:l.fx,cTop:l.fTop,size:fmt?fmt.size:Math.round(l.size*10)/10,fontName:l.fontName,fontStd:peFontStd(fam,bold,ital),bold,italic:ital,cover:l.cover||[1,1,1],css:col.css,color:col.rgb,oldText:l.text,newText};
}
function peSelectLine(li){if(!pe)return;const l=pe.lines[li];if(!l)return;if(pe.newBox)peCommitTextBox();pe.editLine=li;pe.imgSel=-1;const oi=pe.ops.findIndex(o=>o.type==='edit'&&o.page===pe.page&&o.lineIdx===li);const ex=oi>=0?pe.ops[oi]:null;
  pe.editFmt={size:ex?ex.size:Math.max(6,Math.round(l.size)),bold:ex?ex.bold:/bold/i.test(l.fontName||''),italic:ex?ex.italic:/italic|oblique/i.test(l.fontName||''),css:ex?ex.css:(l.inkCss||PE_TXT_COLORS[0].css),rgb:ex?ex.color:(l.ink||PE_TXT_COLORS[0].rgb)};
  peRenderModeBar();peDrawOverlay()}
function peUseEdit(){if(!pe||pe.editLine<0||!pe.editFmt)return;const l=pe.lines[pe.editLine];if(!l)return;const inp=$('peEditInput');const nt=(inp?inp.value:'').replace(/\s*\n\s*/g,' ').trim();if(!nt){toast('Type the new wording — or choose “Remove this edit” / Cancel.');return}
  if(!peEncodable(nt)){toast('That wording uses characters the editor can\u2019t print yet — scripts like Arabic or Chinese can\u2019t be re-typed here. Symbols like ₹ and ✓ work.');return}
  const oi=pe.ops.findIndex(o=>o.type==='edit'&&o.page===pe.page&&o.lineIdx===pe.editLine);
  const op=peMakeEditOp(pe.page,l,pe.editLine,nt,pe.editFmt);
  if(oi>=0){op.fx=pe.ops[oi].fx;op.fBase=pe.ops[oi].fBase}
  /* Size rule (v4.7.38): an edit keeps the field's OWN size, always —
     the v4.7.13 width-fit (shrink the new wording to span the old
     field's width, down to 65%) made longer replacements come out
     visibly tiny next to their neighbours (Week 1 invoice test:
     "Sharjah" replaced "Dubai" at 6.2pt beside 9.5pt lines), and even
     an 88% floor still shrank it. Sejda keeps the size and lets a
     longer word run wider; the preview shows the true size, and the
     user can step it down with the − button when they want it
     narrower. (pe.editFmt.sizeTouched is still honoured: a size the
     user picked is used as-is.) */
  if(oi>=0){pe.ops[oi]=op;pe.redo=[]}else pe.ops.push(op);
  pe.editLine=-1;peRenderModeBar();peDrawOverlay();peSyncCount()}
let _peMeasCtx=null;
function peMeasureCtx(){if(!_peMeasCtx)_peMeasCtx=document.createElement('canvas').getContext('2d');return _peMeasCtx}
/* Drag a field to a new place (v4.7.13): the cover stays on the
   field's original rectangle; only the re-typed words move. A pure
   move keeps the original wording — the op is an edit whose new text
   equals the old. */
function peMoveLine(li,dx,dy){if(!pe)return;const l=pe.lines[li];if(!l)return;const oi=pe.ops.findIndex(o=>o.type==='edit'&&o.page===pe.page&&o.lineIdx===li);const ex=oi>=0?pe.ops[oi]:null;
  const nfx=Math.min(.98,Math.max(0,(ex?ex.fx:l.fx)+dx)),nfb=Math.min(1,Math.max(.02,(ex?ex.fBase:l.fBase)+dy));
  if(ex){ex.fx=nfx;ex.fBase=nfb;if(ex.cfx===undefined){ex.cfx=l.fx;ex.cTop=l.fTop}}
  else{const op=peMakeEditOp(pe.page,l,li,PE_RTL_RE.test(l.text)?peLogical(l.text):l.text,null);op.fx=nfx;op.fBase=nfb;pe.ops.push(op)}
  pe.redo=[];peDrawOverlay();peSyncCount();toast('Field moved — tap it any time to change its words too.')}
function peDragEditText(e,op,el){if(!pe)return;e.stopPropagation();e.preventDefault();const start=peFrac(e);const ofx=op.fx,ofb=op.fBase;let moved=false;try{el.setPointerCapture(e.pointerId)}catch(_){}
  const cvs=$('peCanvas');const stageH=cvs?cvs.clientHeight:0;const sx=pe.pageW&&cvs?cvs.clientWidth/pe.pageW:1;
  const move=ev=>{const p=peFrac(ev);const dx=p.fx-start.fx,dy=p.fy-start.fy;if(!moved&&Math.hypot(dx,dy)>.004)moved=true;if(!moved)return;op.fx=Math.min(.98,Math.max(0,ofx+dx));op.fBase=Math.min(1,Math.max(.02,ofb+dy));el.style.left=(op.fx*100)+'%';el.style.top=((op.fBase+(pe.pageDy||0))*stageH-op.size*sx*.84)+'px'};
  const up=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);if(moved){pe.redo=[];peDrawOverlay()}else if(pe.lines[op.lineIdx])peSelectLine(op.lineIdx)};
  el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
/* Lift a picture off the page (v4.7.13): copy its pixels from the
   rendered preview, cover the original spot, and drop the copy back
   as a free image element the user can drag anywhere and resize.
   The copy is a picture of the picture at preview resolution —
   plenty for logos and photos placed back at a similar size. */
async function peMoveImage(){if(!pe||pe.imgSel<0||!pe.images[pe.imgSel])return;const im=pe.images[pe.imgSel];const cv=$('peCanvas');if(!cv){toast('The preview is not ready yet — try again in a moment.');return}
  try{const sx=cv.width/pe.pageW,sy=cv.height/pe.pageH;const x0=Math.max(0,Math.round(im.fx*pe.pageW*sx)),y0=Math.max(0,Math.round(im.fTop*pe.pageH*sy)),w=Math.min(cv.width-x0,Math.round(im.fw*pe.pageW*sx)),h=Math.min(cv.height-y0,Math.round(im.fh*pe.pageH*sy));if(w<4||h<4){toast('That picture is too small to lift.');return}
    const c2=document.createElement('canvas');c2.width=w;c2.height=h;c2.getContext('2d').drawImage(cv,x0,y0,w,h,0,0,w,h);
    const blob=await new Promise(r=>c2.toBlob(r,'image/png'));if(!blob){toast('That picture could not be lifted — Cover or Replace still work.');return}
    const buf=new Uint8Array(await blob.arrayBuffer());const url=URL.createObjectURL(blob);const cov=peSampleFrom(cv,im.fx,im.fTop,im.fw,im.fh,pe.pageW,pe.pageH);
    pePushOp({type:'cover',page:pe.page,fx:im.fx,fy:im.fTop,fw:im.fw,fh:im.fh,cover:cov},false);
    pePushOp({type:'image',page:pe.page,fx:im.fx,fy:im.fTop,fw:im.fw,fh:im.fh,bytes:buf,format:'png',url,aspect:(im.fw*pe.pageW)/Math.max(1,im.fh*pe.pageH),sign:false},true);
    pe.imgSel=-1;peDrawOverlay();toast('Picture lifted — drag it anywhere on the page, resize from the corner dot.')}catch(e){toast('That picture could not be lifted — Cover or Replace still work.')}}
async function peFindReplace(){
  if(!pe)return;const fEl=$('peFindText'),rEl=$('peReplaceText'),res=$('peFindResult');const find=fEl?fEl.value:'';const repl=rEl?rEl.value:'';
  if(!find){toast('Type the words to find first.');return}
  let updated=0,skipped=0,rotSkipped=0;
  for(let i=0;i<pe.count;i++){const got=await peLinesForPage(i);if(!pe)return;if(got.rotated){rotSkipped++;continue}
    got.lines.forEach((l,li)=>{const rtl=PE_RTL_RE.test(l.text);const hay=rtl?peLogical(l.text):l.text;const ndl=rtl?find.normalize('NFKC'):find;if(!hay.includes(ndl))return;const nt=hay.split(ndl).join(repl);if(nt===hay)return;
      /* A hit whose RESULT still can't be printed by either editor
         font (e.g. one word replaced inside an Arabic field) is
         skipped and reported — never saved as a broken edit. A
         replacement introducing ₹/✓ prints via the wide font. */
      if(!peEncodable(nt)){skipped++;return}
      const oi=pe.ops.findIndex(o=>o.type==='edit'&&o.page===i&&o.lineIdx===li);
      const op=peMakeEditOp(i,l,li,nt,null);
      if(oi>=0)pe.ops[oi]=op;else pe.ops.push(op);updated++})}
  pe.redo=[];pe.sel=-1;peDrawOverlay();peSyncCount();
  const notes=[];if(skipped)notes.push(skipped+' field'+(skipped===1?'':'s')+' skipped — that script can\u2019t be re-typed');if(rotSkipped)notes.push('rotated pages are not searched');
  if(res)res.textContent=updated?updated+' field'+(updated===1?'':'s')+' updated.'+(notes.length?' ('+notes.join('; ')+')':''):(notes.length?'No fields updated ('+notes.join('; ')+').':'No matches found.');
  toast(updated?('Find & Replace: '+updated+' field'+(updated===1?'':'s')+' updated.'):'Find & Replace: no fields updated.')}
function peOpBBox(op){
  if(op.type==='text')return{fx:op.fx,fy:op.fBase-(op.size/Math.max(1,pe.pageH))*1.05,fw:.2,fh:(op.size/Math.max(1,pe.pageH))*1.3};
  if(op.type==='draw'){let x0=1,y0=1,x1=0,y1=0;op.points.forEach(p=>{x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])});return{fx:x0,fy:y0,fw:Math.max(.01,x1-x0),fh:Math.max(.01,y1-y0)}}
  if(op.type==='shape'&&op.fx2!==undefined)return{fx:Math.min(op.fx,op.fx2),fy:Math.min(op.fy,op.fy2),fw:Math.max(.01,Math.abs(op.fx2-op.fx)),fh:Math.max(.01,Math.abs(op.fy2-op.fy))};
  return{fx:op.fx,fy:op.fy!==undefined?op.fy:op.fTop,fw:op.fw,fh:op.fh};
}
function peSvgEl(tag,attrs){const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attrs)el.setAttribute(k,attrs[k]);return el}
function peDrawOverlay(){
  if(!pe)return;const ov=$('peOverlay');if(!ov)return;const nbEls=pe.newBox?[pe.newBox.el,pe.newBox.bar]:null;if(nbEls)nbEls.forEach(n=>n.remove());ov.innerHTML='';
  /* Drag-create modes (v4.7.39): while drawing a shape / link / cover /
     mark / freehand stroke, placed items must not swallow the gesture —
     a box drawn over an already-edited field or picture starts on top
     of that item's element, and the stage would never see the drag.
     Items stay selectable in Edit mode; the floating action bar of a
     selected item keeps its pointer events. Found on Safwan's real
     customs letter: a link could not be drawn over the edited
     company-name field. */
  ov.classList.toggle('pe-pass',['shapes','draw','cover','mark','link'].includes(pe.mode));
  const dy=(pe.pageDy||0);
  const cvs=$('peCanvas');const stageW=ov.clientWidth||(cvs?cvs.clientWidth:0),stageH=ov.clientHeight||(cvs?cvs.clientHeight:0);
  const sx=pe.pageW?stageW/pe.pageW:1;
  /* Shapes + freehand live on one SVG layer (vector-effect keeps the
     stroke width honest at any page aspect). */
  const svg=peSvgEl('svg',{viewBox:'0 0 1000 1000',preserveAspectRatio:'none','class':'pe-svg'});
  const shapeOps=[];
  pe.ops.forEach((op,i)=>{if(op.page!==pe.page)return;
    if(op.type==='shape'){const col=PE_TXT_COLORS[op.color];let el=null;const bb=peOpBBox(op);
      if(op.kind==='rect')el=peSvgEl('rect',{x:bb.fx*1000,y:(bb.fy+dy)*1000,width:bb.fw*1000,height:bb.fh*1000,fill:op.fill?col.css:'none','fill-opacity':op.fill?.18:0,stroke:col.css,'stroke-width':op.width,'vector-effect':'non-scaling-stroke'});
      else if(op.kind==='ellipse')el=peSvgEl('ellipse',{cx:(bb.fx+bb.fw/2)*1000,cy:((bb.fy+bb.fh/2)+dy)*1000,rx:bb.fw*500,ry:bb.fh*500,fill:op.fill?col.css:'none','fill-opacity':op.fill?.18:0,stroke:col.css,'stroke-width':op.width,'vector-effect':'non-scaling-stroke'});
      else{el=peSvgEl('g',{});el.appendChild(peSvgEl('line',{x1:op.fx*1000,y1:(op.fy+dy)*1000,x2:op.fx2*1000,y2:(op.fy2+dy)*1000,stroke:col.css,'stroke-width':op.width,'vector-effect':'non-scaling-stroke'}));
        if(op.kind==='arrow'){const dx=(op.fx2-op.fx)*1000,dy=(op.fy2-op.fy)*1000;const len=Math.max(1,Math.hypot(dx,dy));const hx=Math.min(26,len*.3),a=Math.atan2(dy,dx);[[a+2.6],[a-2.6]].forEach(([ang])=>{el.appendChild(peSvgEl('line',{x1:op.fx2*1000,y1:(op.fy2+dy)*1000,x2:op.fx2*1000+hx*Math.cos(ang),y2:(op.fy2+dy)*1000+hx*Math.sin(ang),stroke:col.css,'stroke-width':op.width,'vector-effect':'non-scaling-stroke'}))})}}
      if(el){el.dataset.op=i;svg.appendChild(el);shapeOps.push(i)}}
    else if(op.type==='draw'){const col=PE_TXT_COLORS[op.color];const pl=peSvgEl('polyline',{points:op.points.map(p=>(p[0]*1000)+','+((p[1]+dy)*1000)).join(' '),fill:'none',stroke:col.css,'stroke-width':op.width,'vector-effect':'non-scaling-stroke','stroke-linejoin':'round','stroke-linecap':'round'});pl.dataset.op=i;svg.appendChild(pl);shapeOps.push(i)}
  });
  ov.appendChild(svg);
  pe.ops.forEach((op,i)=>{if(op.page!==pe.page)return;const d=document.createElement('div');d.dataset.op=i;
    if(op.type==='edit'){const ecx=op.cfx!==undefined?op.cfx:op.fx,ect=op.cTop!==undefined?op.cTop:op.fTop;const eln=pe.lines[op.lineIdx];const ecT=eln?(eln.iTop+(ect-eln.fTop)):ect+dy;const ecH=eln?((eln.iBot-eln.iTop)+(op.fh-eln.fh)):op.fh;d.className='pe-opedit';d.style.left=(ecx*100)+'%';d.style.top=(ecT*100)+'%';d.style.width=(op.fw*100)+'%';d.style.height=(ecH*100)+'%';d.style.background='rgb('+op.cover.map(v=>Math.round(v*255)).join(',')+')';
      const s=document.createElement('div');s.className='pe-opmovtext';s.textContent=op.newText;s.style.left=(op.fx*100)+'%';s.style.top=((op.fBase+dy)*stageH-op.size*sx*.84)+'px';s.style.fontSize=(op.size*sx)+'px';s.style.fontFamily=peFontCss(op.fontName);if(op.bold)s.style.fontWeight='700';if(op.italic)s.style.fontStyle='italic';s.style.color=op.css;s.title='Drag to move this text — tap to edit it';s.addEventListener('pointerdown',e=>peDragEditText(e,op,s));d._movtext=s}
    else if(op.type==='text'){d.className='pe-optext';d.style.left=(op.fx*100)+'%';d.style.top=((op.fBase+dy)*100)+'%';d.style.fontSize=(op.size*sx)+'px';d.style.color=op.css;if(op.bold)d.style.fontWeight='700';d.textContent=op.text;peWireObject(d,i,null)}
    else if(op.type==='image'){d.className='pe-opimg';const img=document.createElement('img');img.src=op.url;img.alt=op.sign?'Your signature':'Added image';d.appendChild(img);d.style.left=(op.fx*100)+'%';d.style.top=((op.fy+dy)*100)+'%';d.style.width=(op.fw*100)+'%';d.style.height=(op.fh*100)+'%';const h=document.createElement('div');h.className='pe-handle';h.title='Drag to resize';d.appendChild(h);peWireObject(d,i,null);peWireHandle(h,d,i)}
    else if(op.type==='mark'){d.className='pe-opmark';const col=op.style==='highlight'?PE_HL_COLORS[op.color]:[PE_TXT_COLORS[0],PE_TXT_COLORS[3],PE_TXT_COLORS[1]][op.color];if(op.style==='highlight'){d.style.background=col.css}else{const ln=document.createElement('div');ln.className='pe-markline '+(op.style==='strike'?'strike':'under');ln.style.background=col.css;d.appendChild(ln)}d.style.left=(op.fx*100)+'%';d.style.top=((op.fy+dy)*100)+'%';d.style.width=(op.fw*100)+'%';d.style.height=(op.fh*100)+'%';peWireObject(d,i,null)}
    else if(op.type==='cover'){d.className='pe-cover';d.style.background='rgb('+op.cover.map(v=>Math.round(v*255)).join(',')+')';d.style.left=(op.fx*100)+'%';d.style.top=((op.fy+dy)*100)+'%';d.style.width=(op.fw*100)+'%';d.style.height=(op.fh*100)+'%';peWireObject(d,i,null)}
    else if(op.type==='form'){d.className='pe-formfield';d.style.left=(op.fx*100)+'%';d.style.top=((op.fy+dy)*100)+'%';d.style.width=(op.fw*100)+'%';d.style.height=(op.fh*100)+'%';const lb=document.createElement('span');lb.className='pe-formlabel';lb.textContent=(op.kind==='check'?'Checkbox · ':'Text field · ')+(op.name||'Field');d.appendChild(lb);const h=document.createElement('div');h.className='pe-handle';h.title='Drag to resize';d.appendChild(h);peWireObject(d,i,null);peWireHandle(h,d,i)}
    else if(op.type==='link'){d.className='pe-linkbox';d.style.left=(op.fx*100)+'%';d.style.top=((op.fy+dy)*100)+'%';d.style.width=(op.fw*100)+'%';d.style.height=(op.fh*100)+'%';d.title='Link to '+(op.url||'');peWireObject(d,i,null)}
    else if(op.type==='stamp'){const st=PE_STAMPS[op.preset];d.className='pe-stamp';d.style.left=(op.fx*100)+'%';d.style.top=((op.fy+dy)*100)+'%';d.style.width=(op.fw*100)+'%';d.style.height=(op.fh*100)+'%';d.style.color=st.css;d.style.borderColor=st.css;d.style.fontSize=((op.fs0*(op.fw/op.fw0))*sx)+'px';d.textContent=st.text;const h=document.createElement('div');h.className='pe-handle';h.title='Drag to resize';d.appendChild(h);peWireObject(d,i,null);peWireHandle(h,d,i)}
    else if(op.type==='shape'||op.type==='draw'){const bb=peOpBBox(op);d.className='pe-hit';d.style.left=(bb.fx*100)+'%';d.style.top=((bb.fy+dy)*100)+'%';d.style.width=(bb.fw*100)+'%';d.style.height=(bb.fh*100)+'%';const node=svg.querySelector('[data-op="'+i+'"]');peWireObject(d,i,node)}
    else return;
    if(op.type!=='edit'&&pe.sel===i)d.classList.add('sel');
    ov.appendChild(d);if(d._movtext)ov.appendChild(d._movtext)});
  /* Floating actions for the selected object (Sejda/Smallpdf pattern). */
  if(pe.sel>=0&&pe.ops[pe.sel]&&pe.ops[pe.sel].page===pe.page&&pe.ops[pe.sel].type!=='edit'){
    const op=pe.ops[pe.sel];const bb=peOpBBox(op);const bar=document.createElement('div');bar.className='pe-actions';
    const above=bb.fy>.09;bar.style.left=Math.min(92,Math.max(0,bb.fx*100))+'%';bar.style.top=(above?((bb.fy+dy)*100-6.5):((bb.fy+dy+bb.fh)*100+1.2))+'%';if(above)bar.style.transform='translateY(-100%)';
    const dup=document.createElement('button');dup.type='button';dup.innerHTML=icon('layers',14)+' Duplicate';dup.addEventListener('pointerdown',e=>e.stopPropagation());dup.addEventListener('click',e=>{e.stopPropagation();peDuplicate(pe.sel)});
    const del=document.createElement('button');del.type='button';del.innerHTML=icon('trash-2',14)+' Delete';del.addEventListener('pointerdown',e=>e.stopPropagation());del.addEventListener('click',e=>{e.stopPropagation();if(!pe)return;pe.ops.splice(pe.sel,1);pe.redo=[];pe.sel=-1;peDrawOverlay();peSyncCount()});
    const fwd=document.createElement('button');fwd.type='button';fwd.innerHTML=icon('arrow-up',14)+' Front';fwd.addEventListener('pointerdown',e=>e.stopPropagation());fwd.addEventListener('click',e=>{e.stopPropagation();if(!pe||pe.sel<0)return;const ix=pe.sel;const mv=pe.ops.splice(ix,1)[0];pe.ops.push(mv);pe.sel=pe.ops.length-1;pe.redo=[];peDrawOverlay();peSyncCount()});
    const back=document.createElement('button');back.type='button';back.innerHTML=icon('arrow-down',14)+' Back';back.addEventListener('pointerdown',e=>e.stopPropagation());back.addEventListener('click',e=>{e.stopPropagation();if(!pe||pe.sel<0)return;const ix=pe.sel;const mv=pe.ops.splice(ix,1)[0];pe.ops.unshift(mv);pe.sel=0;pe.redo=[];peDrawOverlay();peSyncCount()});
    bar.appendChild(dup);bar.appendChild(fwd);bar.appendChild(back);bar.appendChild(del);ov.appendChild(bar)}
  if(pe.mode==='edit'&&!pe.rot&&pe.images&&pe.images.length){pe.images.forEach((im,ii)=>{const d=document.createElement('div');d.className='pe-imgel'+(pe.imgSel===ii?' sel':'');d.style.left=(im.fx*100)+'%';d.style.top=(im.fTop*100)+'%';d.style.width=(im.fw*100)+'%';d.style.height=(im.fh*100)+'%';d.title='Picture — tap to cover or replace it';d.addEventListener('pointerdown',e=>{e.stopPropagation();pe.imgSel=ii;pe.editLine=-1;peRenderModeBar();peDrawOverlay()});ov.appendChild(d)});
    if(pe.imgSel>=0&&pe.images[pe.imgSel]){const im=pe.images[pe.imgSel];const bar=document.createElement('div');bar.className='pe-actions';const above=im.fTop>.09;bar.style.left=Math.min(92,Math.max(0,im.fx*100))+'%';bar.style.top=(above?(im.fTop*100-6.5):(im.fTop+im.fh)*100+1.2)+'%';if(above)bar.style.transform='translateY(-100%)';
      const cov=document.createElement('button');cov.type='button';cov.innerHTML=icon('eye-off',14)+' Cover (hide)';cov.addEventListener('pointerdown',e=>e.stopPropagation());cov.addEventListener('click',e=>{e.stopPropagation();if(!pe)return;const cv2=$('peCanvas');const covr=cv2?peSampleFrom(cv2,im.fx,im.fTop,im.fw,im.fh,pe.pageW,pe.pageH):[1,1,1];pePushOp({type:'cover',page:pe.page,fx:im.fx,fy:im.fTop,fw:im.fw,fh:im.fh,cover:covr},false);pe.imgSel=-1;toast('Picture covered — Undo can bring it back.')});
      const mv=document.createElement('button');mv.type='button';mv.innerHTML=icon('move',14)+' Move';mv.addEventListener('pointerdown',e=>e.stopPropagation());mv.addEventListener('click',e=>{e.stopPropagation();peMoveImage()});
      const rep=document.createElement('button');rep.type='button';rep.innerHTML=icon('image-plus',14)+' Replace…';rep.addEventListener('pointerdown',e=>e.stopPropagation());rep.addEventListener('click',e=>{e.stopPropagation();const inp=$('peImgRepFile');if(inp)inp.click()});
      const dn=document.createElement('button');dn.type='button';dn.innerHTML=icon('x',14)+' Done';dn.addEventListener('pointerdown',e=>e.stopPropagation());dn.addEventListener('click',e=>{e.stopPropagation();pe.imgSel=-1;peDrawOverlay()});
      bar.appendChild(cov);bar.appendChild(mv);bar.appendChild(rep);bar.appendChild(dn);ov.appendChild(bar)}}
  if(pe.mode==='edit'&&pe.hasText){pe.lines.forEach((l,li)=>{const h=document.createElement('div');h.className='pe-line'+(pe.editLine===li?' sel':'');h.style.left=(l.fx*100)+'%';h.style.top=((l.iTop!==undefined?l.iTop:l.fTop)*100)+'%';h.style.width=(l.fw*100)+'%';h.style.height=(((l.iBot!==undefined?l.iBot:l.fTop+l.fh)-(l.iTop!==undefined?l.iTop:l.fTop))*100)+'%';h.title='Tap to edit this field — or drag it to a new place';
    h.addEventListener('pointerdown',e=>{e.stopPropagation();const start=peFrac(e);let moved=false;try{h.setPointerCapture(e.pointerId)}catch(_){}
      const move=ev=>{const p=peFrac(ev);if(!moved&&Math.hypot(p.fx-start.fx,p.fy-start.fy)>.006)moved=true;if(moved){h.style.left=((l.fx+(p.fx-start.fx))*100)+'%';h.style.top=(((l.iTop!==undefined?l.iTop:l.fTop)+(p.fy-start.fy))*100)+'%'}};
      const up=ev=>{h.removeEventListener('pointermove',move);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);if(!moved){peSelectLine(li);return}const p=peFrac(ev);peMoveLine(li,p.fx-start.fx,p.fy-start.fy)};
      h.addEventListener('pointermove',move);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)});ov.appendChild(h)})}
  if(nbEls)nbEls.forEach(n=>ov.appendChild(n));
}
/* Deep-copy an op (image bytes/URL ride along by reference, as they
   always have here) + the shared slight-offset placement used by
   Duplicate and by Copy/Paste. */
function peCloneOp(src){const c=JSON.parse(JSON.stringify(src));if(src.type==='image'){c.bytes=src.bytes;c.url=src.url}return c}
function peOffsetOp(c){
  if(c.type==='draw'){c.points=c.points.map(p=>[Math.min(1,p[0]+.03),Math.min(1,p[1]+.03)])}
  else if(c.type==='text'){c.fx=Math.min(.95,c.fx+.03);c.fBase=Math.min(1,c.fBase+.03)}
  else{c.fx=Math.min(1-(c.fw||0),c.fx+.03);if(c.fy!==undefined)c.fy=Math.min(1-(c.fh||0),c.fy+.03);if(c.fTop!==undefined)c.fTop=Math.min(1,c.fTop+.03);if(c.fBase!==undefined)c.fBase=Math.min(1,c.fBase+.03);if(c.fx2!==undefined){c.fx2=Math.min(1,c.fx2+.03);c.fy2=Math.min(1,c.fy2+.03)}}}
function peDuplicate(i){if(!pe||!pe.ops[i])return;const c=peCloneOp(pe.ops[i]);peOffsetOp(c);pePushOp(c,true);toast('Duplicated.')}
function peDeleteSel(){if(!pe||pe.sel<0||!pe.ops[pe.sel])return;pe.ops.splice(pe.sel,1);pe.redo=[];pe.sel=-1;peDrawOverlay();peSyncCount()}
let peClip=null;
function peNudge(dx,dy){if(!pe||pe.sel<0)return;const op=pe.ops[pe.sel];if(!op||op.type==='edit')return;const cx=v=>Math.min(1,Math.max(0,v));
  if(op.type==='text'){op.fx=cx(op.fx+dx);op.fBase=Math.min(1,Math.max(.02,op.fBase+dy))}
  else if(op.type==='draw'){op.points=op.points.map(p=>[cx(p[0]+dx),cx(p[1]+dy)])}
  else if(op.type==='shape'&&op.fx2!==undefined){op.fx+=dx;op.fy+=dy;op.fx2+=dx;op.fy2+=dy}
  else if(op.fx!==undefined&&op.fw!==undefined){op.fx=Math.min(1-op.fw,Math.max(0,op.fx+dx));if(op.fy!==undefined)op.fy=Math.min(1-op.fh,Math.max(0,op.fy+dy))}
  peDrawOverlay()}
/* Keyboard control (v4.7.1): Ctrl/Cmd+Z undo, Ctrl+Shift+Z and
   Ctrl+Y redo, Ctrl/Cmd+C / X / V copy, cut and paste the selected
   object (internal clipboard), Ctrl/Cmd+D duplicate, Delete /
   Backspace removes the selection, arrow keys nudge it by one
   screen pixel (Shift = 10x), Esc cancels an open line edit, then
   deselects, then closes the page-numbers panel. The typing guard
   is absolute: while any input, textarea, select or contentEditable
   has focus — the inline field editor included — native behaviour
   wins (native Ctrl+Z text undo, native Ctrl+C/V for text) and
   this handler does nothing at all. */
document.addEventListener('keydown',e=>{
  if(!pe||!current||current.id!=='pdf-editor')return;
  const t=e.target;
  if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;
  const mod=e.ctrlKey||e.metaKey;const k=(e.key||'').toLowerCase();
  if(mod&&k==='z'&&!e.shiftKey){e.preventDefault();peDoUndo();return}
  if(mod&&((k==='z'&&e.shiftKey)||k==='y')){e.preventDefault();peDoRedo();return}
  if(mod&&k==='c'){const op=pe.sel>=0?pe.ops[pe.sel]:null;if(op&&op.type!=='edit'){e.preventDefault();peClip=peCloneOp(op);toast('Copied — paste with Ctrl+V.')}return}
  if(mod&&k==='x'){const op=pe.sel>=0?pe.ops[pe.sel]:null;if(op&&op.type!=='edit'){e.preventDefault();peClip=peCloneOp(op);peDeleteSel();toast('Cut — paste with Ctrl+V.')}return}
  if(mod&&k==='v'){if(peClip){e.preventDefault();const c=peCloneOp(peClip);c.page=pe.page;peOffsetOp(c);pePushOp(c,true)}return}
  if(mod&&k==='d'){if(pe.sel>=0){e.preventDefault();peDuplicate(pe.sel)}return}
  if(mod)return;
  if(e.key==='Delete'||e.key==='Backspace'){if(pe.sel>=0){e.preventDefault();peDeleteSel()}return}
  if(e.key==='Escape'){if(pe.editLine>=0){pe.editLine=-1;peRenderModeBar();peDrawOverlay()}else if(pe.sel>=0){pe.sel=-1;peDrawOverlay()}else{const p=$('pePn');if(p&&!p.classList.contains('hidden')){p.classList.add('hidden');const b=$('pePnBtn');if(b)b.classList.remove('sel')}}return}
  if((e.key==='+'||e.key==='='||e.key==='-'||e.key==='_')&&pe.sel>=0){const op=pe.ops[pe.sel];if(op&&(op.type==='image'||op.type==='stamp')){e.preventDefault();const f=(e.key==='+'||e.key==='=')?1.05:1/1.05;op.fw=Math.min(1-op.fx,Math.max(.04,op.fw*f));op.fh=op.fw*pe.pageW/(op.aspect*pe.pageH);if(op.fh>1-op.fy){op.fh=1-op.fy;op.fw=op.fh*op.aspect*pe.pageH/pe.pageW}peDrawOverlay()}return}
  if(e.key.indexOf('Arrow')===0&&pe.sel>=0){const cvs=$('peCanvas');if(!cvs)return;const st=e.shiftKey?10:1;const dx=(e.key==='ArrowRight'?st:e.key==='ArrowLeft'?-st:0)/Math.max(1,cvs.clientWidth);const dy=(e.key==='ArrowDown'?st:e.key==='ArrowUp'?-st:0)/Math.max(1,cvs.clientHeight);if(dx||dy){e.preventDefault();peNudge(dx,dy)}return}
});
/* Placed objects: tap selects (class-only, no redraw), drag moves at
   pointer speed by mutating style; the op commits live and the overlay
   re-syncs once on release. `linked` is an SVG node (shapes/draw) that
   follows the drag through a CSS transform. */
function peWireObject(d,i,linked){
  d.addEventListener('pointerdown',e=>{
    if(e.target.closest('.pe-handle')||e.target.closest('.pe-actions'))return;
    e.stopPropagation();if(!pe)return;const op=pe.ops[i];if(!op)return;
    if(pe.sel!==i){pe.sel=i;peDrawOverlay();return}
    const start=peFrac(e);const orig=JSON.parse(JSON.stringify(op));const bb0=peOpBBox(op);
    try{d.setPointerCapture(e.pointerId)}catch(_){}
    const move=ev=>{const p=peFrac(ev);const dx=p.fx-start.fx,dy=p.fy-start.fy;
      if(op.type==='text'){op.fx=Math.min(1,Math.max(0,orig.fx+dx));op.fBase=Math.min(1,Math.max(.02,orig.fBase+dy));d.style.left=(op.fx*100)+'%';d.style.top=((op.fBase+(pe.pageDy||0))*100)+'%'}
      else if(op.type==='draw'){d.style.left=((bb0.fx+dx)*100)+'%';d.style.top=((bb0.fy+(pe.pageDy||0)+dy)*100)+'%';if(linked)linked.style.transform=`translate(${dx*1000}px,${dy*1000}px)`}
      else if(op.type==='shape'&&orig.fx2!==undefined){op.fx=orig.fx+dx;op.fy=orig.fy+dy;op.fx2=orig.fx2+dx;op.fy2=orig.fy2+dy;d.style.left=((bb0.fx+dx)*100)+'%';d.style.top=((bb0.fy+(pe.pageDy||0)+dy)*100)+'%';if(linked)linked.style.transform=`translate(${dx*1000}px,${dy*1000}px)`}
      else{op.fx=Math.min(1-op.fw,Math.max(0,orig.fx+dx));op.fy=Math.min(1-op.fh,Math.max(0,orig.fy+dy));d.style.left=(op.fx*100)+'%';d.style.top=((op.fy+(pe.pageDy||0))*100)+'%';if(linked)linked.style.transform=`translate(${dx*1000}px,${dy*1000}px)`}};
    const up=ev=>{d.removeEventListener('pointermove',move);d.removeEventListener('pointerup',up);d.removeEventListener('pointercancel',up);
      if(op.type==='draw'){const p=peFrac(ev);const dx=p.fx-start.fx,dy=p.fy-start.fy;op.points=orig.points.map(pt=>[Math.min(1,Math.max(0,pt[0]+dx)),Math.min(1,Math.max(0,pt[1]+dy))])}
      if(linked)linked.style.transform='';peDrawOverlay()};
    d.addEventListener('pointermove',move);d.addEventListener('pointerup',up);d.addEventListener('pointercancel',up)});
}
function peWireHandle(h,d,i){
  h.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();if(!pe)return;const op=pe.ops[i];if(!op)return;const start=peFrac(e);const ofw=op.fw;
    try{h.setPointerCapture(e.pointerId)}catch(_){}
    const move=ev=>{const p=peFrac(ev);op.fw=Math.min(1-op.fx,Math.max(.04,ofw+(p.fx-start.fx)));op.fh=op.fw*pe.pageW/(op.aspect*pe.pageH);if(op.fh>1-op.fy){op.fh=1-op.fy;op.fw=op.fh*op.aspect*pe.pageH/pe.pageW}d.style.width=(op.fw*100)+'%';d.style.height=(op.fh*100)+'%';if(op.type==='stamp')d.style.fontSize=((op.fs0*(op.fw/op.fw0))*(($('peCanvas')?$('peCanvas').clientWidth:0)/Math.max(1,pe.pageW)))+'px'};
    const up=()=>{h.removeEventListener('pointermove',move);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);peDrawOverlay()};
    h.addEventListener('pointermove',move);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)});
}
/* Drag-create on the empty page: cb receives the normalized rect (or
   the raw start/end for lines) once, on release. */
function peDragCreate(e,makeGhost,onDone){
  const ov=$('peOverlay');const start=peFrac(e);try{ov.setPointerCapture(e.pointerId)}catch(_){}
  const ghost=makeGhost(start);if(ghost)ov.appendChild(ghost);let last={fx:start.fx,fy:start.fy};
  const move=ev=>{last=peFrac(ev);if(ghost&&ghost._upd)ghost._upd(start,last)};
  const up=()=>{ov.removeEventListener('pointermove',move);ov.removeEventListener('pointerup',up);ov.removeEventListener('pointercancel',up);if(ghost)ghost.remove();onDone(start,last)};
  ov.addEventListener('pointermove',move);ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',up);
}
function peRectGhost(cls){const g=rectDiv({fx:0,fy:0,fw:0,fh:0},cls);g._upd=(a,b)=>{const r={fx:Math.min(a.fx,b.fx),fy:Math.min(a.fy,b.fy),fw:Math.abs(b.fx-a.fx),fh:Math.abs(b.fy-a.fy)};g.style.left=(r.fx*100)+'%';g.style.top=(r.fy*100)+'%';g.style.width=(r.fw*100)+'%';g.style.height=(r.fh*100)+'%';g._r=r};return g}
function peNormRect(a,b){return{fx:Math.min(a.fx,b.fx),fy:Math.min(a.fy,b.fy),fw:Math.abs(b.fx-a.fx),fh:Math.abs(b.fy-a.fy)}}
function peAttachStage(){
  const ov=$('peOverlay');if(!ov)return;
  ov.addEventListener('pointerdown',e=>{
    if(!pe||e.target!==ov)return;
    if(pe.rot){toast('This page is rotated — editing and placing are paused on rotated pages.');return}
    if(pe.mode==='text'){const t=pe.txt.text.trim();if(t&&!peEncodable(t)){toast('That text uses characters the editor can\u2019t print yet — scripts like Arabic or Chinese can\u2019t be added as text here. Symbols like ₹ and ✓ work.');return}peOpenTextBox(peFrac(e));return}
    if(pe.mode==='forms'){pePlaceForm(peFrac(e));return}
    if(pe.mode==='link'){peDragCreate(e,()=>peRectGhost('pe-linkbox ghost'),(a,b)=>{const r=peNormRect(a,b);const url=(pe.linkUrl||'').trim();if(r.fw>.01&&r.fh>.008){if(!url){toast('Type the web address in the bar above first — then drag the box again.');peDrawOverlay();return}r.type='link';r.page=pe.page;r.url=url;pePushOp(r,true)}else peDrawOverlay()});return}
    if(pe.mode==='stamps'){pePlaceStamp(peFrac(e));return}
    if(pe.mode==='mark'){const st=pe.mark.style;peDragCreate(e,()=>peRectGhost(st==='highlight'?'pe-opmark ghost':'pe-hit ghost'),(a,b)=>{const r=peNormRect(a,b);if(r.fw>.008&&r.fh>.006){r.type='mark';r.page=pe.page;r.style=st;r.color=st==='highlight'?pe.mark.hl:pe.mark.line;pePushOp(r,true)}else{peDrawOverlay()}});return}
    if(pe.mode==='cover'){peDragCreate(e,()=>peRectGhost('pe-cover ghost'),(a,b)=>{const r=peNormRect(a,b);if(r.fw>.008&&r.fh>.006){const cv=$('peCanvas');r.type='cover';r.page=pe.page;r.cover=cv?peSampleFrom(cv,r.fx,r.fy,r.fw,r.fh,pe.pageW,pe.pageH):[1,1,1];pePushOp(r,true)}else{peDrawOverlay()}});return}
    if(pe.mode==='shapes'){const kind=pe.shape.kind;const col=PE_TXT_COLORS[pe.shape.color];
      peDragCreate(e,s=>{const svg=peSvgEl('svg',{viewBox:'0 0 1000 1000',preserveAspectRatio:'none','class':'pe-svg'});let el=null;
        if(kind==='rect'){el=peSvgEl('rect',{fill:'none',stroke:col.css,'stroke-width':pe.shape.width,'vector-effect':'non-scaling-stroke'})}
        else if(kind==='ellipse'){el=peSvgEl('ellipse',{fill:'none',stroke:col.css,'stroke-width':pe.shape.width,'vector-effect':'non-scaling-stroke'})}
        else{el=peSvgEl('line',{stroke:col.css,'stroke-width':pe.shape.width,'vector-effect':'non-scaling-stroke'})}
        svg.appendChild(el);svg._upd=(a,b)=>{if(kind==='rect'){const r=peNormRect(a,b);el.setAttribute('x',r.fx*1000);el.setAttribute('y',r.fy*1000);el.setAttribute('width',r.fw*1000);el.setAttribute('height',r.fh*1000)}else if(kind==='ellipse'){const r=peNormRect(a,b);el.setAttribute('cx',(r.fx+r.fw/2)*1000);el.setAttribute('cy',(r.fy+r.fh/2)*1000);el.setAttribute('rx',r.fw*500);el.setAttribute('ry',r.fh*500)}else{el.setAttribute('x1',a.fx*1000);el.setAttribute('y1',a.fy*1000);el.setAttribute('x2',b.fx*1000);el.setAttribute('y2',b.fy*1000)}};return svg},
      (a,b)=>{if(kind==='line'||kind==='arrow'){if(Math.hypot(b.fx-a.fx,b.fy-a.fy)>.01)pePushOp({type:'shape',kind,page:pe.page,fx:a.fx,fy:a.fy,fx2:b.fx,fy2:b.fy,color:pe.shape.color,width:pe.shape.width},true);else peDrawOverlay()}
        else{const r=peNormRect(a,b);if(r.fw>.008&&r.fh>.008){r.type='shape';r.kind=kind;r.page=pe.page;r.color=pe.shape.color;r.width=pe.shape.width;r.fill=pe.shape.fill;pePushOp(r,true)}else peDrawOverlay()}});return}
    if(pe.mode==='draw'){const col=PE_TXT_COLORS[pe.draw.color];const pts=[[peFrac(e).fx,peFrac(e).fy]];
      const svg=peSvgEl('svg',{viewBox:'0 0 1000 1000',preserveAspectRatio:'none','class':'pe-svg'});const pl=peSvgEl('polyline',{fill:'none',stroke:col.css,'stroke-width':pe.draw.width,'vector-effect':'non-scaling-stroke','stroke-linejoin':'round','stroke-linecap':'round'});svg.appendChild(pl);ov.appendChild(svg);
      try{ov.setPointerCapture(e.pointerId)}catch(_){}
      const move=ev=>{const p=peFrac(ev);const last=pts[pts.length-1];if(Math.hypot(p.fx-last[0],p.fy-last[1])>.0035){pts.push([p.fx,p.fy]);pl.setAttribute('points',pts.map(q=>(q[0]*1000)+','+(q[1]*1000)).join(' '))}};
      const up=()=>{ov.removeEventListener('pointermove',move);ov.removeEventListener('pointerup',up);ov.removeEventListener('pointercancel',up);svg.remove();if(pts.length>2)pePushOp({type:'draw',page:pe.page,points:pts,color:pe.draw.color,width:pe.draw.width},true);else peDrawOverlay()};
      ov.addEventListener('pointermove',move);ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',up);return}
    if(pe.sel!==-1){pe.sel=-1;peDrawOverlay()}
  });
}
async function peAddImageFile(f){if(!pe)return;try{const buf=new Uint8Array(await f.arrayBuffer());const isPng=/\.png$/i.test(f.name)||/png/.test(f.type);const url=URL.createObjectURL(f);const img=new Image();await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=url});const aspect=img.width/Math.max(1,img.height);let fw=.34,fh=fw*pe.pageW/(aspect*pe.pageH);if(fh>.9){fh=.9;fw=fh*aspect*pe.pageH/pe.pageW}pePushOp({type:'image',page:pe.page,fx:Math.max(0,(1-fw)/2),fy:Math.max(0,(1-fh)/2),fw,fh,bytes:buf,format:isPng?'png':'jpg',url,aspect,sign:false},true);toast('Image placed — drag it into position.')}catch(e){toast('That image could not be read — try a PNG or JPG.')}}
async function pePlaceSig(){if(!pe)return;if(!sigDrawn||!sigArt){peShowSig();toast('Create your signature first — draw it, type it, or upload a picture.');return}
  try{const blob=await new Promise(r=>sigArt.toBlob(r,'image/png'));const buf=new Uint8Array(await blob.arrayBuffer());const aspect=sigArt.width/Math.max(1,sigArt.height);let fw=.38,fh=fw*pe.pageW/(aspect*pe.pageH);if(fh>.9){fh=.9;fw=fh*aspect*pe.pageH/pe.pageW}pePushOp({type:'image',page:pe.page,fx:Math.min(.6,.52),fy:Math.min(.85,.7),fw,fh,bytes:buf,format:'png',url:sigArt.toDataURL('image/png'),aspect,sign:true},true);toast('Signature placed — drag it into position.')}catch(e){toast('The signature could not be placed — try creating it again.')}}
function pePlaceStamp(p){if(!pe)return;const st=PE_STAMPS[pe.stamp];const meas=document.createElement('canvas').getContext('2d');let fs=17;meas.font='800 '+fs+'px Helvetica,Arial,sans-serif';let tw=meas.measureText(st.text).width;let bw=tw+24,bh=32;if(bw>pe.pageW*.82){const sc=pe.pageW*.82/bw;fs=Math.max(9,Math.round(fs*sc));bw*=sc;bh*=sc;tw*=sc}
  const fw=bw/pe.pageW,fh=bh/pe.pageH;const fx=Math.min(1-fw,Math.max(0,p.fx-fw/2)),fy=Math.min(1-fh,Math.max(0,p.fy-fh/2));
  pePushOp({type:'stamp',page:pe.page,preset:pe.stamp,fx,fy,fw,fh,aspect:bw/bh,fs0:fs,fw0:fw},true);toast('Stamp placed — drag it into position.')}
function pePlaceForm(p){if(!pe)return;const n=pe.ops.filter(o=>o.type==='form').length+1;
  if(pe.formKind==='check'){const fw=20/Math.max(1,pe.pageW),fh=20/Math.max(1,pe.pageH);pePushOp({type:'form',kind:'check',page:pe.page,fx:Math.min(1-fw,Math.max(0,p.fx-fw/2)),fy:Math.min(1-fh,Math.max(0,p.fy-fh/2)),fw,fh,aspect:(fw*pe.pageW)/Math.max(1,fh*pe.pageH),name:'Field '+n},true)}
  else{const fw=.34,fh=26/Math.max(1,pe.pageH);pePushOp({type:'form',kind:'text',page:pe.page,fx:Math.min(1-fw,Math.max(0,p.fx-fw/2)),fy:Math.min(1-fh,Math.max(0,p.fy-fh/2)),fw,fh,aspect:(fw*pe.pageW)/Math.max(1,fh*pe.pageH),name:'Field '+n},true)}
  toast('Field placed — drag it into position, resize from the corner dot.')}
/* Add-text box (v4.7.38, the Sejda/Smallpdf pattern Safwan approved):
   tap the page and a box opens THERE — type inside it, drag it by its
   frame, Done commits a normal text op. The box is live DOM kept in
   pe.newBox; peDrawOverlay detaches and re-appends it so redraws
   (undo, select) never eat an open box. fBase is the baseline the op
   will use; the box's CSS top is derived from it exactly like the
   .pe-opmovtext rendering (top = fBase*stageH - size*sx*.84). */
function peTextMetrics(){const cvs=$('peCanvas');const stageH=cvs?cvs.clientHeight:1;const sx=pe&&pe.pageW&&cvs?cvs.clientWidth/pe.pageW:1;return{stageH,sizePx:(pe?pe.txt.size:12)*sx}}
function peLayoutTextBox(){if(!pe||!pe.newBox)return;const nb=pe.newBox;const m=peTextMetrics();nb.el.style.left=(nb.fx*100)+'%';nb.el.style.top=((nb.fBase+(pe.pageDy||0))*m.stageH-(m.sizePx*.84+3))+'px';nb.bar.style.left=nb.el.style.left;nb.bar.style.top=nb.el.style.top;nb.bar.style.transform='translateY(-118%)'}
function peOpenTextBox(p){if(!pe)return;if(pe.newBox)peCommitTextBox();const ov=$('peOverlay');if(!ov)return;
  const col=pe.txt.custCss?{css:pe.txt.custCss,rgb:pe.txt.custRgb}:PE_TXT_COLORS[pe.txt.color];const m=peTextMetrics();
  const box=document.createElement('div');box.className='pe-newbox';box.style.fontSize=m.sizePx+'px';box.style.color=col.css;if(pe.txt.bold)box.style.fontWeight='700';
  const span=document.createElement('span');span.contentEditable='true';span.textContent=pe.txt.text||'';span.setAttribute('aria-label','Type your text');box.appendChild(span);
  const bar=document.createElement('div');bar.className='pe-newbar';
  const done=document.createElement('button');done.type='button';done.textContent='✓ Done';done.addEventListener('pointerdown',e=>e.stopPropagation());done.addEventListener('click',e=>{e.stopPropagation();peCommitTextBox()});
  const cancel=document.createElement('button');cancel.type='button';cancel.textContent='✕';cancel.setAttribute('aria-label','Cancel');cancel.addEventListener('pointerdown',e=>e.stopPropagation());cancel.addEventListener('click',e=>{e.stopPropagation();peCancelTextBox()});
  bar.appendChild(done);bar.appendChild(cancel);
  pe.newBox={el:box,bar,span,fx:p.fx,fBase:Math.min(1,Math.max(.02,p.fy))};
  ov.appendChild(box);ov.appendChild(bar);peLayoutTextBox();
  box.addEventListener('pointerdown',e=>{if(e.target!==box)return;e.preventDefault();e.stopPropagation();const start=peFrac(e);const o={fx:pe.newBox.fx,fb:pe.newBox.fBase};try{box.setPointerCapture(e.pointerId)}catch(_){}
    const move=ev=>{const q=peFrac(ev);pe.newBox.fx=Math.min(1,Math.max(0,o.fx+q.fx-start.fx));pe.newBox.fBase=Math.min(1,Math.max(.02,o.fb+q.fy-start.fy));peLayoutTextBox()};
    const up=()=>{box.removeEventListener('pointermove',move);box.removeEventListener('pointerup',up);box.removeEventListener('pointercancel',up)};
    box.addEventListener('pointermove',move);box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up)});
  setTimeout(()=>{try{span.focus();const r=document.createRange();r.selectNodeContents(span);const sel=getSelection();sel.removeAllRanges();sel.addRange(r)}catch(_){}} ,30)}
function peCommitTextBox(){if(!pe||!pe.newBox)return;const nb=pe.newBox;const t=(nb.span.innerText||'').replace(/\s*\n\s*/g,' ').trim();const fx=nb.fx,fBase=nb.fBase;nb.el.remove();nb.bar.remove();pe.newBox=null;
  if(!t){peDrawOverlay();return}
  if(!peEncodable(t)){toast('That text uses characters the editor can\u2019t print yet — scripts like Arabic or Chinese can\u2019t be added as text here. Symbols like ₹ and ✓ work.');peDrawOverlay();return}
  const col=pe.txt.custCss?{css:pe.txt.custCss,rgb:pe.txt.custRgb}:PE_TXT_COLORS[pe.txt.color];
  pe.txt.text='';const inp=$('peTxtInput');if(inp)inp.value='';
  pePushOp({type:'text',page:pe.page,fx,fBase,text:t,size:pe.txt.size,color:col.rgb,css:col.css,bold:pe.txt.bold},true)}
function peCancelTextBox(){if(!pe||!pe.newBox)return;pe.newBox.el.remove();pe.newBox.bar.remove();pe.newBox=null;peDrawOverlay()}

/* ================= Processing ================= */
const ocrState={page:1};
let metaLoaded=false;
$('processBtn').addEventListener('click',async()=>{
  if(!current||busy)return;
  if(!files.length){toast('Please choose a file first.');return}
  startJob();
  try{ await processTool(); }
  catch(err){ if(err&&err.__cancelled){$('status').textContent='Cancelled — nothing was changed.';setProg(0);$('progWrap').classList.add('hidden');toast('Cancelled.')}
    else{reportError(err);const fe=friendlyError(err);setErrorStatus(fe);toast(fe);const emptyOpt=[...document.querySelectorAll('#toolOpts input[type=text],#toolOpts input[type=password],#toolOpts textarea')].find(el=>!el.value.trim()&&el.offsetParent);if(emptyOpt){emptyOpt.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>emptyOpt.focus(),350)}else $('status').scrollIntoView({behavior:'smooth',block:'center'});setProg(0);$('progWrap').classList.add('hidden')} }
  finally{ endJob(); }
});
/* Scan enhance (v4.7.28): plain pixel math on the photo — grayscale is a
   luminance pass; black & white stretches contrast, then thresholds, so
   gray paper goes white and ink goes black. No “AI”, nothing uploaded. */
function scanEnhance(data,mode){for(let i=0;i<data.length;i+=4){const lum=Math.round(.299*data[i]+.587*data[i+1]+.114*data[i+2]);if(mode==='gray'){data[i]=data[i+1]=data[i+2]=lum}else if(mode==='bw'){let v=(lum-128)*1.6+128;v=v<0?0:v>255?255:v;const o=v<150?0:255;data[i]=data[i+1]=data[i+2]=o}}return data}
function scanEnhanceCanvas(g,w,h,mode){try{const im=g.getImageData(0,0,w,h);scanEnhance(im.data,mode);g.putImageData(im,0,0)}catch(e){}}
/* HTML-to-PDF: parse the user's HTML in an INERT document (DOMParser
   documents never run scripts, load subresources or fire handlers),
   strip active/embedding elements, then read text with block breaks.
   The old live-div innerHTML let a crafted .html run code / phone home
   (img onerror, external src) the moment it was converted. */
function htmlToText(html){
  const doc=new DOMParser().parseFromString(String(html||''),'text/html');
  doc.querySelectorAll('script,style,iframe,object,embed,link,meta,noscript,template,form,button,input,select,textarea,svg,canvas,video,audio,img').forEach(el=>el.remove());
  const BLOCK=new Set(['ADDRESS','ARTICLE','ASIDE','BLOCKQUOTE','DD','DIV','DL','DT','FIELDSET','FIGCAPTION','FIGURE','FOOTER','H1','H2','H3','H4','H5','H6','HEADER','HR','LI','MAIN','NAV','OL','P','PRE','SECTION','TABLE','TR','UL']);
  let out='';
  const walk=node=>{node.childNodes.forEach(n=>{
    if(n.nodeType===3){out+=n.textContent;return}
    if(n.nodeType!==1)return;
    if(n.tagName==='BR'){out+='\n';return}
    const block=BLOCK.has(n.tagName);
    if(block)out+='\n';
    if(n.tagName==='LI')out+='- ';
    walk(n);
    if(n.tagName==='TD'||n.tagName==='TH')out+='  ';
    if(block)out+='\n';
  })};
  if(doc.body)walk(doc.body);
  return out.replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
}
async function saveDoc(doc,name){download(new Blob([await doc.save()],{type:'application/pdf'}),name)}
async function zipOut(items,name){await ensureZip();if(items.length===1){download(items[0].blob,items[0].name)}else{const zip=new JSZip();items.forEach(i=>zip.file(i.name,i.blob));download(await zip.generateAsync({type:'blob'}),name)}}

/* ===== New tools 2026-12-25: Form Fill, QR/Barcode, PPT, Translate, PDF/A ===== */
function fieldKind(fld){try{if(fld instanceof PDFLib.PDFCheckBox)return'CheckBox';if(fld instanceof PDFLib.PDFDropdown)return'Dropdown';if(fld instanceof PDFLib.PDFOptionList)return'OptionList';if(fld instanceof PDFLib.PDFRadioGroup)return'RadioGroup';if(fld instanceof PDFLib.PDFTextField)return'TextField';if(fld instanceof PDFLib.PDFButton)return'Button';if(fld instanceof PDFLib.PDFSignature)return'Signature'}catch(e){}return fld.constructor.name}
async function loadFormFields(){const view=$('formView');if(!view||!files.length)return;const srcFile=files[0];view.textContent='Reading form fields…';
 try{await ensurePdfLib();const doc=await PDFDocument.load(await bytes(srcFile));if(files[0]!==srcFile)return;const fields=doc.getForm().getFields();
  if(!fields.length){view.innerHTML='<div class="meta-head">No fillable fields in this PDF</div><div class="meta-note">This looks like a flat form (lines to write on). Use <b>Add Text</b> to type on it, or the <b>PDF Editor</b> to add real form fields.</div>';return}
  view.innerHTML='<div class="meta-head">'+fields.length+' form field'+(fields.length>1?'s':'')+' found — fill them in:</div>'+fields.map((fld,i)=>{const nm=fld.getName();const kind=fieldKind(fld);let input='';
   if(kind.includes('CheckBox'))input='<input type="checkbox" style="width:24px;height:24px;accent-color:#1A365D" data-form-field="'+i+'" '+(fld.isChecked()?'checked':'')+'>';
   else if(kind.includes('Dropdown')||kind.includes('OptionList')){const sel=fld.getSelected()||[];input='<select data-form-field="'+i+'">'+fld.getOptions().map(o=>'<option '+(sel.includes(o)?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select>'}
   else if(kind.includes('RadioGroup')){const sel=fld.getSelected();input=fld.getOptions().map(o=>'<label style="display:inline-flex;gap:6px;margin-right:14px"><input type="radio" name="ff'+i+'" data-form-field="'+i+'" value="'+esc(o)+'" '+(sel===o?'checked':'')+'> '+esc(o)+'</label>').join('')}
   else input='<input type="text" data-form-field="'+i+'" value="'+esc(fld.getText()||'')+'" placeholder="Type here">';
   return '<div class="field" style="margin:10px 0"><label>'+esc(nm)+'</label>'+input+'</div>'}).join('');
 }catch(e){view.textContent='Could not read this PDF form — it may be damaged or password-protected.'}}
const CODE128_PATTERNS='212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');
function code128Canvas(text){const vals=[104];let sum=104;for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);if(c<32||c>126)throw userError('Barcode text must be plain English letters, numbers and symbols. Use QR code for other languages.');vals.push(c-32);sum+=(c-32)*(i+1)}vals.push(sum%103,106);
 const modules=vals.reduce((a,v)=>a+CODE128_PATTERNS[v].split('').reduce((x,d)=>x+ +d,0),0);const scale=3,quiet=10;const c=document.createElement('canvas');c.width=(modules+quiet*2)*scale;c.height=120;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#000';let x=quiet*scale;
 vals.forEach(v=>{CODE128_PATTERNS[v].split('').forEach((d,i)=>{const w=+d*scale;if(i%2===0)g.fillRect(x,0,w,88);x+=w})});
 g.font='20px monospace';g.textAlign='center';g.fillText(text,c.width/2,112);return c}
function qrCanvas(text){if(typeof qrcode!=='function')throw userError('QR library failed to load — check connection and retry.');let qr;try{qr=qrcode(0,'M');qr.addData(text);qr.make()}catch(e){throw userError('That text is too long for one QR code. Shorten the link or text and try again.')}
 const n=qr.getModuleCount(),cell=8,quiet=4;const c=document.createElement('canvas');c.width=c.height=(n+quiet*2)*cell;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#000';
 for(let r=0;r<n;r++)for(let col=0;col<n;col++)if(qr.isDark(r,col))g.fillRect((col+quiet)*cell,(r+quiet)*cell,cell,cell);return c}
async function excelRows(raw){const pdf=await GD({data:raw.slice()}).promise;const rows=[];let anyText=false;
 for(let i=1;i<=pdf.numPages;i++){const pg=await pdf.getPage(i);const tc=await pg.getTextContent();const items=tc.items.filter(it=>it.str&&it.str.trim()).map(it=>({x:it.transform[4],y:it.transform[5],w:it.width||0,s:it.str.trim()}));
  if(items.length)anyText=true;items.sort((a,b)=>b.y-a.y||a.x-b.x);const lines=[];
  items.forEach(it=>{const line=lines.find(l=>Math.abs(l.y-it.y)<=3);if(line){line.items.push(it);line.y=(line.y+it.y)/2}else lines.push({y:it.y,items:[it]})});
  lines.forEach(l=>{l.items.sort((a,b)=>a.x-b.x);const cells=[];let cur=null,curEnd=0;
   l.items.forEach(it=>{if(cur!==null&&it.x-curEnd>14){cells.push(cur);cur=it.s}else cur=cur===null?it.s:cur+' '+it.s;curEnd=Math.max(curEnd,it.x+it.w)});
   if(cur!==null)cells.push(cur);rows.push(['Page '+i,...cells])});tick(i,pdf.numPages,'Reading tables')}
 return{rows,anyText}}


const BATCH_TOOLS=new Set(['compress','rotate','crop','page-numbers','watermark','protect','metadata','repair','pdf-a','qr-pdf','form-fill','pdf-to-jpg','pdf-to-png','pdf-to-text','pdf-to-word','pdf-to-excel','pdf-to-markdown','pdf-to-ppt','translate-pdf','split','remove-pages','extract-pages','organize','ocr','unlock','summarize']);
async function processTool(){
 if(files.length>1&&BATCH_TOOLS.has(current.id)){
  const all=[...files],items=[],fails=[];batchCollect=[];
  for(let i=0;i<all.length;i++){files=[all[i]];$('resultBox').innerHTML='';const before=batchCollect.length;
   try{await processToolInner()}catch(e){if(e&&e.__cancelled){batchCollect=null;files=all;renderFileList();throw e}fails.push(all[i].name+': '+(e&&e.message?e.message:'failed'));batchCollect.length=before}
   tick(i+1,all.length,'Batch — file '+(i+1)+' of '+all.length)}
  const got=batchCollect;batchCollect=null;files=all;renderFileList();$('resultBox').innerHTML='';
  if(!got.length)throw userError('None of the '+all.length+' files could be processed. '+fails.join(' '));
  await zipOut(got,baseName(all[0])+'-batch.zip');
  return done('Batch done: '+got.length+' result file(s) from '+all.length+' PDFs — ready below as one ZIP.'+(fails.length?' Skipped: '+fails.join(' '):''))}
 return processToolInner()}

async function processToolInner(){
  const id=current.id, f=files[0];
  await ensureToolLibs(id);
  if(id==='merge'){const out=await PDFDocument.create();for(let fi=0;fi<files.length;fi++){let src;try{src=await PDFDocument.load(await bytes(files[fi]))}catch(e){throw userError('“'+files[fi].name+'” couldn\u2019t be read — it may be damaged or password-protected. Remove it, or try the Repair / Unlock tool first.')}try{(await out.copyPages(src,src.getPageIndices())).forEach(p=>out.addPage(p))}catch(e){throw userError('“'+files[fi].name+'” couldn\u2019t be read — it may be damaged or password-protected. Remove it, or try the Repair / Unlock tool first.')}tick(fi+1,files.length,'Merging PDFs')}await saveDoc(out,baseName(files[0])+'-merged.pdf');return done(files.length>1?'Merged '+files.length+' PDFs into one file.':'Only 1 PDF added — add more files to merge them together. Your file is ready below.')}
  if(id==='html-to-pdf'){const html=await f.text();const doc=await textToPdfDoc(htmlToText(html),baseName(f));await saveDoc(doc,baseName(f)+'.pdf');return done('HTML text converted to PDF (Beta — layout simplified).')}
  if(id==='word-to-pdf'){await loadLib('mammoth');if(!window.mammoth)throw userError('Word library failed to load — check connection and retry.');const r=await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()});const doc=await textToPdfDoc(r.value,baseName(f));await saveDoc(doc,baseName(f)+'.pdf');return done('Word document converted (text-based Beta — layout simplified).')}
  if(id==='images-to-pdf'){const doc=await PDFDocument.create();const margin=parseFloat(opt('margin'))||0;const sizes={A4:[595,842],Letter:[612,792]};for(let fi=0;fi<files.length;fi++){const file=files[fi];const b=await bytes(file);const img=file.type.includes('png')||/\.png$/i.test(file.name)?await doc.embedPng(b):await doc.embedJpg(b);let pw,ph;if(opt('size')==='Fit image'){pw=img.width+margin*2;ph=img.height+margin*2}else{[pw,ph]=sizes[opt('size')]||sizes.A4}const page=doc.addPage([pw,ph]);const s=Math.min((pw-margin*2)/img.width,(ph-margin*2)/img.height);const w=img.width*s,h=img.height*s;page.drawImage(img,{x:(pw-w)/2,y:(ph-h)/2,width:w,height:h});tick(fi+1,files.length,'Building your PDF')}await saveDoc(doc,baseName(files[0])+'-images.pdf');return done(files.length+' image(s) converted to one PDF.')}
  if(id==='scan'){const doc=await PDFDocument.create();const mode=opt('enhance')||'color';const useA4=opt('size')!=='original';const A4=[595.28,841.89];
    for(let fi=0;fi<files.length;fi++){const file=files[fi];const rot=((scanState.get(file)||{rot:0}).rot%360+360)%360;const swap=rot===90||rot===270;
      const url=URL.createObjectURL(file);let im;try{im=await new Promise((res,rej)=>{const t=new Image();t.onload=()=>res(t);t.onerror=rej;t.src=url})}finally{URL.revokeObjectURL(url)}
      let w=im.naturalWidth,h=im.naturalHeight;const sc0=Math.min(1,2480/Math.max(w,h));w=Math.max(1,Math.round(w*sc0));h=Math.max(1,Math.round(h*sc0));
      const dw=swap?h:w,dh=swap?w:h;const c=document.createElement('canvas');c.width=dw;c.height=dh;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,dw,dh);
      g.save();g.translate(dw/2,dh/2);g.rotate(rot*Math.PI/180);g.drawImage(im,-w/2,-h/2,w,h);g.restore();
      if(mode!=='color')scanEnhanceCanvas(g,dw,dh,mode);
      const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));const img=await doc.embedJpg(new Uint8Array(await blob.arrayBuffer()));
      if(useA4){const pw=dh>=dw?A4[0]:A4[1],ph=dh>=dw?A4[1]:A4[0];const m=36;const s=Math.min((pw-m*2)/img.width,(ph-m*2)/img.height);const page=doc.addPage([pw,ph]);page.drawImage(img,{x:(pw-img.width*s)/2,y:(ph-img.height*s)/2,width:img.width*s,height:img.height*s})}
      else{const page=doc.addPage([img.width,img.height]);page.drawImage(img,{x:0,y:0,width:img.width,height:img.height})}
      tick(fi+1,files.length,'Building your PDF')}
    doc.setTitle('Scanned document');await saveDoc(doc,'scanned-document.pdf');return done(files.length+' photo'+(files.length>1?'s':'')+' turned into one PDF.')}
  // All remaining tools take a PDF first file
  const raw=await bytes(f);
  if(id==='pdf-to-text'){const pages=await extractText(raw,(i,n)=>tick(i,n,'Extracting text'));if(!hasReadableText(pages))return infoDone(NO_TEXT_MSG);download(new Blob([pages.join('\n\n--- Page break ---\n\n')],{type:'text/plain'}),baseName(f)+'.txt');return done('Extracted text from '+pages.length+' page(s).'+scannedPagesNote(pages))}
  if(id==='pdf-to-markdown'){const pages=await extractText(raw,(i,n)=>tick(i,n,'Reading pages'));if(!hasReadableText(pages))return infoDone(NO_TEXT_MSG);download(new Blob([pages.map((p,i)=>'## Page '+(i+1)+'\n\n'+p).join('\n\n')],{type:'text/markdown'}),baseName(f)+'.md');return done('Markdown created (Beta — page-by-page text, structure approximate).'+scannedPagesNote(pages))}
  if(id==='summarize'){const pages=await extractText(raw,(i,n)=>tick(i,n,'Reading pages'));const text=pages.join(' ');const words=text.trim()?text.trim().split(/\s+/).length:0;const sents=text.match(/[^.!?\u061F]+[.!?\u061F]+/g)||[];
    if(words<20||sents.length<2)return infoDone(words?('Not enough readable text to summarize — this PDF has only '+words+' word(s) of text. Try a longer document.'):NO_TEXT_MSG+' Then summarize the result.');
    const freq={};text.toLowerCase().replace(/[^a-z0-9 ]/g,'').split(/\s+/).forEach(w=>{if(w.length>3)freq[w]=(freq[w]||0)+1});const scored=sents.map((s,i)=>({s,i,score:s.toLowerCase().split(/\s+/).reduce((a,w)=>a+(freq[w.replace(/[^a-z0-9]/g,'')]||0),0)}));const top=scored.sort((a,b)=>b.score-a.score).slice(0,Math.min(7,sents.length)).sort((a,b)=>a.i-b.i).map(x=>x.s.trim());const out='SUMMARY — '+f.name+'\nPages: '+pages.length+' · Words: '+words+'\n\n'+top.map(s=>'• '+s).join('\n');download(new Blob([out],{type:'text/plain'}),baseName(f)+'-summary.txt');$('resultBox').insertAdjacentHTML('beforeend','<div class="glass" style="padding:16px;border-radius:var(--r-md);white-space:pre-wrap">'+esc(out)+'</div>');return done('Summary ready — computed locally on this device.')}
  if(id==='compare'){if(files.length<2)throw userError('Choose 2 PDFs to compare.');const pa=await extractText(await bytes(files[0]),(i,n)=>tick(i,2*n,'Comparing PDFs')),pb=await extractText(await bytes(files[1]));if(!hasReadableText(pa)||!hasReadableText(pb))return infoDone(NO_TEXT_MSG.replace('this PDF','one of these PDFs'));const a=pa.join('\n').split('\n'),b=pb.join('\n').split('\n');const setB=new Set(b),setA=new Set(a);const onlyA=a.filter(l=>l.trim()&&!setB.has(l)),onlyB=b.filter(l=>l.trim()&&!setA.has(l));const report='COMPARE REPORT\n'+files[0].name+' vs '+files[1].name+'\n\nLines only in FIRST ('+onlyA.length+'):\n'+onlyA.join('\n')+'\n\nLines only in SECOND ('+onlyB.length+'):\n'+onlyB.join('\n');download(new Blob([report],{type:'text/plain'}),'pdfstow-compare.txt');return done('Comparison ready: '+onlyA.length+' / '+onlyB.length+' differing lines.'+(files.length>2?' (You added '+files.length+' files — the first two were compared.)':''))}
  if(id==='pdf-to-jpg'||id==='pdf-to-png'){const isPng=id==='pdf-to-png';const blobs=await renderPages(raw,parseFloat(opt('scale'))||2,isPng?'image/png':'image/jpeg',.92,(i,n)=>tick(i,n,isPng?'Converting pages to PNG':'Converting pages to JPG'));await zipOut(blobs.map((b,i)=>({blob:b,name:baseName(f)+'-page-'+(i+1)+(isPng?'.png':'.jpg')})),baseName(f)+(isPng?'-png-images.zip':'-jpg-images.zip'));return done(blobs.length+' page image(s) created'+(blobs.length>1?' — ready below as one ZIP file.':'.'))}
  if(id==='compress'){
    const buildCopy=async(cfg,label)=>{const blobs=await renderPages(raw,cfg.s,'image/jpeg',cfg.q,(i,n)=>tick(i,n,label||'Compressing PDF'));const src=await PDFDocument.load(raw);const doc=await PDFDocument.create();for(let i=0;i<blobs.length;i++){const img=await doc.embedJpg(new Uint8Array(await blobs[i].arrayBuffer()));const sp=src.getPage(Math.min(i,src.getPageCount()-1));const page=doc.addPage([sp.getWidth(),sp.getHeight()]);page.drawImage(img,{x:0,y:0,width:page.getWidth(),height:page.getHeight()})}return doc.save()};
    const targetSel=opt('target');
    let targetKB=targetSel==='custom'?parseFloat(opt('customkb')):(targetSel&&targetSel!=='none'?parseFloat(targetSel):0);
    if(targetSel==='custom'&&!(targetKB>0))throw userError('Type your custom target size in KB first — for example 250.');
    if(targetKB>0){
      const target=Math.round(targetKB*1024);
      if(raw.length<=target){download(new Blob([raw],{type:'application/pdf'}),f.name,'Download your file');
        return done('Good news — your file is already '+fmt(raw.length)+', which is under your '+fmt(target)+' target. No compression needed, so nothing was changed.',undefined,{icon:'circle-check',text:'Already under target',flat:true})}
      /* Target mode (v4.7.47): step scale+quality down until at/under
         target, max 6 tries. Floor keeps pages readable; if the floor
         still misses, say so plainly and give the smallest honest copy.
         Never claim the target was hit when it was not. */
      const ladder=[{s:1.4,q:.72},{s:1.15,q:.62},{s:.95,q:.52},{s:.78,q:.43},{s:.62,q:.35},{s:.48,q:.28}];
      let best=null,tries=0;
      for(const cfg of ladder){tries++;const out=await buildCopy(cfg,'Compressing toward '+fmt(target)+' (try '+tries+')');
        if(!best||out.length<best.length)best=out;
        if(out.length<=target)break;}
      const pct=Math.round((1-best.length/raw.length)*100);
      if(best.length<=target){download(new Blob([best],{type:'application/pdf'}),baseName(f)+'-under-'+Math.round(targetKB)+'kb.pdf');
        return done('Done: '+fmt(raw.length)+' to '+fmt(best.length)+' ('+pct+'% smaller) — under your '+fmt(target)+' target. Note: image-based output — text becomes part of the page image.')}
      if(best.length>=raw.length){download(new Blob([raw],{type:'application/pdf'}),f.name,'Download your original file');
        return done('Honest answer: this file cannot reach '+fmt(target)+' with this tool without making pages unreadable — even the smallest readable copy came out '+fmt(best.length)+', larger than your '+fmt(raw.length)+' original. Your original is the better file. Removing pages or re-scanning at a lower resolution is the real fix.',undefined,{icon:'triangle-alert',text:'Target not reachable',flat:true})}
      download(new Blob([best],{type:'application/pdf'}),baseName(f)+'-compressed.pdf');
      return done('Honest answer: '+fmt(target)+' was not reachable without making pages unreadable. The smallest readable copy is '+fmt(best.length)+' (from '+fmt(raw.length)+', '+pct+'% smaller) — that is your download. Removing pages or re-scanning at a lower resolution can get it smaller.',undefined,{icon:'triangle-alert',text:'Smallest readable copy',flat:true})}
    const level=opt('level');const cfg={extreme:{s:.8,q:.45},recommended:{s:1.2,q:.65},low:{s:1.8,q:.85}}[level]||{s:1.2,q:.65};const outBytes=await buildCopy(cfg);
    /* Never hand back a bigger file as the result (v4.5.1): when the
       image-rendered copy is not smaller, the user's ORIGINAL becomes the
       primary download and the copy is demoted to a small secondary link. */
    if(outBytes.length>=raw.length){download(new Blob([raw],{type:'application/pdf'}),f.name,'Download your original file');download(new Blob([outBytes],{type:'application/pdf'}),baseName(f)+'-compressed.pdf','Or get the image-based copy anyway ('+fmt(outBytes.length)+')','alt-dl');
      return done('Your file is already smaller than the copy this tool can make ('+fmt(raw.length)+' vs '+fmt(outBytes.length)+'), so your original is the better file. The copy is image-based, which is why it came out larger.',undefined,{icon:'triangle-alert',text:'Already well compressed',flat:true})}
    download(new Blob([outBytes],{type:'application/pdf'}),baseName(f)+'-compressed.pdf');
    const pct=Math.round((1-outBytes.length/raw.length)*100);return done('Compressed ('+level+'): '+fmt(raw.length)+' to '+fmt(outBytes.length)+' ('+pct+'% smaller). Note: image-based output — text becomes part of the page image.')}
  if(id==='ocr'){
    await loadLib('tesseract');
    if(!window.Tesseract)throw userError('OCR library failed to load — check your connection and reload the page.');
    const lang=opt('lang')||'eng';const max=parseInt(opt('pages'))||5;const pdf=await GD({data:raw.slice()}).promise;const n=Math.min(max,pdf.numPages);let allText='';let worker=null;
    const cancelP=new Promise((_,rej)=>{ocrCancelReject=rej});
    try{
      const startTimeoutP=new Promise((_,rej)=>setTimeout(()=>rej(userError('OCR could not start — its language data could not be downloaded. Check your connection and try again.')),120000));
      worker=await Promise.race([Tesseract.createWorker(lang,1,{workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.0.4/dist/worker.min.js',corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.0.0',langPath:'https://cdn.jsdelivr.net/npm/@tesseract.js-data/'+lang+'@1.0.0/4.0.0',logger:m=>{if(m.status==='recognizing text'&&typeof m.progress==='number'){setProg(.05+(((ocrState.page-1)+m.progress)/n)*.85,'Reading text — page '+ocrState.page+' of '+n+' ('+Math.round(m.progress*100)+'%)')}else if(m.status){setProg(undefined,'OCR: '+m.status+'…')}}}),cancelP,startTimeoutP]);
      ocrWorker=worker;
      for(let i=1;i<=n;i++){if(jobCancelled)throw cancelError();ocrState.page=i;
        const pg=await pdf.getPage(i);const vp=pg.getViewport({scale:2});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
        const timeoutP=new Promise((_,rej)=>setTimeout(()=>rej(userError('OCR timed out on page '+i+' — try fewer pages, or a clearer, smaller scan.')),180000));
        const res=await Promise.race([worker.recognize(c),cancelP,timeoutP]);
        allText+='\n\n--- Page '+i+' ---\n'+res.data.text;tick(i,n,'Reading text (OCR)')}
    } finally {ocrCancelReject=null;if(worker){try{await worker.terminate()}catch(e){}}if(ocrWorker===worker)ocrWorker=null}
    if(jobCancelled)throw cancelError();
    const doc=await textToPdfDoc(allText,baseName(f)+' OCR');await saveDoc(doc,baseName(f)+'-ocr.pdf');download(new Blob([allText],{type:'text/plain'}),baseName(f)+'-ocr.txt');
    const words=allText.trim()?allText.trim().split(/\s+/).length:0;
    return done((words<10?'OCR finished, but found almost no readable text — the scan may be blank or too blurry. The results are ready below so you can check them.':'OCR finished for '+n+' of '+pdf.numPages+' page(s). A searchable PDF and a plain-text file are ready below.')+(n<pdf.numPages?' Only the first '+n+' pages were read — raise “Max pages to OCR” to read more.':''))}
  if(id==='pdf-to-word'){const pages=await extractText(raw,(i,n)=>tick(i,n,'Reading pages'));if(!hasReadableText(pages))return infoDone(NO_TEXT_MSG);download(await makeDocx(pages,baseName(f)),baseName(f)+'.docx');return done('Word file created (Beta, text-based — layout simplified).'+scannedPagesNote(pages))}
  if(id==='pdf-to-excel'){await loadLib('xlsx').catch(()=>{});const ex=await excelRows(raw);if(!ex.anyText)return infoDone(NO_TEXT_MSG);const rows=ex.rows;let maxCols=1;rows.forEach(r=>{if(r.length-1>maxCols)maxCols=r.length-1});
    const header=['Page',...Array.from({length:maxCols},(_,i)=>'Column '+(i+1))];const full=[header,...rows.map(r=>[...r,...Array(Math.max(0,maxCols-(r.length-1))).fill('')])];
    if(window.XLSX){const ws=XLSX.utils.aoa_to_sheet(full);ws['!cols']=[{wch:10},...Array.from({length:maxCols},()=>({wch:22}))];ws['!freeze']={xSplit:0,ySplit:1};const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Extracted');const out=XLSX.write(wb,{bookType:'xlsx',type:'array'});download(new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),baseName(f)+'.xlsx')}else{download(new Blob([full.map(r=>r.map(c=>{let v=String(c);if(/^\s*[=+\-@]/.test(v)||/^[\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}).join(',')).join('\n')],{type:'text/csv'}),baseName(f)+'.csv')}return done('Spreadsheet created — columns detected from text positions on each page (Beta: complex merged tables may still need tidying).')}
  if(id==='unlock'){
    const looksEnc=(()=>{try{const td=new TextDecoder('latin1');const head=td.decode(raw.slice(0,65536));const tail=td.decode(raw.slice(Math.max(0,raw.length-65536)));return head.includes('/Encrypt')||tail.includes('/Encrypt')}catch(e){return false}})();
    let opened=null,needsPw=false;
    try{opened=await GD({data:raw.slice()}).promise}catch(e){if(e&&e.name==='PasswordException'||/password/i.test((e&&e.message)||''))needsPw=true;else throw e}
    const pw=opt('password');
    if(opened&&!looksEnc)return infoDone('This PDF isn\'t password-protected — there is nothing to unlock. Your file was left unchanged.');
    if(opened&&looksEnc){
      try{const d=await PDFDocument.load(raw,{ignoreEncryption:true});const outBytes=await d.save();const chk=await GD({data:outBytes.slice()}).promise;if(chk.numPages===opened.numPages){download(new Blob([outBytes],{type:'application/pdf'}),baseName(f)+'-unlocked.pdf');return done('Unlocked — protection removed, text preserved.')}}catch(e){/* fall through to password path */}
      if(!pw)throw userError('This file\'s protection could not be removed automatically. Enter its current password above and try again — files protected with PDFStow unlock with the password you set on them.');
    }
    if(needsPw||looksEnc){
      if(!pw)throw userError('This PDF is locked with a password. Enter its current password above — PDFStow can only unlock files you own and know the password for.');
      let pdf2;try{pdf2=await GD({data:raw.slice(),password:pw}).promise}catch(e){throw userError('That password didn\'t work. Check it and try again.')}
      const doc2=await PDFDocument.create();
      for(let i=1;i<=pdf2.numPages;i++){const pg=await pdf2.getPage(i);const vp=pg.getViewport({scale:2});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));const img=await doc2.embedJpg(new Uint8Array(await blob.arrayBuffer()));const base=pg.getViewport({scale:1});const page=doc2.addPage([base.width,base.height]);page.drawImage(img,{x:0,y:0,width:base.width,height:base.height});tick(i,pdf2.numPages,'Unlocking')}
      await saveDoc(doc2,baseName(f)+'-unlocked.pdf');return done('Unlocked with your password and rebuilt without protection. Note: rebuilt pages are images (text not selectable).')}
    return infoDone('This PDF isn\'t password-protected — there is nothing to unlock. Your file was left unchanged.')}


  if(id==='pdf-to-ppt'){await loadLib('pptx');if(!window.PptxGenJS)throw userError('PowerPoint library failed to load — check connection and retry.');
    const mode=opt('mode')||'image-text';const pagesText=mode==='image'?[]:await extractText(raw,(i,n)=>tick(i,n,'Reading pages'));
    const blobs=mode==='text'?[]:await renderPages(raw,1.6,'image/jpeg',.88,(i,n)=>tick(i,n,'Rendering slides'));
    const totalSlides=Math.max(pagesText.length,blobs.length);if(!totalSlides)throw userError('No pages found in this PDF.');
    const pptx=new PptxGenJS();pptx.defineLayout({name:'WIDE',width:13.333,height:7.5});pptx.layout='WIDE';pptx.title=baseName(f);pptx.author='PDFStow';
    for(let i=0;i<totalSlides;i++){const slide=pptx.addSlide();slide.background={color:'FFFFFF'};
      if(blobs[i]){const url=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(blobs[i])});
        if(mode==='image')slide.addImage({data:url,x:0,y:0,w:13.333,h:7.5,sizing:{type:'contain',w:13.333,h:7.5}});
        else slide.addImage({data:url,x:6.9,y:.25,w:6.1,h:7,sizing:{type:'contain',w:6.1,h:7}})}
      if(mode!=='image'){const lines=(pagesText[i]||'').split('\n').map(x=>x.trim()).filter(Boolean);
        const rtl=/[\u0590-\u08FF]/.test(lines.join(' '));
        slide.addText(lines[0]||('Page '+(i+1)),{x:.5,y:.35,w:6,h:.8,fontSize:26,bold:true,color:'1A365D',align:rtl?'right':'left',rtlMode:rtl});
        if(lines.length>1)slide.addText(lines.slice(1).join('\n'),{x:.5,y:1.3,w:6,h:5.7,fontSize:14,color:'33363B',align:rtl?'right':'left',rtlMode:rtl,valign:'top'})}
      slide.addText(String(i+1),{x:12.7,y:7.05,w:.4,h:.3,fontSize:10,color:'888888',align:'right'})}
    const blob=await pptx.write({outputType:'blob'});download(blob,baseName(f)+'.pptx');
    return done(totalSlides+' slide(s) created — '+(mode==='text'?'editable text slides.':mode==='image'?'page-image slides.':'page image on the right, editable text on the left (Beta).'))}
  if(id==='translate-pdf'){const from=opt('from'),to=opt('to');if(from===to)throw userError('Choose two different languages — From and To are the same.');
    const pages=await extractText(raw,(i,n)=>tick(i,n,'Reading pages'));if(!hasReadableText(pages))return infoDone(NO_TEXT_MSG);
    if(!window.Translator||typeof Translator.create!=='function')throw userError('On-device translation is not available in this browser yet. PDFStow will not upload your document to a translation server — try desktop Chrome with on-device translation, or use PDF to Text and translate the text yourself.');
    let tr;try{const avail=await Translator.availability({sourceLanguage:from,targetLanguage:to});if(avail==='unavailable')throw userError('That language pair is not available on this device. Try Arabic ↔ English, or another pair.');
      tr=await Promise.race([Translator.create({sourceLanguage:from,targetLanguage:to,monitor(m){m.addEventListener('downloadprogress',e=>setProg(.1+e.loaded*.3,'Downloading language pack (once)…'))}}),new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),45000))])}
    catch(e){if(e&&e.__user)throw e;throw userError('Translation could not start on this device. Nothing was uploaded. Try desktop Chrome, or another language pair.')}
    const outPages=[];for(let i=0;i<pages.length;i++){const chunks=[];let cur='';pages[i].split(/\n/).forEach(l=>{if((cur+'\n'+l).length>1400){chunks.push(cur);cur=l}else cur=cur?cur+'\n'+l:l});if(cur)chunks.push(cur);
      const doneChunks=[];for(const ch of chunks){doneChunks.push(ch.trim()?await tr.translate(ch):'')}outPages.push(doneChunks.join('\n'));tick(i+1,pages.length,'Translating')}
    try{tr.destroy&&tr.destroy()}catch(e){}
    const text=outPages.join('\n\n--- Page break ---\n\n');const doc=await textToPdfDoc(text,baseName(f)+' translated');await saveDoc(doc,baseName(f)+'-translated-'+to+'.pdf');
    download(new Blob([text],{type:'text/plain'}),baseName(f)+'-translated-'+to+'.txt','Or download the translated text (.txt)','alt-dl');
    return done('Translated '+pages.length+' page(s) on this device — nothing was uploaded. Layout is simplified text (Beta); check names and numbers before official use.')}

  // pdf-lib tools
  let doc;try{doc=await PDFDocument.load(raw,{ignoreEncryption:id==='repair'})}catch(e){if(id==='repair')throw userError('This file is too damaged to fix in the browser — your original file is unchanged.');if(id==='pdf-editor'&&peFail==='password')throw userError('This PDF is password-protected — take the protection off first (the Unlock PDF tool can help if you know the password), then edit it.');throw e}
  const total=doc.getPageCount();
  if(id==='pdf-editor'){
    if(!pe)throw userError(peFail==='password'?'This PDF is password-protected — take the protection off first (the Unlock PDF tool can help if you know the password), then edit it.':'The editor preview did not open — choose the PDF again and wait for the preview before saving.');
    if(!pe.ops.length&&!pe.pn.on)throw userError('Make at least one change first — edit a line, add text, an image, a signature or a highlight — or turn on page numbers.');
    const fontCache={};const getFont=async key=>{if(!fontCache[key])fontCache[key]=await doc.embedFont(StandardFonts[key]);return fontCache[key]};
    let peFormSeq=0,peFormOk=0,peFormFail=0,peLinkOk=0;
    for(const op of pe.ops){const p=doc.getPage(op.page);const {width:W,height:H}=p.getSize();
      if(op.type==='edit'){const font=await fontForText(doc,op.newText,await getFont(op.fontStd));/* ₹/✓ switch the whole string to wide DejaVu; WinAnsi text keeps the closest standard font, no lazy load */const pad=op.size*.14;const ecx=op.cfx!==undefined?op.cfx:op.fx,ect=op.cTop!==undefined?op.cTop:op.fTop;p.drawRectangle({x:ecx*W,y:H-(ect+op.fh)*H-pad,width:op.fw*W,height:op.fh*H+pad*2,color:rgb(op.cover[0],op.cover[1],op.cover[2])});await drawTextSmart(p,op.newText,{x:op.fx*W,y:H-op.fBase*H,size:op.size,font,color:rgb(op.color[0],op.color[1],op.color[2])})}
      else if(op.type==='text'){const font=await fontForText(doc,op.text,await getFont(op.bold?'HelveticaBold':'Helvetica'));/* same ₹/✓ wide-font switch as edit ops */await drawTextSmart(p,op.text,{x:op.fx*W,y:H-op.fBase*H,size:op.size,font,color:rgb(op.color[0],op.color[1],op.color[2])})}
      else if(op.type==='image'){const img=op.format==='png'?await doc.embedPng(op.bytes):await doc.embedJpg(op.bytes);p.drawImage(img,{x:op.fx*W,y:H-(op.fy+op.fh)*H,width:op.fw*W,height:op.fh*H})}
      else if(op.type==='mark'){if(op.style==='highlight'){const c=PE_HL_COLORS[op.color].rgb;p.drawRectangle({x:op.fx*W,y:H-(op.fy+op.fh)*H,width:op.fw*W,height:op.fh*H,color:rgb(c[0],c[1],c[2]),opacity:.35})}
        else{const c=[PE_TXT_COLORS[0],PE_TXT_COLORS[3],PE_TXT_COLORS[1]][op.color].rgb;const y=op.style==='underline'?H-(op.fy+op.fh)*H+1:H-(op.fy+op.fh/2)*H;p.drawLine({start:{x:op.fx*W,y},end:{x:(op.fx+op.fw)*W,y},thickness:Math.max(1.1,op.fh*H*.07),color:rgb(c[0],c[1],c[2])})}}
      else if(op.type==='shape'){const c=PE_TXT_COLORS[op.color].rgb;const col=rgb(c[0],c[1],c[2]);
        if(op.kind==='rect')p.drawRectangle({x:op.fx*W,y:H-(op.fy+op.fh)*H,width:op.fw*W,height:op.fh*H,borderColor:col,borderWidth:op.width,...(op.fill?{color:col,opacity:.18}:{})});
        else if(op.kind==='ellipse')p.drawEllipse({x:(op.fx+op.fw/2)*W,y:H-(op.fy+op.fh/2)*H,xScale:op.fw*W/2,yScale:op.fh*H/2,borderColor:col,borderWidth:op.width,...(op.fill?{color:col,opacity:.18}:{})});
        else{const s={x:op.fx*W,y:H-op.fy*H},e2={x:op.fx2*W,y:H-op.fy2*H};p.drawLine({start:s,end:e2,thickness:op.width,color:col});
          if(op.kind==='arrow'){const dx=e2.x-s.x,dy=e2.y-s.y;const len=Math.max(1,Math.hypot(dx,dy));const hl=Math.min(16,len*.3+4),a=Math.atan2(dy,dx);[a+2.6,a-2.6].forEach(ang=>{p.drawLine({start:e2,end:{x:e2.x+hl*Math.cos(ang),y:e2.y+hl*Math.sin(ang)},thickness:op.width,color:col})})}}}
      else if(op.type==='draw'){const c=PE_TXT_COLORS[op.color].rgb;const col=rgb(c[0],c[1],c[2]);for(let k=1;k<op.points.length;k++){p.drawLine({start:{x:op.points[k-1][0]*W,y:H-op.points[k-1][1]*H},end:{x:op.points[k][0]*W,y:H-op.points[k][1]*H},thickness:op.width,color:col})}}
      else if(op.type==='cover'){p.drawRectangle({x:op.fx*W,y:H-(op.fy+op.fh)*H,width:op.fw*W,height:op.fh*H,color:rgb(op.cover[0],op.cover[1],op.cover[2])})}
      else if(op.type==='stamp'){const st=PE_STAMPS[op.preset];const col=rgb(st.rgb[0],st.rgb[1],st.rgb[2]);const font=await getFont('HelveticaBold');const fs=op.fs0*(op.fw/op.fw0);const Wpt=op.fw*W,Hpt=op.fh*H,px=op.fx*W,py=H-(op.fy+op.fh)*H,rot=degrees(-8);
        p.drawRectangle({x:px,y:py,width:Wpt,height:Hpt,rotate:rot,borderColor:col,borderWidth:2.4});
        const tw=font.widthOfTextAtSize(st.text,fs);const ox=(Wpt-tw)/2,oy=(Hpt-fs)/2+fs*.34,rad=-8*Math.PI/180;
        p.drawText(st.text,{x:px+ox*Math.cos(rad)-oy*Math.sin(rad),y:py+ox*Math.sin(rad)+oy*Math.cos(rad),size:fs,font,color:col,rotate:rot})}
      else if(op.type==='form'){try{const form=doc.getForm();const nm=(op.name||'Field')+' '+(++peFormSeq);const box={x:op.fx*W,y:H-(op.fy+op.fh)*H,width:Math.max(8,op.fw*W),height:Math.max(8,op.fh*H),borderColor:rgb(.45,.45,.45),borderWidth:1,backgroundColor:rgb(1,1,1)};if(op.kind==='check')form.createCheckBox(nm).addToPage(p,box);else form.createTextField(nm).addToPage(p,box);peFormOk++}catch(e){peFormFail++}}
      else if(op.type==='link'){try{let url=(op.url||'').trim();if(url){if(!/^https?:\/\//i.test(url))url='https://'+url;const act=doc.context.obj({Type:'Action',S:'URI',URI:PDFLib.PDFString.of(url)});/* URI must be a PDFString (v4.7.39): context.obj() turns a plain JS string into a PDFName, and a name-typed URI is invalid — real readers refuse the link (poppler: "Illegal URI-type link"). Found on Safwan's customs letter; the first link check only pattern-matched the text and missed the wrong type. */const annot=doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[op.fx*W,H-(op.fy+op.fh)*H,(op.fx+op.fw)*W,H-op.fy*H],Border:[0,0,0],A:act});p.node.addAnnot(doc.context.register(annot));peLinkOk++}}catch(e){}}
    }
    if(pe.pn.on){const font=await getFont('Helvetica');doc.getPages().forEach((p,i)=>{const {width:W}=p.getSize();const label=String(pe.pn.start+i);const tw=font.widthOfTextAtSize(label,10);let x=(W-tw)/2;if(pe.pn.pos==='bottom-left')x=36;if(pe.pn.pos==='bottom-right')x=W-tw-36;p.drawText(label,{x,y:24,size:10,font,color:rgb(.25,.25,.25)})})}
    const nChanges=pe.ops.length+(pe.pn.on?1:0);await saveDoc(doc,baseName(f)+'-edited.pdf');return done('Your edited PDF is ready — '+nChanges+' change'+(nChanges===1?'':'s')+' applied.'+(peFormOk?' It includes '+peFormOk+' fillable form field'+(peFormOk===1?'':'s')+'.':'')+(peFormFail?' ('+peFormFail+' form field'+(peFormFail===1?'':'s')+' could not be added.)':'')+(peLinkOk?' '+peLinkOk+' clickable link'+(peLinkOk===1?'':'s')+' added.':''))}
  if(id==='split'){const items=[];if(opt('mode')==='pick'){if(!(pm&&pm.mode==='pick'&&pm.sel.size))throw userError('Tap at least one page in the preview above first.');const idx=[...pm.sel].sort((a,b)=>a-b);const d=await PDFDocument.create();(await d.copyPages(doc,idx)).forEach(p=>d.addPage(p));await saveDoc(d,baseName(f)+'-picked.pdf');return done('Extracted '+idx.length+' picked page(s) as one PDF.')}if(opt('mode')==='each'){for(let i=0;i<total;i++){const d=await PDFDocument.create();const [p]=await d.copyPages(doc,[i]);d.addPage(p);items.push({blob:new Blob([await d.save()],{type:'application/pdf'}),name:baseName(f)+'-page-'+(i+1)+'.pdf'});tick(i+1,total,'Splitting PDF')}}else{const ranges=opt('ranges').split(',').map(s=>s.trim()).filter(Boolean);for(let r=0;r<ranges.length;r++){const idx=parseRanges(ranges[r],total);if(!idx||!idx.length)continue;const d=await PDFDocument.create();(await d.copyPages(doc,idx)).forEach(p=>d.addPage(p));items.push({blob:new Blob([await d.save()],{type:'application/pdf'}),name:baseName(f)+'-part-'+(r+1)+'.pdf'})}}if(!items.length)throw userError('No valid ranges — check the ranges under Advanced options (e.g. 1-3, 4-6).');await zipOut(items,baseName(f)+'-split.zip');return done('Split into '+items.length+' file(s)'+(items.length>1?' — ready below as one ZIP file.':'.'))}
  if(id==='remove-pages'){const rm=new Set((pm&&pm.mode==='remove'&&pm.sel.size)?[...pm.sel]:(parseRanges(opt('pages'),total)||[]));if(!rm.size)throw userError('Tap pages in the preview above to mark them for removal — or type page numbers under Advanced options.');if(rm.size>=total)throw userError('You cannot remove every page — keep at least one.');const keep=doc.getPageIndices().filter(i=>!rm.has(i));const nd=await PDFDocument.create();(await nd.copyPages(doc,keep)).forEach(p=>nd.addPage(p));await saveDoc(nd,baseName(f)+'-trimmed.pdf');return done('Removed '+rm.size+' page(s). '+keep.length+' remain.')}
  if(id==='extract-pages'){let idx=null;if(pm&&pm.mode==='extract'&&pm.sel.size)idx=[...pm.sel].sort((a,b)=>a-b);else if(opt('pages').trim())idx=parseRanges(opt('pages'),total);if(!idx||!idx.length)throw userError('Tap at least one page in the preview above first — or type page numbers under Advanced options.');const d=await PDFDocument.create();(await d.copyPages(doc,idx)).forEach(p=>d.addPage(p));await saveDoc(d,baseName(f)+'-extract.pdf');return done('Extracted '+idx.length+' page(s) into a new PDF.')}
  if(id==='organize'){
    if(pm&&pm.mode==='organize'){const seq=pm.order.filter(i=>i<0||!pm.deleted.has(i));if(!seq.length)throw userError('Every page was removed — keep at least one page.');const d=await PDFDocument.create();let lastSize=[595,842];for(const ix of seq){if(ix<0){d.addPage(lastSize)}else{const [p]=await d.copyPages(doc,[ix]);d.addPage(p);lastSize=[p.getWidth(),p.getHeight()]}}await saveDoc(d,baseName(f)+'-reordered.pdf');return done('New document saved with '+seq.length+' page(s)'+(pm.deleted.size?' — '+pm.deleted.size+' page(s) removed':'')+(pm.blanks?' — including '+pm.blanks+' blank page(s)':'')+'.')}
    const idx=parseRanges(opt('order'),total);if(!idx||idx.length!==total)throw userError('Order must list every page exactly once (1 to '+total+').');const d=await PDFDocument.create();(await d.copyPages(doc,idx)).forEach(p=>d.addPage(p));await saveDoc(d,baseName(f)+'-reordered.pdf');return done('Pages reordered.')}
  if(id==='rotate'){
    /* Snapshot the thumbnail rotations up front (audit fix #2): the run then
       depends only on local state — plus the global busy-lock and error
       surfacing mean a click can never again vanish silently. */
    const rotSnapshot=(pm&&pm.mode==='rotate')?{...pm.rot}:null;
    if(rotSnapshot&&Object.values(rotSnapshot).some(a=>a)){let n=0;Object.entries(rotSnapshot).forEach(([i,a])=>{if(!a)return;const p=doc.getPage(+i);p.setRotation(degrees((p.getRotation().angle+a)%360));n++});await saveDoc(doc,baseName(f)+'-rotated.pdf');return done('Rotated '+n+' page(s) from the thumbnails.')}
    const idx=opt('pages').trim()?(parseRanges(opt('pages'),total)||[]):doc.getPageIndices();idx.forEach(i=>{const p=doc.getPage(i);p.setRotation(degrees((p.getRotation().angle+parseInt(opt('angle')))%360))});await saveDoc(doc,baseName(f)+'-rotated.pdf');return done('Rotated '+idx.length+' page(s) by '+opt('angle')+'°.')}
  if(id==='crop'){const fr=(typeof ed!=='undefined'&&ed&&ed.kind==='crop'&&ed.crop)?ed.crop:null;const L=+opt('left')||0,R=+opt('right')||0,T=+opt('top')||0,B=+opt('bottom')||0;
    doc.getPages().forEach(p=>{const mb=p.getMediaBox();const rot=(p.getRotation&&p.getRotation().angle)||0;const W=mb.width,H=mb.height;let nx,ny,nw,nh;
      if(fr){const dW=(rot===90||rot===270)?H:W,dH=(rot===90||rot===270)?W:H;const dx=fr.fx*dW,dyT=fr.fy*dH,dw=fr.fw*dW,dh=fr.fh*dH,dy=dH-dyT-dh;
        if(rot===90){nx=mb.x+(W-dy-dh);ny=mb.y+dx;nw=dh;nh=dw}else if(rot===180){nx=mb.x+(W-dx-dw);ny=mb.y+(H-dy-dh);nw=dw;nh=dh}else if(rot===270){nx=mb.x+dy;ny=mb.y+(H-dx-dw);nw=dh;nh=dw}else{nx=mb.x+dx;ny=mb.y+dy;nw=dw;nh=dh}}
      else{nx=mb.x+L;ny=mb.y+B;nw=W-L-R;nh=H-T-B}
      nw=Math.max(20,nw);nh=Math.max(20,nh);p.setMediaBox(nx,ny,nw,nh);p.setCropBox(nx,ny,nw,nh);if(p.setTrimBox)p.setTrimBox(nx,ny,nw,nh);if(p.setBleedBox)p.setBleedBox(nx,ny,nw,nh);if(p.setArtBox)p.setArtBox(nx,ny,nw,nh)});
    await saveDoc(doc,baseName(f)+'-cropped.pdf');return done('Cropped all pages to your selection.')}
  if(id==='repair'){const nd=await PDFDocument.create();let copied=0;for(let i=0;i<total;i++){try{const [p]=await nd.copyPages(doc,[i]);nd.addPage(p);copied++}catch(e){}tick(i+1,total,'Repairing')}
    if(!copied)throw userError('This file is too damaged to fix in the browser — your original file is unchanged.');
    nd.setTitle(doc.getTitle()||baseName(f));nd.setProducer('PDFStow Repair');await saveDoc(nd,baseName(f)+'-repaired.pdf');
    return done('Repaired: rebuilt a clean copy with '+copied+' of '+total+' page(s).'+(copied<total?' '+(total-copied)+' damaged page(s) could not be recovered.':' If the original already opened fine, it may not have needed repair.'))}
  if(id==='form-fill'){const form=doc.getForm();const fields=form.getFields();
    if(!fields.length)return infoDone('No fillable fields in this PDF — it looks like a flat form. Use Add Text to type on the lines, or the PDF Editor to add real form fields.');
    let filled=0;fields.forEach((fld,i)=>{const els=[...document.querySelectorAll('[data-form-field="'+i+'"]')];if(!els.length)return;const kind=fieldKind(fld);try{
      if(kind.includes('CheckBox')){els[0].checked?fld.check():fld.uncheck();filled++}
      else if(kind.includes('RadioGroup')){const sel=els.find(e=>e.checked);if(sel){fld.select(sel.value);filled++}}
      else if(kind.includes('Dropdown')||kind.includes('OptionList')){fld.select(els[0].value);filled++}
      else{fld.setText(els[0].value);if(els[0].value.trim())filled++}}catch(e){}});
    try{const font=await doc.embedFont(StandardFonts.Helvetica);form.updateFieldAppearances(font)}catch(e){}
    const flat=!!opt('flatten');if(flat){try{form.flatten()}catch(e){}}
    await saveDoc(doc,baseName(f)+'-filled.pdf');
    return done('Form filled — '+filled+' field(s) with answers.'+(flat?' Answers are locked in (flattened), so they cannot be changed.':' Fields stay editable — tick “Lock answers in” if you want them fixed.'))}
  if(id==='qr-pdf'){const content=opt('content').trim();if(!content)throw userError('Type the link or text for the code first — for example https://example.com');
    const kind=opt('kind')||'qr';const canvas=kind==='barcode'?code128Canvas(content):qrCanvas(content);
    const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));const img=await doc.embedPng(new Uint8Array(await blob.arrayBuffer()));
    const size=parseFloat(opt('size'))||90;const w=kind==='barcode'?size*2.2:size;const h=w*(canvas.height/canvas.width);
    const pos=opt('position')||'bottom-right';const scope=opt('pages')||'first';
    const idx=scope==='all'?doc.getPageIndices():(scope==='last'?[total-1]:[0]);
    idx.forEach(pi=>{const p=doc.getPage(pi);const {width:W,height:H}=p.getSize();let x=W-w-36,y=36;
      if(pos.includes('left'))x=36;if(pos.startsWith('top'))y=H-h-36;if(pos==='center'){x=(W-w)/2;y=(H-h)/2}
      p.drawRectangle({x:x-6,y:y-6,width:w+12,height:h+12,color:rgb(1,1,1)});p.drawImage(img,{x,y,width:w,height:h})});
    await saveDoc(doc,baseName(f)+'-'+(kind==='barcode'?'barcode':'qr')+'.pdf');
    return done((kind==='barcode'?'Barcode':'QR code')+' stamped on '+(idx.length===1?('page '+(idx[0]+1)):idx.length+' pages')+' at the '+pos.replace('-',' ')+'. Test-scan it before printing or sending.')}
  if(id==='pdf-a'){const level=opt('level')||'2b';const nd=await PDFDocument.create();
    (await nd.copyPages(doc,doc.getPageIndices())).forEach(p=>nd.addPage(p));
    const title=doc.getTitle()||baseName(f);nd.setTitle(title);nd.setAuthor(doc.getAuthor()||'');nd.setSubject(doc.getSubject()||'');
    nd.setProducer('PDFStow');nd.setCreator('PDFStow');nd.setCreationDate(new Date());nd.setModificationDate(new Date());
    try{const ctx=nd.context;const xmp='<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?>\n<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/"><pdfaid:part>'+level[0]+'</pdfaid:part><pdfaid:conformance>B</pdfaid:conformance></rdf:Description><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title><rdf:Alt><rdf:li xml:lang="x-default">'+title.replace(/[<>&]/g,'')+'</rdf:li></rdf:Alt></dc:title></rdf:Description></rdf:RDF></x:xmpmeta>\n<?xpacket end="w"?>';
      const metaStream=ctx.flateStream(xmp,{Type:'Metadata',Subtype:'XML'});nd.catalog.set(PDFLib.PDFName.of('Metadata'),ctx.register(metaStream));
      const intent=ctx.obj({Type:'OutputIntent',S:'GTS_PDFA1',OutputConditionIdentifier:'sRGB IEC61966-2.1',RegistryName:'http://www.color.org',Info:'sRGB IEC61966-2.1'});
      nd.catalog.set(PDFLib.PDFName.of('OutputIntents'),ctx.obj([ctx.register(intent)]));
      nd.catalog.set(PDFLib.PDFName.of('MarkInfo'),ctx.obj({Marked:true}));
      const lang=ctx.obj({});nd.catalog.set(PDFLib.PDFName.of('Lang'),PDFLib.PDFString.of('en'));}catch(e){}
    await saveDoc(nd,baseName(f)+'-pdfa.pdf');
    return done('Archival PDF/A-'+level+' copy created — '+total+' page(s), document info embedded. Honest note: strict archives run their own validator; if yours rejects it, tell us the message and we will fix the cause.')}
  if(id==='page-numbers'){const font=await doc.embedFont(StandardFonts.Helvetica);const pos=opt('position'),fmtOpt=opt('format'),first=parseInt(opt('first'))||1;doc.getPages().forEach((p,i)=>{const {width,height}=p.getSize();const num=first+i;const label=fmtOpt==='n'?String(num):fmtOpt==='Page n'?'Page '+num:num+' / '+(first+total-1);const tw=font.widthOfTextAtSize(label,10);let x=(width-tw)/2;if(pos.includes('left'))x=36;if(pos.includes('right'))x=width-tw-36;let y=24;if(pos.startsWith('top'))y=height-30;else if(pos.startsWith('middle'))y=height/2;p.drawText(label,{x,y,size:10,font,color:rgb(.25,.25,.25)})});await saveDoc(doc,baseName(f)+'-numbered.pdf');return done('Page numbers added — starting at '+first+', at the '+POS_WORDS[pos]+' of every page.')}
  if(id==='watermark'){let font=await doc.embedFont(StandardFonts.HelveticaBold);const text=opt('text').trim();if(!text)throw userError('Type the watermark text first.');font=await fontForText(doc,text,font);/* ₹/✓ switch to wide DejaVu; ASCII stays HelveticaBold, no lazy load */const size=parseFloat(opt('size'))||42;const op=Math.min(.6,Math.max(.05,parseFloat(opt('opacity'))||.25));const pos=opt('position');const ang=pos==='center'?35:0,th=ang*Math.PI/180,cos=Math.cos(th),sin=Math.sin(th);for(const p of doc.getPages()){const {width,height}=p.getSize();let sz=size,tw=needsCanvasText(text)?measureScriptText(text,sz):font.widthOfTextAtSize(text,sz);if(tw>width-48){sz=size*(width-48)/tw;tw=needsCanvasText(text)?measureScriptText(text,sz):font.widthOfTextAtSize(text,sz)}let cx=width/2;if(pos.includes('left'))cx=tw/2+36;if(pos.includes('right'))cx=width-tw/2-36;let cy=height/2;if(pos.startsWith('top'))cy=height-sz*.8;if(pos.startsWith('bottom'))cy=sz*.9;const ox=tw/2,oy=sz*.35;await drawTextSmart(p,text,{x:cx-(cos*ox-sin*oy),y:cy-(sin*ox+cos*oy),size:sz,font,color:rgb(.55,.6,.7),opacity:op,rotate:degrees(ang)})}const outBytes=await doc.save();download(new Blob([outBytes],{type:'application/pdf'}),baseName(f)+'-watermarked.pdf');const prevHtml=await firstPagePreview(outBytes);return done('Watermark added at the '+POS_WORDS[pos]+' of every page.',prevHtml)}
  if(id==='edit-pdf'||id==='annotate'){
    const text=opt('text').trim();if(!text)throw userError(id==='edit-pdf'?'Type the text you want to add first.':'Type your note text first.');
    let pi=(parseInt(opt('page'))||1)-1;let px=50,py=700,rect=null,textRot=0;
    if(ed&&ed.kind===id){
      if(id==='edit-pdf'){if(!ed.marker)throw userError('Click on the page preview above to choose where the text goes.');pi=ed.marker.page;const pt=displayToPdfPoint(doc.getPage(pi),ed.marker.fx,ed.marker.fy);px=pt.x;py=pt.y;textRot=pt.rot}
      if(id==='annotate'){if(!ed.rect)throw userError('Drag a rectangle on the page preview above to place your note.');pi=ed.rect.page;const pg=doc.getPage(pi);const c1=displayToPdfPoint(pg,ed.rect.fx,ed.rect.fy),c2=displayToPdfPoint(pg,ed.rect.fx+ed.rect.fw,ed.rect.fy+ed.rect.fh);rect={x:Math.min(c1.x,c2.x),y:Math.min(c1.y,c2.y),w:Math.abs(c2.x-c1.x),h:Math.abs(c2.y-c1.y),rot:c1.rot}}}
    if(pi<0||pi>=total)throw userError('Page out of range.');const p=doc.getPage(pi);let font=await doc.embedFont(StandardFonts.Helvetica);font=await fontForText(doc,text,font);
    if(id==='annotate'){const lines0=wrapText(text,font,11,Math.max(40,(rect?rect.w:220)-16));const w=rect?rect.w:Math.max(140,Math.min(320,font.widthOfTextAtSize(text,11)+24)),h=rect?rect.h:Math.max(30,lines0.length*13+14),x=rect?rect.x:50,y=rect?rect.y:650;const lines=wrapText(text,font,11,Math.max(40,w-16));p.drawRectangle({x,y,width:w,height:h,color:rgb(1,.93,.55),opacity:.95});const rot=rect?rect.rot:0;const {width:pW,height:pH}=p.getSize();const dW=(rot===90||rot===270)?pH:pW,dH=(rot===90||rot===270)?pW:pH;for(let li=0;li<lines.length;li++){const lp=rect?displayToPdfPoint(p,ed.rect.fx+8/dW,ed.rect.fy+(15+li*13)/dH):{x:x+8,y:y+h-15-li*13,rot:0};await drawTextSmart(p,lines[li],{x:lp.x,y:lp.y,size:11,font,color:rgb(.05,.05,.05),rotate:degrees(rot)})}await saveDoc(doc,baseName(f)+'-annotated.pdf');return done('Note added to page '+(pi+1)+(rect?' where you drew it.':'.'))}
    const size=parseFloat(opt('size'))||18;
    await drawWrappedText(p,text,font,size,px,py,textRot,rgb(.05,.05,.05));
    await saveDoc(doc,baseName(f)+'-edited.pdf');return done('Text added to page '+(pi+1)+(ed&&ed.marker?' where you clicked.':'.'))}
  if(id==='sign-pdf'){
    const signOne=async(doc,total)=>{
if(!sigDrawn||!sigArt)throw userError('Create your signature first — draw it, type it, or upload a picture — then drag it into place on the preview.');
    const blob=await new Promise(r=>sigArt.toBlob(r,'image/png'));const img=await doc.embedPng(new Uint8Array(await blob.arrayBuffer()));const aspect=sigArt.height/sigArt.width;
    let pages=[total-1];
    if(ed&&ed.kind==='sign-pdf'){if(ed.signScope==='all')pages=doc.getPageIndices();else if(ed.signScope==='range'){pages=parseRanges(ed.signRange,total)||[];if(!pages.length)throw userError('Tap page numbers to select pages to sign first. This document has '+total+' page'+(total===1?'':'s')+'.')}else pages=[Math.min(ed.page,total-1)]}
    const dateOn=$('sigDate')&&$('sigDate').checked;const initials=($('sigInitials')?$('sigInitials').value.trim():'');const font=(dateOn||initials)?await doc.embedFont(StandardFonts.Helvetica):null;let stampImg=null;if(stampArt){const sb=await new Promise(r=>stampArt.toBlob(r,'image/png'));stampImg=await doc.embedPng(new Uint8Array(await sb.arrayBuffer()))}const dstr=dateOn?new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'';
    for(const pi of pages){const p=doc.getPage(pi);const s2=p.getSize();let wPt=180,x,y,rotDeg=0;
      if(ed&&ed.kind==='sign-pdf'){const pl=(ed.signMode==='custom'&&ed.signCustom[pi])?ed.signCustom[pi]:(ed.signMode==='custom'?ed.signBase:{fx:ed.signPos.fx,fy:ed.signPos.fy,w:ed.signW,rot:ed.signRot||0});wPt=pl.w*s2.width;x=pl.fx*s2.width;y=s2.height-pl.fy*s2.height-wPt*aspect;rotDeg=pl.rot||0}
      else{x=Math.max(20,s2.width-wPt-40);y=60}
      {const hPt=wPt*aspect,th=(-rotDeg)*Math.PI/180,cx=x+wPt/2,cy=y+hPt/2;const ox=cx-(Math.cos(th)*wPt/2-Math.sin(th)*hPt/2),oy=cy-(Math.sin(th)*wPt/2+Math.cos(th)*hPt/2);p.drawImage(img,{x:ox,y:oy,width:wPt,height:hPt,rotate:degrees(-rotDeg)})}
      let belowY=y-16;
      if(initials){p.drawText(initials,{x,y:Math.max(8,belowY),size:12,font,color:rgb(.1,.1,.1)});belowY-=16}
      if(stampImg){const sw=wPt,sh=sw*(stampArt.height/Math.max(1,stampArt.width));let sy=belowY-sh+8;if(sy<8)sy=y+wPt*aspect+8;p.drawImage(stampImg,{x,y:sy,width:sw,height:sh})}
      if(dateOn){let dx=x+wPt+10,dy=y+2;if(dx+font.widthOfTextAtSize(dstr,11)>s2.width-8){dx=x;dy=y-16}if(dy<8)dy=y+wPt*aspect+6;p.drawText(dstr,{x:dx,y:dy,size:11,font,color:rgb(.1,.1,.1)})}}
    let flatNote='',outBytes=null;
    if($('sigFlatten')&&$('sigFlatten').checked){const signedBytes=await doc.save();const srcPdf=await GD({data:signedBytes.slice()}).promise;const out=await PDFDocument.create();const signedSet=new Set(pages);
      for(let i=0;i<total;i++){if(!signedSet.has(i)){const [cp]=await out.copyPages(doc,[i]);out.addPage(cp)}
        else{const sp=doc.getPage(i);const {width,height}=sp.getSize();const pg=await srcPdf.getPage(i+1);const vp=pg.getViewport({scale:200/72});const c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:g,viewport:vp}).promise;const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));const fimg=await out.embedJpg(new Uint8Array(await blob.arrayBuffer()));const page=out.addPage([width,height]);page.drawImage(fimg,{x:0,y:0,width,height})}
        tick(i+1,total,'Flattening')}
      outBytes=await out.save();flatNote=' Signed pages flattened — signature baked in.'}
    else outBytes=await doc.save();
    return{bytes:outBytes,pages,flatNote,msg:(pages.length===1?('Signature stamped on page '+(pages[0]+1)+' where you placed it.'):('Signature stamped on '+pages.length+' pages ('+pages.map(i=>i+1).join(', ')+') — same place and size on each.'))+flatNote}
    };
    if(files.length>1){const items=[];for(let fi=0;fi<files.length;fi++){const bf=files[fi];const bdoc=await PDFDocument.load(await bytes(bf));const r=await signOne(bdoc,bdoc.getPageCount());items.push({blob:new Blob([r.bytes],{type:'application/pdf'}),name:baseName(bf)+'-signed.pdf'});tick(fi+1,files.length,'Signing files')}
      await zipOut(items,'signed-pdfs.zip');return done('Signed '+items.length+' PDFs with the same signature and placement — ready below as one ZIP file.')}
    const r=await signOne(doc,total);download(new Blob([r.bytes],{type:'application/pdf'}),baseName(f)+'-signed.pdf');return done(r.msg)}
  if(id==='redact'){
    if(!ed||ed.kind!=='redact'||!ed.boxes.length)throw userError('Draw at least one black-out box on the preview first — nothing is redacted until you do.');
    /* TRUE redaction (audit fix #1): every page carrying a box is re-rendered
       to an image with the boxes burned in, and the page is REPLACED by that
       image — the original text layer ceases to exist. Untouched pages are
       copied across unchanged. */
    const byPage={};ed.boxes.forEach(bx=>{if(bx.page>=0&&bx.page<total)(byPage[bx.page]=byPage[bx.page]||[]).push(bx)});
    const srcPdf=await GD({data:raw.slice()}).promise;const out=await PDFDocument.create();
    for(let i=0;i<total;i++){
      if(!byPage[i]){const [cp]=await out.copyPages(doc,[i]);out.addPage(cp)}
      else{const sp=doc.getPage(i);const {width,height}=sp.getSize();const pg=await srcPdf.getPage(i+1);const vp=pg.getViewport({scale:200/72});const c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);const g=c.getContext('2d');await pg.render({canvasContext:g,viewport:vp}).promise;g.fillStyle='#000';byPage[i].forEach(bx=>g.fillRect(bx.fx*c.width,bx.fy*c.height,bx.fw*c.width,bx.fh*c.height));const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));const img=await out.embedJpg(new Uint8Array(await blob.arrayBuffer()));const page=out.addPage([width,height]);page.drawImage(img,{x:0,y:0,width,height})}
      tick(i+1,total,'Redacting')}
    await saveDoc(out,baseName(f)+'-redacted.pdf');return done('Redacted '+ed.boxes.length+' area(s) on '+Object.keys(byPage).length+' page(s). Those pages were flattened into images, so the hidden text is permanently removed — it cannot be copied back out.')}
  if(id==='metadata'){
    if(!metaLoaded&&!opt('clearmeta'))throw userError('We could not read this file\'s current metadata, so nothing was changed — the file may be damaged or password-protected.');
    if(opt('clearmeta')){doc.setTitle('');doc.setAuthor('');doc.setSubject('');doc.setKeywords([]);await saveDoc(doc,baseName(f)+'-metadata.pdf');return done('All metadata cleared and saved.')}
    doc.setTitle(opt('title'));doc.setAuthor(opt('author'));doc.setSubject(opt('subject'));const kw=opt('keywords').trim();doc.setKeywords(kw?kw.split(',').map(s=>s.trim()).filter(Boolean):[]);
    await saveDoc(doc,baseName(f)+'-metadata.pdf');return done('Metadata saved — Title: “'+(opt('title')||'—')+'”, Author: “'+(opt('author')||'—')+'”.')}
  if(id==='protect'){if(!opt('password'))throw userError('Enter a password.');if(opt('password').length<8)throw userError('Use at least 8 characters — a short password is easy to guess. Add letters and a number.');if(opt('password')!==opt('confirm'))throw userError('Passwords do not match.');if(typeof doc.encrypt!=='function')throw userError('Encryption engine unavailable in this build.');doc.encrypt({userPassword:opt('password'),ownerPassword:opt('password'),permissions:{printing:'highResolution',modifying:false,copying:false,annotating:false,fillingForms:false,contentAccessibility:true,documentAssembly:false}});await saveDoc(doc,baseName(f)+'-protected.pdf');return done('PDF encrypted with your password. Keep it safe — it cannot be recovered if forgotten.')}
  if(id==='unlock'){throw userError('Unlock is handled earlier in the pipeline.')}
  throw userError('Unknown tool.');
}
async function makeDocx(pages,title){
  const escx=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const isRtl=l=>{let rc=0,lt=0;for(const ch of l){if(/[\u0590-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(ch))rc++;if(/\p{L}/u.test(ch))lt++}return rc>0&&lt>0&&rc/lt>.3};
  const paras=pages.map(p=>p.split('\n').map(l=>isRtl(l)
    ?`<w:p><w:pPr><w:bidi/><w:jc w:val="right"/></w:pPr><w:r><w:rPr><w:rFonts w:cs="Arial"/><w:rtl/></w:rPr><w:t xml:space="preserve">${escx(l)}</w:t></w:r></w:p>`
    :`<w:p><w:r><w:t xml:space="preserve">${escx(l)}</w:t></w:r></w:p>`).join('')).join('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
  const docXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${paras}</w:body></w:document>`;
  const zip=new JSZip();zip.file('[Content_Types].xml','<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  zip.folder('_rels').file('.rels','<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  zip.folder('word').file('document.xml',docXml);
  return zip.generateAsync({type:'blob'});
}
renderTools();
/* Boot checks + deep-links (deep-audit #3, #11; v4.6.1 clean paths).
   Legacy '#/merge' links still open Merge, but the address is normalized
   to the tool's clean /<slug>/ path — no hash ever survives in the bar.
   A '#tools' hash (header/footer links from other pages) scrolls to the
   grid and is stripped; a bare '#' is stripped. No popstate listener is
   needed: every in-app URL write uses replaceState, so the SPA adds no
   history entries and Back/Forward only traverse real documents — the
   restored document re-runs this same boot normalization. */
/* (v4.7.2: the old boot-time LIBS_OK check is gone — with every library
   lazy, "not loaded yet" is the normal state at boot. A library that
   FAILS to load is reported by loadLib itself, in context, the moment a
   tool actually needs it.) */
function cleanUrl(p){try{if(/^https?:$/.test(location.protocol))history.replaceState(null,'',p);else history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
window.addEventListener('popstate',()=>{if(!PAGE_TOOL&&!$('toolView').classList.contains('hidden')){$('toolView').classList.add('hidden');$('homeView').classList.remove('hidden')}});
function goTools(){$('toolView').classList.add('hidden');$('homeView').classList.remove('hidden');cleanUrl('/');const t=$('tools');if(t)t.scrollIntoView({behavior:'smooth'})}
function routeFromHash(){if(PAGE_TOOL)return;const h=location.hash||'';const m=/^#\/([\w-]+)$/.exec(h);if(m&&TOOLS.some(t=>t.id===m[1])){if(!current||current.id!==m[1])openTool(m[1]);else cleanUrl('/'+SLUGS[m[1]]+'/')}else if(h==='#tools')goTools();else if(current&&(h===''||h==='#'))showHome()}
if(location.hash)routeFromHash();else if(/#$/.test(location.href))cleanUrl('/');
window.addEventListener('hashchange',routeFromHash);
/* '#tools' links on the SPA itself: smooth-scroll to the grid without
   letting the hash land in the address bar. (On tool pages the same link
   is a real navigation home, where the boot pass above normalizes it.) */
document.addEventListener('click',e=>{if(PAGE_TOOL)return;const a=e.target&&e.target.closest?e.target.closest('a[href="#tools"],a[href="/#tools"]'):null;if(!a)return;e.preventDefault();goTools()});
/* Per-tool pages (v4.5.0): open this page's tool at boot. */
if(PAGE_TOOL&&TOOLS.some(t=>t.id===PAGE_TOOL))openTool(PAGE_TOOL);
