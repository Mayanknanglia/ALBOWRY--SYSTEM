# Delivery Note System — AL BOWRY CARPENTRY L.L.C.SP

منجرة البورى ذ.م.م.ش.ش.و · Sharjah – United Arab Emirates

An internal, offline-first **delivery note system** built exactly on the new company letterhead
(ABC logo, Arabic + English legal name, Sharjah footer) and modelled on the old printed pad —
with every field fully editable on screen and print-ready A4 output.

---

## 1. Files

| File | Purpose |
|---|---|
| `index.html` | The whole system in one self-contained file. Double-click to open in any browser (Chrome / Edge / Safari). No internet, no installation, no server. |
| `sample-delivery-note.pdf` | Example print output — 2 A4 pages: page 1 marked **ORIGINAL**, page 2 **CUSTOMER COPY**. |
| `sample-delivery-note-BW.pdf` | The same note printed in the black & white (mono) theme. |
| `assets/abc-logo.png` | Company logo extracted from the letterhead PDF (transparent background), for use elsewhere. |
| `assets/abc-logo-large.png` | High-resolution version of the same logo. |

> Keep `index.html` on the office computer (or a shared folder). Everything is inside that one file.

---

## 2. First run

1. Open `index.html` in Chrome or Edge.
2. Unlock with the default PIN **1989**.
3. Go to **Settings → PIN & protection** and set your own PIN immediately.
4. Go to **Settings → Letterhead** and confirm website, e-mails, signatory title.
   The old phone / fax / e-mail block from the previous pad has been removed — only the new
   details are printed: `www.albowry.com`, `info@albowry.com`, `albowry1989@gmail.com`
   (top-right corner of the note), plus the Sharjah address in the footer.
5. Delete the three demo notes (open → delete) whenever you start real work, or use
   **Settings → Backup & data → Delete all data** for a totally clean register.

---

## 3. Daily use

* **New Note** → the note number is offered automatically as the next in series (last + 1);
  you can overwrite it with any number you like.
* Fields: **L.P.O. No., No., Date, M/s., Description / Unit / Qty** — exactly like the pad.
* **Units** — 42 ready units in the dropdown (Nos, Pcs, Set, Pair, Sheet, Panel, Bundle, Box,
  Carton, Bag, Roll, Coil, Drum, Pallet, Load, Trip, Sqm, Sqft, Cbm, Cft, Rft, Lft, Rmt, Lmt,
  Mtr, Cm, Mm, Inch, Kg, Gm, Ton, Ltr, Ml, Gallon, Job, Lot, Service, Hour, Day…) and the field
  is free text, so you can type **any** unit you need.
* **Add line** for more items; the ✕ removes a line. Total quantity is calculated live.
* The **A4 preview** on the right is the real print layout (zoom with − / + / fit).
* **Print** (or `Ctrl + P`) prints **two A4 pages** — page 1 marked **ORIGINAL** and page 2
  marked **CUSTOMER COPY**, in the top-right corner above the contact block. App interface,
  sidebar and buttons are never printed.
  Copies / labels are configurable in **Settings → Numbering & layout → Print copies**
  (switch to 1 copy, or rename the labels e.g. “OFFICE COPY”, “DRIVER COPY”).
* Status: **Draft / Delivered / Cancelled**. Cancelled notes always print with a watermark;
  drafts can optionally print a “DRAFT” watermark (Settings → Numbering & layout).
* **Duplicate** copies a previous note with all its line items and gives it a fresh number and
  today’s date — perfect for repeat deliveries.
* **Print style switch** — the `Colour / B&W` button on the A4 preview bar (or
  Settings → Numbering & layout → Ink) turns the note into a pure black & white document:
  greyscale logo, black rules, no red/blue ink — for office mono printers.
* Search (top bar) looks in note number, customer, L.P.O., item descriptions and work numbers.

### Keyboard shortcuts
| Shortcut | Action |
|---|---|
| `Ctrl + S` | Save the note |
| `Ctrl + P` | Print the note |
| `Ctrl + Shift + N` | New delivery note |
| `Esc` | Save and go back to the list |

### Print settings (important, once per computer)
In the browser print dialog choose:
* **Destination:** printer, or *Save as PDF*
* **Paper:** A4
* **Margins:** None / Default (the layout already has its own margins)
* **Options:** Background graphics **ON** (so the table shading and rules print)
* **Scale:** 100 % (Default)

---

## 4. Work orders (Work tab)

The **Work** tab is a second register for the jobs themselves — a table, a panel set, a door
order, a full villa fit-out, a repair, anything.

* **New work order** → Work no. (auto next), order date, **work type**
  (suggestions: Table, Panels, Door, Door Frame, Wardrobe, Kitchen Cabinet, Partition,
  Shelving, Ceiling, Flooring, Staircase, Reception / Counter, Fit-out / Joinery, Furniture,
  Pergola, Repair / Maintenance, Installation, Other — and **you can type any name of your
  own**, it is a free-text field, not a fixed list), **site / location**, **status**
  (Open / In progress / Completed / On hold / Cancelled), a free-text **work description**
  and internal **remarks**.
* **Delivery notes for this work** — attach existing notes with the dropdown + *Attach*, or
  press **New delivery note for this work** to create one already linked. Every attached note
  shows its number, date, lines and qty, and can be opened or detached from here.
* The link works both ways: in the delivery note editor there is a **Work order** field, and
  the notes list shows `· W1002` under the note number. So at any moment you can see exactly
  **how many delivery notes went out for a particular work** (counters at the top of the work
  screen: delivery notes / line items / total qty).
* **Excel export** — `Download Excel (.xlsx)` on the Work screen exports the whole register;
  the `↓` button on a row (or `Excel` inside a work) exports that single work.
  The file has two sheets:
  1. **Work Register** — work no., date, customer, type, site, description, status,
     delivery-note count, lines, total qty, last updated, remarks
  2. **Delivery Notes** — every DN with its work no., lines, qty, status and item list

  It opens directly in Excel / Google Sheets / LibreOffice — no other software needed.

### Excel styling (both exports)
Both workbooks are built as proper business reports, not raw dumps:
**navy title bar** with the company name, subtitle line with period + generation date,
**frozen header row**, **auto-filter**, column widths sized per column, thin grid borders,
centred numbers, `#,##0` quantity format, `0.00` money format, and a bold **TOTAL row** with a
light-blue fill. Print setup is already A4 landscape / fit-to-width.

---

## 5. Protection

* The register is locked behind a **PIN** (default `1989`, changeable to 4–8 digits).
* **Auto-lock** after inactivity (5 / 15 / 30 / 60 min or never) — Settings → PIN & protection.
* Five wrong attempts trigger a 30-second cool-down.
* “Lock now” in the sidebar locks the screen instantly.
* Notes are stored in this browser only (`localStorage`). Nothing is uploaded anywhere.

> This PIN is screen-level protection on one device. When cloud sync is added, real user
> accounts and server-side permissions will take over — the data model is already ready for it
> (see section 8).

---

## 6. Excel exports (month-wise)

**Delivery notes — `Excel` button on the Delivery Notes screen**
Choose a month in the dropdown (`All months`, `Dec 2026`, `Nov 2026`, …) and press **Excel**.
The workbook contains the full data:

1. **Delivery Notes** — every note: DN no., date, month, customer, L.P.O. no., work no.,
   work type, status, item lines, total qty, full item summary, created and last-updated
2. **Items** — one row per line item (DN no., date, month, customer, work no., line no.,
   description, unit, qty) — best for pivot tables
3. **Month Summary** — per month: number of notes, line items, total qty, delivered / draft /
   cancelled, plus a TOTAL row

**Work orders — `Download Excel (.xlsx)` on the Work screen** (or `↓` on a single row)
gives *Work Register* + *Delivery Notes* + *Month Summary* sheets.

File names carry the month, e.g. `AL-BOWRY-Delivery-Notes-Dec-2026-2026-12-30.xlsx`.
Everything opens directly in Excel / Google Sheets / LibreOffice.

---

## 7. Backup

**Settings → Backup & data**
* **Export backup (.json)** — a complete snapshot of all notes + letterhead settings.
* **Restore backup** — load that file on any other computer / after reinstalling.
* **Delete all data** — wipes everything and returns to factory defaults.

Take an export at the end of every week and keep it in the office drive / e-mail.

---

## 8. Adding cloud sync later (notes for the developer)

All state lives in one object inside `index.html`:

```js
{ settings: { company, doc, work, security },
  notes: [ { id, number, date, lpo, mss, workId, status,
             items:[{desc, unit, qty}], createdAt, updatedAt } ],
  works: [ { id, number, date, mss, type, site, status, desc, remarks,
             createdAt, updatedAt } ] }
```

A delivery note is linked to a work through **`note.workId`** — one single source of truth, so
the work screen, the note screen and the Excel export can never disagree.

* Stored under the single key **`abc.deliverynote.v1`** (JSON, `localStorage`).
* Saving is centralised in `save()`, loading in `load()` — swap those two functions for API
  calls (Supabase / Firebase / a Node + Postgres API) and nothing else in the UI has to change.
* `updatedAt` on every note makes last-write-wins or per-record sync straightforward.
* Note numbering uses `nextNumber()` — for a multi-user server, move numbering to the database
  (a sequence) so two users can never take the same number.

---

## 9. Rebuilding / editing the source

The delivered `index.html` is generated from readable sources:

```
src/app.css      → all styling (screen UI + A4 document + print rules)
src/app.js       → all logic (lock, notes, editor, preview, print, settings, backup)
src/shell.html   → markup template
build.py         → inlines CSS + JS + logo into albowry-delivery-note/index.html
```

Edit anything in `src/`, then run:

```bash
python3 build.py
```

---

## 10. Quick guide (Hinglish)

* `index.html` kholiye → PIN **1989** se unlock karein → turant Settings me PIN badal dein.
* **New Note** → M/s (customer), L.P.O. no., date, aur items (description / unit / qty) bharein.
* Daayein taraf A4 preview live dikhta hai — jo dikh raha hai wahi print hoga.
* **Print** dabayein (ya `Ctrl + P`) → **do page** nikalenge: pehla **ORIGINAL**, doosra
  **CUSTOMER COPY** (top-right corner me label). Sirf note print hoti hai, UI nahi.
  Copies/labels Settings → Numbering & layout → Print copies se badal sakte hain.
* Purani note ki copy chahiye to **Duplicate** — naya number aur aaj ki date ke saath copy ban jayegi.
* Draft / Delivered / Cancelled status se register manage karein.
* Backup: Settings → Backup & data → **Export backup** (JSON) — hafte me ek baar zaroor.
* **Work** tab → naya work order banayein (table, panel, door, fit-out…), description apne
  shabdon me likhein, aur us kaam ke **delivery notes attach** karein — kitne DN gaye, kitni
  qty gayi, sab ek jagah. **Download Excel (.xlsx)** se poori register Excel me.
* Print se pehle **Colour / B&W** button se black & white choose kar sakte hain (office mono
  printer ke liye) — logo greyscale, sab kuch pure black.
* Work type me list se choose karo **ya apna naam likh do** — koi limit nahi. Unit bhi list se
  ya khud likh sakte ho (42 units ready hain).
* Delivery Notes screen par **month choose karke Excel** — poora data: notes, items aur month
  summary. Work register ka bhi apna Excel hai.
* Sync baad me add karenge; abhi saara data iss computer ke browser me safe rehta hai.

---

**AL BOWRY CARPENTRY L.L.C.SP** · Sharjah – United Arab Emirates
www.albowry.com · info@albowry.com · albowry1989@gmail.com
