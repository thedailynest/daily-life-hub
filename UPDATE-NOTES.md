DailyNest update notes

Included in this update:
- KhataBook accepts whole rupee and decimal amounts (e.g. 100, 200, 100.50).
- Smart Calculator: currency exchange rates via Frankfurter API, unit conversion (length, weight, volume, temperature), and SIP estimate.
- PDF & Image Tools: image-to-PDF via browser print dialog, image compression, and OCR image-to-Word-compatible .doc export using Tesseract.js (internet required on first use).

Important:
- Existing Firebase project configuration and per-user Firestore data path are retained. No existing account data is migrated, deleted, or reset by these changes.
- Keep a fresh JSON backup before replacing the GitHub Pages files.
- Currency conversion needs internet and is indicative, not a bank quote.
- SIP output is an illustration, not a guaranteed return or investment recommendation.
- Image OCR supports English in this build; review the extracted text and formatting.
- Image-to-PDF opens the browser print dialog; select Save as PDF.
- The broader 19-feature expansion and a secure Owner Panel are NOT included in this package. Secure owner controls require server-enforced authorization / Firestore rules and must not be simulated with a client-side email check. UPI auto-tracking and other API-dependent functions also require real provider integrations.


## Calculator interaction fix
- Wired Currency Exchange, Unit Conversion, and SIP Calculator controls immediately after shared DOM helpers initialize.
- Removed later duplicate handlers that could override the working controls.
- Added clearer validation and a second exchange-rate endpoint fallback. Currency rates still require internet; Unit and SIP calculations run offline.
- No Firebase collections, user document paths, or stored data fields were changed.
