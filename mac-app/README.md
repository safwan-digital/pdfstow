# PDFStow for Mac (free, unsigned DMG)

Tauri wrapper that loads https://pdfstow.com/ — website updates show automatically, no app
update needed. Tools still process files 100% on-device; first open needs internet.

Build: GitHub Actions workflow `.github/workflows/build-mac.yml`
(manual run, or push touching `mac-app/**`). Universal DMG
(Apple Silicon + Intel), ad-hoc signed, no Apple Developer account.

Install: open the .dmg, drag PDFStow to Applications. First open macOS blocks it
("Apple could not verify") — System Settings -> Privacy & Security -> Open Anyway.
Once only. Clean no-warning install needs Apple Developer ($99/year) notarization,
only if Mac demand proves it.
