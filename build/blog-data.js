/* PDFStow blog posts — ONE entry per post, newest first.
   To publish a post: add an entry at the TOP of this array, run
   `node build/generate.js`, bump sw.js cache version, publish the
   changed files (blog/, sitemap.xml, llms.txt, sw.js).
   Fields: slug, title (<=60), desc (<=155), date (YYYY-MM-DD),
   intro (direct answer, 40-60 words), sections[{h, ps[]}] plain words,
   faqs[{q,a}], related[[slug,label]] internal links.
   Copy law: plain words, US spelling, honest limits, no emojis. */
module.exports = [
{ slug:'add-watermark-to-pdf',
  title:'How to Add a Watermark to a PDF Without Uploading',
  desc:'Stamp DRAFT, CONFIDENTIAL or your name across every PDF page free in your browser, with no upload. Choose the position, strength and size, then download.',
  date:'2027-01-02',
  intro:'To add a watermark to a PDF without uploading it, open PDFStow Watermark PDF, add your file, type a word like DRAFT or CONFIDENTIAL, tap a square to choose where it sits, set the strength, then select Add watermark and download. The stamping runs in your browser, so the document never leaves your device.',
  sections:[
    {h:'Why watermark a PDF before you share it',ps:[
      'A watermark tells the reader how to treat a document before they read a single line. DRAFT says the numbers may still change. CONFIDENTIAL says the file should not travel further. SAMPLE, DO NOT COPY, or your own name or company name says whose work this is. Put that word on every page and the message cannot be separated from the document, even if one page is printed or shared on its own.',
      'This matters most for files that leave your hands: a proposal, a price list that is not final, study notes, or a portfolio. A note in the email can be lost when the file is forwarded. A watermark in the pages travels with it.']},
    {h:'Step by step: add a watermark to a PDF',ps:[
      '1. Open Watermark PDF and add your file. It opens on your device; nothing is uploaded and no account is needed. You can add more than one PDF and stamp them with the same watermark in one run.',
      '2. Type your watermark text, for example CONFIDENTIAL. Short words work best, because they stay readable at a large size without covering the page.',
      '3. Tap a square in the position grid to choose where the watermark sits. The sentence under the grid confirms the spot, for example the center of every page. In the center the word is angled across the page, the classic draft look. In a corner it stays out of the way of the text.',
      '4. Set the strength and font size. Clear is the recommended strength for most documents: easy to see, still easy to read through. Faint suits a name or brand mark. Strong suits a warning that must not be missed.',
      '5. Select Add watermark, check the preview of page 1, then download the stamped copy. Open a middle page too before you send it, especially if some pages are dense tables or small print.']},
    {h:'Choosing the word, position and strength',ps:[
      'Match the word to the job. DRAFT stops old figures being quoted as final. CONFIDENTIAL suits named readers only. Your name or company name keeps credit attached to shared work. Avoid long sentences; a watermark is a label, not a paragraph.',
      'The angled center stamp is the clearest signal and hardest to crop out. A corner stamp is gentler for documents read closely. Test readability: notice it at a glance, then forget it while reading. If small print fights the stamp, lower the strength or move it to a corner.']},
    {h:'Watermark last, after the document is finished',ps:[
      'Watermark near the end. Merge, organize, remove blank sheets and add page numbers first, then stamp the finished document, so your final check shows exactly what the reader receives.',
      'Keep the clean original. The watermark becomes part of each page, so treat the stamped copy as the sharing copy and the original as your master. When the draft becomes final, share a fresh copy from the master instead of trying to clean the stamped one. If the document also needs a password, add it with Protect PDF after watermarking, so the shared copy is both labeled and locked.']},
    {h:'The honest limits of a watermark',ps:[
      'A watermark is a clear label, not a lock and not a hiding place. Every word under it is still there and still readable, which is the point. It does not stop copying, printing or forwarding, and a determined person with the right software can rebuild a page without it. What it does well is remove doubt: nobody can honestly say they did not know the document was a draft, confidential, or yours.',
      'If a detail must truly be gone before sharing, a watermark is the wrong tool. Use Redact PDF, which removes the content itself; drawing a box over words in an editor only covers them, and the words can still be inside the file. This tool also stamps text only, not a logo image, so type your brand or company name instead. And if the file should only open for the right person, that is a password job, not a watermark job.']},
  ],
  faqs:[
    {q:'How do I add a watermark to a PDF for free?',a:'Open Watermark PDF, add your file, type the watermark text, tap a square to choose its position, set the strength, and select Add watermark. The stamped copy downloads free, with no account and no extra watermark added by the tool.'},
    {q:'Is my PDF uploaded to add a watermark?',a:'No. The stamping runs inside your browser on your own device. The document never leaves it, which matters for drafts, proposals and confidential files.'},
    {q:'What words can I use as a watermark?',a:'Any word or short phrase. DRAFT and CONFIDENTIAL are the most common, followed by a name or company name, SAMPLE and DO NOT COPY. Short text stays readable at a large size.'},
    {q:'Can someone remove the watermark?',a:'It is stamped into each page as part of its content, not a separate layer a reader can simply delete. It is still a label rather than a lock, so keep your clean original and use a password if the file must only open for the right person.'},
    {q:'Can I use my logo as the watermark?',a:'This tool stamps text. Type your brand or company name and it renders in a bold, clean style across every page.'},
    {q:'Does a watermark hide or protect the text under it?',a:'No. The text stays readable by design. To truly remove a detail use Redact PDF, which removes the content itself; an editor box only covers words. To control who can open the file, use Protect PDF.'},
  ],
  related:[['watermark-pdf','Watermark PDF'],['page-numbers','Add Page Numbers'],['protect-pdf','Protect PDF'],['redact-pdf','Redact PDF'],['blog/add-page-numbers-to-pdf','Add page numbers guide']]},
{ slug:'add-page-numbers-to-pdf',
  title:'How to Add Page Numbers to a PDF Without Uploading',
  desc:'Stamp page numbers on every PDF page free in your browser, with no upload. Pick the corner and style, set the starting number, and download the file.',
  date:'2027-01-01',
  intro:'To add page numbers to a PDF without uploading it, open PDFStow Add Page Numbers, add your file, tap a square to choose where the numbers sit, pick the style, then select Add Page Numbers and download the numbered copy. The stamping runs in your browser, so the document never leaves your device.',
  sections:[
    {h:'Why page numbers still matter',ps:[
      'A PDF without page numbers is hard to talk about. A teacher cannot say "see page 12", a client cannot point to the clause on page 7, and printed pages that slip out of order cannot be put back with confidence. Scanned documents, merged files and reports exported from other apps often arrive with no numbers at all, or with numbers that stop halfway through.',
      'Stamping numbers onto the pages themselves fixes this for every reader. Unlike the page count your PDF viewer shows, stamped numbers print, travel with the file, and stay correct when someone shares a single page. The job takes under a minute, and your original file is never changed.']},
    {h:'Step by step: add page numbers to a PDF',ps:[
      '1. Open Add Page Numbers and add your PDF. It opens on your device; nothing is uploaded and no account is needed.',
      '2. Tap a square in the position grid to choose where numbers go. There are nine positions, from top-left to bottom-right. The sentence under the grid tells you exactly where the first number will land, so read it before you continue.',
      '3. Pick the number style: just the number (1, 2, 3), "Page 1" style, or "1 / 14" with the total page count. The total style helps readers know nothing is missing.',
      '4. Set the starting number if the file continues another document. A second volume can start at 51 instead of 1, so the two files read as one set.',
      '5. Select Add Page Numbers, then download the numbered copy and open it. Check the first page, a middle page and the last page before you send it anywhere.']},
    {h:'Choosing position and style',ps:[
      'Bottom-center is the classic choice for reports and assignments, because it sits clear of headings and footers. Bottom-right suits documents that will be printed and bound on the left. Top corners work when the bottom of each page already carries a footer, a signature line or a stamp.',
      'For style, match the document. A short handout needs only the plain number. A long report reads better as "Page 1", which cannot be confused with a figure or a date. Use "1 / 14" when completeness matters, such as a contract, an application or exam material, because the reader can see at once that every page is present. Whatever you pick, keep one style through the whole file; mixed numbering looks careless.']},
    {h:'Numbering after merging or organizing',ps:[
      'Page numbers belong near the end of your workflow. If you still need to merge files, reorder pages with Organize PDF, or remove blank scanned pages, do that first and stamp numbers last. Numbering first and then rearranging leaves pages wearing numbers that no longer match their place, which is worse than no numbers at all.',
      'The same order applies to covers. This tool stamps every page, including the first, so it cannot skip a cover page. If a cover must stay clean, a practical workaround is to keep the cover as a separate file, number the main document starting at 1, and merge the cover in front afterwards. The cover then has no number and the content starts at page 1, as most readers expect.']},
    {h:'The honest limits of page numbering',ps:[
      'Stamped numbers are drawn onto each page as part of its content. They do not update themselves: if you later remove or add pages, the numbers after that point will be wrong, and you should stamp a fresh copy from the unnumbered original. Keep that original somewhere safe for exactly this reason.',
      'Numbering also hides nothing and protects nothing. Every word on every page is still there, now easier to find. If a detail must truly be gone before sharing, use Redact PDF, which removes the content itself; drawing a box over words in an editor only covers them. And if the file should only open for the right person, add a password with Protect PDF after numbering, so the final shared copy is both numbered and locked.']},
  ],
  faqs:[
    {q:'How do I add page numbers to a PDF for free?',a:'Open Add Page Numbers, add your file, tap a square to choose the position, pick the style, and select Add Page Numbers. The numbered copy downloads free, with no account and no watermark.'},
    {q:'Is my PDF uploaded to add page numbers?',a:'No. The stamping runs inside your browser on your own device. The document never leaves it, which matters for contracts, reports, assignments and personal records.'},
    {q:'Can I start numbering from a number other than 1?',a:'Yes. Set the starting number to any value, which is useful when this file continues another document or volume.'},
    {q:'Can I skip the first page, like a cover?',a:'Not in this tool; numbers are stamped on every page. As a workaround, number the main document first, then merge an unnumbered cover in front of it.'},
    {q:'Which page number styles are there?',a:'Three: the plain number (1, 2, 3), "Page 1" style, and "1 / 14" showing the total, which helps readers confirm no page is missing.'},
    {q:'Do the numbers update if I change the pages later?',a:'No. Numbers are stamped onto the pages, so adding or removing pages afterwards makes later numbers wrong. Stamp a fresh copy from your unnumbered original instead.'},
  ],
  related:[['page-numbers','Add Page Numbers'],['organize-pdf','Organize PDF'],['merge-pdf','Merge PDF'],['watermark-pdf','Watermark PDF'],['blog/merge-pdf-files-without-uploading','Merge PDF files guide']]},
{ slug:'rotate-pdf-pages-without-uploading',
  title:'How to Rotate PDF Pages Without Uploading Them',
  desc:'Fix sideways or upside-down PDF pages free in your browser, with no upload. Rotate one page or every page, save it for good, and download the fixed file.',
  date:'2026-12-31',
  intro:'To rotate PDF pages without uploading them, open PDFStow Rotate PDF, add your file, tap the rotate button on each sideways page thumbnail until it stands upright, then select Save rotated PDF and download the fixed copy. The rotation is saved into the file itself, and the work runs in your browser, so the document never leaves your device.',
  sections:[
    {h:'Why PDF pages end up sideways',ps:[
      'A sideways page usually starts at a scanner or a phone camera. The sheet went through the feeder the wrong way, the photo was taken in landscape, or a wide table or drawing was meant to be read turned. The words are all there, just facing the wrong way, so every reader must tilt their head or phone.',
      'Turning the page in your PDF viewer does not fix the file. That setting lasts only on your screen; the next person still gets a sideways page. A real fix saves the new direction into the PDF itself, so it opens the right way up in every app, for every reader, and prints correctly too.']},
    {h:'Step by step: rotate PDF pages',ps:[
      '1. Open Rotate PDF and add your file. The pages appear as thumbnails on your device; nothing is uploaded and no account is needed.',
      '2. Find the pages that are wrong. Tap the rotate button on a page thumbnail to turn just that page 90 degrees. Tap again for another quarter turn: two taps fix an upside-down page, and four taps bring a page back to where it started.',
      '3. Check each thumbnail before saving. The preview shows the new direction, so you can confirm the top of the page is really at the top and no page was turned too far.',
      '4. Select Save rotated PDF. Pages you did not touch keep their original position, so a mixed document where only the scanned pages are sideways comes out correct throughout.',
      '5. Download the fixed copy, whose name ends in -rotated.pdf, and open it before sending it anywhere. Your original file is unchanged, so if one page is still wrong, run the tool again and turn only that page.']},
    {h:'One page, some pages, or every page?',ps:[
      'Most documents need the thumbnail method: a few pages are wrong and the rest are fine. Turning only those pages keeps everything else exactly as it was, including wide landscape pages that are meant to be read sideways, such as a large table, a chart or a drawing. Turning those upright makes them harder to read.',
      'When a whole scan came out turned the same way, rotating every page at once saves tapping each thumbnail. Under Advanced options you can set the angle for rotate-all, 90, 180 or 270 degrees, and name the pages it should apply to, or leave that blank for all pages. A simple test: if you can name the wrong pages, tap their thumbnails; if nearly every page is wrong the same way, rotate all.']},
    {h:'After rotating: reading, printing and editing',ps:[
      'A saved rotation helps everywhere the file goes next. It reads upright on a phone without turning the screen, prints on the right edge of the paper, and joins cleanly with other files when you merge PDFs, because every page faces the same way. If the pages are also in the wrong order after a scan, Organize PDF drags them into place, and Remove Pages takes out blank sheets the scanner added.',
      'Rotating also matters before you edit. Some editing and text-placement tools pause on rotated pages, because stamping new words onto a turned page can land them in the wrong place. Straightening the page first, then editing the upright copy, avoids that whole class of mistake. The same goes for signing: place the signature after the page stands upright, so it sits where you expect.']},
    {h:'The honest limits of rotating',ps:[
      'Rotating changes which way a page faces. It does not straighten a crooked scan: if the words themselves run at a slight angle because the sheet fed through unevenly, a quarter turn will not level them, and a fresh scan usually helps more than any setting. It also does not shrink the file, remove pages or change any words.',
      'It also hides nothing. A rotated page still contains every word it had, now easier to read. If a detail must truly be gone before you share the file, use Redact PDF, which removes the content itself; drawing a box over words in an editor only covers them, and the words can still be inside the file. For a private document, the safe order is: rotate the pages upright, redact what must go, then send the cleaned copy.']},
  ],
  faqs:[
    {q:'How do I rotate a PDF page for free?',a:'Open Rotate PDF, add your file, tap the rotate button on the page thumbnail until it stands upright, and select Save rotated PDF. The fixed copy downloads free, with no account and no watermark.'},
    {q:'Is my PDF uploaded to rotate the pages?',a:'No. The work runs inside your browser on your own device. The document never leaves it, which matters for contracts, statements, forms and personal records.'},
    {q:'Does the rotation stay saved in the file?',a:'Yes. The new direction is saved into the PDF itself, so pages open the right way up in every app and print correctly, unlike a viewer setting that lasts only on your screen.'},
    {q:'Can I rotate just one page?',a:'Yes. Each thumbnail has its own rotate button, and pages you do not touch keep their position. That suits mixed documents where only the scanned pages are sideways.'},
    {q:'How do I fix an upside-down page?',a:'Tap its rotate button twice. Each tap turns the page 90 degrees, so two taps make a half turn and the page stands upright.'},
    {q:'Does rotating straighten a crooked scan or hide details?',a:'No. Rotating turns whole pages in quarter turns; it does not level slightly angled words, and it hides nothing. Use Redact PDF to truly remove a detail; the editor only covers words.'},
  ],
  related:[['rotate-pdf','Rotate PDF'],['organize-pdf','Organize PDF'],['remove-pages','Remove Pages'],['redact-pdf','Redact PDF'],['blog/remove-pages-from-pdf','Remove pages from a PDF guide']]},
{ slug:'remove-pages-from-pdf',
  title:'How to Remove Pages From a PDF Without Uploading',
  desc:'Delete blank or unwanted pages from a PDF free in your browser, with no upload. Tap the pages or type their numbers, then download the trimmed file.',
  date:'2026-12-30',
  intro:'To remove pages from a PDF without uploading it, open PDFStow Remove Pages, add your file, tap the page thumbnails you want to delete, then select Remove pages and download the trimmed copy. The work runs in your browser, so the document never leaves your device and your original stays unchanged.',
  sections:[
    {h:'The pages people usually need gone',ps:[
      'Most PDFs arrive with pages that should not travel with the rest: a blank page from a scan, an old cover sheet, an appendix nobody asked for, a duplicate page, or the one page with details that should not be shared. Sending the whole file anyway is how private pages end up in the wrong inbox.',
      'Removing those pages is cleaner than explaining them away. The pages that stay keep their original order and quality, because nothing is re-scanned or shrunk. You get a new, trimmed file, and the original on your device is never changed, so a wrong pick costs you nothing but one more run.']},
    {h:'Step by step: remove pages from a PDF',ps:[
      '1. Open Remove Pages and add your PDF. It opens as page thumbnails on your device; nothing is uploaded and no account is needed.',
      '2. Tap the pages you want to delete. Marked pages are shown in the preview before anything happens, so check your picks while you can still change them. On a long document, work through the thumbnails slowly — page numbers in a preview are easy to miscount.',
      '3. Prefer typing? Open Advanced options and enter the page numbers instead of tapping. This suits a long file where you already know, for example, that pages 2 and 7 are blank.',
      '4. Select Remove pages. At least one page must stay, so a file can never be emptied by mistake.',
      '5. Download the trimmed PDF and open it before you send it anywhere. Page through it once, confirm the unwanted pages are gone, and confirm the first and last pages are the ones you expect.']},
    {h:'Removing blank pages from a scan',ps:[
      'Scanners love adding blank pages: the back of a sheet, a separator, a page that fed through twice. A blank page looks harmless, but it makes a document look careless and can confuse anyone printing or filing it.',
      'Tap each blank thumbnail and remove them in one run. The pages that remain keep their original quality, because removing pages does not re-scan, recompress or shrink them. If the scan is also sideways or upside down, Rotate PDF fixes the direction first, and the trimmed, straightened copy is the one to send.']},
    {h:'Remove, extract, split or organize?',ps:[
      'Four tools choose pages, and they keep different things. Remove Pages keeps the whole document minus the pages you mark — right when the document is correct except for a few pages. Extract Pages keeps only the pages you pick, as one new file — right when you need a few pages out of a long report.',
      'Split PDF breaks a document into several files, or one file per page. Organize PDF drags pages into a new order and can also take pages out or add a blank page while you reorder. A simple test: if you are naming the pages to delete, remove; if you are naming the pages to keep, extract.']},
    {h:'The honest limits of removing pages',ps:[
      'Removing a page takes that page out of the new file. It does not hide anything on the pages that stay. If a kept page contains a name, number or paragraph that must truly be gone, use Redact PDF, which removes the content itself. Drawing a black box over words in an editor only covers them, and the words can still be inside the file.',
      'Hidden details can also survive trimming. A title, author name or other file information may still be in the trimmed copy, so check it with the Metadata Editor before sharing if that matters. And if the file is password-locked so it will not open, you will need the password first — Unlock PDF can remove a lock from a file you own when you enter its current password.',
      'Finally, removing pages usually makes the file a little smaller, simply because there are fewer pages. If it is still too big for an email or an upload limit, run the trimmed copy through Compress PDF next, where you can aim at a target size such as under 200KB. Trim first, compress second, and the smaller file contains only the pages you meant to send.']},
  ],
  faqs:[
    {q:'How do I delete pages from a PDF for free?',a:'Open Remove Pages, add your PDF, tap the pages you want to delete, and select Remove pages. The trimmed copy downloads free, with no account and no watermark.'},
    {q:'Is my PDF uploaded to remove pages?',a:'No. The work runs inside your browser on your own device. The document never leaves it, which matters for contracts, statements, forms and personal records.'},
    {q:'Does removing pages change my original file?',a:'No. You download a new PDF without the removed pages. The original stays exactly as it was, so you can run the tool again if you marked the wrong page.'},
    {q:'Can I type page numbers instead of tapping?',a:'Yes. Enter the page numbers under Advanced options. Typing suits long documents where you already know which pages are blank or unwanted.'},
    {q:'Can I remove every page?',a:'No. At least one page must stay, so a file can never be emptied by mistake. To keep only a few pages, use Extract Pages instead.'},
    {q:'Does removing a page hide private details on other pages?',a:'No. It takes whole pages out of the new file, but details on the pages that stay are still there. Use Redact PDF to truly remove a detail; the editor only covers words.'},
  ],
  related:[['remove-pages','Remove Pages'],['extract-pages','Extract Pages'],['organize-pdf','Organize PDF'],['redact-pdf','Redact PDF'],['blog/extract-pages-from-pdf','Extract pages from a PDF guide']]},
{ slug:'password-protect-pdf-without-uploading',
  title:'How to Password-Protect a PDF Without Uploading It',
  desc:'Lock a PDF with a password free in your browser, with no upload. Choose a strong password, encrypt the file on your device, and share the password safely.',
  date:'2026-12-29',
  intro:'To password-protect a PDF without uploading it, open PDFStow Protect PDF, add your file, type a password of at least 8 characters, confirm it, then select Protect PDF and download the encrypted copy. Encryption runs in your browser, so the document never leaves your device.',
  sections:[
    {h:'When a password is the right protection',ps:[
      'A password fits the moment a private document has to travel: a payslip, a bank statement, a signed agreement, an ID copy, or a report sent by email or chat. Anyone who gets the file still needs the password to open it, so a forwarded message or a wrong attachment does not hand over the contents at once.',
      'It is not a cure for everything inside the file. A password controls who can open the document; it does not remove a name, number or address from the pages. If a detail must be gone even for the person who opens it, redact it first, then protect the cleaned copy.']},
    {h:'Step by step: protect a PDF with a password',ps:[
      '1. Open Protect PDF and add your file. You can add more than one PDF if they all need the same password. The files are read on your device; nothing is uploaded and no account is needed.',
      '2. Type your password in the Password field. It must be at least 8 characters, and the checklist under the field shows what makes it stronger: length, a number, an uppercase letter and a lowercase letter.',
      '3. Type the same password in Confirm password. The page tells you plainly when the two entries match, so a typing mistake is caught before the file is locked.',
      '4. Select Protect PDF and wait for the encryption to finish. Your original file is not changed; a new copy is made.',
      '5. Download the protected copy, whose name ends in -protected.pdf. Open it once yourself and enter the password, to prove the lock works before you send it to anyone.']},
    {h:'Choosing a password that holds up',ps:[
      'Length beats cleverness. A short password with symbols is easier to guess than a longer phrase made of ordinary words with a number in it. Avoid names, birthdays, phone numbers and anything printed inside the document itself, because those are the first guesses anyone makes.',
      'Use a password you do not use elsewhere, and do not reuse the same one for every document you send. If one recipient shares theirs, only that document is exposed. Keep the password in a safe place of your own, because there is no recovery: PDFStow keeps no copy and no back door, and a forgotten password means the file cannot be opened.']},
    {h:'Sharing the password safely',ps:[
      'Never send the password in the same message as the file. If that one message is forwarded or the mailbox is opened by someone else, the lock adds nothing. Send the file by email and the password by a different route, such as a phone call or a separate chat, and tell the recipient which document it belongs to.',
      'Also check the filename before sending. Encryption hides the pages, not the name of the file, so a name like a person and a medical test still tells a story. Rename the copy to something plain if the name itself is private.']},
    {h:'The honest limits of password protection',ps:[
      'Protection is real encryption with the password you set, and the protected copy also restricts modifying, copying and annotating. But once a trusted person opens the file, they can read every page, take screenshots and print it. A password controls access; it cannot control what a reader does afterward.',
      'Protecting also hides nothing that was already in the document. Words covered with a drawn box in an editor are still inside the file, because the editor covers rather than erases. Redact PDF truly removes the text, so the safe order for a sensitive document is: redact what must go, clear hidden details with the Metadata Editor if needed, then protect the final copy with a password.',
      'If you later need the lock off your own file, Unlock PDF can remove it when you enter the current password. Without that password there is no honest way in, and PDFStow does not try to crack passwords. That is the trade that makes the protection worth having.']},
  ],
  faqs:[
    {q:'How do I add a password to a PDF for free?',a:'Open Protect PDF, add your file, type a password of at least 8 characters, confirm it, and select Protect PDF. The encrypted copy downloads free, with no account and no watermark.'},
    {q:'Is my document uploaded to add the password?',a:'No. Encryption happens inside your browser on your own device. The file never leaves it, which matters for payslips, statements, IDs and contracts.'},
    {q:'What if I forget the password?',a:'The file cannot be opened. There is no recovery and no back door, so keep the password somewhere safe and test the protected copy before sending it.'},
    {q:'Can I protect several PDFs with one password?',a:'Yes. Add more than one file and they are each encrypted with the same password. Use a different password for different recipients where you can.'},
    {q:'Does a password hide sensitive details inside the PDF?',a:'No. It controls who can open the file, but every detail is still there for whoever opens it. Use Redact PDF to truly remove a detail first; the editor only covers words.'},
    {q:'How should I send the password to the recipient?',a:'By a different route from the file, such as a phone call or a separate chat. Sending both in one message means anyone who gets that message has everything.'},
  ],
  related:[['protect-pdf','Protect PDF'],['redact-pdf','Redact PDF'],['pdf-metadata','PDF Metadata Editor'],['unlock-pdf','Unlock PDF'],['blog/redact-pdf-properly','Redact a PDF properly guide']]},
{ slug:'ocr-scanned-pdf-to-text',
  title:'How to OCR a Scanned PDF to Text Without Uploading',
  desc:'Turn a scanned PDF into searchable text free in your browser, with no upload. Pick the language, test a few pages first, and get searchable PDF plus text.',
  date:'2026-12-28',
  intro:'To OCR a scanned PDF to text without uploading it, open PDFStow OCR PDF, add your scan, pick the document language, set how many pages to read, then select OCR and download the searchable PDF and the plain-text file. Recognition runs in your browser, so the scan never leaves your device.',
  sections:[
    {h:'Why a scanned PDF has no text to copy',ps:[
      'A scanned page is a photograph inside a PDF. You can read it, but your computer cannot: searching finds nothing, copying gives you nothing, and a screen reader has no words to speak. That is why tools that pull text out of a normal PDF return an empty file, or a plain message that the pages look scanned.',
      'OCR, short for optical character recognition, reads the printed words in that photograph and turns them back into real text. Once that is done, the document can be searched, copied, quoted and converted like any other file.']},
    {h:'Step by step: OCR a scanned PDF',ps:[
      '1. Open OCR PDF and add your scanned PDF. It is read on your device; nothing is uploaded and no account is needed.',
      '2. Pick the document language. Seventeen are supported, including English, Arabic, Urdu, Hindi, Malayalam, Tamil, Bengali, Chinese, Japanese, Korean, Russian, Hebrew, Thai, Spanish, French, German and Turkish. The first use of a language downloads its data once, about 1 to 20 MB depending on the language, then keeps it cached on your device.',
      '3. Set Max pages to OCR. Five pages is a good first test, and it is the default. If those pages come out clean, run the document again with a higher number to read the rest.',
      '4. Select OCR and wait for the page-by-page progress. A long or very large scan takes longer, and a computer handles it better than a phone.',
      '5. Download both results: a searchable PDF you can search and copy from, and a plain-text file with the recognized words, ready to paste into an email or document. Open the text file and check names, numbers and dates before you rely on them.']},
    {h:'How to get a cleaner result',ps:[
      'Scan quality decides most of the result. Clear, straight, printed pages read best. Blurry photos, skewed pages, shadows across the words and very small print all lower accuracy, and handwriting is not recognized at all. If a page reads badly, a fresh scan in good light, flat over the page, usually fixes more than any setting.',
      'Pick the right language before you start. Reading an Arabic or Hindi document with the English setting gives poor text, not because the scan is bad but because the tool is looking for the wrong letters. Mixed-language documents are best read in the language most of the page uses, then checked by eye.']},
    {h:'The honest limits of OCR',ps:[
      'OCR is best effort, not a perfect copy. Similar letters and digits can be mixed up, tables and columns lose their layout in the text file, and stamps, logos and signatures are not turned into words. Treat the result as a draft you check, especially for amounts, account numbers, dates and names.',
      'The searchable PDF is built from the recognized text, so it will not look exactly like the original scan. Keep the original scan as your record copy, and use the OCR results for searching, copying and quoting. OCR also hides nothing: every word it finds becomes easier to search and share, so if a detail must be gone before sending, use Redact PDF on the scan first, which truly removes text; the editor only covers words, and a covered detail can still be inside the file.']},
    {h:'What to do with the text afterward',ps:[
      'Once the words are back, the other tools open up. PDF to Text pulls text from PDFs that already have it, PDF to Word turns recognized text into an editable document, and Summarize PDF picks out the key sentences of a long report. If the scan is too big to send, Compress PDF can shrink it after OCR, so you keep the searchable copy and send the smaller one.']},
  ],
  faqs:[
    {q:'How do I turn a scanned PDF into text for free?',a:'Open OCR PDF, add your scan, pick the document language, set how many pages to read, and select OCR. You get a searchable PDF and a plain-text file, free, with no account and no watermark.'},
    {q:'Is my scanned document uploaded?',a:'No. OCR runs inside your browser on your own device. The scan never leaves it, which matters for IDs, letters, medical forms and contracts. Only the language data is downloaded once and cached.'},
    {q:'Which languages does OCR support?',a:'17 languages: English, Arabic, Urdu, Hindi, Malayalam, Tamil, Bengali, Chinese, Japanese, Korean, Russian, Hebrew, Thai, Spanish, French, German and Turkish. Pick the document language before running.'},
    {q:'Why did OCR find little or no text?',a:'The pages may be blank, very blurry, handwritten, or set to the wrong language. OCR reads printed text, so try a clearer, straighter scan and check the language setting.'},
    {q:'Can OCR read handwriting?',a:'No. It reads printed text. Handwritten notes, signatures and stamps are not turned into words, so check the result by eye where they matter.'},
    {q:'Why read only 5 pages first?',a:'Five pages is a quick quality test. If the text comes out clean, raise Max pages to OCR and run the full document; if it does not, fix the scan or language first instead of waiting on every page.'},
  ],
  related:[['ocr-pdf','OCR PDF'],['pdf-to-text','PDF to Text'],['pdf-to-word','PDF to Word'],['compress-pdf','Compress PDF'],['blog/convert-pdf-to-word','Convert a PDF to Word guide']]},
{ slug:'sign-pdf-without-uploading',
  title:'How to Sign a PDF Without Uploading It',
  desc:'Sign a PDF free in your browser with no upload: draw, type or upload your signature, place it on any page, and add the date. Honest legal limits included.',
  date:'2026-12-27',
  intro:'To sign a PDF without uploading it, open PDFStow Sign PDF, add your document, draw, type or upload your signature, drag it onto the right spot on any page, then select Place signature & download. Signing runs inside your browser, so the contract never leaves your device and no account is needed.',
  sections:[
    {h:'Why sign in the browser instead of uploading?',ps:[
      'The PDFs people sign are rarely public. They are job offers, rental agreements, school forms, bank paperwork, consent forms and identity documents. Most online signing tools ask for that file to be uploaded to their servers before you can place a single mark on it, and some keep a copy in an account you never wanted.',
      'A browser tool works the other way round: the tool comes to your device and the document stays there. Nothing is sent, stored or shared. That matters most for the exact files signing is used on, and it also means signing works the same on a phone, a tablet and a computer, with nothing to install.']},
    {h:'Step by step: sign a PDF',ps:[
      '1. Open Sign PDF and add your document. It opens as a page preview on your device; nothing is uploaded.',
      '2. Create your signature. Draw it with a finger, mouse or stylus, type your name in a signature style, or upload a picture of your real signature.',
      '3. Page through the preview to the page that needs signing — the last page of a contract, or a specific form page — and drag the signature onto the signature line. The signature image has a transparent background, so no white box lands on the document.',
      '4. Tick the date option if the form asks for the date next to your name; today\\u2019s date is added beside the signature in one step.',
      '5. Select Place signature & download, then open the saved copy before you send it. Check the signature sits on the right line, on the right page, and that nothing else on the page moved.']},
    {h:'Draw, type or upload: which signature is best?',ps:[
      'Drawing is the closest match to signing paper, and it looks best on a touchscreen. On a mouse it can look shaky; that is normal, and a slightly rough signature is still your signature.',
      'Typing gives a clean, readable name in a signature style. It suits forms where the receiver mainly needs to read who signed, such as school, office and delivery paperwork.',
      'Uploading a photo or scan of your real signature gives the most consistent result across documents. Use a clear image on a plain background, and keep that image file private — anyone who has it could place it on a document, which is one more reason signing should happen on your own device rather than on a server that stores it.']},
    {h:'The honest limit: a signature image is not a certified digital signature',ps:[
      'This tool stamps your signature image onto the document. That is accepted for many everyday uses, and it is how a large share of signed PDFs in inboxes actually work. But it is not the same as a certified digital signature with identity checks, a tamper-evident seal and an audit trail of who signed and when.',
      'For regulated, high-value or disputed contracts — property, large loans, court or government filings with strict rules — check what the receiver and the rules that apply to you actually require before signing this way. If they require a certified service, use one. For everyday agreements, forms and letters, a clear signature and date, sent from your own email, is usually what is being asked for.',
      'One more honest point: signing does not lock the document. Someone with the file could still edit other parts of it afterward. If that matters, protect the signed copy with a password before sending, and share the password through a different channel than the file itself.']},
    {h:'Before and after you sign',ps:[
      'Read the document first, all of it, including the pages after the signature line. Signing is agreement, and the time to find a wrong name, date or amount is before your name is on it. If a field is wrong, the PDF Editor can retype a value field by field; remember its edits cover the old words rather than erasing them, so sensitive details that must be gone for good belong in Redact PDF, which truly removes text.',
      'If the PDF is locked with a password that stops it opening, unlock a file you own first, then sign the unlocked copy. If you also need to fill blanks — a name, an address, a checkbox — fill those in before signing, so the signed copy is the final copy. Keep an unsigned original and the signed version as separate files, named clearly, so you always know which one you sent.']},
  ],
  faqs:[
    {q:'How do I sign a PDF for free?',a:'Open Sign PDF, add your document, draw, type or upload your signature, drag it onto the right page, and select Place signature & download. It is free, with no account and no watermark.'},
    {q:'Is my document uploaded when I sign it?',a:'No. Signing runs inside your browser on your own device. Contracts and identity documents never leave it, and nothing is stored.'},
    {q:'Can I sign on a specific page?',a:'Yes. Page through the preview and place the signature on any page, then check the saved copy before sending it.'},
    {q:'Can I add the date next to my signature?',a:'Yes. One tick adds today\\u2019s date beside the signature when you place it.'},
    {q:'Is this a legally binding e-signature?',a:'It stamps your signature image onto the document, which is accepted for many everyday uses. It is not a certified digital signature with identity checks and an audit trail, so for regulated or high-value contracts, check the rules that apply to you first.'},
    {q:'Does signing lock the PDF from editing?',a:'No. Signing places your mark; it does not encrypt the file. Use Protect PDF afterward if the signed copy needs a password.'},
  ],
  related:[['sign-pdf','Sign PDF'],['pdf-editor','PDF Editor'],['protect-pdf','Protect PDF'],['redact-pdf','Redact PDF'],['blog/edit-pdf-without-uploading','Edit a PDF without uploading it']]},
{ slug:'compress-pdf-to-500kb',
  title:'How to Compress a PDF to 500KB Without Uploading',
  desc:'Compress a PDF to under 500KB free in your browser, with no upload. Real steps for portal and email limits, plus what to do if it will not fit.',
  date:'2026-12-26',
  intro:'To compress a PDF to under 500KB, open PDFStow Compress PDF, add your file, set Target size to Under 500KB, then select Compress PDF and download the smaller copy. The tool steps quality down until the file fits, and it all runs in your browser, so the document is never uploaded.',
  sections:[
    {h:'Why 500KB limits show up',ps:[
      'A 500KB ceiling is common where a file has to travel through a form rather than a person: job and exam applications, visa and ID uploads, school assignments, and support tickets that cap each attachment. The form usually checks one thing only — that the file is at or under the limit. It does not need the file to be exactly 500KB.',
      'That is good news. Aiming under the limit, instead of at an exact size, lets the tool stop as soon as the file fits, so your pages keep as much sharpness as the limit allows.']},
    {h:'Step by step: compress to under 500KB',ps:[
      '1. Open Compress PDF and add your file. It is read on your device; nothing is uploaded and there is no account to create.',
      '2. Set Target size to Under 500KB. If your form gave a different number, pick the matching preset — under 100KB, 200KB or 1MB — or type your own custom size.',
      '3. Select Compress PDF. The tool tries step by step, lowering image quality a little each time, until the file fits under 500KB.',
      '4. Check the before and after sizes shown on screen, then download the smaller PDF.',
      '5. Open the downloaded copy and read a page or two before you submit it. Check small print, stamps, signatures and any photo detail the reader will need.']},
    {h:'What changes inside the compressed file',ps:[
      'To reach a target size, pages are rebuilt as images. Scans and photo-heavy documents usually shrink the most, because their pictures carry the weight. A short, text-only PDF may already be under 500KB, or may only shrink a little — the tool shows the result before you download, so there are no surprises.',
      'One honest trade-off: because pages become pictures, the text in the compressed copy can no longer be selected or searched. That is fine for an upload form. Keep your original file as the copy you edit, copy text from, or send when someone needs searchable words.']},
    {h:'If the file will not reach 500KB',ps:[
      'Some files cannot fit under 500KB without turning unreadable — a long scan packed with photos is the usual case. When that happens, the tool says so plainly and gives you the smallest readable copy instead of pretending the target was hit. Never submit a blurry file just because it passed the size check; a rejected document costs more time than a large one.',
      'Three real fixes, in order. First, remove pages the form does not need with Remove Pages — extra blank or duplicate pages are pure weight. Second, if only some pages are required, Extract Pages can pull just those into a smaller file. Third, re-scan paper pages at a lower resolution, around 150 to 200 DPI for normal documents, then compress again. Splitting one large document into two uploads also works when the form accepts more than one file.']},
    {h:'Compressing private documents safely',ps:[
      'The files that hit 500KB limits are often the private ones: passports, bank statements, certificates, medical reports. Upload-based compressors ask for that document on their servers before they shrink it.',
      'Here the file never leaves your device, so there is nothing to store, share or leak. Compressing also does not hide anything inside the document — every word stays readable, just smaller. If a detail must be gone before sharing, use Redact PDF first, which truly removes text; the editor only covers words, and a covered detail is still inside the file. Compress after redacting, so the final size is the one you submit.']},
  ],
  faqs:[
    {q:'How do I compress a PDF to under 500KB for free?',a:'Open Compress PDF, add your file, set Target size to Under 500KB, select Compress PDF, check the before and after sizes, and download. It is free, with no account and no watermark.'},
    {q:'Will the file be exactly 500KB?',a:'No, and it does not need to be. The tool aims for at or under 500KB, which is what upload forms check, and stops as soon as the file fits so pages stay as sharp as possible.'},
    {q:'Is my document uploaded when I compress it?',a:'No. Compression runs inside your browser on your device. The file is never sent to a server, which matters for passports, statements and certificates.'},
    {q:'Why will my PDF not go under 500KB?',a:'Long, photo-heavy scans have a floor below which pages turn unreadable. The tool tells you plainly and gives the smallest readable copy. Remove unneeded pages, extract only the required pages, or re-scan at 150 to 200 DPI, then compress again.'},
    {q:'Can I still copy text from the compressed PDF?',a:'No. Pages are rebuilt as images to reach the target, so text is no longer selectable or searchable. Keep your original for editing and copying; submit the compressed copy.'},
  ],
  related:[['compress-pdf','Compress PDF'],['remove-pages','Remove Pages'],['extract-pages','Extract Pages'],['redact-pdf','Redact PDF'],['blog/compress-pdf-to-200kb','Compress a PDF to 200KB guide']]},
{ slug:'edit-pdf-without-uploading',
  title:'How to Edit a PDF Without Uploading It',
  desc:'Edit PDF text, add words, images and a signature free in your browser, with no upload. Real steps, plus the honest cover-versus-erase limit.',
  date:'2026-12-25',
  intro:'To edit a PDF without uploading it, open PDFStow PDF Editor, add your file, tap a text field to retype it or pick a tool to add text, an image or a signature, then select Save edited PDF and download the result. Editing runs inside your browser, so the document never leaves your device.',
  sections:[
    {h:'Why edit in the browser instead of uploading?',ps:[
      'The PDFs people most need to edit are rarely public documents. They are contracts with a wrong date, application forms with an old phone number, invoices, medical letters and certificates. Most online editors ask for that file to be uploaded to their servers before you can change a single word.',
      'A browser editor works the other way round: the tool comes to your device, and the file stays there. Nothing is sent, stored or shared, and there is no account to create.']},
    {h:'Step by step: edit a PDF',ps:[
      '1. Open PDF Editor and add your PDF. It opens as a page preview on your device; nothing is uploaded.',
      '2. To change words already in the file, use Edit text and tap the field you want to change. Type the new wording. Each value on a form or receipt is its own field, so changing one leaves the rest of the row untouched.',
      '3. To add something new, pick a tool above the page: Add text for new words, Add image for a picture or logo, Sign for a signature, or Mark, Shapes, Draw, Cover, Stamps, Form fields and Link for the rest.',
      '4. Check the color and size. The editor detects each field\u2019s text color and shows it as a color code in the editing bar; keep it for a match, or pick a new one. Placed items can be dragged.',
      '5. Select Save edited PDF, download the file, and open it once before sending. Read every changed field on the saved copy, not only on the preview.']},
    {h:'The honest limit: edits cover, they do not erase',ps:[
      'This is the part most editors do not say plainly. When you retype a field here, the old words are covered and the field is re-typed in the closest standard font. The old words are hidden from view, but they are still inside the file. The Cover tool works the same way: it hides, it does not remove.',
      'For everyday fixes — a corrected date, a new address on your own form, a fixed spelling — covering is enough. For anything sensitive that another person must never recover, such as a name, an account number or a price on a shared document, do not edit or cover it. Use Redact PDF instead: redaction removes the text properly, and our redaction guide shows the safety check to run before sharing.']},
    {h:'When the editor cannot change the words',ps:[
      'A scanned PDF is a picture of a page, so its words are not text and cannot be tapped or retyped. You can still add text, images, highlights and a signature on top. To change the scanned words themselves, run the file through OCR PDF first to recognize the printed text, or recreate that page.',
      'A PDF locked with a password that stops it opening must be unlocked before editing — use Unlock PDF on a file you own, then edit the unlocked copy. A rotated page is paused in the editor because edits could not be placed accurately on it; the other pages in the same file still work. Words in scripts the standard fonts cannot print can be covered but not re-typed, and the editor tells you when a field is one of those.',
      'Whole-paragraph rewriting is also better done in the original document. This editor is at its best field by field: values, dates, names and short lines, with headings, logos and layout left exactly as they were.']},
    {h:'Useful extras in the same workspace',ps:[
      'Find & Replace searches every page and re-types each field containing your words; it is an exact, case-sensitive match.',
      'Form fields places real, fillable text fields and checkboxes that anyone can complete after saving — proper form fields, not pictures. The Link tool makes any area clickable, pointing to a web address you type. Page numbers, when switched on, are stamped on every page as you save.',
      'If you only need to write in one blank — a name, a date, a short note — the smaller Add Text tool is quicker than the full editor. And if the edited file comes out too large to email or upload to a portal, Compress PDF can aim at a target size afterward.']},
  ],
  faqs:[
    {q:'How do I edit a PDF for free?',a:'Open PDF Editor, add your file, tap a field to retype it or add text, an image or a signature, then select Save edited PDF and download. It is free, with no account and no watermark.'},
    {q:'Can I edit the existing text, not just add text on top?',a:'Yes, field by field. Tap a field and type the new wording; that field is covered and re-typed in the closest standard font, and the rest of the page is untouched.'},
    {q:'Does editing remove the old words completely?',a:'No. Editing covers the old words — they are hidden but still inside the file. If sensitive text must be gone for good, use Redact PDF, which truly removes it.'},
    {q:'Why can I not edit the words in my PDF?',a:'The usual reasons are that the file is a scan (a picture, so run OCR PDF first), it is password-locked (unlock a file you own first), or the page is rotated, which the editor pauses.'},
    {q:'Can I find and replace a word on every page?',a:'Yes. Find & Replace searches all pages and re-types each field containing your exact, case-sensitive match.'},
    {q:'Is my document uploaded for editing?',a:'No. The editor runs inside your browser on your own device. Your document never leaves it, and nothing is stored.'},
  ],
  related:[['pdf-editor','PDF Editor'],['edit-pdf','Add Text to a PDF'],['redact-pdf','Redact PDF'],['ocr-pdf','OCR PDF'],['blog/redact-pdf-properly','Redact a PDF properly, not just cover it']],
},
{ slug:'convert-jpg-to-pdf',
  title:'How to Convert JPG to PDF Without Uploading',
  desc:'Convert one JPG or many JPG and PNG images into a single PDF free in your browser, with no upload. Real steps, page-size choices, and honest limits.',
  date:'2026-12-24',
  intro:'To convert JPG to PDF, open PDFStow JPG to PDF, add one image or several, choose a page size and margin, then select Make PDF and download the file. Each image becomes one page, in the order you added them. Everything runs in your browser, so your photos are never uploaded.',
  sections:[
    {h:'Why turn images into one PDF?',ps:[
      'A form, an office or a school portal often asks for one PDF, not five photos. The same goes for receipts, signed pages, ID copies, homework, or pictures of documents taken on a phone: separate JPG files arrive out of order, get separated in an inbox, and are hard to print.',
      'One PDF fixes that. The pages stay in your chosen order, the file opens the same way on every device, and it can be attached, printed or archived as a single document.']},
    {h:'Step by step: convert JPG images to PDF',ps:[
      '1. Open JPG to PDF and add your images. You can add several JPG or PNG files at once; nothing is uploaded, and the pictures stay on your device.',
      '2. Check the order. Pages follow the order the images were added, so add them in reading order — page 1 first, then page 2, and so on.',
      '3. Choose a page size: A4, Letter, or Fit image. Then choose the margin around each image: No margin, Small, or Comfortable.',
      '4. Select Make PDF — with several images the button shows the count, such as Make PDF from 5 images.',
      '5. Download the PDF and open it once before you send it. Check that every page is present, in order, and readable, especially small print and numbers.']},
    {h:'Choosing page size and margin',ps:[
      'A4 is the safe default for most of the world, and Letter is the standard in the United States and Canada. Pick the one the receiver expects; the image is scaled to fit inside the page, centered, without being stretched or cropped.',
      'Fit image makes each page match its picture instead of a paper size.',
      'Margins are the white frame around each image. Small is a good middle choice for document photos. No margin lets the image fill the page, which can look better for full photos but risks edges sitting very close to the paper edge when printed.']},
    {h:'Quality, honestly',ps:[
      'Your images are placed into the PDF as they are — the tool does not recompress or shrink them to save space. A sharp photo stays sharp, and a blurry photo stays blurry; converting cannot add detail that the camera did not capture.',
      'That also means the PDF is roughly the size of the images inside it. Five large phone photos make a large PDF. If a portal or email rejects it, run the finished file through Compress PDF, which can aim at a target size such as under 500KB or under 200KB.',
      'One more honest limit: words inside a photo are still just a picture. They cannot be selected, searched or copied in the PDF. If you need the text itself, run the PDF through OCR PDF afterward to recognize the printed words.']},
    {h:'Phone photos and formats that do not work',ps:[
      'The tool accepts JPG, JPEG and PNG images. Many phones save photos as HEIC instead, and a HEIC file will not be accepted here — convert or share it as JPG first, which most phone gallery apps can do, then add the JPG.',
      'For document photos, a few seconds of care beats any setting: lay the page flat, keep the phone parallel to it, avoid shadows across the text, and check the photo is readable before converting.',
      'Converting also hides nothing. Everything visible in the image is visible in the PDF, so look at each photo before you send it — other documents, screens or people in the background travel with it. If part of a page must stay private, cover it before taking the photo, or use Redact PDF afterward, which truly removes the hidden area instead of merely covering it the way an editor box does.']},
    {h:'One PDF from images, or merge existing PDFs?',ps:[
      'Use JPG to PDF when your pages start as images: photos, screenshots, scans saved as pictures. Use Merge PDF when the pages already exist as PDF files and only need joining into one. If you have a mix, convert the images first, then merge that PDF with the others in the order you want.',
      'Why do it without uploading? The images people convert are often the private kind — identity documents, certificates, bank paperwork, medical letters. Most online converters ask for the whole set to be uploaded to their servers first. Here the PDF is built inside your browser, with no account and nothing stored, and the source code is public on GitHub so that claim can be checked rather than merely believed.']},
  ],
  faqs:[
    {q:'How do I convert JPG to PDF for free?',a:'Add your JPG or PNG images to JPG to PDF, choose a page size and margin, select Make PDF, and download the file. It is completely free, with no account and no watermark.'},
    {q:'Can I combine several JPG images into one PDF?',a:'Yes. Add as many images as you need in one go; each becomes one page, in the order you added them, inside a single PDF.'},
    {q:'Does converting reduce image quality?',a:'No. Images are placed into the PDF without recompression, so quality stays as it was — sharp photos stay sharp, and the file size stays close to the total size of the images.'},
    {q:'Can I convert iPhone HEIC photos?',a:'Not directly; the tool accepts JPG, JPEG and PNG. Save or share the photo as JPG first, then add that file.'},
    {q:'Will the text in my photo be searchable in the PDF?',a:'No — the words remain part of the picture. Run the finished PDF through OCR PDF to recognize printed text and make it searchable.'},
    {q:'Are my images uploaded for conversion?',a:'No. The PDF is built inside your browser, on your own device. Your images never leave it.'},
  ],
  related:[['jpg-to-pdf','JPG to PDF'],['compress-pdf','Compress PDF'],['ocr-pdf','OCR PDF'],['merge-pdf','Merge PDF'],['blog/merge-pdf-files-without-uploading','Merge PDF files without uploading']],
},
{ slug:'convert-pdf-to-word',
  title:'How to Convert PDF to Word Without Uploading',
  desc:'Convert a PDF to an editable Word document (.docx) free in your browser, with no upload. Real steps, formatting limits, and the scanned-PDF fix.',
  date:'2026-12-23',
  intro:'To convert a PDF to Word, open PDFStow PDF to Word, add your file, select Convert, and download the .docx. The text arrives editable in Microsoft Word, Google Docs or LibreOffice. Conversion runs in your browser, so the document is never uploaded. It is a text-based Beta: words and order carry over, exact layout does not.',
  sections:[
    {h:'When you need the words back',ps:[
      'A PDF is made for reading, not rewriting. The trouble starts when the words inside it are needed again: updating a report whose original file is lost, reusing a contract draft, fixing a CV that only exists as a PDF, or quoting a long document without retyping it by hand.',
      'Converting gives you those words as an editable Word document. From there you can change, cut, move and restyle the text like any other document, then save or send it as .docx — or turn it back into a PDF with Word to PDF when you are finished.']},
    {h:'Step by step: convert your PDF to Word',ps:[
      '1. Open PDF to Word and add your file. Nothing is uploaded; the document stays on your device.',
      '2. Select Convert. The tool reads the text stored in the PDF, page by page, and builds a Word document from it.',
      '3. Download the .docx and open it in Microsoft Word, Google Docs or LibreOffice.',
      '4. Read through it once before you rely on it. Check page order, numbers, names and any place where the original had columns or a table — those are the spots most likely to need a quick tidy.',
      '5. Style it your way, then keep both files: the original PDF as the record of how it looked, the Word file as the one you edit.']},
    {h:'What carries over — and what does not, honestly',ps:[
      'This is a text-based Beta, and the trade should be clear before you start. The words themselves, in their reading order, are what you get. Simple documents — letters, essays, reports, CVs — come out close to the original and ready to edit.',
      'Exact design does not carry over. Headings, bold, the original fonts and spacing are not preserved, tables may lose their grid, columns merge into one flow of text, and pictures are not carried into the Word file at all. If the layout itself must survive untouched, converting is the wrong tool: edit the PDF directly with the PDF Editor instead, and remember that editor changes cover old words rather than erasing them.',
      'A useful test: if you would happily retype the document to get editable words, conversion saves you that work. If you need a pixel-perfect copy, keep the PDF.']},
    {h:'If the result is empty: your PDF is probably a scan',ps:[
      'A scanned document is a photograph of a page. It looks like text, but no words are stored inside the file, so there is nothing for a converter to extract. PDFStow says so plainly instead of handing you an empty Word file.',
      'The fix is one extra step: run the scan through OCR PDF first. OCR reads the printed words in the image and builds a version with real, selectable text. Convert that file to Word and the text arrives editable. Clear printed pages work best; handwriting is the exception, because OCR reads print, not handwriting.',
      'The same applies to a photo of a document saved as a PDF. If you cannot select a word in the original with your mouse or finger, OCR comes first.']},
    {h:'Word, plain text or Markdown — which output?',ps:[
      'Choose Word when the document will be edited, styled and shared as a document. Choose PDF to Text when you only need the raw words — for pasting into an email, a form or another program, with no formatting at all. Choose PDF to Markdown when the text is headed for notes or a website that uses Markdown.',
      'All three read the same stored text, so all three share the scan rule: no stored text, OCR first.']},
    {h:'Why convert without uploading?',ps:[
      'The documents people convert are rarely public ones: contracts, statements, applications, personal records, work drafts. Most online converters ask you to upload the whole file to their servers before handing back your own words. Here the conversion happens inside your browser, with no account and nothing stored. The source code is public on GitHub, so that claim can be checked rather than merely believed.',
      'It also works on a phone: add the file, convert, and download the .docx, with no app to install. For a very long document, a computer works best, where the browser has more room to work.']},
  ],
  faqs:[
    {q:'How do I convert a PDF to Word for free?',a:'Add your file to PDF to Word, select Convert, and download the .docx. It is completely free, with no account and no watermark.'},
    {q:'Will the Word document look exactly like the PDF?',a:'No. The words and their order carry over and are fully editable, but this text-based Beta simplifies layout: headings, fonts, tables and columns are not preserved exactly, and pictures are not carried over. Simple documents come out very close.'},
    {q:'Can I convert a scanned PDF to Word?',a:'Not directly — a scan is a picture with no stored text. Run it through OCR PDF first to recognize the printed words, then convert that file to Word.'},
    {q:'What opens the converted file?',a:'It is a standard .docx, which opens in Microsoft Word, Google Docs and LibreOffice.'},
    {q:'Is my PDF uploaded for conversion?',a:'No. Conversion runs inside your browser, on your own device. Your document never leaves it.'},
  ],
  related:[['pdf-to-word','PDF to Word'],['ocr-pdf','OCR PDF'],['pdf-to-text','PDF to Text'],['word-to-pdf','Word to PDF'],['blog/convert-pdf-to-png','Convert PDF to PNG without uploading']],
},
{ slug:'convert-pdf-to-png',
  title:'How to Convert PDF to PNG Without Uploading',
  desc:'Convert every PDF page to a crisp PNG image — free, in your browser, no sign-up. Quality choices, PNG vs JPG, and honest limits explained plainly.',
  date:'2026-12-22',
  intro:'To convert a PDF to PNG, open PDFStow PDF to PNG, add your file, leave Image quality on High, select Convert, and download the images. Every page becomes its own PNG, in page order; several pages arrive together in one ZIP. The conversion runs in your browser, so your document is never uploaded.',
  sections:[
    {h:'When a page needs to become a picture',ps:[
      'A PDF is the right format for reading and printing, but some places only accept images: a slide, a design file, a web page, a chat message, or a form that asks for a picture of a certificate or ID page. Converting the page to PNG gives you a picture that opens everywhere, with no PDF reader needed.',
      'PNG is the format to choose when sharpness matters. Text edges, logos, line drawings and screenshots stay crisp, because PNG does not blur fine detail to save space the way JPG can.']},
    {h:'Step by step: convert your PDF to PNG',ps:[
      '1. Open PDF to PNG and add your file. Nothing is uploaded; the document stays on your device.',
      '2. Choose Image quality. High is the recommended setting for most jobs. Standard makes smaller files, and Maximum makes the largest, sharpest images.',
      '3. Select Convert and wait for the pages to be created. A long document takes longer, because every page is drawn as its own image.',
      '4. Download the result. A single page downloads as one PNG file. Several pages arrive together in one ZIP, named in page order, so page 1 is easy to find.',
      '5. Open the first image and check it at the size you will use it: text readable, nothing cut off, no page missing. Keep your original PDF as the master copy.']},
    {h:'Choosing the quality setting',ps:[
      'Quality here means how large and detailed each image is. Standard is enough for a quick look or a small preview in a message. High suits most sharing, slides and uploads, and is the safe default. Maximum is for print, zooming in, or design work where the page will be shown large — expect much bigger files.',
      'If an upload form rejects your image as too large, convert again on Standard before reaching for other tools. And if you only need one page from a long document, extract that page first with Extract Pages, then convert just that page; the ZIP stays small and the page you need is not buried among twenty others.']},
    {h:'PNG or JPG — which should you choose?',ps:[
      'Choose PNG for pages full of text, tables, logos, charts or line art, and whenever the image will be edited further. The edges stay clean and no compression marks appear around letters.',
      'Choose JPG, with PDF to JPG, for photo-heavy pages and when file size matters most, such as emailing many pages. The trade-off is real: JPG files are smaller, but fine text can look slightly fuzzy, especially at Standard quality.',
      'A simple test: if the page is mostly words, PNG; if it is mostly photographs, JPG.']},
    {h:'What converting to PNG does not do — honestly',ps:[
      'The result is a picture of each page. Words in the image cannot be selected, searched or copied, and links stop working. If you need the words themselves, use PDF to Text or PDF to Word instead; if the PDF is a scan and you need searchable text, OCR PDF is the tool for that job.',
      'Converting also does not hide anything. Every word and detail on a page is visible in its image, including anything you might not want to share. If part of a page is private, redact it with Redact PDF first — redaction truly removes the selected content, while the editor only covers old words — then convert the redacted copy.',
      'A password-locked PDF that cannot be opened cannot be converted either. For a file you own, Unlock PDF can remove that lock first, then convert the unlocked copy.']},
    {h:'Why convert without uploading?',ps:[
      'The pages people turn into images are often private ones: certificates, ID documents, statements, signed forms. Most online converters ask you to upload the whole document to their servers first. Here the work happens inside your browser, with no account and nothing stored. The source code is public on GitHub, so that claim can be checked rather than merely believed.',
      'It also works on a phone: add the file, convert, and download, with no app to install. For a long document at Maximum quality, a computer works best, where the browser has more room to work.']},
  ],
  faqs:[
    {q:'How do I convert a PDF to PNG for free?',a:'Add your file to PDF to PNG, leave Image quality on High, select Convert, and download. It is completely free, with no account and no watermark.'},
    {q:'What happens with a multi-page PDF?',a:'Every page becomes its own PNG image, in page order. Several pages are delivered together in one ZIP file, named by page number.'},
    {q:'PNG or JPG — which should I choose?',a:'PNG for crisp text, logos, tables and design work. JPG for photo-heavy pages and smaller file sizes. If the page is mostly words, choose PNG; if it is mostly photographs, choose JPG.'},
    {q:'Can I copy text from the PNG image?',a:'No. The PNG is a picture of the page, so its words cannot be selected or searched. Use PDF to Text for the words, or OCR PDF if the document is a scan.'},
    {q:'Is my PDF uploaded for conversion?',a:'No. Conversion runs inside your browser, on your own device. Your document never leaves it.'},
  ],
  related:[['pdf-to-png','PDF to PNG'],['pdf-to-jpg','PDF to JPG'],['extract-pages','Extract Pages'],['jpg-to-pdf','JPG to PDF'],['blog/split-pdf-into-separate-files','Split a PDF into separate files']],
},
{ slug:'split-pdf-into-separate-files',
  title:'How to Split a PDF Into Separate Files',
  desc:'Split one PDF into separate files by page ranges, or make every page its own PDF — free, in your browser, no sign-up and nothing uploaded.',
  date:'2026-12-21',
  intro:'To split a PDF into separate files, open PDFStow Split PDF, add your file, choose “By page ranges” and type ranges like 1-3, 4-6 — or choose “Every page as its own PDF.” Select Split, then download the result; several files arrive together in one ZIP. Your document is never uploaded.',
  sections:[
    {h:'When one PDF should become several',ps:[
      'A single PDF often bundles things that belong apart: a combined scan of several letters, a report whose chapters go to different people, or a document too large for an upload limit. Splitting turns that bundle into separate files, each holding only its own pages.',
      'Splitting copies whole pages into the new files. Text, images and layout stay exactly as they were, and your original file is never changed — so if you choose the wrong pages, you simply run it again.']},
    {h:'Step by step: split by page ranges',ps:[
      '1. Open Split PDF and add your file. Nothing is uploaded; the document stays on your device.',
      '2. Leave “How to split” set to “By page ranges.” In the Ranges box, type one range per file you want, separated by commas — for example 1-3, 4-6 makes two files, the first holding pages 1 to 3 and the second pages 4 to 6.',
      '3. Page numbers count from the start: page 1 is always the first page, even if different numbers are printed at the bottom. If unsure where a section starts, use the preview to check.',
      '4. Select Split, then download. When the split makes several files, they arrive together in one ZIP — open it to get the separate PDFs.',
      '5. Open each new file before sending: right pages, nothing missing or extra. Give them clear names, such as chapter-1.pdf and chapter-2.pdf.']},
    {h:'The other two ways to split',ps:[
      '“Every page as its own PDF” turns each page into a separate single-page file, delivered in one ZIP. A 20-page document becomes 20 files. That suits a combined scan where every page is a different document — one receipt, one form, one letter per page.',
      '“Pick pages” works the other way: tap pages in the preview, and they are pulled out together into one new PDF, in original order — useful when the pages you need are scattered.']},
    {h:'Choosing ranges that make sense',ps:[
      'Split where the document naturally breaks: chapter starts, month boundaries, or each new letter in a combined scan. Ranges need not cover every page — pages outside them are left out, a quick way to drop cover sheets and blanks.',
      'For an upload limit, split first, then check each part’s size. If one part is still too big, run that part through Compress PDF with a target size such as 500KB or 200KB. Fewer pages plus compression passes strict limits far more often than compression alone.']},
    {h:'What splitting does not do — honestly',ps:[
      'Splitting changes only how pages are grouped. It does not shrink the pages, so the parts together are roughly the original size. It does not hide or erase anything: every word on a chosen page travels with it, including hidden text. If part of a page must not be shared, use Redact PDF, which truly removes content; the editor only covers old words.',
      'A password-locked PDF cannot be split until it can be opened; for a file you own, Unlock PDF can remove that lock first. Scanned pages stay scanned — splitting gives you the same photograph, not selectable text.']},
    {h:'Split, extract or remove — which one?',ps:[
      'All three start from choosing pages, but they answer different needs. Split PDF makes several files at once, or one file per page. Extract Pages builds one new PDF from the pages you pick. Remove Pages deletes the pages you pick and keeps the rest. A quick test: need every part separately, split; can name the pages to send as one file, extract; can only name the pages that must go, remove.',
      'And if you later need the parts back together — perhaps in a different order — Merge PDF joins them again in the order you choose.']},
    {h:'Why split without uploading?',ps:[
      'The documents people split are usually private: contracts, statements, medical forms, ID documents. Most online splitters ask you to upload the whole file first. Here the work happens in your browser, with no account and nothing stored, and the public source code lets that claim be checked.',
      'It also works on a phone: add the file, choose how to split, and download the ZIP, with no app to install. Very large files work best on a computer, where the browser has more room to work.']},
  ],
  faqs:[
    {q:'How do I split a PDF into separate files by page ranges?',a:'Add your file to Split PDF, choose “By page ranges,” and type one range per file, like 1-3, 4-6. Select Split and download — several files arrive together in one ZIP.'},
    {q:'Can I split a PDF so every page becomes its own file?',a:'Yes. Choose “Every page as its own PDF” and each page becomes a separate single-page file, delivered in one ZIP.'},
    {q:'Does splitting change my original PDF or its quality?',a:'No. Splitting copies whole pages into new files exactly as they are — text, images and layout are unchanged — and your original file stays untouched.'},
    {q:'Do the ranges have to cover every page?',a:'No. Pages outside every range are left out of the new files, which is a quick way to drop cover sheets and blank pages.'},
    {q:'Is it free to split a PDF here, and is my file uploaded?',a:'Yes, it is completely free with no account and no watermark. Your file is not uploaded — splitting runs inside your browser, on your own device.'},
  ],
  related:[['split-pdf','Split PDF'],['extract-pages','Extract Pages'],['remove-pages','Remove Pages'],['compress-pdf','Compress PDF'],['blog/merge-pdf-files-without-uploading','Merge PDF files without uploading']],
},
{ slug:'redact-pdf-properly',
  title:'How to Redact a PDF Properly, Not Just Cover It',
  desc:'Redact names, numbers and addresses so they are truly removed, not hidden under a black box. Free, in your browser, with a safety check before sharing.',
  date:'2026-12-20',
  intro:'To redact a PDF properly, open PDFStow Redact PDF, add your file, drag a box over every name, number or address that must not be shared, then select Cover areas & download. Pages with boxes are rebuilt with the boxes burned in, so the hidden text is removed, not just covered. Nothing is uploaded.',
  sections:[
    {h:'Why a black box drawn on top is not redaction',ps:[
      'Many people hide private details by drawing a black rectangle over them in an editor, or by covering old words and typing new ones. The page looks safe, but the original words are usually still stored inside the file. Anyone who receives it may be able to select the text under the box, copy it, search for it, or remove the shape and read what was underneath.',
      'Real redaction removes the content itself. If the detail must be gone, covering it is not enough — redact it.']},
    {h:'Step by step: redact the sensitive parts',ps:[
      '1. Open Redact PDF and add your file. Nothing is uploaded; the document stays on your device, which is exactly where a sensitive file belongs.',
      '2. Drag a rectangle over each area that must be hidden. Make every box a little larger than the words or numbers themselves, so no edge of a digit or letter peeks out.',
      '3. Page through the whole document and repeat. Private details repeat more often than people expect: a name in the header, an account number in a footer, the same address on the last page.',
      '4. Select Cover areas & download, then save the redacted PDF with a clear new name, so it cannot be confused with the original.',
      '5. Open the download and check it before you share it, using the safety check below. Keep your unredacted original somewhere safe and private — redaction cannot be undone.']},
    {h:'What the tool actually does — honestly',ps:[
      'Pages where you placed boxes are flattened into images with the black boxes burned in. There is no text layer left on those pages to copy from, so the covered words cannot be selected, searched or pulled back out. That is what makes this true redaction rather than a cover-up.',
      'The trade-off is real: because a redacted page becomes an image, its remaining text is no longer selectable or searchable either. Pages where you placed no boxes are copied across unchanged, with their text intact. Expect those pages to behave like pictures — readable, but not copyable.']},
    {h:'The safety check before you share',ps:[
      'First, search the downloaded file for the detail you hid — a name, a number, part of an address. Then try to select and copy text where a box sits. You should find nothing. If search still finds the detail, it appears somewhere you did not box, and that copy needs a box too.',
      'Second, read every page once as the receiver would. Check headers, footers, page numbers, stamps, signatures and any summary or total that reveals what you hid. Redacting an account number on page one does not help if the same number is printed again on page three.',
      'Third, check what sits around the pages. A file name can give away a name or a case number, so rename the download neutrally. The document title and author stored inside the file can also say more than you intend; the PDF Metadata Editor shows those hidden details and can clear them.',
      'Finally, ask whether the whole page should be shared at all. If a page is mostly private, removing it with Remove Pages is safer than boxing half of it.']},
    {h:'Redact, protect, cover or remove — which one?',ps:[
      'Redact when part of a page must be gone for good while the rest is shared. Protect PDF when the whole document should only open with a password — that locks the file, but anyone with the password sees everything inside. Remove Pages when entire pages should not be sent. The PDF Editor when you are fixing words for everyday use: it covers old words rather than erasing them, so it is the right tool for corrections and the wrong tool for secrets.',
      'A common safe order: remove unneeded pages, redact what remains private, clear the metadata, then add a password if needed.']},
    {h:'Why redact without uploading?',ps:[
      'A document that needs redaction is sensitive by definition. Uploading it to a stranger’s server in order to hide its private parts works against the whole purpose. Here the work happens inside your browser, with no account and nothing stored. The source code is public on GitHub, so that claim can be checked rather than merely believed.',
      'It also works on a phone: add the file, drag the boxes, download. For a long document with many boxes to place, a computer screen makes the checking step easier and safer.']},
  ],
  faqs:[
    {q:'Is drawing a black box over text enough to hide it?',a:'No. A shape drawn on top usually leaves the original words stored inside the file, where they can still be selected, copied or searched. Real redaction removes the content itself, which is what Redact PDF does.'},
    {q:'Is the redacted text really gone?',a:'Yes. Pages with boxes are rebuilt as images with the boxes burned in, so there is no text layer left on those pages to copy from. Always search the downloaded file for the hidden detail before sharing, in case it appears on another page too.'},
    {q:'Can redaction be undone?',a:'No, and that is the point. Keep your unredacted original somewhere safe and private, and share only the redacted copy.'},
    {q:'Will the rest of the document still have selectable text?',a:'Pages where you placed no boxes are copied unchanged, with their text intact. Pages with boxes become images, so their text is readable but no longer selectable or searchable.'},
    {q:'Is it free to redact a PDF here, and is my file uploaded?',a:'Yes, it is completely free with no account and no watermark. Your file is not uploaded — redaction runs inside your browser, on your own device.'},
  ],
  related:[['redact-pdf','Redact PDF'],['pdf-metadata','PDF Metadata Editor'],['protect-pdf','Protect PDF'],['remove-pages','Remove Pages'],['blog/merge-pdf-files-without-uploading','Merge PDF files without uploading']],
},
{ slug:'merge-pdf-files-without-uploading',
  title:'How to Merge PDF Files Without Uploading Them',
  desc:'Merge several PDFs into one file in the order you choose — free, in your browser, no sign-up. Honest steps, order checks, and fixes for common problems.',
  date:'2026-12-19',
  intro:'To merge PDF files, open PDFStow Merge PDF, add the files you want to combine, drag them into the order they should appear, select Merge, and download the single combined PDF. Everything runs in your browser, so your documents are never uploaded, and your original files stay unchanged.',
  sections:[
    {h:'When one file beats five attachments',ps:[
      'Some jobs are easier as one document: a cover letter with a CV and certificates, a report with its appendices, a month of invoices, or a signed form with its supporting documents. Five loose attachments invite the reader to open them in the wrong order, miss one, or forward only part of the set.',
      'Merging puts the pages in one sequence that reads from first page to last. The reader opens one file, scrolls once, and prints or forwards one thing. Your separate originals stay exactly as they were, so you can merge again in a different order whenever you need to.']},
    {h:'Step by step: merge your PDFs in order',ps:[
      '1. Open Merge PDF and add the files you want to combine — tap to choose them, or drag them in. Nothing is uploaded; the files stay on your device.',
      '2. Drag the files up or down until they are in the order you want. The first file in the list becomes the first pages of the combined document, and the last file becomes the last pages.',
      '3. Read the list once from top to bottom before you merge. If two files have similar names, open each one first — a name like scan-final.pdf is not always enough to tell them apart.',
      '4. Select Merge, then download your combined PDF.',
      '5. Open the download and flick through it before you send it: first page right, sections in order, nothing missing, nothing extra. Keep your originals as the master copies.']},
    {h:'Getting the order right',ps:[
      'The order is the whole job, so it is worth a slow minute. A reliable pattern is cover first, main content next, supporting documents last. If one file is several pages, all its pages travel together — merging joins whole files, it does not shuffle pages between them.',
      'Need pages interleaved instead? That is a page-level job: merge first, then use Organize PDF to drag individual pages into order. If only some pages of a long file belong in the set, Extract Pages pulls those out first.']},
    {h:'What merging does not do — honestly',ps:[
      'Merging joins pages exactly as they are. Text, images, layout and page sizes stay the same as in your originals, and no watermark is added. That also means merging does not shrink anything: five large scans become one large file, roughly the size of the parts added together. If the combined file is too big to email or upload, run it through Compress PDF afterwards — the target-size options can aim at limits like 500KB or 1MB.',
      'Merging also does not hide or erase anything: every page is copied in full. If part of a page must not be shared, use Redact PDF, which truly removes the selected content, before merging. The editor covers old words rather than erasing them, so it is not a privacy tool either.',
      'One more limit: a PDF locked with a password that stops it opening cannot be merged until it can be opened. For a file you own, Unlock PDF can remove that lock first, then merge the unlocked copy.']},
    {h:'If the merged file is too big to send',ps:[
      'Email and upload portals often cap attachments, and a merged set of scans passes those caps easily. First check every file truly belongs — dropping one unneeded appendix shrinks more than any setting. Then compress with a target size that fits, and check the smallest print still reads clearly. Compression rebuilds pages as images, so text is no longer selectable; keep the uncompressed file as your record copy.',
      'If the limit is very strict, such as 100KB or 200KB, a whole merged set will rarely fit while staying readable. In that case send the key pages only: extract them, compress that smaller file to the target, and keep the full set for a channel without the cap.']},
    {h:'Why merge without uploading?',ps:[
      'The files people merge are usually the private ones: job applications, contracts, bank statements, medical forms, ID documents. Most online merger sites ask you to upload all of them to their servers first. Here the work happens inside your browser, with no account and nothing stored. The source code is public on GitHub, so that claim can be checked rather than merely believed.',
      'It also works on a phone: add the files, drag them into order, merge and download, with no app to install. Very large files work best on a computer, where the browser has more room to work.']},
  ],
  faqs:[
    {q:'How many PDF files can I merge at once?',a:'As many as your device can handle comfortably. There is no account or file-count paywall; very large files simply work best on a computer, where the browser has more room.'},
    {q:'Can I change the order of the files before merging?',a:'Yes. After adding your files, drag them up or down into any order. The merged PDF follows exactly the order you set, so check the list once before you select Merge.'},
    {q:'Will merging change the quality of my PDFs?',a:'No. Merging joins the pages as they are — text, images, layout and page sizes stay the same as in your original files, and no watermark is added.'},
    {q:'Can I merge a password-protected PDF?',a:'Only if the file can be opened first. A PDF locked with a password that stops it opening needs unlocking before it can be merged — use Unlock PDF on a file you own, then merge the unlocked copy.'},
    {q:'Is it free to merge PDFs here, and are my files uploaded?',a:'Yes, it is completely free with no account and no watermark. Your files are not uploaded — merging runs inside your browser, on your own device.'},
  ],
  related:[['merge-pdf','Merge PDF'],['organize-pdf','Organize PDF'],['compress-pdf','Compress PDF'],['extract-pages','Extract Pages'],['blog/extract-pages-from-pdf','Extract pages from a PDF']],
},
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
