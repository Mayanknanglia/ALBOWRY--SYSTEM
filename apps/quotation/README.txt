AL BOWRY QUOTATIONS V2 — Estimate & Proposal Studio
================================================
Company : AL BOWRY CARPENTRY L.L.C.SP, Sharjah – United Arab Emirates
          E-mail: albowry1989@gmail.com | info@albowry.com | Web: www.albowry.com

HOW TO RUN
----------
1. Is folder ke saare files ek saath rakhein (index.html, css/, js/, assets/, vendor/).
2. index.html ko kisi bhi modern browser (Chrome/Edge/Firefox) mein kholin.
   (Ya folder par chhota local server chala kar khol sakte hain — bina internet ke bhi chalega.)

LOGIN
-----
Default password : albowry123
Login ke baad Settings -> Security mein apna password badal dein.
"Is device par yaad rakhein" = 30 din tak dobara password nahi maangega.
Lock button se system turant lock ho jata hai.

FEATURES
--------
* Studio (Builder): Left side form + right side LIVE A4 letterhead preview.
  - Quotation details: auto number (ABC-Q-2026-XXXX), date, validity days, valid-till auto.
  - Status: Draft / Sent / Approved / Rejected.
  - Multi-currency: AED, USD, INR, EUR, GBP, SAR, QAR, KWD.
  - Custom Tax/VAT % + Global Discount % + per-item discount %.
  - Client: saved client select karo (auto-fill) ya manual daalo; Save as Client button.
  - Items: manual rows (Qty × Rate × (1−Disc%) = Amount) ya Item Library se one-click add.
  - Scope of Work, Payment Terms, Delivery, Terms & Conditions, Prepared By.
  - Totals panel + Amount in Words (multi-currency words support).
  - Save / Download PDF (official letterhead) / Excel / Print — saare buttons Studio mein.
* Quotations list: KPI cards, status tabs (All/Draft/Sent/Approved/Rejected), search,
  Edit, PDF, Excel, Duplicate, quick status change, Delete.
* Clients: client database (name, company, contact, email, phone, address, TRN),
  Add/Edit/Delete, har client ke liye direct "New Quotation", Excel export.
* Item Library: reusable items & rates (name, description, unit, rate, category),
  Add/Edit/Delete, "Use" button se seedha Studio mein add, Excel export.
* Settings: company details, default currency/tax/prefix/validity, default
  payment terms & terms, admin name/role, password change, backup export/import,
  demo data reset, recent activity.
* Har page par Ctrl+K search (quotations/clients/items/actions), light/dark theme,
  auto-save indicator. Pure offline — koi internet/server nahi chahiye.

DATA & BACKUP (IMPORTANT)
-------------------------
Saara data isi browser ke localStorage mein save hota hai (key: albowry_quote_db_v1).
- Browser data clear karne / PC change karne se data udd jayega.
- Isliye time-time par Settings -> Backup -> Download Backup (.json) lekar rakhein.
- Naye PC par usi JSON ko Settings -> Backup -> Restore se wapas load kar sakte hain.
- Ek hi time par ek hi browser mein use karna sabse safe hai.

DEMO DATA
---------
Pehli baar kholne par 4 clients, 13 library items aur 3 sample quotations
(ABC-Q-2026-0001 Approved, -0002 Sent, -0003 Draft) automatic load ho jate hain.
Settings -> Backup -> Reset Demo se wapas fresh demo data mil sakta hai.

Powered by Albowry Technologies

V2 (REBUILD) — NAYA KYA/KYA MANUAL HAI
-------------------------------------
* Naya Sidebar UI (deep navy-teal) — Studio, Quotations, Clients, Items, Settings.
  Full smooth: rAF-throttled live preview, debounced save/search, totals caching.
* PDF BUG FIX: Amount-in-words box ab totals ko kabhi overlap nahi karta.
* Line Types: har row = Item / Heading (section bar) / Note (italic line).
* Tax Mode manual: Exclusive (tax on top) ya Inclusive (tax rates ke andar).
* Other Charges manual: amount + apna label (Delivery/Transport jo marzi).
* Advance % manual: info ke liye advance amount preview/PDF/Excel mein.
* Manual Amount-in-Words override field (khali chhod diya to auto-generate).
* Document Options: Words / Scope / Payment / Terms / Signatures on-off per quotation.
* Templates: Settings mein apne templates banao, Studio mein one-click apply karo.
* Custom Currency: Settings se apni currency (code/symbol/name/minor) banao.
* Exchange Rates manual: Settings mein 1 USD = kitne AED etc. — Approx AED auto dikhta hai.
* Revision: har quotation par Rev. number; Duplicate karne par auto Rev.02, 03...
* WhatsApp + Email share buttons (Studio aur Quotations list dono mein).
* Status History: har quote ki history (created/status changes) Studio mein dikhti hai.
* Quotations list mein Last-6-Months chart + Win Rate %.
* Purana V1 data (agar backup restore karo) V2 mein automatic upgrade ho jata hai.
