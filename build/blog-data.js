/* PDFStow blog posts — ONE entry per post, newest first.
   To publish a post: add an entry at the TOP of this array, run
   `node build/generate.js`, bump sw.js cache version, publish the
   changed files (blog/, sitemap.xml, llms.txt, sw.js).
   Fields: slug, title (<=60), desc (<=155), date (YYYY-MM-DD),
   intro (direct answer, 40-60 words), sections[{h, ps[]}] plain words,
   faqs[{q,a}], related[[slug,label]] internal links.
   Copy law: plain words, US spelling, honest limits, no emojis. */
module.exports = [
{ slug:'compress-pdf-to-100kb',
  title:'How to Compress a PDF to 100KB Without Uploading',
  desc:'Compress a PDF to under 100KB for strict upload limits — free, in your browser, no sign-up. Honest steps, readability checks, and fixes if it will not fit.',
  date:'2026-12-17',
  intro:'To compress a PDF to under 100KB, open PDFStow Compress PDF, add your file, set Target size to Under 100KB, and download the copy it makes. The work runs in your browser, so the document is never uploaded. A 100KB limit is strict: short documents usually fit, long scans often need fewer pages first.',
  sections:[
    {h:'Why 100KB is harder than it sounds',ps:[
      'Some job, exam, admission and government portals cap each upload at 100KB. That is roughly one clean scanned page, not a whole booklet. A phone photo saved as a PDF, a color scan, or a certificate with a large stamp can pass 100KB on its own. So the goal is not just smaller — it is small enough to pass and still clear enough for a person to read and accept.']},
    {h:'Step by step: use the 100KB target',ps:[
      '1. Open Compress PDF and add your file. Nothing is uploaded; the file stays on your device.',
      '2. Set Target size to Under 100KB. Leave the level as it is — when a target is chosen, the tool steps quality down on its own until the copy fits or it reaches the smallest readable result.',
      '3. Select Compress. If your file is already under 100KB, the tool says so and gives it back unchanged. That is the best outcome: no quality is lost at all.',
      '4. Download the copy and open it before you submit. Read the smallest print, check numbers and dates, and look at any photo, stamp or signature at normal zoom. If a person cannot read it easily, the portal may reject it even though the size passes.',
      '5. Keep your original file. The compressed copy is for the upload; the original is your master.']},
    {h:'If the tool says 100KB is not reachable',ps:[
      'That message is honest, not a failure to hide. PDFStow stops at a floor where pages stay readable instead of handing you a blurry file that only looks like success. When you see it, change the document, not just the settings:',
      'Send fewer pages. If the portal only needs the certificate page, use Extract Pages to pull out that page, or Remove Pages to delete blanks and cover sheets. Page count is the biggest size driver.',
      'Split a long document. If the portal accepts more than one file, Split PDF can turn one large file into smaller parts, each under the limit.',
      'Re-scan more simply. A black-and-white or grayscale scan at a moderate setting is far smaller than a full-color scan. Avoid scanning a plain form as if it were a photo.',
      'Then run the smaller document through the Under 100KB target again. Fewer, simpler pages plus compression is what usually gets a strict limit to pass.']},
    {h:'What you give up at 100KB — honestly',ps:[
      'PDFStow compresses by rebuilding each page as an image. That is why scans shrink so much. The trade-off is real: text in the compressed copy becomes part of the page picture, so it can no longer be selected or searched. At 100KB, sharpness also drops — fine print, light pencil marks and pale stamps are the first things to suffer.',
      'For a portal upload, that trade is usually acceptable if the page stays readable. For your own records, or for a document someone must search or copy text from, keep and share the original instead.']},
    {h:'Why not upload it to a compressor site?',ps:[
      'Documents with a 100KB limit are usually the private ones: ID proof, mark sheets, certificates, signed forms. Most online compressors ask you to upload those files to their servers. Here the compression happens inside your browser, with no account and no storage of your document. The source code is public on GitHub, so that claim can be checked rather than merely believed.']},
  ],
  faqs:[
    {q:'Can every PDF be compressed to 100KB?',a:'No. A short document or a simple scan often fits. A long or photo-heavy PDF may not reach 100KB while staying readable; extract the needed pages, split it, or re-scan in black and white, then compress again.'},
    {q:'What happens if my PDF is already under 100KB?',a:'The tool tells you it is already under the target and returns your file unchanged, so no quality is lost.'},
    {q:'Will text still be selectable after compression?',a:'No. The compressed copy is image-based, so its text becomes part of the page picture. Keep your original if you need selectable or searchable text.'},
    {q:'Is compressing to 100KB free here?',a:'Yes. It is free, with no account, no trial and no watermark.'},
    {q:'Is my file uploaded for compression?',a:'No. Compression runs inside your browser, on your own device. Your file never leaves it.'},
  ],
  related:[['compress-pdf','Compress PDF'],['extract-pages','Extract Pages'],['remove-pages','Remove Pages'],['split-pdf','Split PDF'],['blog/compress-pdf-to-200kb','Compress a PDF to 200KB']],
},
{ slug:'compress-pdf-to-200kb',
  title:'How to Compress a PDF to 200KB Without Uploading',
  desc:'Compress a PDF toward 200KB for upload limits — free, in your browser, no sign-up. Honest steps, and what to do if your file will not go that small.',
  date:'2026-12-16',
  intro:'To compress a PDF to around 200KB, open PDFStow Compress PDF, add your file, choose the Extreme level, and download the smaller copy — the size is shown before you download. It runs entirely in your browser, so your document is never uploaded. No tool can promise exactly 200KB for every file; this guide shows how to get as close as possible.',
  sections:[
    {h:'Why portals ask for 200KB',ps:[
      'Job applications, university admissions, visa forms and government portals often cap uploads at 200KB — sometimes 100KB or even 50KB. A scanned document or a PDF full of photos can be ten times that. The limit is not about quality; it is about their storage and slow connections. Your job is to make the file small enough to pass while keeping it readable.']},
    {h:'Step by step: compress toward 200KB',ps:[
      '1. Open Compress PDF and add your file. Nothing is uploaded — the work happens in your browser.',
      '2. Choose Extreme. It makes the smallest file the tool can produce, which is what strict limits need.',
      '3. Select Compress and check the new size shown before you download. If it is at or under 200KB, download it and upload it to the portal.',
      '4. Open the downloaded copy and read a page. If the text is clear at normal zoom, you are done. Keep your original file as your master copy.']},
    {h:'If the file is still over 200KB',ps:[
      'Some files cannot reach 200KB by compression alone — a long scan packed with photos is the usual case. Work through these in order:',
      'Split the document. If the portal accepts several files, or only needs certain pages, use Split PDF or Extract Pages to send fewer pages. Fewer pages is the fastest way to a smaller file.',
      'Re-scan at a lower resolution. A scan made at very high resolution carries far more data than a form needs. Re-scanning in black and white, at a moderate setting, often lands under 200KB before any compression.',
      'Remove pages you do not need. Blank pages and cover sheets add size. Remove Pages deletes them in seconds.',
      'Then compress again with Extreme and check the size.']},
    {h:'What compression does to your document — honestly',ps:[
      'PDFStow compresses by rebuilding each page as a high-quality image. That is why scans and photo-heavy PDFs shrink the most. The trade-off: the text in the compressed copy becomes part of the page picture, so it can no longer be selected or searched. For an upload to a portal, that is fine. For your own records, keep the original — its text stays selectable and editable.',
      'A small, text-only PDF may not shrink much, because it is already lean. The tool shows you the result before you download, and if the file cannot get smaller it says so plainly and offers your original back.']},
    {h:'Why compress without uploading?',ps:[
      'The documents with 200KB limits are usually the private ones: ID cards, certificates, bank statements, signed forms. Most online compressors upload those to their servers. Here, the file never leaves your device — no account, no storage, nothing to leak. The source code is public on GitHub, so that claim can be checked, not just believed.']},
  ],
  faqs:[
    {q:'Can every PDF be compressed to 200KB?',a:'No — and any tool promising that for every file is not being honest. Short documents and normal scans usually get there with the Extreme level. Long, photo-heavy scans may need splitting, fewer pages, or a lower-resolution re-scan first.'},
    {q:'Is it free to compress a PDF to 200KB here?',a:'Yes. Compressing is completely free, with no account, no trial and no watermark.'},
    {q:'Is my file uploaded for compression?',a:'No. Compression runs inside your browser, on your own device. Your file never leaves it.'},
    {q:'Which level should I choose for a 200KB limit?',a:'Extreme — it makes the smallest file. Check the size shown before downloading; if it is still over the limit, split the document or remove unneeded pages, then compress again.'},
    {q:'Will the compressed PDF still be readable?',a:'For most documents, yes — check one page at normal zoom before you submit. Extreme trades some sharpness for size, so small print in a dense scan is the first thing to check.'},
  ],
  related:[['compress-pdf','Compress PDF'],['split-pdf','Split PDF'],['extract-pages','Extract Pages'],['remove-pages','Remove Pages'],['scan-pdf','Scan to PDF']],
},
];
