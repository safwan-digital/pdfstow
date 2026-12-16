/* PDFStow blog posts — ONE entry per post, newest first.
   To publish a post: add an entry at the TOP of this array, run
   `node build/generate.js`, bump sw.js cache version, publish the
   changed files (blog/, sitemap.xml, llms.txt, sw.js).
   Fields: slug, title (<=60), desc (<=155), date (YYYY-MM-DD),
   intro (direct answer, 40-60 words), sections[{h, ps[]}] plain words,
   faqs[{q,a}], related[[slug,label]] internal links.
   Copy law: plain words, US spelling, honest limits, no emojis. */
module.exports = [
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
