/* PDFStow blog posts — ONE entry per post, newest first.
   To publish a post: add an entry at the TOP of this array, run
   `node build/generate.js`, bump sw.js cache version, publish the
   changed files (blog/, sitemap.xml, llms.txt, sw.js).
   Fields: slug, title (<=60), desc (<=155), date (YYYY-MM-DD),
   intro (direct answer, 40-60 words), sections[{h, ps[]}] plain words,
   faqs[{q,a}], related[[slug,label]] internal links.
   Copy law: plain words, US spelling, honest limits, no emojis. */
module.exports = [
{ slug:'extract-pages-from-pdf',
  title:'How to Extract Pages From a PDF Without Uploading',
  desc:'Extract only the pages you need from a PDF into a new file — free, in your browser. Tap pages or type ranges like 1, 3-5. Original stays untouched.',
  date:'2026-12-18',
  intro:'To extract pages from a PDF, open PDFStow Extract Pages, add your file, tap the pages you want in the preview (or type page numbers like 1, 3-5 in Advanced options), then select Extract pages and download the new PDF. Everything runs in your browser, so the document is never uploaded, and your original file stays unchanged.',
  sections:[
    {h:'When extracting pages is the right move',ps:[
      'A long PDF often holds one part you actually need: the signed page of a contract, one chapter of a manual, your pages from a shared report, a single statement month, or the one form page a portal asks you to upload. Sending the whole document in those cases shares more than necessary and makes a bigger file than the job needs.',
      'Extracting copies only the pages you pick into a new, smaller PDF, in their original order. The pages look exactly as they did — text, images and layout are copied as whole pages, not rebuilt or retyped. Your original file is never changed, so if you pick the wrong pages you can simply run it again.']},
    {h:'Step by step: extract the pages you need',ps:[
      '1. Open Extract Pages and add your PDF. Nothing is uploaded; the file stays on your device.',
      '2. Tap the pages you want to keep in the preview. Seeing each page before you choose is the safest way to avoid grabbing a blank sheet or missing the page with the signature.',
      '3. Prefer typing? Open Advanced options and type the pages like 1, 3-5. That example keeps page 1, then pages 3, 4 and 5 — useful when you already know the page numbers from a table of contents.',
      '4. Select Extract pages, then download the new PDF.',
      '5. Open the download and check it before you send it: right pages, right order, nothing extra. Keep your original as the master copy.']},
    {h:'Extract, split or remove — which one do you need?',ps:[
      'These three tools start from the same idea — choosing pages — but they answer different needs. Extract Pages builds one new PDF from the pages you pick: use it when a few pages belong together as one file. Split PDF makes several files at once, or one file per page: use it when a document needs breaking into parts. Remove Pages deletes the pages you pick and keeps the rest: use it when the document is right except for a few pages that should not be there.',
      'A quick test: if you can name the pages you want to send, extract. If you need every part separately, split. If you can only name the pages that must go, remove.']},
    {h:'Extracting before an upload limit',ps:[
      'Page count is the biggest driver of file size, so extracting first often solves an upload limit before compression is even needed. If a portal wants one certificate page under 100KB, extract that page on its own, then run the single page through Compress PDF with the matching target size. Fewer pages plus compression passes strict limits far more often than compression alone — and the page stays clearer, because less quality has to be traded away.']},
    {h:'What extracting does not do — honestly',ps:[
      'Extracting copies whole pages; it does not edit what is on them. Words, images and any hidden text on a chosen page travel with that page exactly as they were. So extracting is not a privacy eraser: if a page itself contains a name, number or paragraph that must not be shared, removing other pages does not hide it. For content that must truly be gone from a page, use Redact PDF, which removes the selected content rather than covering it.',
      'Scanned pages also stay scanned. Extracting a photographed page gives you the same photograph in a new file — it does not turn the picture into selectable text. If you need the words themselves, run the extracted file through OCR PDF afterwards.']},
    {h:'Why extract without uploading?',ps:[
      'The documents people extract pages from are usually private ones: contracts, bank statements, medical forms, ID documents, personal records. Most online tools ask you to upload the whole file to their servers just to hand back a few pages. Here the work happens inside your browser, with no account and nothing stored. The source code is public on GitHub, so that claim can be checked rather than merely believed.',
      'It also works on a phone: add the file, tap the pages, extract and download, with no app to install. Very large files work best on a computer, where the browser has more room to work.']},
  ],
  faqs:[
    {q:'Does extracting pages change my original PDF?',a:'No. Extracting copies the pages you pick into a new file. Your original stays exactly as it was, so you can extract again with different pages if needed.'},
    {q:'Can I type page numbers instead of tapping pages?',a:'Yes. Open Advanced options and type pages like 1, 3-5. The new PDF keeps those pages in their original order.'},
    {q:'Will the extracted pages look the same as the original?',a:'Yes. Whole pages are copied exactly — text, images and layout are unchanged. Only the grouping of pages changes.'},
    {q:'What is the difference between Extract Pages and Split PDF?',a:'Extract Pages builds one new PDF from the pages you pick. Split PDF makes several files at once, or one file per page. Use extract for a few pages together, split for breaking a document into parts.'},
    {q:'Is it free to extract pages here, and is my file uploaded?',a:'Yes, it is completely free with no account and no watermark. Your file is not uploaded — extraction runs inside your browser, on your own device.'},
  ],
  related:[['extract-pages','Extract Pages'],['split-pdf','Split PDF'],['remove-pages','Remove Pages'],['compress-pdf','Compress PDF'],['blog/compress-pdf-to-100kb','Compress a PDF to 100KB']],
},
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
