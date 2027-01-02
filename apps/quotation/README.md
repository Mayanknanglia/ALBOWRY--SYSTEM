# Al Bowry — Smart Quotation Studio 🪚

**Al Bowry Carpentry L.L.C.SP** ke liye automatic quotation app.

Aap sirf **raw material ka rate + wastage %** ek baar feed karte hain. Uske baad jab bhi kisi customer ko quote
karna ho — uski **requirement (size)** aur **kaunsa material use hoga** daal dein — app khud:
material quantity, wastage, sheet count, labour aur total nikaal kar **A4 letterhead quotation** bana deta hai.

> 100% offline chal sakti hai — koi server, koi monthly fee nahi. Data aapke browser me save hota hai.
> Chahiye to **suite wale hi Firebase** (project `albowrysuite`) se cloud sync bhi on kar sakte hain —
> section 5 dekhein. Default me kuch bhi cloud par nahi jata.

---

## 1. Kaise chalayein (2 tareeqe)

### (a) Single file — sabse aasan (phone ke liye best)
`single-file/albowry-quotation.html` — ye **ek hi file** hai (CSS, JS, logo sab andar).
- Isko phone/laptop me khol dein (Chrome / Edge / Safari) — bas.
- WhatsApp par bhi bhej sakte hain, kisi bhi PC par khul jayegi.

### (b) Poora folder (GitHub Pages ke liye)
`index.html` khol dein. Agar browser local file se problem kare to folder me chhota server chalayein:

```bash
# Python ho to
python3 -m http.server 8080
# phir browser me: http://localhost:8080
```

---

## 2. GitHub par kaise daalein + live link

### Step 1 — GitHub par naya repository banayein
1. https://github.com/new par jayein
2. Repository name: `albowry-quotation` (ya jo pasand ho)
3. **Public** rakhein (GitHub Pages free me public repo par chalti hai)
4. `Create repository`

### Step 2 — Code upload karein

**Aasan tareeqa (bina command):** repo page par **“uploading an existing file”** link → is folder ki saari
files drag-drop karein (`index.html`, `css/`, `js/`, `assets/`, `sample/`, `single-file/`, `manifest.json`, `sw.js`)
→ `Commit changes`.

**Command wala tareeqa:**
```bash
cd albowry-quote-app
git init
git add .
git commit -m "Al Bowry Smart Quotation Studio"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/albowry-quotation.git
git push -u origin main
```

### Step 3 — Website live karein (GitHub Pages)
1. Repo → **Settings** → **Pages**
2. *Source*: **Deploy from a branch**
3. Branch: **main** / folder: **/ (root)** → **Save**
4. 1–2 minute baad link mil jayega:
   `https://<YOUR-USERNAME>.github.io/albowry-quotation/`

Us link ko phone ke Chrome me khol kar **“Add to Home screen”** karein — app ki tarah install ho jayegi
(offline bhi chalegi, service worker cache karta hai).

---

## 3. App ka use — 3 step

### Step 1 · Raw Materials (rate + wastage)
`Raw Materials` page → har material ka **rate**, **kaise kharidte hain** (Sheet / Area / Length / Piece / Kg-Ltr)
aur **wastage %** daalein.

| Type | Matlab | Example |
|---|---|---|
| **Sheet / Board** | rate per sheet, size bhi daalein (2440 × 1220) | Plywood 18mm — AED 95 / sheet, wastage 8% |
| **Area rate** | per sq.ft / sq.m | Laminate — AED 5.50 / sq.ft, wastage 12% |
| **Length rate** | per l.m | Edge band / beading — AED 1.20 / l.m |
| **Per piece** | per Nos | Hinge, handle, channel |
| **Weight / Volume** | per kg / ltr | Glue, thinner, paint |

- **Import CSV**: `sample/raw-materials-template.csv` jaisa file banayein (Excel me) → `⬆ Import CSV`.
- **Export**: `⬇ Export` — apni rate list backup ke liye.

### Step 2 · Templates (product ka formula)
`Templates` page → e.g. **“Door — Panel”** me set hai: plywood (area), laminate (2× dono face),
edge band (perimeter), 3 hinge, 1 handle, 1 lock, glue. Labour rate bhi (AED/sq.ft).

**Factor ka matlab:**
- `1` = ek piece ka pura area
- `2` = dono side laminate
- `2.4` = 2.4 guna board (carcass + shutters + back)
- `fixed` = per piece fix quantity (0.15 kg glue per door)

Apne hisaab se factor badal dein — yahi app ka "dimaag" hai.

### Step 3 · New Quotation
1. Customer detail bharein (naam, project, site, mobile).
2. Item add karne ke 4 tareeqe hain:

| Button | Kab use karein |
|---|---|
| `＋ Product (template)` | ready formula (door / wardrobe / cabinet) — sirf size + qty daalein |
| `＋ Multiple materials` | **ek hi item me jitne chahe raw material** — har material alag row me (basis + factor + wastage) |
| `＋ Single material` | sirf ek material ka kharcha (jaise extra laminate sheet) |
| `＋ Service / Lump sum` | installation / transport / koi fix amount |

3. **Template ko edit karna ho** to template wali line me `✎ Materials edit karein` dabayein — template ke saare
   material khud ki editable rows me khul jayenge (add / remove / factor badalna sab possible).
4. **Final rate / Final amount** column me apni marzi ka price likh dein — app wahi final price lega
   (bargain, round figure ya discount adjust karne ke liye). Auto price uske neeche chhota dikhta rehta hai.
5. Har line par **“material detail”** par click → poora andar ka hisaab: kitni sheet, kitna laminate, kitne hinge.
6. Right side: transport, discount, VAT → **Grand Total** + amount in words.
7. `👁️ Preview` → final quotation jaisi dikhegi; phir `🖨️ Print / PDF` (print dialog me **Save as PDF**).
8. `🧾 Material list` → site/purchase ke liye consolidated material requisition print.

### 📄 Official Letterhead PDF (default style)
Default PDF style **“Letterhead — official Al Bowry”** hai — bilkul aapke company letterhead par:
- Header me logo + `منجرة البوري ذ.م.م.ش.ش.و` + **AL BOWRY CARPENTRY L.L.C.SP** (aapki original header image)
- Title **QUOTATION** + subtitle line
- 4-column strip: Quotation No · Date · Valid Till · Currency
- Do box: **QUOTED TO (CLIENT)** aur **PROJECT / SITE** (prepared by, status)
- Items table: **S.NO · DESCRIPTION · UNIT · QTY · RATE · DISC · AMOUNT** (har line me `Disc %` bhi de sakte hain)
- **AMOUNT IN WORDS** box (left) aur totals (right) — Subtotal, Transport, Taxable Value, VAT, Round off, **GRAND TOTAL** (navy band)
- **PAYMENT TERMS** · **DELIVERY / COMPLETION** · **TERMS & CONDITIONS** bands
- 3 signature lines: Prepared By · Client Acceptance · Authorized Signatory
- Footer me aapki company ka footer image (email + Sharjah — UAE)

Sample dekhein: `sample/sample-quotation-letterhead.pdf`

Baki styles bhi hain: `Classic` · `Modern` · `Minimal` · `Bold`

### 📐 PDF ka page poora bharta hai (koi khaali page nahi)

- Quote chhota ho (1–11 items) to bhi **poora A4 page** use hota hai: totals, terms aur signature
  page ke **neeche** chipak jate hain — beech me aadha page khaali nahi dikhta.
- Thoda zyada items (9–11) hon to app **khud compact** kar deta hai (font/padding thoda chhota)
  taaki ek hi page par sab aa jaye.
- 12+ items par 2 page bante hain — page 1 poora bharta hai, page 2 par totals/terms/signature.
- **Khaali page kabhi nahi** aata (pehle trailing padding ki wajah se 2 px overflow ho kar ek
  khaali page ban jata tha — ab print me wo padding hata di gayi hai).
- Preview aur PDF **bilkul same** dikhte hain (screen aur print ke metrics ek jaise kiye gaye hain,
  letterhead images ko width/height attributes diye gaye hain taaki load hote hi sahi jagah lein).

### 💧 Watermark (size adjustable)
`4 · PDF Style, Watermark & Print Options` → **Watermark** box:
- **Text**: DRAFT · CANCELLED · QUOTATION · APPROVED · PAID · CONFIDENTIAL ya apna **custom text**
- **Size** slider (10 chhota → 40 bada → 70 bahut bada)
- **Opacity** slider (2%–60%), **Angle** slider (−60° se +60°), **Colour** (Navy/Red/Grey/Green/Gold)
- **Status se auto**: Draft → **DRAFT**, Rejected → **CANCELLED**, Sent → **QUOTATION**, Approved → **APPROVED**
  (auto on hone par watermark status ke saath khud badal jata hai)
- Print me watermark **har page** par aata hai (background me, content ke peeche).

### Print me client ko kya dikhega (aapka control)
`4 · PDF Style & Print Options` card me:
- **Raw material description — default OFF.** Client ko sirf item ka naam + **size** dikhta hai, material ke naam/rate nahi.
  (zaroorat ho to checkbox se on kar sakte hain)
- **PDF Style**: `Classic` · `Modern` · `Minimal` · `Bold` — ek click me poora design badal jata hai.
- Logo / Terms & Conditions / Payment terms / Delivery — sab on-off.
- `Preview` button se print se pehle final quotation dekh sakte hain.
- Default style `Settings → Quotation Defaults` me set kar sakte hain (har nayi quote me wahi aayega).

---

## 4. Calculation formula (jo app use karta hai)

```
Area per piece      = (Length_mm × Width_mm) ÷ 92903      → sq.ft
Sheet type material = Required Area × (1 + wastage%) ÷ sheet area  → round up = kitni sheet
Area type material  = Required Area × (1 + wastage%)
Length type         = (perimeter ya running length) × factor × (1 + wastage%)
Piece type          = count × factor  → round up
Material cost       = quantity × rate
Line cost           = material + labour (rate × area/nos/lm)
Client rate         = Line cost × (1 + margin%)
Quote total         = Σ lines + overhead + transport − discount + VAT (± round off)
```

### “Calculate by” (basis) ka matlab
Har raw material ki apni nature hoti hai — aur basis wahi hona chahiye:

| Material ki nature | Sahi basis | Kyun |
|---|---|---|
| Sheet / Board, Area rate (plywood, MDF, laminate, glass) | **Area (L × W)** | kharcha area (sq.ft) me nikalta hai, phir sheet count hota hai |
| Length rate (edge band, beading, profile) | **Perimeter 2(L+W)** ya **Running length** | kharcha l.m me nikalta hai |
| Per piece (hinge, handle, channel, lock) | **Per piece** | ginti Nos me hoti hai |
| “1 sheet per piece” jaisa fix ratio | **Fixed qty** | factor seedha material ki unit me liya jata hai |

Agar basis galat rahe to app **crash/zero nahi** karta — wo factor ko material ki asli unit (Nos / sheet / l.m) maan kar
cost nikaal deta hai aur ek **⚠️ warning** dikha deta hai ki basis badal dein. Ab material chunne par basis
khud-ba-khud sahi set ho jata hai, is liye ye warning normally nahi aayegi.

**Example (aapka hi data):** Door 2100 × 900 mm, Qty 2, Door template, plywood 95/sheet @8%, laminate 5.5/sqft @12%, labour 22/sqft, margin 20% →
plywood 2 sheet, laminate ≈ 91 sq.ft, edge band 13.4 l.m, hinge 6 → line amount **AED 2,106**.

---

## 5. Cloud Sync — suite wala hi Firebase (optional)

Ye app **ALBOWRY--SYSTEM-main** suite ke **usi** Firebase project par chalta hai — naya database nahi:

| Cheez | Value |
|---|---|
| Project | `albowrysuite` |
| Collection / Document | `albowry_suite` / `quotation` |
| Field | `payload` (poore data ka JSON string) + `_updatedAt`, `_app`, `_user`, `_uid` |
| localStorage key | `albowry_quote_db_v1` |
| Suite me jagah | `apps/quotation/index.html` |

### (a) Suite ke andar — purani quotation app ki jagah (recommended)

1. Suite repo me `apps/quotation/` ka backup rakhein.
2. Uski jagah is app ki files daal dein — sabse aasan: `suite-module/apps/quotation/` ka content
   `ALBOWRY--SYSTEM-main/apps/quotation/` me copy-paste kar dein (`index.html`, `css/`, `js/`, `assets/`).
3. Suite khol ke login karein → **Quotation** tile. Bas.

Andar kya hota hai:
- Suite shell hi Firebase auth/sync sambhalta hai. App save hote hi `parent.syncToCloud('quotation')`
  call karta hai → `albowry_suite/quotation.payload` update ho jata hai (1.2 sec debounce, plus 30 sec safety push
  aur page band hote waqt push).
- Suite khulte waqt cloud data pehle pull hota hai — **Firebase hi truth** hai, is liye data shared rehta hai.
- App ke andar koi `firebase.initializeApp` nahi hota (double-init error nahi aata) — sirf parent se baat karta hai.
- Topbar me pill: **☁ Synced / ⟳ Syncing… / ⚠ Sync error / ● Local only**. Suite ke andar app ka apna
  logo + topbar chhup jata hai, taaki double branding na dikhe.

### (b) Akela deploy (GitHub Pages) — chahein to cloud on karein

Bahar chalane par app **local-only** rehta hai. Cloud chahiye to topbar ke **☁ Login** pill par click karein
→ suite ka email/password daalein → data usi `albowry_suite/quotation` doc me sync hone lagega.
Logout karte hi wapas local-only.

### Pehli baar: purana data khud migrate ho jata hai

Purani quotation app ka data mila to app automatically le leta hai (kuch delete nahi hota):

| Purana | Naya |
|---|---|
| `materials[]` (unit: sheet/sqft/lm/nos…) | Raw Materials + apna *kind* (sheet / area / length / piece) |
| `customers[]` / `clients[]` | Customers (naam, company, phone, email, TRN, address) |
| `settings.company` / `settings.quotation` | Company + Quotation Defaults (VAT, validity, currency) |
| `quotations[].items[]` | Quotations — har item ek **lump-sum line** (qty × rate, discount, VAT dobara calculate) |
| poora purana JSON | `db.legacy` me safe rakha jata hai |

> ⚠️ **Important:** is app ka storage key `albowry_quote_db_v1` hai. Isse **kabhi na badlein** — badalne par
> suite ka sync toot jayega aur suite ka `fullPull()` naya data overwrite kar dega.

---

## 6. Data & Backup (zaroori!)

- Data **isi browser** me save hota hai (localStorage). Browser data clear karne se chala jayega.
- `Settings → Backup (.json)` se file download karein — phone/laptop/Drive me rakhein.
- Naye device par `Restore Backup` se sab wapas (materials, templates, quotations).
- Ek hi device/browser me use karna sabse safe hai.

---

## 7. Files ka structure

```
albowry-quote-app/
├── index.html                 ← app ka main page
├── css/styles.css             ← design (navy + gold, Al Bowry branding)
├── js/data.js                 ← storage + raw material & template ka data
├── js/calc.js                 ← calculation engine (sheet/wastage/labour/margin/VAT)
├── js/app.js                  ← screens, quotation builder, print, CSV
├── js/suite-sync.js           ← suite wala hi Firebase (cloud sync + login pill)
├── assets/logo.png, mark.png  ← Al Bowry logo (aapke purane system se)
├── assets/letterhead-header.png, letterhead-footer.png ← letterhead design
├── sample/sample-quotation-letterhead.pdf ← final PDF ka sample
├── sample/raw-materials-template.csv ← rate list import karne ka format
├── single-file/albowry-quotation.html ← 1-file version (phone/WhatsApp)
├── suite-module/apps/quotation/ ← suite me drop karne ke liye ready folder
├── build.py                   ← single-file version dobara banane ke liye: python3 build.py
├── manifest.json, sw.js       ← PWA (home screen install + offline)
└── README.md
```

---

## 8. Customize karne ke tip

| Kya badalna hai | Kahan |
|---|---|
| Company naam, address, TRN, phone | `Settings → Company` |
| **Prepared By (signature wala naam)** | `Settings → Default Prepared By` — ya har quote me `1 · Customer & Quote Details` |
| Watermark ka apna text | Quote → `4 · PDF Style` → **Custom text** (likhne par auto khud off ho jata hai) |
| Default margin / VAT / validity | `Settings → Quotation Defaults` |
| Terms & payment terms | `Settings → Quotation Defaults` |
| Quote number (ABC-Q-2027-0001) | `Settings → Quote Prefix / Next Number` |
| Seedha code me material rate badalna | `js/data.js` → `seedMaterials()` |
| Logo badalna | `assets/logo.png` replace karein (ya Settings me logo path) |

---

## 9. Troubleshooting

| Problem | Hal |
|---|---|
| Print me letterhead nahi dikh raha | Print dialog me **Background graphics** ✅ tick karein, margins **Default** |
| PDF me 2 page ban raha hai | Margins `Default` rakhein / items kam karein ya `Print / PDF` dobara dein |
| Data save nahi ho raha | Browser ka storage full / private mode — normal window me kholein, backup lein |
| Sheet count zyada aa raha hai | Template ka factor ya wastage % kam karein (Raw Materials / Templates page) |
| “⚠️ Ye material Nos me milta hai…” warning | “Calculate by” galat hai. Material chunne par ab basis **apne aap** set ho jata hai — phir bhi aaye to us row me basis theek chunein (Hinge/Handle = **Per piece**, Edge band/Beading = **Perimeter**, Plywood/Laminate = **Area**, aur “1 sheet per piece” type ke liye **Fixed qty**) |
| Naya repair/installation charge | `＋ Service / Lump sum` line use karein |
| Client ko material ke naam nahi dikhane | `4 · PDF Style & Print Options` → Raw material description **off** (default off hi hai) |
| Ek item me 2-3 material chahiye | `＋ Multiple materials` — ya template line par `✎ Materials edit karein` |
| Price manually round karna | line me `Final rate` ya `Final amount` likh dein |
| Pill par ⚠ Sync error / ☁ Login | Suite ke andar: suite login dobara karein. Akela app: pill par click → email/password |
| Purani quotations nahi dikh rahi | Pehli baar app kholte hi migration hota hai — page reload karein; purana data `db.legacy` me safe hai |

---

**Powered by Al Bowry Technologies** · Built for Al Bowry Carpentry L.L.C.SP, Sharjah – UAE
