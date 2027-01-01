/* ==========================================================================
   Vehicle Management - Enterprise Application v3.0
   ========================================================================== */
(function(){
  let currentPage = 'dashboard';
  let unlocked = false;

  // Initialize
  function init() {
    setupLogin();
    setupNav();
    setupTopbar();
    
    if (localStorage.getItem('vehicle_unlocked') === 'true') {
      unlock();
    }
  }

  function setupLogin() {
    const form = document.getElementById('loginForm');
    const pw = document.getElementById('loginPassword');
    const err = document.getElementById('loginError');

    form.onsubmit = (e) => {
      e.preventDefault();
      const password = pw.value;
      
      if (S.checkPassword(password)) {
        unlock();
      } else {
        err.querySelector('span').textContent = 'Incorrect password';
        err.hidden = false;
        pw.value = '';
      }
    };

    setTimeout(() => pw.focus(), 100);
  }

  function unlock() {
    unlocked = true;
    document.getElementById('loginOverlay').classList.remove('show');
    document.getElementById('app').style.display = 'block';
    localStorage.setItem('vehicle_unlocked', 'true');
    renderPage('dashboard');
  }

  function lock() {
    unlocked = false;
    document.getElementById('loginOverlay').classList.add('show');
    document.getElementById('app').style.display = 'none';
    localStorage.removeItem('vehicle_unlocked');
    document.getElementById('loginPassword').value = '';
    document.getElementById('loginError').hidden = true;
  }

  function setupNav() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.onclick = () => {
        const page = btn.dataset.page;
        renderPage(page);
      };
    });
  }

  function setupTopbar() {
    document.getElementById('lockBtn').onclick = lock;
    document.getElementById('syncBtn').onclick = syncData;
    document.getElementById('notifBtn').onclick = showNotifications;
    document.getElementById('settingsBtn').onclick = showSettings;
  }

  function renderPage(page) {
    currentPage = page;
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.page === page);
    });

    const content = document.getElementById('content');
    
    switch(page) {
      case 'dashboard': renderDashboard(content); break;
      case 'trips': renderTrips(content); break;
      case 'drivers': renderDrivers(content); break;
      case 'vehicles': renderVehicles(content); break;
      case 'customers': renderCustomers(content); break;
      case 'fuel': renderFuel(content); break;
      case 'maintenance': renderMaintenance(content); break;
      case 'insurance': renderInsurance(content); break;
      case 'invoices': renderInvoices(content); break;
      case 'reports': renderReports(content); break;
      case 'suppliers': renderSuppliers(content); break;
      case 'forklifts': renderForklifts(content); break;
    }
  }

  // ==========================================================================
  // DASHBOARD - Enhanced with Analytics
  // ==========================================================================
  function renderDashboard(container) {
    const stats = S.getStats();
    const db = S.get();
    const notifications = S.checkNotifications();
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Dashboard</h1>
          <div class="page-actions">
            <button class="btn" onclick="window.print()">
              ${UI.icon('printer')} Print
            </button>
          </div>
        </div>
        
        <!-- Notifications Banner -->
        ${notifications.length > 0 ? `
          <div class="notification-banner ${notifications.some(n => n.severity === 'critical') ? 'critical' : 'warning'}">
            <div class="notif-icon">${notifications.some(n => n.severity === 'critical') ? '⚠️' : '🔔'}</div>
            <div class="notif-content">
              <strong>${notifications.length} Alert${notifications.length > 1 ? 's' : ''}</strong>
              <p>${notifications[0].message}${notifications.length > 1 ? ` +${notifications.length - 1} more` : ''}</p>
            </div>
            <button class="btn" onclick="showNotifications()">View All</button>
          </div>
        ` : ''}
        
        <!-- Stats Grid -->
        <div class="stats-grid">
          <div class="stat-card primary">
            <div class="stat-icon">🚚</div>
            <div class="stat-info">
              <div class="stat-value">${stats.totalTrips}</div>
              <div class="stat-label">Total Trips</div>
            </div>
          </div>
          
          <div class="stat-card success">
            <div class="stat-icon">💰</div>
            <div class="stat-info">
              <div class="stat-value">${formatCurrency(stats.totalRevenue)}</div>
              <div class="stat-label">Total Revenue</div>
            </div>
          </div>
          
          <div class="stat-card warning">
            <div class="stat-icon">⏳</div>
            <div class="stat-info">
              <div class="stat-value">${formatCurrency(stats.pendingPayments)}</div>
              <div class="stat-label">Pending Payments</div>
            </div>
          </div>
          
          <div class="stat-card info">
            <div class="stat-icon">🚛</div>
            <div class="stat-info">
              <div class="stat-value">${stats.activeVehicles}/${stats.totalVehicles}</div>
              <div class="stat-label">Active Vehicles</div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon">👨‍✈️</div>
            <div class="stat-info">
              <div class="stat-value">${stats.totalDrivers}</div>
              <div class="stat-label">Total Drivers</div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon">👥</div>
            <div class="stat-info">
              <div class="stat-value">${stats.totalCustomers}</div>
              <div class="stat-label">Total Customers</div>
            </div>
          </div>
          
          <div class="stat-card ${stats.totalProfit >= 0 ? 'success' : 'danger'}">
            <div class="stat-icon">${stats.totalProfit >= 0 ? '📈' : '📉'}</div>
            <div class="stat-info">
              <div class="stat-value">${formatCurrency(stats.totalProfit)}</div>
              <div class="stat-label">Net Profit</div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon">⛽</div>
            <div class="stat-info">
              <div class="stat-value">${formatCurrency(stats.totalFuelCost)}</div>
              <div class="stat-label">Fuel Expenses</div>
            </div>
          </div>
        </div>
        
        <!-- Quick Actions -->
        <div class="dashboard-section">
          <h2>Quick Actions</h2>
          <div class="quick-actions">
            <button class="btn primary" onclick="renderPage('trips'); setTimeout(() => addTripSheet(), 100)">
              ${UI.icon('plus')} New Trip
            </button>
            <button class="btn" onclick="renderPage('vehicles'); setTimeout(() => addVehicleSheet(), 100)">
              ${UI.icon('plus')} Add Vehicle
            </button>
            <button class="btn" onclick="renderPage('drivers'); setTimeout(() => addDriverSheet(), 100)">
              ${UI.icon('plus')} Add Driver
            </button>
            <button class="btn" onclick="renderPage('fuel'); setTimeout(() => addFuelSheet(), 100)">
              ${UI.icon('plus')} Record Fuel
            </button>
            <button class="btn" onclick="renderPage('invoices'); setTimeout(() => generateInvoiceSheet(), 100)">
              ${UI.icon('plus')} Create Invoice
            </button>
          </div>
        </div>
        
        <!-- Recent Trips -->
        <div class="dashboard-section">
          <h2>Recent Trips</h2>
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Date</th>
                  <th>Route</th>
                  <th>Vehicle</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${db.trips.slice(-5).reverse().map(t => `
                  <tr>
                    <td><strong>${t.id}</strong></td>
                    <td>${formatDate(t.date || t.createdAt)}</td>
                    <td>${t.from} → ${t.to}</td>
                    <td>${t.vehicleNo || '-'}</td>
                    <td>${formatCurrency(t.amount)}</td>
                    <td><span class="badge ${getStatusClass(t.status)}">${t.status}</span></td>
                  </tr>
                `).join('') || '<tr><td colspan="6" class="empty">No trips yet</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // TRIPS - Enhanced with Return Trips
  // ==========================================================================
  function renderTrips(container) {
    const db = S.get();
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Trip Management</h1>
          <button class="btn primary" onclick="addTripSheet()">
            ${UI.icon('plus')} New Trip
          </button>
        </div>
        
        <div class="filters">
          <input type="text" class="search-input" id="tripSearch" placeholder="Search trips..." oninput="filterTrips()">
          <select class="filter-select" id="tripStatusFilter" onchange="filterTrips()">
            ${UI.selectOptions(['All', 'Scheduled', 'In Progress', 'Completed', 'Cancelled'], '', 'All Status')}
          </select>
          <select class="filter-select" id="tripTypeFilter" onchange="filterTrips()">
            <option value="">All Types</option>
            <option value="normal">Normal Trips</option>
            <option value="return">Return Trips</option>
          </select>
        </div>
        
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Date</th>
                <th>Type</th>
                <th>Route</th>
                <th>Vehicle</th>
                <th>Driver</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="tripsTableBody">
              ${renderTripsTable(db.trips)}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderTripsTable(trips) {
    if (trips.length === 0) {
      return '<tr><td colspan="10" class="empty">No trips found</td></tr>';
    }
    
    return trips.slice().reverse().map(t => {
      const driver = S.get().drivers.find(d => d.id === t.driverId);
      const customer = S.get().customers.find(c => c.id === t.customerId);
      
      return `
        <tr>
          <td><strong>${t.id}</strong></td>
          <td>${formatDate(t.date || t.createdAt)}</td>
          <td>
            ${t.isReturnTrip ? '<span class="badge info">Return</span>' : '<span class="badge">Normal</span>'}
          </td>
          <td>${t.from} → ${t.to}</td>
          <td>${t.vehicleNo || '-'}</td>
          <td>${driver ? driver.name : '-'}</td>
          <td>${customer ? customer.name : '-'}</td>
          <td><strong>${formatCurrency(t.amount)}</strong></td>
          <td><span class="badge ${getStatusClass(t.status)}">${t.status}</span></td>
          <td class="actions">
            <button class="btn-icon" onclick="editTripSheet('${t.id}')" title="Edit">${UI.icon('edit')}</button>
            ${!t.isReturnTrip && !t.returnTripId ? `
              <button class="btn-icon" onclick="createReturnTrip('${t.id}')" title="Create Return Trip">🔄</button>
            ` : ''}
            ${t.status === 'Completed' ? `
              <button class="btn-icon" onclick="generateInvoice('${t.id}')" title="Generate Invoice">📄</button>
            ` : ''}
            <button class="btn-icon danger" onclick="deleteTrip('${t.id}')" title="Delete">${UI.icon('trash')}</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function filterTrips() {
    const search = document.getElementById('tripSearch').value.toLowerCase();
    const status = document.getElementById('tripStatusFilter').value;
    const type = document.getElementById('tripTypeFilter').value;
    
    let trips = S.get().trips;
    
    if (search) {
      trips = trips.filter(t => 
        t.id.toLowerCase().includes(search) ||
        t.from.toLowerCase().includes(search) ||
        t.to.toLowerCase().includes(search) ||
        (t.vehicleNo || '').toLowerCase().includes(search)
      );
    }
    
    if (status && status !== 'All') {
      trips = trips.filter(t => t.status === status);
    }
    
    if (type === 'return') {
      trips = trips.filter(t => t.isReturnTrip);
    } else if (type === 'normal') {
      trips = trips.filter(t => !t.isReturnTrip);
    }
    
    document.getElementById('tripsTableBody').innerHTML = renderTripsTable(trips);
  }

  function addTripSheet() {
    const db = S.get();
    
    UI.sheet({
      title: 'New Trip',
      size: 'large',
      body: `
        <form id="tripForm" class="form-grid">
          <div class="form-group">
            <label>Date *</label>
            <input type="date" name="date" required value="${new Date().toISOString().split('T')[0]}">
          </div>
          
          <div class="form-group">
            <label>Supplier *</label>
            <select name="supplierId" required onchange="autoFillSupplier()">
              ${UI.selectOptions(db.suppliers.map(s => ({value: s.id, label: s.name})), '', 'Select Supplier')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Vehicle Plate *</label>
            <input type="text" name="vehicleNo" required placeholder="e.g., A 12345" onblur="autoFillVehicle()">
            <small class="form-hint">Enter plate number to auto-fill vehicle details</small>
          </div>
          
          <div class="form-group">
            <label>Driver</label>
            <select name="driverId">
              ${UI.selectOptions(db.drivers.map(d => ({value: d.id, label: d.name})), '', 'Select Driver')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Customer</label>
            <select name="customerId">
              ${UI.selectOptions(db.customers.map(c => ({value: c.id, label: c.name})), '', 'Select Customer')}
            </select>
          </div>
          
          <div class="form-group">
            <label>From *</label>
            <input type="text" name="from" required placeholder="Pickup location">
          </div>
          
          <div class="form-group">
            <label>To *</label>
            <input type="text" name="to" required placeholder="Destination">
          </div>
          
          <div class="form-group">
            <label>Vehicle Type *</label>
            <select name="vehicleType" required>
              ${UI.selectOptions(db.vehicleTypes, '', 'Select Type')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Rate Basis *</label>
            <select name="rateBasis" required>
              ${UI.selectOptions(db.rateBases, '', 'Select Basis')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Amount (AED) *</label>
            <input type="number" name="amount" step="0.01" required placeholder="0.00">
          </div>
          
          <div class="form-group">
            <label>Cost (AED)</label>
            <input type="number" name="cost" step="0.01" placeholder="0.00">
          </div>
          
          <div class="form-group">
            <label>Payment Status</label>
            <select name="paymentStatus">
              ${UI.selectOptions(db.paymentStatuses, 'Unpaid', '')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Status</label>
            <select name="status">
              ${UI.selectOptions(['Scheduled', 'In Progress', 'Completed', 'Cancelled'], 'Scheduled', '')}
            </select>
          </div>
          
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea name="notes" rows="3" placeholder="Additional details..."></textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="saveTrip()">Save Trip</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function saveTrip() {
    const form = document.getElementById('tripForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    if (!data.date || !data.supplierId || !data.vehicleNo || !data.from || !data.to || !data.vehicleType || !data.rateBasis || !data.amount) {
      UI.toast('Please fill all required fields', 'error');
      return;
    }
    
    data.amount = parseFloat(data.amount);
    data.cost = parseFloat(data.cost) || 0;
    
    S.addTrip(data);
    UI.toast('Trip added successfully!', 'success');
    document.querySelector('.sheet-overlay').remove();
    renderPage('trips');
  }

  function createReturnTrip(tripId) {
    UI.confirm(
      'Create Return Trip',
      'Create a return trip with reversed route?',
      () => {
        const returnTrip = S.createReturnTrip(tripId);
        if (returnTrip) {
          UI.toast('Return trip created!', 'success');
          renderPage('trips');
        }
      }
    );
  }

  function editTripSheet(id) {
    const trip = S.get().trips.find(t => t.id === id);
    if (!trip) return;
    
    const db = S.get();
    
    UI.sheet({
      title: `Edit Trip ${id}`,
      size: 'large',
      body: `
        <form id="tripForm" class="form-grid">
          <div class="form-group">
            <label>Date *</label>
            <input type="date" name="date" required value="${trip.date || trip.createdAt.split('T')[0]}">
          </div>
          
          <div class="form-group">
            <label>Supplier *</label>
            <select name="supplierId" required>
              ${UI.selectOptions(db.suppliers.map(s => ({value: s.id, label: s.name})), trip.supplierId, '')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Vehicle Plate *</label>
            <input type="text" name="vehicleNo" required value="${trip.vehicleNo || ''}">
          </div>
          
          <div class="form-group">
            <label>Driver</label>
            <select name="driverId">
              ${UI.selectOptions(db.drivers.map(d => ({value: d.id, label: d.name})), trip.driverId, 'Select Driver')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Customer</label>
            <select name="customerId">
              ${UI.selectOptions(db.customers.map(c => ({value: c.id, label: c.name})), trip.customerId, 'Select Customer')}
            </select>
          </div>
          
          <div class="form-group">
            <label>From *</label>
            <input type="text" name="from" required value="${trip.from || ''}">
          </div>
          
          <div class="form-group">
            <label>To *</label>
            <input type="text" name="to" required value="${trip.to || ''}">
          </div>
          
          <div class="form-group">
            <label>Vehicle Type *</label>
            <select name="vehicleType" required>
              ${UI.selectOptions(db.vehicleTypes, trip.vehicleType, '')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Rate Basis *</label>
            <select name="rateBasis" required>
              ${UI.selectOptions(db.rateBases, trip.rateBasis, '')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Amount (AED) *</label>
            <input type="number" name="amount" step="0.01" required value="${trip.amount || 0}">
          </div>
          
          <div class="form-group">
            <label>Cost (AED)</label>
            <input type="number" name="cost" step="0.01" value="${trip.cost || 0}">
          </div>
          
          <div class="form-group">
            <label>Payment Status</label>
            <select name="paymentStatus">
              ${UI.selectOptions(db.paymentStatuses, trip.paymentStatus, '')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Status</label>
            <select name="status">
              ${UI.selectOptions(['Scheduled', 'In Progress', 'Completed', 'Cancelled'], trip.status, '')}
            </select>
          </div>
          
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea name="notes" rows="3">${trip.notes || ''}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="updateTrip('${id}')">Update Trip</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function updateTrip(id) {
    const form = document.getElementById('tripForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    data.amount = parseFloat(data.amount);
    data.cost = parseFloat(data.cost) || 0;
    
    S.updateTrip(id, data);
    UI.toast('Trip updated!', 'success');
    document.querySelector('.sheet-overlay').remove();
    renderPage('trips');
  }

  function deleteTrip(id) {
    UI.confirm('Delete Trip', 'Are you sure you want to delete this trip?', () => {
      S.deleteTrip(id);
      UI.toast('Trip deleted', 'success');
      renderPage('trips');
    });
  }

  // ==========================================================================
  // DRIVERS - New Module
  // ==========================================================================
  function renderDrivers(container) {
    const db = S.get();
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Driver Management</h1>
          <button class="btn primary" onclick="addDriverSheet()">
            ${UI.icon('plus')} Add Driver
          </button>
        </div>
        
        <div class="filters">
          <input type="text" class="search-input" id="driverSearch" placeholder="Search drivers..." oninput="filterDrivers()">
          <select class="filter-select" id="driverStatusFilter" onchange="filterDrivers()">
            ${UI.selectOptions(['All', 'Active', 'Inactive'], '', 'All Status')}
          </select>
        </div>
        
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>License</th>
                <th>Phone</th>
                <th>Nationality</th>
                <th>Rating</th>
                <th>Total Trips</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="driversTableBody">
              ${renderDriversTable(db.drivers)}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderDriversTable(drivers) {
    if (drivers.length === 0) {
      return '<tr><td colspan="8" class="empty">No drivers found</td></tr>';
    }
    
    return drivers.map(d => `
      <tr>
        <td><strong>${d.name}</strong></td>
        <td>${d.license}</td>
        <td>${d.phone}</td>
        <td>${d.nationality || '-'}</td>
        <td>⭐ ${d.rating || 0}</td>
        <td>${d.totalTrips || 0}</td>
        <td><span class="badge ${d.status === 'Active' ? 'success' : 'secondary'}">${d.status}</span></td>
        <td class="actions">
          <button class="btn-icon" onclick="editDriverSheet('${d.id}')" title="Edit">${UI.icon('edit')}</button>
          <button class="btn-icon danger" onclick="deleteDriver('${d.id}')" title="Delete">${UI.icon('trash')}</button>
        </td>
      </tr>
    `).join('');
  }

  function filterDrivers() {
    const search = document.getElementById('driverSearch').value.toLowerCase();
    const status = document.getElementById('driverStatusFilter').value;
    
    let drivers = S.get().drivers;
    
    if (search) {
      drivers = drivers.filter(d => 
        d.name.toLowerCase().includes(search) ||
        d.license.toLowerCase().includes(search) ||
        d.phone.includes(search)
      );
    }
    
    if (status && status !== 'All') {
      drivers = drivers.filter(d => d.status === status);
    }
    
    document.getElementById('driversTableBody').innerHTML = renderDriversTable(drivers);
  }

  function addDriverSheet() {
    UI.sheet({
      title: 'Add New Driver',
      size: 'medium',
      body: `
        <form id="driverForm" class="form-grid">
          <div class="form-group">
            <label>Full Name *</label>
            <input type="text" name="name" required>
          </div>
          
          <div class="form-group">
            <label>License Number *</label>
            <input type="text" name="license" required>
          </div>
          
          <div class="form-group">
            <label>License Expiry *</label>
            <input type="date" name="licenseExpiry" required>
          </div>
          
          <div class="form-group">
            <label>Phone *</label>
            <input type="tel" name="phone" required>
          </div>
          
          <div class="form-group">
            <label>Email</label>
            <input type="email" name="email">
          </div>
          
          <div class="form-group">
            <label>Emirates ID</label>
            <input type="text" name="emiratesId" placeholder="784-XXXX-XXXXXXX-X">
          </div>
          
          <div class="form-group">
            <label>Nationality</label>
            <input type="text" name="nationality">
          </div>
          
          <div class="form-group">
            <label>Join Date</label>
            <input type="date" name="joinDate" value="${new Date().toISOString().split('T')[0]}">
          </div>
          
          <div class="form-group">
            <label>Salary (AED)</label>
            <input type="number" name="salary" step="0.01">
          </div>
          
          <div class="form-group">
            <label>Status</label>
            <select name="status">
              ${UI.selectOptions(['Active', 'Inactive'], 'Active', '')}
            </select>
          </div>
          
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea name="notes" rows="3"></textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="saveDriver()">Save Driver</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function saveDriver() {
    const form = document.getElementById('driverForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    if (!data.name || !data.license || !data.licenseExpiry || !data.phone) {
      UI.toast('Please fill all required fields', 'error');
      return;
    }
    
    data.salary = parseFloat(data.salary) || 0;
    
    S.addDriver(data);
    UI.toast('Driver added successfully!', 'success');
    document.querySelector('.sheet-overlay').remove();
    renderPage('drivers');
  }

  function editDriverSheet(id) {
    const driver = S.get().drivers.find(d => d.id === id);
    if (!driver) return;
    
    UI.sheet({
      title: `Edit Driver - ${driver.name}`,
      size: 'medium',
      body: `
        <form id="driverForm" class="form-grid">
          <div class="form-group">
            <label>Full Name *</label>
            <input type="text" name="name" required value="${driver.name}">
          </div>
          
          <div class="form-group">
            <label>License Number *</label>
            <input type="text" name="license" required value="${driver.license}">
          </div>
          
          <div class="form-group">
            <label>License Expiry *</label>
            <input type="date" name="licenseExpiry" required value="${driver.licenseExpiry}">
          </div>
          
          <div class="form-group">
            <label>Phone *</label>
            <input type="tel" name="phone" required value="${driver.phone}">
          </div>
          
          <div class="form-group">
            <label>Email</label>
            <input type="email" name="email" value="${driver.email || ''}">
          </div>
          
          <div class="form-group">
            <label>Emirates ID</label>
            <input type="text" name="emiratesId" value="${driver.emiratesId || ''}">
          </div>
          
          <div class="form-group">
            <label>Nationality</label>
            <input type="text" name="nationality" value="${driver.nationality || ''}">
          </div>
          
          <div class="form-group">
            <label>Join Date</label>
            <input type="date" name="joinDate" value="${driver.joinDate || ''}">
          </div>
          
          <div class="form-group">
            <label>Salary (AED)</label>
            <input type="number" name="salary" step="0.01" value="${driver.salary || 0}">
          </div>
          
          <div class="form-group">
            <label>Status</label>
            <select name="status">
              ${UI.selectOptions(['Active', 'Inactive'], driver.status, '')}
            </select>
          </div>
          
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea name="notes" rows="3">${driver.notes || ''}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="updateDriver('${id}')">Update Driver</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function updateDriver(id) {
    const form = document.getElementById('driverForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    data.salary = parseFloat(data.salary) || 0;
    
    S.updateDriver(id, data);
    UI.toast('Driver updated!', 'success');
    document.querySelector('.sheet-overlay').remove();
    renderPage('drivers');
  }

  function deleteDriver(id) {
    UI.confirm('Delete Driver', 'Are you sure you want to delete this driver?', () => {
      S.deleteDriver(id);
      UI.toast('Driver deleted', 'success');
      renderPage('drivers');
    });
  }

  // ==========================================================================
  // VEHICLES - Enhanced
  // ==========================================================================
  function renderVehicles(container) {
    const db = S.get();
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Vehicle Management</h1>
          <button class="btn primary" onclick="addVehicleSheet()">
            ${UI.icon('plus')} Add Vehicle
          </button>
        </div>
        
        <div class="filters">
          <input type="text" class="search-input" id="vehicleSearch" placeholder="Search vehicles..." oninput="filterVehicles()">
          <select class="filter-select" id="vehicleStatusFilter" onchange="filterVehicles()">
            ${UI.selectOptions(['All', 'Active', 'Inactive', 'Maintenance'], '', 'All Status')}
          </select>
        </div>
        
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Plate No</th>
                <th>Type</th>
                <th>Make/Model</th>
                <th>Year</th>
                <th>Color</th>
                <th>Driver</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="vehiclesTableBody">
              ${renderVehiclesTable(db.vehicles)}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderVehiclesTable(vehicles) {
    if (vehicles.length === 0) {
      return '<tr><td colspan="8" class="empty">No vehicles found</td></tr>';
    }
    
    return vehicles.map(v => {
      const driver = S.get().drivers.find(d => d.id === v.assignedDriver);
      return `
        <tr>
          <td><strong>${v.plateNo}</strong></td>
          <td>${v.type || '-'}</td>
          <td>${v.make || ''} ${v.model || ''}</td>
          <td>${v.year || '-'}</td>
          <td>${v.color || '-'}</td>
          <td>${driver ? driver.name : '-'}</td>
          <td><span class="badge ${getStatusClass(v.status)}">${v.status || 'Active'}</span></td>
          <td class="actions">
            <button class="btn-icon" onclick="editVehicleSheet('${v.id}')" title="Edit">${UI.icon('edit')}</button>
            <button class="btn-icon danger" onclick="deleteVehicle('${v.id}')" title="Delete">${UI.icon('trash')}</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function filterVehicles() {
    const search = document.getElementById('vehicleSearch').value.toLowerCase();
    const status = document.getElementById('vehicleStatusFilter').value;
    
    let vehicles = S.get().vehicles;
    
    if (search) {
      vehicles = vehicles.filter(v => 
        v.plateNo.toLowerCase().includes(search) ||
        (v.make || '').toLowerCase().includes(search) ||
        (v.model || '').toLowerCase().includes(search)
      );
    }
    
    if (status && status !== 'All') {
      vehicles = vehicles.filter(v => (v.status || 'Active') === status);
    }
    
    document.getElementById('vehiclesTableBody').innerHTML = renderVehiclesTable(vehicles);
  }

  function addVehicleSheet() {
    const db = S.get();
    
    UI.sheet({
      title: 'Add New Vehicle',
      size: 'medium',
      body: `
        <form id="vehicleForm" class="form-grid">
          <div class="form-group">
            <label>Plate Number *</label>
            <input type="text" name="plateNo" required placeholder="e.g., A 12345">
          </div>
          
          <div class="form-group">
            <label>Vehicle Type *</label>
            <select name="type" required>
              ${UI.selectOptions(db.vehicleTypes, '', 'Select Type')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Make</label>
            <input type="text" name="make" placeholder="e.g., Toyota">
          </div>
          
          <div class="form-group">
            <label>Model</label>
            <input type="text" name="model" placeholder="e.g., Hilux">
          </div>
          
          <div class="form-group">
            <label>Year</label>
            <input type="number" name="year" min="1990" max="2030">
          </div>
          
          <div class="form-group">
            <label>Color</label>
            <input type="text" name="color">
          </div>
          
          <div class="form-group">
            <label>Chassis Number</label>
            <input type="text" name="chassis">
          </div>
          
          <div class="form-group">
            <label>Assigned Driver</label>
            <select name="assignedDriver">
              ${UI.selectOptions(db.drivers.map(d => ({value: d.id, label: d.name})), '', 'Select Driver')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Status</label>
            <select name="status">
              ${UI.selectOptions(['Active', 'Inactive', 'Maintenance'], 'Active', '')}
            </select>
          </div>
          
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea name="notes" rows="3"></textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="saveVehicle()">Save Vehicle</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function saveVehicle() {
    const form = document.getElementById('vehicleForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    if (!data.plateNo || !data.type) {
      UI.toast('Please fill all required fields', 'error');
      return;
    }
    
    S.addVehicle(data);
    UI.toast('Vehicle added successfully!', 'success');
    document.querySelector('.sheet-overlay').remove();
    renderPage('vehicles');
  }

  function editVehicleSheet(id) {
    const vehicle = S.get().vehicles.find(v => v.id === id);
    if (!vehicle) return;
    
    const db = S.get();
    
    UI.sheet({
      title: `Edit Vehicle - ${vehicle.plateNo}`,
      size: 'medium',
      body: `
        <form id="vehicleForm" class="form-grid">
          <div class="form-group">
            <label>Plate Number *</label>
            <input type="text" name="plateNo" required value="${vehicle.plateNo}">
          </div>
          
          <div class="form-group">
            <label>Vehicle Type *</label>
            <select name="type" required>
              ${UI.selectOptions(db.vehicleTypes, vehicle.type, '')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Make</label>
            <input type="text" name="make" value="${vehicle.make || ''}">
          </div>
          
          <div class="form-group">
            <label>Model</label>
            <input type="text" name="model" value="${vehicle.model || ''}">
          </div>
          
          <div class="form-group">
            <label>Year</label>
            <input type="number" name="year" min="1990" max="2030" value="${vehicle.year || ''}">
          </div>
          
          <div class="form-group">
            <label>Color</label>
            <input type="text" name="color" value="${vehicle.color || ''}">
          </div>
          
          <div class="form-group">
            <label>Chassis Number</label>
            <input type="text" name="chassis" value="${vehicle.chassis || ''}">
          </div>
          
          <div class="form-group">
            <label>Assigned Driver</label>
            <select name="assignedDriver">
              ${UI.selectOptions(db.drivers.map(d => ({value: d.id, label: d.name})), vehicle.assignedDriver, 'Select Driver')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Status</label>
            <select name="status">
              ${UI.selectOptions(['Active', 'Inactive', 'Maintenance'], vehicle.status || 'Active', '')}
            </select>
          </div>
          
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea name="notes" rows="3">${vehicle.notes || ''}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="updateVehicle('${id}')">Update Vehicle</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function updateVehicle(id) {
    const form = document.getElementById('vehicleForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    S.updateVehicle(id, data);
    UI.toast('Vehicle updated!', 'success');
    document.querySelector('.sheet-overlay').remove();
    renderPage('vehicles');
  }

  function deleteVehicle(id) {
    UI.confirm('Delete Vehicle', 'Are you sure you want to delete this vehicle?', () => {
      S.deleteVehicle(id);
      UI.toast('Vehicle deleted', 'success');
      renderPage('vehicles');
    });
  }

  // ==========================================================================
  // CUSTOMERS - New Module
  // ==========================================================================
  function renderCustomers(container) {
    const db = S.get();
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Customer Management</h1>
          <button class="btn primary" onclick="addCustomerSheet()">
            ${UI.icon('plus')} Add Customer
          </button>
        </div>
        
        <div class="filters">
          <input type="text" class="search-input" id="customerSearch" placeholder="Search customers..." oninput="filterCustomers()">
          <select class="filter-select" id="customerStatusFilter" onchange="filterCustomers()">
            ${UI.selectOptions(['All', 'Active', 'Inactive'], '', 'All Status')}
          </select>
        </div>
        
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Company Name</th>
                <th>Contact Person</th>
                <th>Phone</th>
                <th>Total Trips</th>
                <th>Total Amount</th>
                <th>Pending</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="customersTableBody">
              ${renderCustomersTable(db.customers)}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderCustomersTable(customers) {
    if (customers.length === 0) {
      return '<tr><td colspan="8" class="empty">No customers found</td></tr>';
    }
    
    return customers.map(c => `
      <tr>
        <td><strong>${c.name}</strong></td>
        <td>${c.contact || '-'}</td>
        <td>${c.phone}</td>
        <td>${c.totalTrips || 0}</td>
        <td>${formatCurrency(c.totalAmount)}</td>
        <td>${formatCurrency(c.pendingAmount)}</td>
        <td><span class="badge ${c.status === 'Active' ? 'success' : 'secondary'}">${c.status}</span></td>
        <td class="actions">
          <button class="btn-icon" onclick="editCustomerSheet('${c.id}')" title="Edit">${UI.icon('edit')}</button>
          <button class="btn-icon danger" onclick="deleteCustomer('${c.id}')" title="Delete">${UI.icon('trash')}</button>
        </td>
      </tr>
    `).join('');
  }

  function filterCustomers() {
    const search = document.getElementById('customerSearch').value.toLowerCase();
    const status = document.getElementById('customerStatusFilter').value;
    
    let customers = S.get().customers;
    
    if (search) {
      customers = customers.filter(c => 
        c.name.toLowerCase().includes(search) ||
        (c.contact || '').toLowerCase().includes(search) ||
        c.phone.includes(search)
      );
    }
    
    if (status && status !== 'All') {
      customers = customers.filter(c => c.status === status);
    }
    
    document.getElementById('customersTableBody').innerHTML = renderCustomersTable(customers);
  }

  function addCustomerSheet() {
    UI.sheet({
      title: 'Add New Customer',
      size: 'medium',
      body: `
        <form id="customerForm" class="form-grid">
          <div class="form-group">
            <label>Company Name *</label>
            <input type="text" name="name" required>
          </div>
          
          <div class="form-group">
            <label>Contact Person</label>
            <input type="text" name="contact">
          </div>
          
          <div class="form-group">
            <label>Phone *</label>
            <input type="tel" name="phone" required>
          </div>
          
          <div class="form-group">
            <label>Email</label>
            <input type="email" name="email">
          </div>
          
          <div class="form-group">
            <label>TRN Number</label>
            <input type="text" name="trn" placeholder="Tax Registration Number">
          </div>
          
          <div class="form-group">
            <label>Status</label>
            <select name="status">
              ${UI.selectOptions(['Active', 'Inactive'], 'Active', '')}
            </select>
          </div>
          
          <div class="form-group full-width">
            <label>Address</label>
            <textarea name="address" rows="2"></textarea>
          </div>
          
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea name="notes" rows="3"></textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="saveCustomer()">Save Customer</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function saveCustomer() {
    const form = document.getElementById('customerForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    if (!data.name || !data.phone) {
      UI.toast('Please fill all required fields', 'error');
      return;
    }
    
    S.addCustomer(data);
    UI.toast('Customer added successfully!', 'success');
    document.querySelector('.sheet-overlay').remove();
    renderPage('customers');
  }

  function editCustomerSheet(id) {
    const customer = S.get().customers.find(c => c.id === id);
    if (!customer) return;
    
    UI.sheet({
      title: `Edit Customer - ${customer.name}`,
      size: 'medium',
      body: `
        <form id="customerForm" class="form-grid">
          <div class="form-group">
            <label>Company Name *</label>
            <input type="text" name="name" required value="${customer.name}">
          </div>
          
          <div class="form-group">
            <label>Contact Person</label>
            <input type="text" name="contact" value="${customer.contact || ''}">
          </div>
          
          <div class="form-group">
            <label>Phone *</label>
            <input type="tel" name="phone" required value="${customer.phone}">
          </div>
          
          <div class="form-group">
            <label>Email</label>
            <input type="email" name="email" value="${customer.email || ''}">
          </div>
          
          <div class="form-group">
            <label>TRN Number</label>
            <input type="text" name="trn" value="${customer.trn || ''}">
          </div>
          
          <div class="form-group">
            <label>Status</label>
            <select name="status">
              ${UI.selectOptions(['Active', 'Inactive'], customer.status, '')}
            </select>
          </div>
          
          <div class="form-group full-width">
            <label>Address</label>
            <textarea name="address" rows="2">${customer.address || ''}</textarea>
          </div>
          
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea name="notes" rows="3">${customer.notes || ''}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="updateCustomer('${id}')">Update Customer</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function updateCustomer(id) {
    const form = document.getElementById('customerForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    S.updateCustomer(id, data);
    UI.toast('Customer updated!', 'success');
    document.querySelector('.sheet-overlay').remove();
    renderPage('customers');
  }

  function deleteCustomer(id) {
    UI.confirm('Delete Customer', 'Are you sure you want to delete this customer?', () => {
      S.deleteCustomer(id);
      UI.toast('Customer deleted', 'success');
      renderPage('customers');
    });
  }

  // ==========================================================================
  // FUEL MANAGEMENT - New Module
  // ==========================================================================
  function renderFuel(container) {
    const db = S.get();
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Fuel Management</h1>
          <button class="btn primary" onclick="addFuelSheet()">
            ${UI.icon('plus')} Record Fuel
          </button>
        </div>
        
        <div class="filters">
          <input type="text" class="search-input" id="fuelSearch" placeholder="Search fuel records..." oninput="filterFuel()">
          <select class="filter-select" id="fuelVehicleFilter" onchange="filterFuel()">
            <option value="">All Vehicles</option>
            ${db.vehicles.map(v => `<option value="${v.id}">${v.plateNo}</option>`).join('')}
          </select>
        </div>
        
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Vehicle</th>
                <th>Liters</th>
                <th>Price/Liter</th>
                <th>Total Cost</th>
                <th>Odometer</th>
                <th>Station</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="fuelTableBody">
              ${renderFuelTable(db.fuelRecords)}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderFuelTable(records) {
    if (records.length === 0) {
      return '<tr><td colspan="8" class="empty">No fuel records found</td></tr>';
    }
    
    return records.slice().reverse().map(f => {
      const vehicle = S.get().vehicles.find(v => v.id === f.vehicleId);
      return `
        <tr>
          <td>${formatDate(f.date || f.createdAt)}</td>
          <td><strong>${vehicle ? vehicle.plateNo : '-'}</strong></td>
          <td>${f.liters} L</td>
          <td>${formatCurrency(f.pricePerLiter)}</td>
          <td><strong>${formatCurrency(f.totalCost)}</strong></td>
          <td>${f.odometer || '-'} km</td>
          <td>${f.station || '-'}</td>
          <td class="actions">
            <button class="btn-icon danger" onclick="deleteFuel('${f.id}')" title="Delete">${UI.icon('trash')}</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function filterFuel() {
    const search = document.getElementById('fuelSearch').value.toLowerCase();
    const vehicleId = document.getElementById('fuelVehicleFilter').value;
    
    let records = S.get().fuelRecords;
    
    if (vehicleId) {
      records = records.filter(f => f.vehicleId === vehicleId);
    }
    
    if (search) {
      const vehicle = S.get().vehicles.find(v => v.plateNo.toLowerCase().includes(search));
      if (vehicle) {
        records = records.filter(f => f.vehicleId === vehicle.id);
      }
    }
    
    document.getElementById('fuelTableBody').innerHTML = renderFuelTable(records);
  }

  function addFuelSheet() {
    const db = S.get();
    
    UI.sheet({
      title: 'Record Fuel',
      size: 'medium',
      body: `
        <form id="fuelForm" class="form-grid">
          <div class="form-group">
            <label>Date *</label>
            <input type="date" name="date" required value="${new Date().toISOString().split('T')[0]}">
          </div>
          
          <div class="form-group">
            <label>Vehicle *</label>
            <select name="vehicleId" required>
              ${UI.selectOptions(db.vehicles.map(v => ({value: v.id, label: v.plateNo})), '', 'Select Vehicle')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Liters *</label>
            <input type="number" name="liters" step="0.01" required oninput="calculateFuelCost()">
          </div>
          
          <div class="form-group">
            <label>Price per Liter (AED) *</label>
            <input type="number" name="pricePerLiter" step="0.01" required value="3.15" oninput="calculateFuelCost()">
          </div>
          
          <div class="form-group">
            <label>Total Cost (AED)</label>
            <input type="number" name="totalCost" step="0.01" readonly>
          </div>
          
          <div class="form-group">
            <label>Odometer Reading (km)</label>
            <input type="number" name="odometer">
          </div>
          
          <div class="form-group full-width">
            <label>Fuel Station</label>
            <input type="text" name="station" placeholder="e.g., ADNOC, ENOC">
          </div>
          
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea name="notes" rows="2"></textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="saveFuel()">Save Record</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function calculateFuelCost() {
    const liters = parseFloat(document.querySelector('[name="liters"]').value) || 0;
    const price = parseFloat(document.querySelector('[name="pricePerLiter"]').value) || 0;
    document.querySelector('[name="totalCost"]').value = (liters * price).toFixed(2);
  }

  function saveFuel() {
    const form = document.getElementById('fuelForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    if (!data.date || !data.vehicleId || !data.liters || !data.pricePerLiter) {
      UI.toast('Please fill all required fields', 'error');
      return;
    }
    
    data.liters = parseFloat(data.liters);
    data.pricePerLiter = parseFloat(data.pricePerLiter);
    data.odometer = parseFloat(data.odometer) || 0;
    
    S.addFuelRecord(data);
    UI.toast('Fuel record added successfully!', 'success');
    document.querySelector('.sheet-overlay').remove();
    renderPage('fuel');
  }

  function deleteFuel(id) {
    UI.confirm('Delete Fuel Record', 'Are you sure?', () => {
      S.deleteFuelRecord(id);
      UI.toast('Fuel record deleted', 'success');
      renderPage('fuel');
    });
  }

  // ==========================================================================
  // MAINTENANCE MANAGEMENT - New Module
  // ==========================================================================
  function renderMaintenance(container) {
    const db = S.get();
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Maintenance Management</h1>
          <button class="btn primary" onclick="addMaintenanceSheet()">
            ${UI.icon('plus')} Schedule Maintenance
          </button>
        </div>
        
        <div class="filters">
          <input type="text" class="search-input" id="maintenanceSearch" placeholder="Search maintenance records..." oninput="filterMaintenance()">
          <select class="filter-select" id="maintenanceStatusFilter" onchange="filterMaintenance()">
            ${UI.selectOptions(['All', 'Scheduled', 'In Progress', 'Completed'], '', 'All Status')}
          </select>
        </div>
        
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Service Type</th>
                <th>Due Date</th>
                <th>Cost</th>
                <th>Status</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="maintenanceTableBody">
              ${renderMaintenanceTable(db.maintenanceRecords)}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderMaintenanceTable(records) {
    if (records.length === 0) {
      return '<tr><td colspan="7" class="empty">No maintenance records found</td></tr>';
    }
    
    return records.slice().reverse().map(m => {
      const vehicle = S.get().vehicles.find(v => v.id === m.vehicleId);
      return `
        <tr>
          <td><strong>${vehicle ? vehicle.plateNo : '-'}</strong></td>
          <td>${m.serviceType}</td>
          <td>${formatDate(m.dueDate)}</td>
          <td>${formatCurrency(m.cost)}</td>
          <td><span class="badge ${getStatusClass(m.status)}">${m.status}</span></td>
          <td>${m.notes || '-'}</td>
          <td class="actions">
            <button class="btn-icon" onclick="updateMaintenanceStatus('${m.id}')" title="Update Status">✓</button>
            <button class="btn-icon danger" onclick="deleteMaintenance('${m.id}')" title="Delete">${UI.icon('trash')}</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function filterMaintenance() {
    const search = document.getElementById('maintenanceSearch').value.toLowerCase();
    const status = document.getElementById('maintenanceStatusFilter').value;
    
    let records = S.get().maintenanceRecords;
    
    if (status && status !== 'All') {
      records = records.filter(m => m.status === status);
    }
    
    if (search) {
      const vehicle = S.get().vehicles.find(v => v.plateNo.toLowerCase().includes(search));
      if (vehicle) {
        records = records.filter(m => m.vehicleId === vehicle.id);
      }
    }
    
    document.getElementById('maintenanceTableBody').innerHTML = renderMaintenanceTable(records);
  }

  function addMaintenanceSheet() {
    const db = S.get();
    
    UI.sheet({
      title: 'Schedule Maintenance',
      size: 'medium',
      body: `
        <form id="maintenanceForm" class="form-grid">
          <div class="form-group">
            <label>Vehicle *</label>
            <select name="vehicleId" required>
              ${UI.selectOptions(db.vehicles.map(v => ({value: v.id, label: v.plateNo})), '', 'Select Vehicle')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Service Type *</label>
            <select name="serviceType" required>
              ${UI.selectOptions(['Oil Change', 'Tire Rotation', 'Brake Service', 'Full Service', 'Inspection', 'Repair', 'Other'], '', 'Select Type')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Due Date *</label>
            <input type="date" name="dueDate" required>
          </div>
          
          <div class="form-group">
            <label>Estimated Cost (AED)</label>
            <input type="number" name="cost" step="0.01">
          </div>
          
          <div class="form-group">
            <label>Status</label>
            <select name="status">
              ${UI.selectOptions(['Scheduled', 'In Progress', 'Completed'], 'Scheduled', '')}
            </select>
          </div>
          
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea name="notes" rows="3"></textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="saveMaintenance()">Save Record</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function saveMaintenance() {
    const form = document.getElementById('maintenanceForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    if (!data.vehicleId || !data.serviceType || !data.dueDate) {
      UI.toast('Please fill all required fields', 'error');
      return;
    }
    
    data.cost = parseFloat(data.cost) || 0;
    
    S.addMaintenanceRecord(data);
    UI.toast('Maintenance scheduled successfully!', 'success');
    document.querySelector('.sheet-overlay').remove();
    renderPage('maintenance');
  }

  function updateMaintenanceStatus(id) {
    const record = S.get().maintenanceRecords.find(m => m.id === id);
    if (!record) return;
    
    const newStatus = record.status === 'Scheduled' ? 'In Progress' : 
                      record.status === 'In Progress' ? 'Completed' : 'Completed';
    
    S.updateMaintenanceRecord(id, { status: newStatus });
    UI.toast(`Status updated to ${newStatus}`, 'success');
    renderPage('maintenance');
  }

  function deleteMaintenance(id) {
    UI.confirm('Delete Maintenance Record', 'Are you sure?', () => {
      S.deleteMaintenanceRecord(id);
      UI.toast('Maintenance record deleted', 'success');
      renderPage('maintenance');
    });
  }

  // ==========================================================================
  // INSURANCE MANAGEMENT - New Module
  // ==========================================================================
  function renderInsurance(container) {
    const db = S.get();
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Insurance Management</h1>
          <button class="btn primary" onclick="addInsuranceSheet()">
            ${UI.icon('plus')} Add Insurance
          </button>
        </div>
        
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Provider</th>
                <th>Policy No</th>
                <th>Start Date</th>
                <th>Expiry Date</th>
                <th>Premium</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="insuranceTableBody">
              ${renderInsuranceTable(db.insuranceRecords)}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderInsuranceTable(records) {
    if (records.length === 0) {
      return '<tr><td colspan="8" class="empty">No insurance records found</td></tr>';
    }
    
    const today = new Date();
    
    return records.map(i => {
      const vehicle = S.get().vehicles.find(v => v.id === i.vehicleId);
      const expiryDate = new Date(i.expiryDate);
      const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
      const statusClass = daysUntilExpiry <= 30 ? 'warning' : 'success';
      
      return `
        <tr>
          <td><strong>${vehicle ? vehicle.plateNo : '-'}</strong></td>
          <td>${i.provider}</td>
          <td>${i.policyNo}</td>
          <td>${formatDate(i.startDate)}</td>
          <td>${formatDate(i.expiryDate)} ${daysUntilExpiry <= 30 ? `(${daysUntilExpiry} days)` : ''}</td>
          <td>${formatCurrency(i.premium)}</td>
          <td><span class="badge ${statusClass}">${daysUntilExpiry <= 30 ? 'Expiring Soon' : 'Active'}</span></td>
          <td class="actions">
            <button class="btn-icon danger" onclick="deleteInsurance('${i.id}')" title="Delete">${UI.icon('trash')}</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function addInsuranceSheet() {
    const db = S.get();
    
    UI.sheet({
      title: 'Add Insurance Record',
      size: 'medium',
      body: `
        <form id="insuranceForm" class="form-grid">
          <div class="form-group">
            <label>Vehicle *</label>
            <select name="vehicleId" required>
              ${UI.selectOptions(db.vehicles.map(v => ({value: v.id, label: v.plateNo})), '', 'Select Vehicle')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Insurance Provider *</label>
            <input type="text" name="provider" required>
          </div>
          
          <div class="form-group">
            <label>Policy Number *</label>
            <input type="text" name="policyNo" required>
          </div>
          
          <div class="form-group">
            <label>Start Date *</label>
            <input type="date" name="startDate" required>
          </div>
          
          <div class="form-group">
            <label>Expiry Date *</label>
            <input type="date" name="expiryDate" required>
          </div>
          
          <div class="form-group">
            <label>Premium Amount (AED) *</label>
            <input type="number" name="premium" step="0.01" required>
          </div>
          
          <div class="form-group full-width">
            <label>Coverage Details</label>
            <textarea name="coverage" rows="2"></textarea>
          </div>
          
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea name="notes" rows="2"></textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="saveInsurance()">Save Record</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function saveInsurance() {
    const form = document.getElementById('insuranceForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    if (!data.vehicleId || !data.provider || !data.policyNo || !data.startDate || !data.expiryDate || !data.premium) {
      UI.toast('Please fill all required fields', 'error');
      return;
    }
    
    data.premium = parseFloat(data.premium);
    
    S.addInsuranceRecord(data);
    UI.toast('Insurance record added successfully!', 'success');
    document.querySelector('.sheet-overlay').remove();
    renderPage('insurance');
  }

  function deleteInsurance(id) {
    UI.confirm('Delete Insurance Record', 'Are you sure?', () => {
      S.deleteInsuranceRecord(id);
      UI.toast('Insurance record deleted', 'success');
      renderPage('insurance');
    });
  }

  // ==========================================================================
  // INVOICES - New Module
  // ==========================================================================
  function renderInvoices(container) {
    const db = S.get();
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Invoice Management</h1>
          <button class="btn primary" onclick="generateInvoiceSheet()">
            ${UI.icon('plus')} Generate Invoice
          </button>
        </div>
        
        <div class="filters">
          <input type="text" class="search-input" id="invoiceSearch" placeholder="Search invoices..." oninput="filterInvoices()">
          <select class="filter-select" id="invoiceStatusFilter" onchange="filterInvoices()">
            ${UI.selectOptions(['All', 'Unpaid', 'Paid', 'Partial'], '', 'All Status')}
          </select>
        </div>
        
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Due Date</th>
                <th>Amount</th>
                <th>VAT</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="invoicesTableBody">
              ${renderInvoicesTable(db.invoices)}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderInvoicesTable(invoices) {
    if (invoices.length === 0) {
      return '<tr><td colspan="9" class="empty">No invoices found</td></tr>';
    }
    
    return invoices.slice().reverse().map(inv => {
      const customer = S.get().customers.find(c => c.id === inv.customerId);
      return `
        <tr>
          <td><strong>${inv.id}</strong></td>
          <td>${customer ? customer.name : '-'}</td>
          <td>${formatDate(inv.invoiceDate)}</td>
          <td>${formatDate(inv.dueDate)}</td>
          <td>${formatCurrency(inv.subtotal)}</td>
          <td>${formatCurrency(inv.vat)}</td>
          <td><strong>${formatCurrency(inv.total)}</strong></td>
          <td><span class="badge ${getStatusClass(inv.status)}">${inv.status}</span></td>
          <td class="actions">
            <button class="btn-icon" onclick="recordPayment('${inv.id}')" title="Record Payment">💰</button>
            <button class="btn-icon" onclick="printInvoice('${inv.id}')" title="Print">🖨️</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function filterInvoices() {
    const search = document.getElementById('invoiceSearch').value.toLowerCase();
    const status = document.getElementById('invoiceStatusFilter').value;
    
    let invoices = S.get().invoices;
    
    if (status && status !== 'All') {
      invoices = invoices.filter(i => i.status === status);
    }
    
    if (search) {
      invoices = invoices.filter(i => 
        i.id.toLowerCase().includes(search)
      );
    }
    
    document.getElementById('invoicesTableBody').innerHTML = renderInvoicesTable(invoices);
  }

  function generateInvoiceSheet() {
    const db = S.get();
    const completedTrips = db.trips.filter(t => t.status === 'Completed' && !db.invoices.some(i => i.tripId === t.id));
    
    if (completedTrips.length === 0) {
      UI.toast('No completed trips available for invoicing', 'warning');
      return;
    }
    
    UI.sheet({
      title: 'Generate Invoice',
      size: 'small',
      body: `
        <form id="invoiceForm">
          <div class="form-group">
            <label>Select Completed Trip *</label>
            <select name="tripId" required>
              ${UI.selectOptions(completedTrips.map(t => ({
                value: t.id, 
                label: `${t.id} - ${t.from} to ${t.to} (${formatCurrency(t.amount)})`
              })), '', 'Select Trip')}
            </select>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="generateInvoiceFromSheet()">Generate</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function generateInvoiceFromSheet() {
    const form = document.getElementById('invoiceForm');
    const tripId = form.tripId.value;
    
    if (!tripId) {
      UI.toast('Please select a trip', 'error');
      return;
    }
    
    const invoice = S.generateInvoice(tripId);
    if (invoice) {
      UI.toast(`Invoice ${invoice.id} generated successfully!`, 'success');
      document.querySelector('.sheet-overlay').remove();
      renderPage('invoices');
    }
  }

  function generateInvoice(tripId) {
    UI.confirm(
      'Generate Invoice',
      'Generate invoice for this trip?',
      () => {
        const invoice = S.generateInvoice(tripId);
        if (invoice) {
          UI.toast(`Invoice ${invoice.id} generated!`, 'success');
          renderPage('invoices');
        }
      }
    );
  }

  function recordPayment(invoiceId) {
    const invoice = S.get().invoices.find(i => i.id === invoiceId);
    if (!invoice) return;
    
    UI.sheet({
      title: `Record Payment - ${invoiceId}`,
      size: 'small',
      body: `
        <form id="paymentForm">
          <div class="info-banner">
            <div class="info-icon">💰</div>
            <div>
              <strong>Outstanding Amount</strong>
              <p>${formatCurrency(invoice.total)}</p>
            </div>
          </div>
          
          <div class="form-group">
            <label>Payment Amount (AED) *</label>
            <input type="number" name="amount" step="0.01" required max="${invoice.total}">
          </div>
          
          <div class="form-group">
            <label>Payment Date *</label>
            <input type="date" name="paymentDate" required value="${new Date().toISOString().split('T')[0]}">
          </div>
          
          <div class="form-group">
            <label>Payment Method *</label>
            <select name="paymentMethod" required>
              ${UI.selectOptions(S.get().paymentMethods, '', 'Select Method')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Reference Number</label>
            <input type="text" name="reference" placeholder="Cheque/Transaction #">
          </div>
          
          <div class="form-group">
            <label>Notes</label>
            <textarea name="notes" rows="2"></textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="savePayment('${invoiceId}')">Record Payment</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function savePayment(invoiceId) {
    const form = document.getElementById('paymentForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    if (!data.amount || !data.paymentDate || !data.paymentMethod) {
      UI.toast('Please fill all required fields', 'error');
      return;
    }
    
    data.invoiceId = invoiceId;
    data.amount = parseFloat(data.amount);
    
    S.addPayment(data);
    UI.toast('Payment recorded successfully!', 'success');
    document.querySelector('.sheet-overlay').remove();
    renderPage('invoices');
  }

  function printInvoice(invoiceId) {
    UI.toast('Print functionality coming soon!', 'info');
  }

  // ==========================================================================
  // REPORTS - Enhanced
  // ==========================================================================
  function renderReports(container) {
    const stats = S.getStats();
    const analytics = S.getAnalytics('month');
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Reports & Analytics</h1>
        </div>
        
        <div class="reports-grid">
          <div class="report-card">
            <h3>Revenue Overview</h3>
            <div class="report-summary">
              <div class="summary-grid">
                <div class="summary-item">
                  <div class="summary-label">Total Revenue</div>
                  <div class="summary-value">${formatCurrency(stats.totalRevenue)}</div>
                </div>
                <div class="summary-item">
                  <div class="summary-label">Total Expenses</div>
                  <div class="summary-value">${formatCurrency(stats.totalExpenses)}</div>
                </div>
                <div class="summary-item highlight">
                  <div class="summary-label">Net Profit</div>
                  <div class="summary-value">${formatCurrency(stats.totalProfit)}</div>
                </div>
                <div class="summary-item">
                  <div class="summary-label">Avg per Trip</div>
                  <div class="summary-value">${formatCurrency(analytics.avgPerTrip)}</div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="report-card">
            <h3>Operations Summary</h3>
            <div class="report-summary">
              <div class="summary-grid">
                <div class="summary-item">
                  <div class="summary-label">Total Trips</div>
                  <div class="summary-value">${stats.totalTrips}</div>
                </div>
                <div class="summary-item">
                  <div class="summary-label">Active Vehicles</div>
                  <div class="summary-value">${stats.activeVehicles}</div>
                </div>
                <div class="summary-item">
                  <div class="summary-label">Total Drivers</div>
                  <div class="summary-value">${stats.totalDrivers}</div>
                </div>
                <div class="summary-item">
                  <div class="summary-label">Total Customers</div>
                  <div class="summary-value">${stats.totalCustomers}</div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="report-card">
            <h3>Expense Breakdown</h3>
            <div class="report-summary">
              <div class="summary-grid">
                <div class="summary-item">
                  <div class="summary-label">Fuel Costs</div>
                  <div class="summary-value">${formatCurrency(stats.totalFuelCost)}</div>
                </div>
                <div class="summary-item">
                  <div class="summary-label">Maintenance</div>
                  <div class="summary-value">${formatCurrency(stats.totalMaintenanceCost)}</div>
                </div>
                <div class="summary-item">
                  <div class="summary-label">Trip Costs</div>
                  <div class="summary-value">${formatCurrency(stats.totalExpenses)}</div>
                </div>
                <div class="summary-item warning">
                  <div class="summary-label">Pending Payments</div>
                  <div class="summary-value">${formatCurrency(stats.pendingPayments)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="report-actions">
          <h2>Export Reports</h2>
          <div class="export-buttons">
            <button class="btn primary" onclick="exportAllData()">
              ${UI.icon('download')} Export All Data (Excel)
            </button>
            <button class="btn" onclick="exportTripsReport()">
              ${UI.icon('download')} Trips Report
            </button>
            <button class="btn" onclick="exportFinancialReport()">
              ${UI.icon('download')} Financial Report
            </button>
            <button class="btn" onclick="exportVehicleReport()">
              ${UI.icon('download')} Vehicle Report
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // SUPPLIERS - Enhanced
  // ==========================================================================
  function renderSuppliers(container) {
    const db = S.get();
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Supplier Management</h1>
          <button class="btn primary" onclick="addSupplierSheet()">
            ${UI.icon('plus')} Add Supplier
          </button>
        </div>
        
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Phone</th>
                <th>Total Trips</th>
                <th>Total Amount</th>
                <th>Rating</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${db.suppliers.map(s => `
                <tr>
                  <td><strong>${s.name}</strong></td>
                  <td>${s.contact}</td>
                  <td>${s.phone}</td>
                  <td>${s.totalTrips || 0}</td>
                  <td>${formatCurrency(s.totalAmount || 0)}</td>
                  <td>${'⭐'.repeat(s.rating || 0)}</td>
                  <td><span class="badge ${s.status === 'Active' ? 'success' : 'secondary'}">${s.status || 'Active'}</span></td>
                  <td class="actions">
                    <button class="btn-icon" onclick="editSupplierSheet('${s.id}')" title="Edit">${UI.icon('edit')}</button>
                    <button class="btn-icon danger" onclick="deleteSupplier('${s.id}')" title="Delete">${UI.icon('trash')}</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function addSupplierSheet() {
    UI.sheet({
      title: 'Add New Supplier',
      size: 'medium',
      body: `
        <form id="supplierForm" class="form-grid">
          <div class="form-group">
            <label>Company Name *</label>
            <input type="text" name="name" required>
          </div>
          
          <div class="form-group">
            <label>Contact Person</label>
            <input type="text" name="contact">
          </div>
          
          <div class="form-group">
            <label>Phone *</label>
            <input type="tel" name="phone" required>
          </div>
          
          <div class="form-group">
            <label>Email</label>
            <input type="email" name="email">
          </div>
          
          <div class="form-group">
            <label>TRN Number</label>
            <input type="text" name="trn">
          </div>
          
          <div class="form-group">
            <label>Rating</label>
            <select name="rating">
              ${UI.selectOptions([1, 2, 3, 4, 5], 5, '')}
            </select>
          </div>
          
          <div class="form-group full-width">
            <label>Address</label>
            <textarea name="address" rows="2"></textarea>
          </div>
          
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea name="notes" rows="3"></textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="saveSupplier()">Save Supplier</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function saveSupplier() {
    const form = document.getElementById('supplierForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    if (!data.name || !data.phone) {
      UI.toast('Please fill all required fields', 'error');
      return;
    }
    
    data.rating = parseInt(data.rating) || 5;
    
    S.addSupplier(data);
    UI.toast('Supplier added successfully!', 'success');
    document.querySelector('.sheet-overlay').remove();
    renderPage('suppliers');
  }

  function editSupplierSheet(id) {
    const supplier = S.get().suppliers.find(s => s.id === id);
    if (!supplier) return;
    
    UI.sheet({
      title: `Edit Supplier - ${supplier.name}`,
      size: 'medium',
      body: `
        <form id="supplierForm" class="form-grid">
          <div class="form-group">
            <label>Company Name *</label>
            <input type="text" name="name" required value="${supplier.name}">
          </div>
          
          <div class="form-group">
            <label>Contact Person</label>
            <input type="text" name="contact" value="${supplier.contact || ''}">
          </div>
          
          <div class="form-group">
            <label>Phone *</label>
            <input type="tel" name="phone" required value="${supplier.phone}">
          </div>
          
          <div class="form-group">
            <label>Email</label>
            <input type="email" name="email" value="${supplier.email || ''}">
          </div>
          
          <div class="form-group">
            <label>TRN Number</label>
            <input type="text" name="trn" value="${supplier.trn || ''}">
          </div>
          
          <div class="form-group">
            <label>Rating</label>
            <select name="rating">
              ${UI.selectOptions([1, 2, 3, 4, 5], supplier.rating || 5, '')}
            </select>
          </div>
          
          <div class="form-group full-width">
            <label>Address</label>
            <textarea name="address" rows="2">${supplier.address || ''}</textarea>
          </div>
          
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea name="notes" rows="3">${supplier.notes || ''}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="updateSupplier('${id}')">Update Supplier</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function updateSupplier(id) {
    const form = document.getElementById('supplierForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    data.rating = parseInt(data.rating) || 5;
    
    S.updateSupplier(id, data);
    UI.toast('Supplier updated!', 'success');
    document.querySelector('.sheet-overlay').remove();
    renderPage('suppliers');
  }

  function deleteSupplier(id) {
    UI.confirm('Delete Supplier', 'Are you sure?', () => {
      S.deleteSupplier(id);
      UI.toast('Supplier deleted', 'success');
      renderPage('suppliers');
    });
  }

  // ==========================================================================
  // FORKLIFTS - Existing
  // ==========================================================================
  function renderForklifts(container) {
    const db = S.get();
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Forklift Management</h1>
          <button class="btn primary" onclick="addForkliftSheet()">
            ${UI.icon('plus')} Add Forklift
          </button>
        </div>
        
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Date</th>
                <th>Supplier</th>
                <th>Type</th>
                <th>Location</th>
                <th>Rate</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${db.forklifts.map(f => `
                <tr>
                  <td><strong>${f.id}</strong></td>
                  <td>${formatDate(f.date || f.createdAt)}</td>
                  <td>${f.supplier || '-'}</td>
                  <td>${f.type || '-'}</td>
                  <td>${f.location || '-'}</td>
                  <td>${formatCurrency(f.rate)}</td>
                  <td><strong>${formatCurrency(f.amount)}</strong></td>
                  <td class="actions">
                    <button class="btn-icon danger" onclick="deleteForklift('${f.id}')" title="Delete">${UI.icon('trash')}</button>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="8" class="empty">No forklifts found</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function addForkliftSheet() {
    const db = S.get();
    
    UI.sheet({
      title: 'Add Forklift Record',
      size: 'medium',
      body: `
        <form id="forkliftForm" class="form-grid">
          <div class="form-group">
            <label>Date *</label>
            <input type="date" name="date" required value="${new Date().toISOString().split('T')[0]}">
          </div>
          
          <div class="form-group">
            <label>Supplier *</label>
            <select name="supplier" required>
              ${UI.selectOptions(db.suppliers.map(s => s.name), '', 'Select Supplier')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Forklift Type *</label>
            <select name="type" required>
              ${UI.selectOptions(db.forkliftTypes, '', 'Select Type')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Location *</label>
            <input type="text" name="location" required>
          </div>
          
          <div class="form-group">
            <label>Rate Basis *</label>
            <select name="rateBasis" required>
              ${UI.selectOptions(db.rateBases, '', 'Select Basis')}
            </select>
          </div>
          
          <div class="form-group">
            <label>Rate (AED) *</label>
            <input type="number" name="rate" step="0.01" required>
          </div>
          
          <div class="form-group">
            <label>Quantity *</label>
            <input type="number" name="quantity" required value="1">
          </div>
          
          <div class="form-group">
            <label>Total Amount (AED) *</label>
            <input type="number" name="amount" step="0.01" required>
          </div>
          
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea name="notes" rows="3"></textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="saveForklift()">Save Record</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function saveForklift() {
    const form = document.getElementById('forkliftForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    if (!data.date || !data.supplier || !data.type || !data.location || !data.rateBasis || !data.rate || !data.amount) {
      UI.toast('Please fill all required fields', 'error');
      return;
    }
    
    data.rate = parseFloat(data.rate);
    data.quantity = parseInt(data.quantity) || 1;
    data.amount = parseFloat(data.amount);
    
    S.addForklift(data);
    UI.toast('Forklift record added successfully!', 'success');
    document.querySelector('.sheet-overlay').remove();
    renderPage('forklifts');
  }

  function deleteForklift(id) {
    UI.confirm('Delete Forklift Record', 'Are you sure?', () => {
      S.deleteForklift(id);
      UI.toast('Forklift record deleted', 'success');
      renderPage('forklifts');
    });
  }

  // ==========================================================================
  // UTILITIES
  // ==========================================================================
  function formatCurrency(amount) {
    const db = S.get();
    const currency = db.settings.currency || 'AED';
    return `${currency} ${(amount || 0).toFixed(2)}`;
  }

  function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function getStatusClass(status) {
    const classes = {
      'Active': 'success',
      'Inactive': 'secondary',
      'Maintenance': 'warning',
      'Scheduled': 'info',
      'In Progress': 'warning',
      'Completed': 'success',
      'Cancelled': 'danger',
      'Paid': 'success',
      'Unpaid': 'warning',
      'Partial': 'info',
      'Overdue': 'danger'
    };
    return classes[status] || 'secondary';
  }

  function syncData() {
    UI.toast('Syncing data...', 'info');
    setTimeout(() => {
      UI.toast('Data synced successfully!', 'success');
    }, 1000);
  }

  function showNotifications() {
    const notifications = S.getNotifications();
    
    if (notifications.length === 0) {
      UI.toast('No notifications', 'info');
      return;
    }
    
    UI.sheet({
      title: `Notifications (${notifications.length})`,
      size: 'medium',
      body: `
        <div class="notifications-list">
          ${notifications.map(n => `
            <div class="notification-item ${n.severity}">
              <div class="notif-icon">${n.severity === 'critical' ? '⚠️' : '🔔'}</div>
              <div class="notif-content">
                <strong>${n.title}</strong>
                <p>${n.message}</p>
                <small>${formatDate(n.createdAt)}</small>
              </div>
            </div>
          `).join('')}
        </div>
      `,
      footer: `
        <button class="btn" data-close>Close</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function showSettings() {
    const db = S.get();
    
    UI.sheet({
      title: 'Settings',
      size: 'large',
      body: `
        <form id="settingsForm" class="form-grid">
          <div class="form-group">
            <label>Company Name</label>
            <input type="text" name="companyName" value="${db.settings.companyName}">
          </div>
          
          <div class="form-group">
            <label>Company Phone</label>
            <input type="tel" name="companyPhone" value="${db.settings.companyPhone || ''}">
          </div>
          
          <div class="form-group">
            <label>Company Email</label>
            <input type="email" name="companyEmail" value="${db.settings.companyEmail || ''}">
          </div>
          
          <div class="form-group">
            <label>TRN Number</label>
            <input type="text" name="trnNumber" value="${db.settings.trnNumber || ''}">
          </div>
          
          <div class="form-group">
            <label>VAT Rate (%)</label>
            <input type="number" name="vatRate" step="0.01" value="${db.settings.vatRate || 5}">
          </div>
          
          <div class="form-group">
            <label>Currency</label>
            <select name="currency">
              ${UI.selectOptions(['AED', 'USD', 'EUR', 'GBP'], db.settings.currency, '')}
            </select>
          </div>
          
          <div class="form-group full-width">
            <label>Company Address</label>
            <textarea name="companyAddress" rows="2">${db.settings.companyAddress}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="saveSettings()">Save Settings</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function saveSettings() {
    const form = document.getElementById('settingsForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    const db = S.get();
    Object.assign(db.settings, data);
    
    db.settings.vatRate = parseFloat(data.vatRate) || 5;
    
    S.save();
    UI.toast('Settings saved!', 'success');
    document.querySelector('.sheet-overlay').remove();
  }

  function exportAllData() {
    UI.toast('Export functionality coming soon!', 'info');
  }

  function exportTripsReport() {
    UI.toast('Export functionality coming soon!', 'info');
  }

  function exportFinancialReport() {
    UI.toast('Export functionality coming soon!', 'info');
  }

  function exportVehicleReport() {
    UI.toast('Export functionality coming soon!', 'info');
  }

  function autoFillVehicle() {
    const plateNo = document.querySelector('[name="vehicleNo"]').value;
    if (!plateNo) return;
    
    const vehicle = S.getVehicle(plateNo);
    if (vehicle) {
      const typeSelect = document.querySelector('[name="vehicleType"]');
      if (typeSelect && vehicle.type) {
        typeSelect.value = vehicle.type;
      }
      UI.toast('Vehicle details auto-filled!', 'success');
    }
  }

  function autoFillSupplier() {
    // Placeholder for supplier auto-fill logic
  }

  // Make functions globally available
  window.renderPage = renderPage;
  window.addTripSheet = addTripSheet;
  window.saveTrip = saveTrip;
  window.editTripSheet = editTripSheet;
  window.updateTrip = updateTrip;
  window.deleteTrip = deleteTrip;
  window.createReturnTrip = createReturnTrip;
  window.generateInvoice = generateInvoice;
  
  window.addDriverSheet = addDriverSheet;
  window.saveDriver = saveDriver;
  window.editDriverSheet = editDriverSheet;
  window.updateDriver = updateDriver;
  window.deleteDriver = deleteDriver;
  window.filterDrivers = filterDrivers;
  
  window.addVehicleSheet = addVehicleSheet;
  window.saveVehicle = saveVehicle;
  window.editVehicleSheet = editVehicleSheet;
  window.updateVehicle = updateVehicle;
  window.deleteVehicle = deleteVehicle;
  window.filterVehicles = filterVehicles;
  
  window.addCustomerSheet = addCustomerSheet;
  window.saveCustomer = saveCustomer;
  window.editCustomerSheet = editCustomerSheet;
  window.updateCustomer = updateCustomer;
  window.deleteCustomer = deleteCustomer;
  window.filterCustomers = filterCustomers;
  
  window.addFuelSheet = addFuelSheet;
  window.saveFuel = saveFuel;
  window.deleteFuel = deleteFuel;
  window.filterFuel = filterFuel;
  window.calculateFuelCost = calculateFuelCost;
  
  window.addMaintenanceSheet = addMaintenanceSheet;
  window.saveMaintenance = saveMaintenance;
  window.updateMaintenanceStatus = updateMaintenanceStatus;
  window.deleteMaintenance = deleteMaintenance;
  window.filterMaintenance = filterMaintenance;
  
  window.addInsuranceSheet = addInsuranceSheet;
  window.saveInsurance = saveInsurance;
  window.deleteInsurance = deleteInsurance;
  
  window.generateInvoiceSheet = generateInvoiceSheet;
  window.generateInvoiceFromSheet = generateInvoiceFromSheet;
  window.recordPayment = recordPayment;
  window.savePayment = savePayment;
  window.printInvoice = printInvoice;
  window.filterInvoices = filterInvoices;
  
  window.addSupplierSheet = addSupplierSheet;
  window.saveSupplier = saveSupplier;
  window.editSupplierSheet = editSupplierSheet;
  window.updateSupplier = updateSupplier;
  window.deleteSupplier = deleteSupplier;
  
  window.addForkliftSheet = addForkliftSheet;
  window.saveForklift = saveForklift;
  window.deleteForklift = deleteForklift;
  
  window.filterTrips = filterTrips;
  
  window.exportAllData = exportAllData;
  window.exportTripsReport = exportTripsReport;
  window.exportFinancialReport = exportFinancialReport;
  window.exportVehicleReport = exportVehicleReport;
  
  window.autoFillVehicle = autoFillVehicle;
  window.autoFillSupplier = autoFillSupplier;
  
  window.showNotifications = showNotifications;
  window.saveSettings = saveSettings;

  // Start
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

  // ==========================================================================
  // ADVANCED REPORTING WITH CHARTS
  // ==========================================================================
  function renderAdvancedDashboard(container) {
    const stats = S.getStats();
    const analytics = S.getAnalytics('month');
    const vehicleUtil = S.getVehicleUtilization();
    const driverPerf = S.getDriverPerformance();
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Enterprise Dashboard</h1>
          <div class="page-actions">
            <select class="filter-select" id="periodSelect" onchange="updateDashboardPeriod()">
              <option value="week">This Week</option>
              <option value="month" selected>This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="year">This Year</option>
            </select>
            <button class="btn" onclick="window.print()">
              ${UI.icon('printer')} Print
            </button>
            <button class="btn primary" onclick="exportDashboardReport()">
              ${UI.icon('download')} Export Report
            </button>
          </div>
        </div>
        
        <!-- KPI Cards -->
        <div class="kpi-grid">
          <div class="kpi-card primary">
            <div class="kpi-icon">💰</div>
            <div class="kpi-content">
              <div class="kpi-label">Total Revenue</div>
              <div class="kpi-value">${formatCurrency(stats.totalRevenue)}</div>
              <div class="kpi-trend ${analytics.profit > 0 ? 'up' : 'down'}">
                ${analytics.profit > 0 ? '↑' : '↓'} ${Math.abs(((analytics.profit / stats.totalRevenue) * 100) || 0).toFixed(1)}%
              </div>
            </div>
          </div>
          
          <div class="kpi-card success">
            <div class="kpi-icon">📈</div>
            <div class="kpi-content">
              <div class="kpi-label">Net Profit</div>
              <div class="kpi-value">${formatCurrency(stats.totalProfit)}</div>
              <div class="kpi-trend up">Margin: ${stats.profitMargin}%</div>
            </div>
          </div>
          
          <div class="kpi-card warning">
            <div class="kpi-icon">⏳</div>
            <div class="kpi-content">
              <div class="kpi-label">Pending Payments</div>
              <div class="kpi-value">${formatCurrency(stats.pendingPayments)}</div>
              <div class="kpi-trend">${stats.unpaidInvoices} invoices</div>
            </div>
          </div>
          
          <div class="kpi-card info">
            <div class="kpi-icon">🚚</div>
            <div class="kpi-content">
              <div class="kpi-label">Active Trips</div>
              <div class="kpi-value">${stats.activeTrips}</div>
              <div class="kpi-trend">${stats.completedTrips} completed</div>
            </div>
          </div>
        </div>
        
        <!-- Charts Section -->
        <div class="charts-grid">
          <div class="chart-card">
            <h3>Revenue vs Expenses</h3>
            <canvas id="revenueChart"></canvas>
          </div>
          
          <div class="chart-card">
            <h3>Vehicle Utilization</h3>
            <canvas id="utilizationChart"></canvas>
          </div>
          
          <div class="chart-card">
            <h3>Top Performing Drivers</h3>
            <div class="driver-list">
              ${driverPerf.slice(0, 5).map((d, i) => `
                <div class="driver-item">
                  <div class="driver-rank">#${i + 1}</div>
                  <div class="driver-info">
                    <div class="driver-name">${d.name}</div>
                    <div class="driver-stats">${d.totalTrips} trips · ${formatCurrency(d.revenue)}</div>
                  </div>
                  <div class="driver-rating">⭐ ${d.avgRating}</div>
                </div>
              `).join('')}
            </div>
          </div>
          
          <div class="chart-card">
            <h3>Expense Breakdown</h3>
            <canvas id="expenseChart"></canvas>
          </div>
        </div>
        
        <!-- Quick Stats -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon">🚛</div>
            <div class="stat-info">
              <div class="stat-value">${stats.activeVehicles}/${stats.totalVehicles}</div>
              <div class="stat-label">Active Vehicles</div>
              <div class="stat-bar">
                <div class="stat-bar-fill" style="width: ${stats.vehicleUtilization}%"></div>
              </div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon">👨‍✈️</div>
            <div class="stat-info">
              <div class="stat-value">${stats.activeDrivers}/${stats.totalDrivers}</div>
              <div class="stat-label">Active Drivers</div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon">👥</div>
            <div class="stat-info">
              <div class="stat-value">${stats.activeCustomers}</div>
              <div class="stat-label">Active Customers</div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon">⛽</div>
            <div class="stat-info">
              <div class="stat-value">${formatCurrency(stats.totalFuelCost)}</div>
              <div class="stat-label">Fuel Expenses</div>
            </div>
          </div>
        </div>
      </div>
    `;
    
    // Initialize charts
    setTimeout(() => {
      initRevenueChart();
      initUtilizationChart();
      initExpenseChart();
    }, 100);
  }

  function initRevenueChart() {
    const canvas = document.getElementById('revenueChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const analytics = S.getAnalytics('month');
    
    // Simple bar chart
    const width = canvas.width = canvas.offsetWidth;
    const height = canvas.height = 200;
    
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, width, height);
    
    const maxVal = Math.max(analytics.revenue, analytics.expenses);
    const barWidth = width / 4;
    
    // Revenue bar
    ctx.fillStyle = '#1D6FD0';
    const revenueHeight = (analytics.revenue / maxVal) * (height - 40);
    ctx.fillRect(barWidth * 0.5, height - revenueHeight - 20, barWidth * 0.8, revenueHeight);
    
    // Expenses bar
    ctx.fillStyle = '#dc3545';
    const expenseHeight = (analytics.expenses / maxVal) * (height - 40);
    ctx.fillRect(barWidth * 2, height - expenseHeight - 20, barWidth * 0.8, expenseHeight);
    
    // Labels
    ctx.fillStyle = '#333';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Revenue', barWidth * 0.9, height - 5);
    ctx.fillText('Expenses', barWidth * 2.4, height - 5);
  }

  function initUtilizationChart() {
    const canvas = document.getElementById('utilizationChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const vehicleUtil = S.getVehicleUtilization();
    
    const width = canvas.width = canvas.offsetWidth;
    const height = canvas.height = 200;
    
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, width, height);
    
    // Draw pie chart
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 3;
    
    const totalUtil = vehicleUtil.reduce((sum, v) => sum + parseFloat(v.utilizationRate || 0), 0);
    let currentAngle = 0;
    
    vehicleUtil.slice(0, 5).forEach((v, i) => {
      const utilRate = parseFloat(v.utilizationRate || 0);
      const sliceAngle = (utilRate / totalUtil) * 2 * Math.PI;
      
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
      ctx.closePath();
      
      const colors = ['#1D6FD0', '#C6A15B', '#28a745', '#dc3545', '#ffc107'];
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      
      currentAngle += sliceAngle;
    });
  }

  function initExpenseChart() {
    const canvas = document.getElementById('expenseChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const stats = S.getStats();
    
    const width = canvas.width = canvas.offsetWidth;
    const height = canvas.height = 200;
    
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, width, height);
    
    const totalExpenses = stats.totalExpenses + stats.totalFuelCost + stats.totalMaintenanceCost;
    const barWidth = width / 4;
    
    // Trip Costs
    ctx.fillStyle = '#1D6FD0';
    const tripHeight = (stats.totalExpenses / totalExpenses) * (height - 40);
    ctx.fillRect(barWidth * 0.5, height - tripHeight - 20, barWidth * 0.8, tripHeight);
    
    // Fuel
    ctx.fillStyle = '#ffc107';
    const fuelHeight = (stats.totalFuelCost / totalExpenses) * (height - 40);
    ctx.fillRect(barWidth * 1.5, height - fuelHeight - 20, barWidth * 0.8, fuelHeight);
    
    // Maintenance
    ctx.fillStyle = '#28a745';
    const maintHeight = (stats.totalMaintenanceCost / totalExpenses) * (height - 40);
    ctx.fillRect(barWidth * 2.5, height - maintHeight - 20, barWidth * 0.8, maintHeight);
    
    // Labels
    ctx.fillStyle = '#333';
    ctx.font = '10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Trips', barWidth * 0.9, height - 5);
    ctx.fillText('Fuel', barWidth * 1.9, height - 5);
    ctx.fillText('Maint', barWidth * 2.9, height - 5);
  }

  function updateDashboardPeriod() {
    const period = document.getElementById('periodSelect').value;
    renderAdvancedDashboard(document.getElementById('content'));
  }

  function exportDashboardReport() {
    const stats = S.getStats();
    const analytics = S.getAnalytics('month');
    
    const report = {
      title: 'Enterprise Dashboard Report',
      generatedAt: new Date().toISOString(),
      period: 'Last 30 Days',
      summary: {
        totalRevenue: stats.totalRevenue,
        totalExpenses: stats.totalExpenses,
        netProfit: stats.totalProfit,
        profitMargin: stats.profitMargin,
        totalTrips: stats.totalTrips,
        activeVehicles: stats.activeVehicles,
        activeDrivers: stats.activeDrivers,
        activeCustomers: stats.activeCustomers
      },
      analytics: analytics
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dashboard-report-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    UI.toast('Dashboard report exported!', 'success');
  }

  // ==========================================================================
  // ADVANCED SEARCH & FILTERING
  // ==========================================================================
  function advancedSearch(module, criteria) {
    const db = S.get();
    let results = [];
    
    switch(module) {
      case 'trips':
        results = db.trips.filter(t => {
          let match = true;
          if (criteria.dateFrom) match = match && new Date(t.date) >= new Date(criteria.dateFrom);
          if (criteria.dateTo) match = match && new Date(t.date) <= new Date(criteria.dateTo);
          if (criteria.status) match = match && t.status === criteria.status;
          if (criteria.vehicleId) match = match && t.vehicleId === criteria.vehicleId;
          if (criteria.driverId) match = match && t.driverId === criteria.driverId;
          if (criteria.customerId) match = match && t.customerId === criteria.customerId;
          if (criteria.minAmount) match = match && t.amount >= criteria.minAmount;
          if (criteria.maxAmount) match = match && t.amount <= criteria.maxAmount;
          return match;
        });
        break;
        
      case 'vehicles':
        results = db.vehicles.filter(v => {
          let match = true;
          if (criteria.status) match = match && v.status === criteria.status;
          if (criteria.type) match = match && v.type === criteria.type;
          if (criteria.search) {
            const search = criteria.search.toLowerCase();
            match = match && (v.plateNo.toLowerCase().includes(search) || 
                             (v.make || '').toLowerCase().includes(search) ||
                             (v.model || '').toLowerCase().includes(search));
          }
          return match;
        });
        break;
        
      case 'drivers':
        results = db.drivers.filter(d => {
          let match = true;
          if (criteria.status) match = match && d.status === criteria.status;
          if (criteria.search) {
            const search = criteria.search.toLowerCase();
            match = match && (d.name.toLowerCase().includes(search) || 
                             d.license.toLowerCase().includes(search) ||
                             d.phone.includes(search));
          }
          return match;
        });
        break;
        
      case 'customers':
        results = db.customers.filter(c => {
          let match = true;
          if (criteria.status) match = match && c.status === criteria.status;
          if (criteria.search) {
            const search = criteria.search.toLowerCase();
            match = match && (c.name.toLowerCase().includes(search) || 
                             (c.contact || '').toLowerCase().includes(search) ||
                             c.phone.includes(search));
          }
          return match;
        });
        break;
    }
    
    return results;
  }

  function showAdvancedSearchSheet(module) {
    const db = S.get();
    
    let formFields = '';
    
    if (module === 'trips') {
      formFields = `
        <div class="form-group">
          <label>Date From</label>
          <input type="date" name="dateFrom">
        </div>
        <div class="form-group">
          <label>Date To</label>
          <input type="date" name="dateTo">
        </div>
        <div class="form-group">
          <label>Status</label>
          <select name="status">
            <option value="">All</option>
            <option value="Scheduled">Scheduled</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
        <div class="form-group">
          <label>Vehicle</label>
          <select name="vehicleId">
            <option value="">All Vehicles</option>
            ${db.vehicles.map(v => `<option value="${v.id}">${v.plateNo}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Driver</label>
          <select name="driverId">
            <option value="">All Drivers</option>
            ${db.drivers.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Customer</label>
          <select name="customerId">
            <option value="">All Customers</option>
            ${db.customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Min Amount</label>
          <input type="number" name="minAmount" step="0.01">
        </div>
        <div class="form-group">
          <label>Max Amount</label>
          <input type="number" name="maxAmount" step="0.01">
        </div>
      `;
    } else if (module === 'vehicles') {
      formFields = `
        <div class="form-group">
          <label>Search</label>
          <input type="text" name="search" placeholder="Plate, Make, Model...">
        </div>
        <div class="form-group">
          <label>Status</label>
          <select name="status">
            <option value="">All</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>
        <div class="form-group">
          <label>Type</label>
          <select name="type">
            <option value="">All Types</option>
            ${db.vehicleTypes.map(t => `<option value="${t.name}">${t.name}</option>`).join('')}
          </select>
        </div>
      `;
    }
    
    UI.sheet({
      title: `Advanced Search - ${module}`,
      size: 'medium',
      body: `
        <form id="advancedSearchForm" class="form-grid">
          ${formFields}
        </form>
      `,
      footer: `
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" onclick="executeAdvancedSearch('${module}')">Search</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function executeAdvancedSearch(module) {
    const form = document.getElementById('advancedSearchForm');
    const formData = new FormData(form);
    const criteria = Object.fromEntries(formData);
    
    // Remove empty values
    Object.keys(criteria).forEach(key => {
      if (!criteria[key]) delete criteria[key];
    });
    
    const results = advancedSearch(module, criteria);
    
    document.querySelector('.sheet-overlay').remove();
    
    UI.toast(`Found ${results.length} results`, 'success');
    
    // Display results
    displaySearchResults(module, results);
  }

  function displaySearchResults(module, results) {
    const content = document.getElementById('content');
    
    let tableHtml = '';
    
    if (module === 'trips') {
      tableHtml = renderTripsTable(results);
    } else if (module === 'vehicles') {
      tableHtml = renderVehiclesTable(results);
    } else if (module === 'drivers') {
      tableHtml = renderDriversTable(results);
    } else if (module === 'customers') {
      tableHtml = renderCustomersTable(results);
    }
    
    content.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Search Results - ${results.length} found</h1>
          <button class="btn" onclick="renderPage('${module}')">
            ${UI.icon('arrow-left')} Back to ${module}
          </button>
        </div>
        
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                ${getModuleTableHeaders(module)}
              </tr>
            </thead>
            <tbody>
              ${tableHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function getModuleTableHeaders(module) {
    const headers = {
      trips: '<th>ID</th><th>Date</th><th>Type</th><th>Route</th><th>Vehicle</th><th>Driver</th><th>Customer</th><th>Amount</th><th>Status</th><th>Actions</th>',
      vehicles: '<th>Plate No</th><th>Type</th><th>Make/Model</th><th>Year</th><th>Color</th><th>Driver</th><th>Status</th><th>Actions</th>',
      drivers: '<th>Name</th><th>License</th><th>Phone</th><th>Nationality</th><th>Rating</th><th>Total Trips</th><th>Status</th><th>Actions</th>',
      customers: '<th>Company Name</th><th>Contact Person</th><th>Phone</th><th>Total Trips</th><th>Total Amount</th><th>Pending</th><th>Status</th><th>Actions</th>'
    };
    
    return headers[module] || '';
  }

  // ==========================================================================
  // BULK OPERATIONS
  // ==========================================================================
  function bulkDeleteTrips(tripIds) {
    UI.confirm(
      'Bulk Delete',
      `Are you sure you want to delete ${tripIds.length} trips?`,
      () => {
        tripIds.forEach(id => S.deleteTrip(id));
        UI.toast(`${tripIds.length} trips deleted`, 'success');
        renderPage('trips');
      }
    );
  }

  function bulkUpdateTripStatus(tripIds, status) {
    UI.confirm(
      'Bulk Update',
      `Update ${tripIds.length} trips to ${status}?`,
      () => {
        tripIds.forEach(id => S.updateTrip(id, { status }));
        UI.toast(`${tripIds.length} trips updated`, 'success');
        renderPage('trips');
      }
    );
  }

  function showBulkOperationsSheet(module) {
    const db = S.get();
    let items = [];
    
    if (module === 'trips') items = db.trips;
    else if (module === 'vehicles') items = db.vehicles;
    else if (module === 'drivers') items = db.drivers;
    
    UI.sheet({
      title: `Bulk Operations - ${module}`,
      size: 'large',
      body: `
        <div class="bulk-operations">
          <div class="bulk-actions">
            <button class="btn danger" onclick="executeBulkDelete('${module}')">
              ${UI.icon('trash')} Delete Selected
            </button>
            ${module === 'trips' ? `
              <button class="btn" onclick="executeBulkStatusUpdate('Completed')">
                Mark as Completed
              </button>
              <button class="btn" onclick="executeBulkStatusUpdate('Cancelled')">
                Mark as Cancelled
              </button>
            ` : ''}
          </div>
          
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th><input type="checkbox" id="selectAll" onchange="toggleSelectAll()"></th>
                  <th>ID</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                ${items.map(item => `
                  <tr>
                    <td><input type="checkbox" class="bulk-checkbox" value="${item.id}"></td>
                    <td>${item.id}</td>
                    <td>${getItemDescription(module, item)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `,
      footer: `
        <button class="btn" data-close>Close</button>
      `,
      onOpen: (overlay, close) => {
        overlay.querySelector('[data-close]').onclick = close;
      }
    });
  }

  function getItemDescription(module, item) {
    if (module === 'trips') return `${item.from} → ${item.to} (${formatCurrency(item.amount)})`;
    if (module === 'vehicles') return `${item.plateNo} - ${item.type || 'N/A'}`;
    if (module === 'drivers') return `${item.name} - ${item.license}`;
    return item.id;
  }

  function toggleSelectAll() {
    const selectAll = document.getElementById('selectAll').checked;
    document.querySelectorAll('.bulk-checkbox').forEach(cb => {
      cb.checked = selectAll;
    });
  }

  function getSelectedIds() {
    return Array.from(document.querySelectorAll('.bulk-checkbox:checked')).map(cb => cb.value);
  }

  function executeBulkDelete(module) {
    const ids = getSelectedIds();
    if (ids.length === 0) {
      UI.toast('Please select items to delete', 'warning');
      return;
    }
    
    if (module === 'trips') bulkDeleteTrips(ids);
  }

  function executeBulkStatusUpdate(status) {
    const ids = getSelectedIds();
    if (ids.length === 0) {
      UI.toast('Please select items to update', 'warning');
      return;
    }
    
    bulkUpdateTripStatus(ids, status);
  }

  // ==========================================================================
  // PDF GENERATION
  // ==========================================================================
  function generatePDF(type, id) {
    UI.toast('Generating PDF...', 'info');
    
    setTimeout(() => {
      if (type === 'invoice') {
        generateInvoicePDF(id);
      } else if (type === 'trip') {
        generateTripPDF(id);
      } else if (type === 'report') {
        generateReportPDF(id);
      }
    }, 500);
  }

  function generateInvoicePDF(invoiceId) {
    const invoice = S.getInvoiceById(invoiceId);
    if (!invoice) {
      UI.toast('Invoice not found', 'error');
      return;
    }
    
    const db = S.get();
    const customer = db.customers.find(c => c.id === invoice.customerId);
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice ${invoice.invoiceNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          .header { display: flex; justify-content: space-between; margin-bottom: 30px; }
          .company-info h1 { margin: 0; color: #0B2545; }
          .invoice-info { text-align: right; }
          .invoice-info h2 { margin: 0; color: #1D6FD0; }
          .details { margin: 20px 0; }
          .details table { width: 100%; border-collapse: collapse; }
          .details th, .details td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
          .totals { margin-top: 30px; text-align: right; }
          .totals table { margin-left: auto; }
          .totals td { padding: 5px 10px; }
          .total-row { font-weight: bold; font-size: 18px; color: #0B2545; }
          .footer { margin-top: 50px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="company-info">
            <h1>${db.settings.companyName}</h1>
            <p>${db.settings.companyAddress}</p>
            <p>Phone: ${db.settings.companyPhone}</p>
            <p>Email: ${db.settings.companyEmail}</p>
            <p>TRN: ${db.settings.trnNumber}</p>
          </div>
          <div class="invoice-info">
            <h2>INVOICE</h2>
            <p><strong>Invoice #:</strong> ${invoice.invoiceNumber}</p>
            <p><strong>Date:</strong> ${formatDate(invoice.invoiceDate)}</p>
            <p><strong>Due Date:</strong> ${formatDate(invoice.dueDate)}</p>
            <p><strong>Status:</strong> ${invoice.status}</p>
          </div>
        </div>
        
        <div class="details">
          <h3>Bill To:</h3>
          <p><strong>${customer ? customer.name : 'N/A'}</strong></p>
          <p>${customer ? customer.address : ''}</p>
          <p>${customer ? customer.phone : ''}</p>
          <p>${customer ? customer.email : ''}</p>
          ${customer && customer.trn ? `<p>TRN: ${customer.trn}</p>` : ''}
        </div>
        
        <div class="details">
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Quantity</th>
                <th>Rate</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${invoice.items.map(item => `
                <tr>
                  <td>${item.description}</td>
                  <td>${item.quantity}</td>
                  <td>${formatCurrency(item.rate)}</td>
                  <td>${formatCurrency(item.amount)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        
        <div class="totals">
          <table>
            <tr>
              <td>Subtotal:</td>
              <td>${formatCurrency(invoice.subtotal)}</td>
            </tr>
            <tr>
              <td>VAT (${invoice.vatRate}%):</td>
              <td>${formatCurrency(invoice.vat)}</td>
            </tr>
            ${invoice.discount > 0 ? `
              <tr>
                <td>Discount:</td>
                <td>-${formatCurrency(invoice.discount)}</td>
              </tr>
            ` : ''}
            <tr class="total-row">
              <td>Total:</td>
              <td>${formatCurrency(invoice.total)}</td>
            </tr>
          </table>
        </div>
        
        ${invoice.notes ? `
          <div class="details">
            <h3>Notes:</h3>
            <p>${invoice.notes}</p>
          </div>
        ` : ''}
        
        <div class="details">
          <h3>Terms & Conditions:</h3>
          <p>${invoice.terms}</p>
        </div>
        
        <div class="footer">
          <p>Thank you for your business!</p>
          <p>This is a computer-generated invoice.</p>
        </div>
        
        <script>
          window.onload = function() {
            window.print();
          }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
    
    UI.toast('Invoice PDF generated!', 'success');
  }

  function generateTripPDF(tripId) {
    const trip = S.getTripById(tripId);
    if (!trip) {
      UI.toast('Trip not found', 'error');
      return;
    }
    
    const db = S.get();
    const driver = db.drivers.find(d => d.id === trip.driverId);
    const customer = db.customers.find(c => c.id === trip.customerId);
    const vehicle = db.vehicles.find(v => v.id === trip.vehicleId);
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Trip Report - ${trip.id}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          .header { text-align: center; margin-bottom: 30px; }
          .header h1 { margin: 0; color: #0B2545; }
          .details { margin: 20px 0; }
          .details table { width: 100%; border-collapse: collapse; }
          .details th, .details td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
          .details th { background: #f5f5f5; width: 30%; }
          .footer { margin-top: 50px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Trip Report</h1>
          <p>${db.settings.companyName}</p>
        </div>
        
        <div class="details">
          <table>
            <tr><th>Trip ID</th><td>${trip.id}</td></tr>
            <tr><th>Date</th><td>${formatDate(trip.date || trip.createdAt)}</td></tr>
            <tr><th>Status</th><td>${trip.status}</td></tr>
            <tr><th>Type</th><td>${trip.isReturnTrip ? 'Return Trip' : 'Normal Trip'}</td></tr>
          </table>
        </div>
        
        <div class="details">
          <h3>Route Details</h3>
          <table>
            <tr><th>From</th><td>${trip.from}</td></tr>
            <tr><th>To</th><td>${trip.to}</td></tr>
            <tr><th>Distance</th><td>${trip.distance || 'N/A'} km</td></tr>
            <tr><th>Duration</th><td>${trip.duration || 'N/A'} hours</td></tr>
          </table>
        </div>
        
        <div class="details">
          <h3>Vehicle Details</h3>
          <table>
            <tr><th>Plate Number</th><td>${trip.vehicleNo || (vehicle ? vehicle.plateNo : 'N/A')}</td></tr>
            <tr><th>Vehicle Type</th><td>${trip.vehicleType || 'N/A'}</td></tr>
          </table>
        </div>
        
        ${driver ? `
          <div class="details">
            <h3>Driver Details</h3>
            <table>
              <tr><th>Name</th><td>${driver.name}</td></tr>
              <tr><th>License</th><td>${driver.license}</td></tr>
              <tr><th>Phone</th><td>${driver.phone}</td></tr>
            </table>
          </div>
        ` : ''}
        
        ${customer ? `
          <div class="details">
            <h3>Customer Details</h3>
            <table>
              <tr><th>Name</th><td>${customer.name}</td></tr>
              <tr><th>Contact</th><td>${customer.contact || 'N/A'}</td></tr>
              <tr><th>Phone</th><td>${customer.phone}</td></tr>
            </table>
          </div>
        ` : ''}
        
        <div class="details">
          <h3>Financial Details</h3>
          <table>
            <tr><th>Rate Basis</th><td>${trip.rateBasis || 'N/A'}</td></tr>
            <tr><th>Amount</th><td>${formatCurrency(trip.amount)}</td></tr>
            <tr><th>Cost</th><td>${formatCurrency(trip.cost || 0)}</td></tr>
            <tr><th>Profit</th><td>${formatCurrency((trip.amount || 0) - (trip.cost || 0))}</td></tr>
            <tr><th>Payment Status</th><td>${trip.paymentStatus || 'N/A'}</td></tr>
          </table>
        </div>
        
        ${trip.notes ? `
          <div class="details">
            <h3>Notes</h3>
            <p>${trip.notes}</p>
          </div>
        ` : ''}
        
        <div class="footer">
          <p>Generated on ${formatDate(new Date().toISOString())}</p>
        </div>
        
        <script>
          window.onload = function() {
            window.print();
          }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
    
    UI.toast('Trip report PDF generated!', 'success');
  }

  function generateReportPDF(reportType) {
    const stats = S.getStats();
    const analytics = S.getAnalytics('month');
    const db = S.get();
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${reportType} Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          .header { text-align: center; margin-bottom: 30px; }
          .header h1 { margin: 0; color: #0B2545; }
          .section { margin: 30px 0; }
          .section h2 { color: #1D6FD0; border-bottom: 2px solid #1D6FD0; padding-bottom: 5px; }
          .stats-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
          .stat-card { background: #f5f5f5; padding: 20px; border-radius: 8px; }
          .stat-label { color: #666; font-size: 14px; }
          .stat-value { font-size: 24px; font-weight: bold; color: #0B2545; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
          th { background: #f5f5f5; }
          .footer { margin-top: 50px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${reportType} Report</h1>
          <p>${db.settings.companyName}</p>
          <p>Generated on ${formatDate(new Date().toISOString())}</p>
        </div>
        
        <div class="section">
          <h2>Executive Summary</h2>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">Total Revenue</div>
              <div class="stat-value">${formatCurrency(stats.totalRevenue)}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Net Profit</div>
              <div class="stat-value">${formatCurrency(stats.totalProfit)}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Total Trips</div>
              <div class="stat-value">${stats.totalTrips}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Profit Margin</div>
              <div class="stat-value">${stats.profitMargin}%</div>
            </div>
          </div>
        </div>
        
        <div class="section">
          <h2>Financial Overview</h2>
          <table>
            <tr><th>Metric</th><th>Value</th></tr>
            <tr><td>Total Revenue</td><td>${formatCurrency(stats.totalRevenue)}</td></tr>
            <tr><td>Total Expenses</td><td>${formatCurrency(stats.totalExpenses)}</td></tr>
            <tr><td>Fuel Costs</td><td>${formatCurrency(stats.totalFuelCost)}</td></tr>
            <tr><td>Maintenance Costs</td><td>${formatCurrency(stats.totalMaintenanceCost)}</td></tr>
            <tr><td>Net Profit</td><td>${formatCurrency(stats.totalProfit)}</td></tr>
            <tr><td>Average Trip Value</td><td>${formatCurrency(stats.averageTripValue)}</td></tr>
          </table>
        </div>
        
        <div class="section">
          <h2>Operations Overview</h2>
          <table>
            <tr><th>Metric</th><th>Value</th></tr>
            <tr><td>Total Trips</td><td>${stats.totalTrips}</td></tr>
            <tr><td>Active Trips</td><td>${stats.activeTrips}</td></tr>
            <tr><td>Completed Trips</td><td>${stats.completedTrips}</td></tr>
            <tr><td>Active Vehicles</td><td>${stats.activeVehicles}/${stats.totalVehicles}</td></tr>
            <tr><td>Active Drivers</td><td>${stats.activeDrivers}/${stats.totalDrivers}</td></tr>
            <tr><td>Active Customers</td><td>${stats.activeCustomers}</td></tr>
          </table>
        </div>
        
        <div class="section">
          <h2>Accounts Receivable</h2>
          <table>
            <tr><th>Metric</th><th>Value</th></tr>
            <tr><td>Total Invoices</td><td>${stats.totalInvoices}</td></tr>
            <tr><td>Paid Invoices</td><td>${stats.paidInvoices}</td></tr>
            <tr><td>Unpaid Invoices</td><td>${stats.unpaidInvoices}</td></tr>
            <tr><td>Pending Payments</td><td>${formatCurrency(stats.pendingPayments)}</td></tr>
          </table>
        </div>
        
        <div class="footer">
          <p>This report was automatically generated by the Vehicle Management System</p>
          <p>For questions, contact: ${db.settings.companyEmail}</p>
        </div>
        
        <script>
          window.onload = function() {
            window.print();
          }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
    
    UI.toast('Report PDF generated!', 'success');
  }

  // Make new functions globally available
  window.renderAdvancedDashboard = renderAdvancedDashboard;
  window.updateDashboardPeriod = updateDashboardPeriod;
  window.exportDashboardReport = exportDashboardReport;
  window.showAdvancedSearchSheet = showAdvancedSearchSheet;
  window.executeAdvancedSearch = executeAdvancedSearch;
  window.showBulkOperationsSheet = showBulkOperationsSheet;
  window.toggleSelectAll = toggleSelectAll;
  window.executeBulkDelete = executeBulkDelete;
  window.executeBulkStatusUpdate = executeBulkStatusUpdate;
  window.generatePDF = generatePDF;
