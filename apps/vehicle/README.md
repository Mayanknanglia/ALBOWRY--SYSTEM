# Al Bowry Vehicle Management System

**Version:** 1.0  
**Location:** UAE / Sharjah  
**Company:** Al Bowry Carpentry L.L.C.SP

---

## 🚚 Overview

Complete vehicle and forklift rental management system for tracking hired vehicles, trips, suppliers, and expenses. Built with auto-fetch functionality based on vehicle plate numbers.

---

## ✨ Features

### 1. **Vehicle Trip Log**
- Record hired vehicle trips with complete details
- **Auto-fetch** vehicle details by plate number
- Track supplier, vehicle type, driver, pickup/drop-off locations
- Rate management (Per Trip, Per Hour, Per Day, etc.)
- Payment status tracking (Unpaid, Paid, Partial, Pending)
- Project/job reference linking

### 2. **Forklift Rental Records**
- Track forklift deployments with start/end dates
- Record hours/days billed
- Mobilization charges tracking
- Operator inclusion status
- Site/location management
- Automatic total calculation

### 3. **Supplier Management**
- Maintain rental supplier database
- Contact information storage
- Notes and specializations
- Quick access from trip/forklift forms

### 4. **Dashboard**
- Real-time statistics
- Total trips and forklift records
- Cost tracking (AED)
- Unpaid records alerts
- Recent activity feed
- Quick action buttons

### 5. **Auto-Fetch Feature**
- Enter vehicle plate number (e.g., DXB-R-4412)
- System automatically fills:
  - Supplier name
  - Vehicle type
  - Driver name
- Reduces data entry errors
- Speeds up workflow

---

## 🔐 Login

**Default Password:** `albowry123`

**First Time:**
1. Open `index.html` in browser
2. Enter password: `albowry123`
3. Click "Unlock System"

**Change Password:**
1. Go to Settings (gear icon)
2. Enter new password
3. Click Save

---

## 📱 Pages

### Dashboard
- Overview statistics
- Recent trips table
- Quick actions
- Total cost tracking

### Vehicle Trips
- Add/Edit/Delete trip records
- Search and filter
- Auto-fetch by plate number
- Payment status management

### Forklift Records
- Add/Edit/Delete forklift rentals
- Date range tracking
- Hours/days calculation
- Mobilization charges

### Suppliers
- Manage rental suppliers
- Add contact details
- View all suppliers in one place

---

## 🎯 How to Use

### Add a Vehicle Trip

1. Click "Vehicle Trips" in navigation
2. Click "Add Trip" button
3. Fill in the form:
   - **Date:** Select trip date
   - **Supplier:** Choose from dropdown
   - **Vehicle Type:** Select type (3-Ton Pickup, etc.)
   - **Plate No:** Enter plate number (auto-fetch triggers)
   - **Driver:** Enter driver name
   - **Pickup/Drop-off:** Enter locations
   - **Rate Basis:** Select (Per Trip, Per Hour, etc.)
   - **Rate:** Enter amount
   - **Quantity:** Enter number of trips/hours
   - **Payment Status:** Select status
4. Click "Save Trip"

### Auto-Fetch Example

```
1. Click "Add Trip"
2. Enter Plate No: DXB-R-4412
3. Click outside the field (blur event)
4. System shows: "Vehicle found! Auto-filling details..."
5. Supplier, Vehicle Type, Driver auto-fill
6. Complete remaining fields
7. Save
```

### Add Forklift Record

1. Click "Forklift Records" in navigation
2. Click "Add Record" button
3. Fill in:
   - **Start/End Date:** Select date range
   - **Supplier:** Choose supplier
   - **Forklift Type:** Select type
   - **Location:** Enter site name
   - **Operator Included:** Yes/No
   - **Rate Basis:** Per Hour/Day/Week
   - **Billed Qty:** Enter hours or days
   - **Rate:** Enter rate per unit
   - **Mobilization:** Enter charges (if any)
4. Total auto-calculates
5. Click "Save Record"

### Manage Suppliers

1. Click "Suppliers" in navigation
2. Click "Add Supplier"
3. Enter:
   - Supplier Name
   - Contact/Notes
   - Phone
   - Email
4. Click "Save"

---

## 🔍 Search & Filter

### Vehicle Trips
- **Search:** Type in search box (searches ID, supplier, plate no, driver)
- **Filter:** Select payment status from dropdown
- Results update instantly

### Forklift Records
- **Search:** Type in search box (searches ID, supplier, location)
- **Filter:** Select payment status
- Results update instantly

---

## 💾 Data Storage

- **Local Storage:** All data saved in browser localStorage
- **Key:** `albowry_vehicle_db_v1`
- **Auto-save:** Every change saves automatically
- **Firebase Sync:** Ready for cloud sync integration

---

## 🔄 Sync (Future)

When integrated with main dashboard:
- Automatic Firebase sync
- Real-time updates across devices
- Offline queue for poor connectivity
- Conflict resolution

---

## 📊 Excel Export (Future)

Export data to Excel format:
- Vehicle trips sheet
- Forklift records sheet
- Suppliers sheet
- Summary dashboard

---

## 🎨 UI Features

- **Premium Login Screen:** Animated vehicles, gradient background
- **Responsive Design:** Works on desktop, tablet, mobile
- **Modern Interface:** Clean, professional design
- **Color Scheme:** Navy (#0B2545), Blue (#1D6FD0), Gold (#C6A15B)
- **Smooth Animations:** Fade-in, hover effects, transitions
- **Toast Notifications:** Success, error, warning messages
- **Modal Sheets:** Slide-up forms for data entry

---

## 🛠️ Technical Stack

- **HTML5:** Semantic markup
- **CSS3:** Modern styling with animations
- **Vanilla JavaScript:** No dependencies
- **LocalStorage:** Client-side data persistence
- **Firebase:** Ready for cloud sync

---

## 📁 File Structure

```
vehicle/
├── index.html          # Main app with login & navigation
├── README.md           # This file
├── css/
│   └── styles.css      # Complete styling (2000+ lines)
├── js/
│   ├── store.js        # Data management & CRUD operations
│   ├── ui.js           # UI helpers (toasts, modals, sheets)
│   └── app.js          # Main application logic
└── assets/
    ├── abc-full-logo.png
    └── abc-mark.png
```

---

## 🚀 Quick Start

1. **Open:** `dashboard/apps/vehicle/index.html`
2. **Login:** Password `albowry123`
3. **Add Supplier:** Go to Suppliers page, add your rental suppliers
4. **Add Vehicle:** Create master vehicle list (optional, for auto-fetch)
5. **Record Trip:** Go to Vehicle Trips, click Add Trip
6. **Track:** Monitor dashboard for statistics

---

## 💡 Tips

1. **Use Auto-Fetch:** Maintain vehicle master list for faster data entry
2. **Regular Backups:** Export data regularly (when feature available)
3. **Payment Tracking:** Update payment status when invoices are paid
4. **Project Linking:** Use project reference to track costs per job
5. **Search First:** Before adding, search to avoid duplicates

---

## 🔧 Customization

### Add Vehicle Types
Edit `store.js` → `vehicleTypes` array:
```javascript
vehicleTypes: [
  '3-Ton Pickup 16 FEET',
  '7-Ton Truck',
  // Add your types here
]
```

### Add Forklift Types
Edit `store.js` → `forkliftTypes` array:
```javascript
forkliftTypes: [
  '3-Ton Forklift',
  '5-Ton Forklift',
  // Add your types here
]
```

### Change Currency
Go to Settings → Currency → Enter your currency code

---

## 📞 Support

For issues or questions:
- Check this README
- Review code comments in JS files
- Contact development team

---

## 📝 Version History

**v1.0** (2027-01-01)
- Initial release
- Vehicle trip tracking
- Forklift rental records
- Supplier management
- Dashboard with statistics
- Auto-fetch feature
- Search and filter
- Premium UI design

---

## 📄 License

Proprietary - Al Bowry Carpentry L.L.C.SP

---

**Built with ❤️ for Al Bowry Carpentry**
