/* ==========================================================================
   Vehicle Management - Main Application
   ========================================================================== */
(function(){
  let currentPage = 'dashboard';
  let unlocked = false;

  // Initialize
  function init() {
    setupLogin();
    setupNav();
    setupTopbar();
    
    // Check if already unlocked (remember me)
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
        err.textContent = 'Incorrect password';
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
    document.getElementById('exportBtn').onclick = exportExcel;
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
      case 'forklifts': renderForklifts(content); break;
      case 'vehicles': renderVehicles(content); break;
      case 'suppliers': renderSuppliers(content); break;
      case 'reports': renderReports(content); break;
    }
  }

  // DASHBOARD
  function renderDashboard(container) {
    const stats = S.getStats();
    const db = S.get();
    
    container.innerHTML = `
      <div class="page">
        <h1>Dashboard</h1>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon">${UI.icon('truck')}</div>
            <div class="stat-info">
              <div class="stat-value">${stats.totalTrips}</div>
              <div class="stat-label">Vehicle Trips</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">${UI.icon('truck')}</div>
            <div class="stat-info">
              <div class="stat-value">${stats.totalForklifts}</div>
              <div class="stat-label">Forklift Records</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">${UI.icon('dollar')}</div>
            <div class="stat-info">
              <div class="stat-value">${S.money(stats.totalCost)}</div>
              <div class="stat-label">Total Cost</div>
            </div>
          </div>
          <div class="stat-card warning">
            <div class="stat-icon">${UI.icon('alert')}</div>
            <div class="stat-info">
              <div class="stat-value">${stats.totalUnpaid}</div>
              <div class="stat-label">Unpaid Records</div>
            </div>
          </div>
        </div>

        <div class="dashboard-grid">
          <div class="dashboard-section">
            <h2>Recent Vehicle Trips</h2>
            <div class="table-wrap">
              <table class="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Date</th>
                    <th>Supplier</th>
                    <th>Plate No.</th>
                    <th>Route</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${db.trips.slice(-5).reverse().map(t => `
                    <tr>
                      <td>${S.esc(t.id)}</td>
                      <td>${S.esc(t.date)}</td>
                      <td>${S.esc(t.supplier)}</td>
                      <td><strong>${S.esc(t.plateNo)}</strong></td>
                      <td>${S.esc(t.pickupLocation)} → ${S.esc(t.dropoffLocation)}</td>
                      <td>${S.money(t.totalAmount)}</td>
                      <td><span class="badge ${t.paymentStatus === 'Paid' ? 'success' : 'warning'}">${S.esc(t.paymentStatus)}</span></td>
                    </tr>
                  `).join('') || '<tr><td colspan="7" class="empty">No trips recorded yet</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>

          <div class="dashboard-section">
            <h2>Monthly Expenses</h2>
            <canvas id="expenseChart" width="400" height="200"></canvas>
          </div>
        </div>

        <div class="dashboard-section">
          <h2>Quick Actions</h2>
          <div class="quick-actions">
            <button class="btn primary" onclick="document.querySelector('[data-page=trips]').click(); setTimeout(() => document.getElementById('addTripBtn')?.click(), 100)">
              ${UI.icon('plus')} Add Vehicle Trip
            </button>
            <button class="btn primary" onclick="document.querySelector('[data-page=forklifts]').click(); setTimeout(() => document.getElementById('addForkliftBtn')?.click(), 100)">
              ${UI.icon('plus')} Add Forklift Record
            </button>
            <button class="btn" onclick="document.querySelector('[data-page=vehicles]').click()">
              ${UI.icon('truck')} Manage Vehicles
            </button>
            <button class="btn" onclick="document.querySelector('[data-page=reports]').click()">
              ${UI.icon('dollar')} View Reports
            </button>
          </div>
        </div>
      </div>
    `;

    // Render expense chart
    setTimeout(() => renderExpenseChart(), 100);
  }

  function renderExpenseChart() {
    const canvas = document.getElementById('expenseChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const db = S.get();
    
    // Get last 6 months data
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        label: d.toLocaleString('default', { month: 'short' }),
        year: d.getFullYear(),
        month: d.getMonth()
      });
    }
    
    // Calculate expenses per month
    const data = months.map(m => {
      const trips = db.trips.filter(t => {
        const d = new Date(t.date);
        return d.getFullYear() === m.year && d.getMonth() === m.month;
      });
      const forklifts = db.forklifts.filter(f => {
        const d = new Date(f.startDate);
        return d.getFullYear() === m.year && d.getMonth() === m.month;
      });
      
      const tripTotal = trips.reduce((sum, t) => sum + S.num(t.totalAmount), 0);
      const forkliftTotal = forklifts.reduce((sum, f) => sum + S.num(f.totalAmount), 0);
      
      return {
        label: m.label,
        total: S.round2(tripTotal + forkliftTotal)
      };
    });
    
    // Draw chart
    const maxVal = Math.max(...data.map(d => d.total), 1000);
    const chartWidth = canvas.width;
    const chartHeight = canvas.height;
    const padding = 40;
    const barWidth = (chartWidth - padding * 2) / data.length - 10;
    
    ctx.clearRect(0, 0, chartWidth, chartHeight);
    
    // Draw bars
    data.forEach((d, i) => {
      const x = padding + i * (barWidth + 10);
      const barHeight = (d.total / maxVal) * (chartHeight - padding * 2);
      const y = chartHeight - padding - barHeight;
      
      // Bar gradient
      const gradient = ctx.createLinearGradient(x, y, x, chartHeight - padding);
      gradient.addColorStop(0, '#1D6FD0');
      gradient.addColorStop(1, '#0B2545');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, barWidth, barHeight);
      
      // Label
      ctx.fillStyle = '#666';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.label, x + barWidth / 2, chartHeight - padding + 20);
      
      // Value
      if (d.total > 0) {
        ctx.fillStyle = '#333';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(S.money(d.total), x + barWidth / 2, y - 5);
      }
    });
    
    // Draw axes
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, chartHeight - padding);
    ctx.lineTo(chartWidth - padding, chartHeight - padding);
    ctx.stroke();
  }

  // VEHICLE TRIPS
  function renderTrips(container) {
    const db = S.get();
    const trips = db.trips;
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Vehicle Trip Log</h1>
          <button id="addTripBtn" class="btn primary">${UI.icon('plus')} Add Trip</button>
        </div>
        
        <div class="filters">
          <input type="text" id="tripSearch" placeholder="Search by ID, supplier, plate no..." class="search-input">
          <select id="tripFilter" class="filter-select">
            <option value="">All Statuses</option>
            ${db.paymentStatuses.map(s => `<option value="${s}">${s}</option>`).join('')}
          </select>
        </div>

        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Date</th>
                <th>Supplier</th>
                <th>Vehicle Type</th>
                <th>Plate No.</th>
                <th>Driver</th>
                <th>Pickup</th>
                <th>Drop-off</th>
                <th>Rate</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="tripsTableBody">
              ${renderTripsTable(trips)}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('addTripBtn').onclick = () => editTrip();
    document.getElementById('tripSearch').oninput = filterTrips;
    document.getElementById('tripFilter').onchange = filterTrips;
  }

  function renderTripsTable(trips) {
    if (trips.length === 0) {
      return '<tr><td colspan="12" class="empty">No trips found</td></tr>';
    }
    
    return trips.slice().reverse().map(t => `
      <tr>
        <td>${S.esc(t.id)}</td>
        <td>${S.esc(t.date)}</td>
        <td>${S.esc(t.supplier)}</td>
        <td>${S.esc(t.vehicleType)}</td>
        <td><strong>${S.esc(t.plateNo)}</strong></td>
        <td>${S.esc(t.driverName)}</td>
        <td>${S.esc(t.pickupLocation)}</td>
        <td>${S.esc(t.dropoffLocation)}</td>
        <td>${S.money(t.rate)}</td>
        <td><strong>${S.money(t.totalAmount)}</strong></td>
        <td><span class="badge ${t.paymentStatus === 'Paid' ? 'success' : 'warning'}">${S.esc(t.paymentStatus)}</span></td>
        <td class="actions">
          <button class="btn-icon" onclick="editTrip('${t.id}')">${UI.icon('edit')}</button>
          <button class="btn-icon danger" onclick="deleteTrip('${t.id}')">${UI.icon('trash')}</button>
        </td>
      </tr>
    `).join('');
  }

  function filterTrips() {
    const search = document.getElementById('tripSearch').value.toLowerCase();
    const status = document.getElementById('tripFilter').value;
    const db = S.get();
    
    let filtered = db.trips.filter(t => {
      const matchSearch = !search || 
        t.id.toLowerCase().includes(search) ||
        t.supplier.toLowerCase().includes(search) ||
        t.plateNo.toLowerCase().includes(search) ||
        t.driverName.toLowerCase().includes(search);
      
      const matchStatus = !status || t.paymentStatus === status;
      
      return matchSearch && matchStatus;
    });
    
    document.getElementById('tripsTableBody').innerHTML = renderTripsTable(filtered);
  }

  window.editTrip = function(id) {
    const db = S.get();
    const trip = id ? db.trips.find(t => t.id === id) : null;
    
    const sheet = UI.sheet({
      title: trip ? 'Edit Trip' : 'Add Vehicle Trip',
      sub: trip ? `Editing ${trip.id}` : 'Record new vehicle trip',
      size: 'large',
      body: `
        <div class="form-grid">
          <div class="form-group">
            <label>Record ID</label>
            <input type="text" id="tripId" value="${trip?.id || 'RV-' + (100 + db.trips.length + 1)}" readonly>
          </div>
          <div class="form-group">
            <label>Date *</label>
            <input type="date" id="tripDate" value="${trip?.date || S.today()}" required>
          </div>
          <div class="form-group">
            <label>Rental Supplier *</label>
            <select id="tripSupplier" required>
              <option value="">Select supplier</option>
              ${db.suppliers.map(s => `<option value="${s.name}" ${trip?.supplier === s.name ? 'selected' : ''}>${s.name}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Vehicle Type *</label>
            <select id="tripVehicleType" required>
              <option value="">Select type</option>
              ${db.vehicleTypes.map(v => `<option value="${v}" ${trip?.vehicleType === v ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </div>
          <div class="form-group full-width">
            <label>Plate / Unit No. * (Auto-fetch on blur)</label>
            <input type="text" id="tripPlateNo" value="${trip?.plateNo || ''}" placeholder="e.g., DXB-R-4412" required>
            <small class="form-hint">Enter plate number to auto-fetch vehicle details</small>
          </div>
          <div class="form-group">
            <label>Driver Name</label>
            <input type="text" id="tripDriver" value="${trip?.driverName || ''}" placeholder="Driver name">
          </div>
          <div class="form-group">
            <label>Project / Job Ref</label>
            <input type="text" id="tripProject" value="${trip?.project || ''}" placeholder="Project reference">
          </div>
          <div class="form-group">
            <label>Pickup Location *</label>
            <input type="text" id="tripPickup" value="${trip?.pickupLocation || ''}" placeholder="e.g., VK 3 DIC" required>
          </div>
          <div class="form-group">
            <label>Drop-off Location *</label>
            <input type="text" id="tripDropoff" value="${trip?.dropoffLocation || ''}" placeholder="e.g., Al Bowry Sajja" required>
          </div>
          <div class="form-group">
            <label>Rate Basis *</label>
            <select id="tripRateBasis" required>
              ${db.rateBases.map(r => `<option value="${r}" ${trip?.rateBasis === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Rate (AED) *</label>
            <input type="number" id="tripRate" value="${trip?.rate || ''}" step="0.01" placeholder="0.00" required>
          </div>
          <div class="form-group">
            <label>Quantity</label>
            <input type="number" id="tripQty" value="${trip?.quantity || 1}" step="1" min="1">
          </div>
          <div class="form-group">
            <label>Total Amount (AED)</label>
            <input type="number" id="tripTotal" value="${trip?.totalAmount || ''}" step="0.01" readonly>
          </div>
          <div class="form-group">
            <label>Payment Status *</label>
            <select id="tripStatus" required>
              ${db.paymentStatuses.map(s => `<option value="${s}" ${trip?.paymentStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea id="tripNotes" rows="3" placeholder="Additional notes...">${trip?.notes || ''}</textarea>
          </div>
        </div>
      `,
      footer: `
        <button class="btn" onclick="this.closest('.sheet-overlay').remove()">Cancel</button>
        <button class="btn primary" onclick="saveTrip('${id || ''}')">${UI.icon('check')} Save Trip</button>
      `,
      onOpen: (overlay) => {
        // Auto-calculate total
        const rateInput = overlay.querySelector('#tripRate');
        const qtyInput = overlay.querySelector('#tripQty');
        const totalInput = overlay.querySelector('#tripTotal');
        
        const calcTotal = () => {
          const rate = S.num(rateInput.value);
          const qty = S.num(qtyInput.value, 1);
          totalInput.value = S.round2(rate * qty);
        };
        
        rateInput.oninput = calcTotal;
        qtyInput.oninput = calcTotal;
        calcTotal();
        
        // Auto-fetch vehicle details
        const plateInput = overlay.querySelector('#tripPlateNo');
        plateInput.onblur = () => {
          const plateNo = plateInput.value.trim();
          if (plateNo) {
            const vehicle = S.getVehicle(plateNo);
            if (vehicle) {
              UI.toast('Vehicle found! Auto-filling details...', 'success');
              if (vehicle.supplier) overlay.querySelector('#tripSupplier').value = vehicle.supplier;
              if (vehicle.vehicleType) overlay.querySelector('#tripVehicleType').value = vehicle.vehicleType;
              if (vehicle.driverName) overlay.querySelector('#tripDriver').value = vehicle.driverName;
            }
          }
        };
      }
    });
  };

  window.saveTrip = function(id) {
    const data = {
      id: document.getElementById('tripId').value,
      date: document.getElementById('tripDate').value,
      supplier: document.getElementById('tripSupplier').value,
      vehicleType: document.getElementById('tripVehicleType').value,
      plateNo: document.getElementById('tripPlateNo').value,
      driverName: document.getElementById('tripDriver').value,
      project: document.getElementById('tripProject').value,
      pickupLocation: document.getElementById('tripPickup').value,
      dropoffLocation: document.getElementById('tripDropoff').value,
      rateBasis: document.getElementById('tripRateBasis').value,
      rate: S.num(document.getElementById('tripRate').value),
      quantity: S.num(document.getElementById('tripQty').value, 1),
      totalAmount: S.num(document.getElementById('tripTotal').value),
      paymentStatus: document.getElementById('tripStatus').value,
      notes: document.getElementById('tripNotes').value
    };

    if (!data.date || !data.supplier || !data.vehicleType || !data.plateNo || !data.pickupLocation || !data.dropoffLocation) {
      UI.toast('Please fill all required fields', 'error');
      return;
    }

    if (id) {
      S.updateTrip(id, data);
      UI.toast('Trip updated successfully', 'success');
    } else {
      S.addTrip(data);
      UI.toast('Trip added successfully', 'success');
    }

    document.querySelector('.sheet-overlay').remove();
    renderPage('trips');
  };

  window.deleteTrip = function(id) {
    UI.confirm('Delete Trip', 'Are you sure you want to delete this trip record?', () => {
      S.deleteTrip(id);
      UI.toast('Trip deleted', 'success');
      renderPage('trips');
    }, 'Delete');
  };

  // FORKLIFTS
  function renderForklifts(container) {
    const db = S.get();
    const forklifts = db.forklifts;
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Forklift Rental Records</h1>
          <button id="addForkliftBtn" class="btn primary">${UI.icon('plus')} Add Record</button>
        </div>
        
        <div class="filters">
          <input type="text" id="forkliftSearch" placeholder="Search by ID, supplier, location..." class="search-input">
          <select id="forkliftFilter" class="filter-select">
            <option value="">All Statuses</option>
            ${db.paymentStatuses.map(s => `<option value="${s}">${s}</option>`).join('')}
          </select>
        </div>

        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Supplier</th>
                <th>Type</th>
                <th>Location</th>
                <th>Hours/Days</th>
                <th>Rate</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="forkliftsTableBody">
              ${renderForkliftsTable(forklifts)}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('addForkliftBtn').onclick = () => editForklift();
    document.getElementById('forkliftSearch').oninput = filterForklifts;
    document.getElementById('forkliftFilter').onchange = filterForklifts;
  }

  function renderForkliftsTable(forklifts) {
    if (forklifts.length === 0) {
      return '<tr><td colspan="11" class="empty">No forklift records found</td></tr>';
    }
    
    return forklifts.slice().reverse().map(f => `
      <tr>
        <td>${S.esc(f.id)}</td>
        <td>${S.esc(f.startDate)}</td>
        <td>${S.esc(f.endDate || '-')}</td>
        <td>${S.esc(f.supplier)}</td>
        <td>${S.esc(f.forkliftType)}</td>
        <td>${S.esc(f.location)}</td>
        <td>${S.esc(f.billedQty)}</td>
        <td>${S.money(f.rate)}</td>
        <td><strong>${S.money(f.totalAmount)}</strong></td>
        <td><span class="badge ${f.paymentStatus === 'Paid' ? 'success' : 'warning'}">${S.esc(f.paymentStatus)}</span></td>
        <td class="actions">
          <button class="btn-icon" onclick="editForklift('${f.id}')">${UI.icon('edit')}</button>
          <button class="btn-icon danger" onclick="deleteForklift('${f.id}')">${UI.icon('trash')}</button>
        </td>
      </tr>
    `).join('');
  }

  function filterForklifts() {
    const search = document.getElementById('forkliftSearch').value.toLowerCase();
    const status = document.getElementById('forkliftFilter').value;
    const db = S.get();
    
    let filtered = db.forklifts.filter(f => {
      const matchSearch = !search || 
        f.id.toLowerCase().includes(search) ||
        f.supplier.toLowerCase().includes(search) ||
        f.location.toLowerCase().includes(search);
      
      const matchStatus = !status || f.paymentStatus === status;
      
      return matchSearch && matchStatus;
    });
    
    document.getElementById('forkliftsTableBody').innerHTML = renderForkliftsTable(filtered);
  }

  window.editForklift = function(id) {
    const db = S.get();
    const forklift = id ? db.forklifts.find(f => f.id === id) : null;
    
    const sheet = UI.sheet({
      title: forklift ? 'Edit Forklift Record' : 'Add Forklift Record',
      sub: forklift ? `Editing ${forklift.id}` : 'Record new forklift rental',
      size: 'large',
      body: `
        <div class="form-grid">
          <div class="form-group">
            <label>Record ID</label>
            <input type="text" id="forkliftId" value="${forklift?.id || 'RF-' + (200 + db.forklifts.length + 1)}" readonly>
          </div>
          <div class="form-group">
            <label>Start Date *</label>
            <input type="date" id="forkliftStart" value="${forklift?.startDate || S.today()}" required>
          </div>
          <div class="form-group">
            <label>End Date</label>
            <input type="date" id="forkliftEnd" value="${forklift?.endDate || ''}">
          </div>
          <div class="form-group">
            <label>Rental Supplier *</label>
            <select id="forkliftSupplier" required>
              <option value="">Select supplier</option>
              ${db.suppliers.map(s => `<option value="${s.name}" ${forklift?.supplier === s.name ? 'selected' : ''}>${s.name}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Forklift Type *</label>
            <select id="forkliftType" required>
              <option value="">Select type</option>
              ${db.forkliftTypes.map(f => `<option value="${f}" ${forklift?.forkliftType === f ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Site / Location *</label>
            <input type="text" id="forkliftLocation" value="${forklift?.location || ''}" placeholder="e.g., Al Bowry Sajja" required>
          </div>
          <div class="form-group">
            <label>Project / Job Ref</label>
            <input type="text" id="forkliftProject" value="${forklift?.project || ''}" placeholder="Project reference">
          </div>
          <div class="form-group">
            <label>Operator Included?</label>
            <select id="forkliftOperator">
              <option value="Yes" ${forklift?.operatorIncluded === 'Yes' ? 'selected' : ''}>Yes</option>
              <option value="No" ${forklift?.operatorIncluded === 'No' ? 'selected' : ''}>No</option>
            </select>
          </div>
          <div class="form-group">
            <label>Rate Basis *</label>
            <select id="forkliftRateBasis" required>
              ${db.rateBases.map(r => `<option value="${r}" ${forklift?.rateBasis === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Billed Qty (Hrs/Days) *</label>
            <input type="number" id="forkliftQty" value="${forklift?.billedQty || ''}" step="0.5" placeholder="0" required>
          </div>
          <div class="form-group">
            <label>Rate (AED) *</label>
            <input type="number" id="forkliftRate" value="${forklift?.rate || ''}" step="0.01" placeholder="0.00" required>
          </div>
          <div class="form-group">
            <label>Mobilization Charges (AED)</label>
            <input type="number" id="forkliftMobilization" value="${forklift?.mobilization || 0}" step="0.01">
          </div>
          <div class="form-group">
            <label>Total Amount (AED)</label>
            <input type="number" id="forkliftTotal" value="${forklift?.totalAmount || ''}" step="0.01" readonly>
          </div>
          <div class="form-group">
            <label>Payment Status *</label>
            <select id="forkliftStatus" required>
              ${db.paymentStatuses.map(s => `<option value="${s}" ${forklift?.paymentStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea id="forkliftNotes" rows="3" placeholder="Additional notes...">${forklift?.notes || ''}</textarea>
          </div>
        </div>
      `,
      footer: `
        <button class="btn" onclick="this.closest('.sheet-overlay').remove()">Cancel</button>
        <button class="btn primary" onclick="saveForklift('${id || ''}')">${UI.icon('check')} Save Record</button>
      `,
      onOpen: (overlay) => {
        const rateInput = overlay.querySelector('#forkliftRate');
        const qtyInput = overlay.querySelector('#forkliftQty');
        const mobInput = overlay.querySelector('#forkliftMobilization');
        const totalInput = overlay.querySelector('#forkliftTotal');
        
        const calcTotal = () => {
          const rate = S.num(rateInput.value);
          const qty = S.num(qtyInput.value);
          const mob = S.num(mobInput.value);
          totalInput.value = S.round2((rate * qty) + mob);
        };
        
        rateInput.oninput = calcTotal;
        qtyInput.oninput = calcTotal;
        mobInput.oninput = calcTotal;
        calcTotal();
      }
    });
  };

  window.saveForklift = function(id) {
    const data = {
      id: document.getElementById('forkliftId').value,
      startDate: document.getElementById('forkliftStart').value,
      endDate: document.getElementById('forkliftEnd').value,
      supplier: document.getElementById('forkliftSupplier').value,
      forkliftType: document.getElementById('forkliftType').value,
      location: document.getElementById('forkliftLocation').value,
      project: document.getElementById('forkliftProject').value,
      operatorIncluded: document.getElementById('forkliftOperator').value,
      rateBasis: document.getElementById('forkliftRateBasis').value,
      billedQty: S.num(document.getElementById('forkliftQty').value),
      rate: S.num(document.getElementById('forkliftRate').value),
      mobilization: S.num(document.getElementById('forkliftMobilization').value),
      totalAmount: S.num(document.getElementById('forkliftTotal').value),
      paymentStatus: document.getElementById('forkliftStatus').value,
      notes: document.getElementById('forkliftNotes').value
    };

    if (!data.startDate || !data.supplier || !data.forkliftType || !data.location) {
      UI.toast('Please fill all required fields', 'error');
      return;
    }

    if (id) {
      S.updateForklift(id, data);
      UI.toast('Forklift record updated', 'success');
    } else {
      S.addForklift(data);
      UI.toast('Forklift record added', 'success');
    }

    document.querySelector('.sheet-overlay').remove();
    renderPage('forklifts');
  };

  window.deleteForklift = function(id) {
    UI.confirm('Delete Record', 'Are you sure you want to delete this forklift record?', () => {
      S.deleteForklift(id);
      UI.toast('Record deleted', 'success');
      renderPage('forklifts');
    }, 'Delete');
  };

  // SUPPLIERS
  function renderSuppliers(container) {
    const db = S.get();
    const suppliers = db.suppliers;
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Rental Suppliers</h1>
          <button id="addSupplierBtn" class="btn primary">${UI.icon('plus')} Add Supplier</button>
        </div>

        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Supplier Name</th>
                <th>Contact / Notes</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${suppliers.map(s => `
                <tr>
                  <td><strong>${S.esc(s.name)}</strong></td>
                  <td>${S.esc(s.contact)}</td>
                  <td>${S.esc(s.phone || '-')}</td>
                  <td>${S.esc(s.email || '-')}</td>
                  <td class="actions">
                    <button class="btn-icon" onclick="editSupplier('${s.id}')">${UI.icon('edit')}</button>
                    <button class="btn-icon danger" onclick="deleteSupplier('${s.id}')">${UI.icon('trash')}</button>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="5" class="empty">No suppliers found</td></tr>'}
            </tbody>
          </table>
        </div>

        <div class="settings-section">
          <h2>Vehicle Types</h2>
          <div class="tag-list">
            ${db.vehicleTypes.map(v => `<span class="tag">${S.esc(v)}</span>`).join('')}
          </div>
        </div>

        <div class="settings-section">
          <h2>Forklift Types</h2>
          <div class="tag-list">
            ${db.forkliftTypes.map(f => `<span class="tag">${S.esc(f)}</span>`).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('addSupplierBtn').onclick = () => editSupplier();
  }

  window.editSupplier = function(id) {
    const db = S.get();
    const supplier = id ? db.suppliers.find(s => s.id === id) : null;
    
    const sheet = UI.sheet({
      title: supplier ? 'Edit Supplier' : 'Add Supplier',
      size: 'medium',
      body: `
        <div class="form-grid">
          <div class="form-group full-width">
            <label>Supplier Name *</label>
            <input type="text" id="supplierName" value="${supplier?.name || ''}" required>
          </div>
          <div class="form-group full-width">
            <label>Contact / Notes</label>
            <input type="text" id="supplierContact" value="${supplier?.contact || ''}" placeholder="e.g., Trucks & Pickups">
          </div>
          <div class="form-group">
            <label>Phone</label>
            <input type="tel" id="supplierPhone" value="${supplier?.phone || ''}">
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" id="supplierEmail" value="${supplier?.email || ''}">
          </div>
          <div class="form-group full-width">
            <label>Additional Notes</label>
            <textarea id="supplierNotes" rows="3">${supplier?.notes || ''}</textarea>
          </div>
        </div>
      `,
      footer: `
        <button class="btn" onclick="this.closest('.sheet-overlay').remove()">Cancel</button>
        <button class="btn primary" onclick="saveSupplier('${id || ''}')">${UI.icon('check')} Save</button>
      `
    });
  };

  window.saveSupplier = function(id) {
    const data = {
      name: document.getElementById('supplierName').value,
      contact: document.getElementById('supplierContact').value,
      phone: document.getElementById('supplierPhone').value,
      email: document.getElementById('supplierEmail').value,
      notes: document.getElementById('supplierNotes').value
    };

    if (!data.name) {
      UI.toast('Supplier name is required', 'error');
      return;
    }

    if (id) {
      S.updateSupplier(id, data);
      UI.toast('Supplier updated', 'success');
    } else {
      S.addSupplier(data);
      UI.toast('Supplier added', 'success');
    }

    document.querySelector('.sheet-overlay').remove();
    renderPage('suppliers');
  };

  window.deleteSupplier = function(id) {
    UI.confirm('Delete Supplier', 'Are you sure? This will not delete related trips.', () => {
      S.deleteSupplier(id);
      UI.toast('Supplier deleted', 'success');
      renderPage('suppliers');
    }, 'Delete');
  };

  // VEHICLES (Master List)
  function renderVehicles(container) {
    const db = S.get();
    const vehicles = db.vehicles;
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <h1>Vehicle Master List</h1>
          <button id="addVehicleBtn" class="btn primary">${UI.icon('plus')} Add Vehicle</button>
        </div>
        
        <div class="info-banner">
          <div class="info-icon">ℹ️</div>
          <div>
            <strong>Auto-Fetch Feature:</strong> Add vehicles here with complete details. When you enter a plate number in trips, the system will auto-fill supplier, vehicle type, and driver information.
          </div>
        </div>

        <div class="filters">
          <input type="text" id="vehicleSearch" placeholder="Search by plate no, make, model, supplier..." class="search-input">
        </div>

        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Plate No.</th>
                <th>Make</th>
                <th>Model</th>
                <th>Type</th>
                <th>Year</th>
                <th>Color</th>
                <th>Supplier</th>
                <th>Driver</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="vehiclesTableBody">
              ${renderVehiclesTable(vehicles)}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('addVehicleBtn').onclick = () => editVehicle();
    document.getElementById('vehicleSearch').oninput = filterVehicles;
  }

  function renderVehiclesTable(vehicles) {
    if (vehicles.length === 0) {
      return '<tr><td colspan="9" class="empty">No vehicles registered. Add vehicles to enable auto-fetch feature.</td></tr>';
    }
    
    return vehicles.map(v => `
      <tr>
        <td><strong>${S.esc(v.plateNo)}</strong></td>
        <td>${S.esc(v.make || '-')}</td>
        <td>${S.esc(v.model || '-')}</td>
        <td>${S.esc(v.vehicleType || '-')}</td>
        <td>${S.esc(v.year || '-')}</td>
        <td>${S.esc(v.color || '-')}</td>
        <td>${S.esc(v.supplier || '-')}</td>
        <td>${S.esc(v.driverName || '-')}</td>
        <td class="actions">
          <button class="btn-icon" onclick="editVehicle('${v.id}')">${UI.icon('edit')}</button>
          <button class="btn-icon danger" onclick="deleteVehicle('${v.id}')">${UI.icon('trash')}</button>
        </td>
      </tr>
    `).join('');
  }

  function filterVehicles() {
    const search = document.getElementById('vehicleSearch').value.toLowerCase();
    const db = S.get();
    
    let filtered = db.vehicles.filter(v => {
      return !search || 
        v.plateNo.toLowerCase().includes(search) ||
        (v.make && v.make.toLowerCase().includes(search)) ||
        (v.model && v.model.toLowerCase().includes(search)) ||
        (v.supplier && v.supplier.toLowerCase().includes(search)) ||
        (v.driverName && v.driverName.toLowerCase().includes(search));
    });
    
    document.getElementById('vehiclesTableBody').innerHTML = renderVehiclesTable(filtered);
  }

  window.editVehicle = function(id) {
    const db = S.get();
    const vehicle = id ? db.vehicles.find(v => v.id === id) : null;
    
    const sheet = UI.sheet({
      title: vehicle ? 'Edit Vehicle' : 'Add Vehicle to Master List',
      sub: vehicle ? `Editing ${vehicle.plateNo}` : 'Register vehicle for auto-fetch feature',
      size: 'large',
      body: `
        <div class="form-grid">
          <div class="form-group full-width">
            <label>Plate Number * (e.g., A 12345 Dubai, DXB-R-4412)</label>
            <input type="text" id="vehiclePlateNo" value="${vehicle?.plateNo || ''}" placeholder="Enter complete plate number" required>
          </div>
          
          <div class="form-group">
            <label>Vehicle Make (e.g., Toyota, Nissan)</label>
            <input type="text" id="vehicleMake" value="${vehicle?.make || ''}" placeholder="Toyota">
          </div>
          <div class="form-group">
            <label>Model (e.g., Hilux, Patrol)</label>
            <input type="text" id="vehicleModel" value="${vehicle?.model || ''}" placeholder="Hilux">
          </div>
          
          <div class="form-group">
            <label>Vehicle Type *</label>
            <select id="vehicleType" required>
              <option value="">Select type</option>
              ${db.vehicleTypes.map(v => `<option value="${v}" ${vehicle?.vehicleType === v ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Year</label>
            <input type="number" id="vehicleYear" value="${vehicle?.year || ''}" placeholder="2022" min="2000" max="2030">
          </div>
          
          <div class="form-group">
            <label>Color</label>
            <input type="text" id="vehicleColor" value="${vehicle?.color || ''}" placeholder="White">
          </div>
          <div class="form-group">
            <label>Chassis Number</label>
            <input type="text" id="vehicleChassis" value="${vehicle?.chassisNo || ''}" placeholder="Optional">
          </div>
          
          <div class="form-group">
            <label>Rental Supplier *</label>
            <select id="vehicleSupplier" required>
              <option value="">Select supplier</option>
              ${db.suppliers.map(s => `<option value="${s.name}" ${vehicle?.supplier === s.name ? 'selected' : ''}>${s.name}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Driver Name</label>
            <input type="text" id="vehicleDriver" value="${vehicle?.driverName || ''}" placeholder="Driver name">
          </div>
          
          <div class="form-group">
            <label>Driver Phone</label>
            <input type="tel" id="vehicleDriverPhone" value="${vehicle?.driverPhone || ''}" placeholder="+971-50-1234567">
          </div>
          <div class="form-group">
            <label>Driver Emirates ID</label>
            <input type="text" id="vehicleDriverEmirates" value="${vehicle?.driverEmiratesId || ''}" placeholder="784-XXXX-XXXXXXX-X">
          </div>
          
          <div class="form-group full-width">
            <label>Notes</label>
            <textarea id="vehicleNotes" rows="3" placeholder="Additional notes about this vehicle...">${vehicle?.notes || ''}</textarea>
          </div>
        </div>
      `,
      footer: `
        <button class="btn" onclick="this.closest('.sheet-overlay').remove()">Cancel</button>
        <button class="btn primary" onclick="saveVehicle('${id || ''}')">${UI.icon('check')} Save Vehicle</button>
      `
    });
  };

  window.saveVehicle = function(id) {
    const data = {
      plateNo: document.getElementById('vehiclePlateNo').value.trim(),
      make: document.getElementById('vehicleMake').value.trim(),
      model: document.getElementById('vehicleModel').value.trim(),
      vehicleType: document.getElementById('vehicleType').value,
      year: document.getElementById('vehicleYear').value,
      color: document.getElementById('vehicleColor').value.trim(),
      chassisNo: document.getElementById('vehicleChassis').value.trim(),
      supplier: document.getElementById('vehicleSupplier').value,
      driverName: document.getElementById('vehicleDriver').value.trim(),
      driverPhone: document.getElementById('vehicleDriverPhone').value.trim(),
      driverEmiratesId: document.getElementById('vehicleDriverEmirates').value.trim(),
      notes: document.getElementById('vehicleNotes').value.trim()
    };

    if (!data.plateNo || !data.vehicleType || !data.supplier) {
      UI.toast('Please fill all required fields', 'error');
      return;
    }

    if (id) {
      S.updateVehicle(id, data);
      UI.toast('Vehicle updated successfully', 'success');
    } else {
      S.addVehicle(data);
      UI.toast('Vehicle added to master list. Auto-fetch enabled!', 'success');
    }

    document.querySelector('.sheet-overlay').remove();
    renderPage('vehicles');
  };

  window.deleteVehicle = function(id) {
    UI.confirm('Delete Vehicle', 'Are you sure? This will disable auto-fetch for this plate number.', () => {
      S.deleteVehicle(id);
      UI.toast('Vehicle deleted', 'success');
      renderPage('vehicles');
    }, 'Delete');
  };

  // REPORTS
  function renderReports(container) {
    const db = S.get();
    const stats = S.getStats();
    
    container.innerHTML = `
      <div class="page">
        <h1>Reports & Analytics</h1>
        
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon">${UI.icon('truck')}</div>
            <div class="stat-info">
              <div class="stat-value">${stats.totalTrips}</div>
              <div class="stat-label">Total Trips</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">${UI.icon('dollar')}</div>
            <div class="stat-info">
              <div class="stat-value">${S.money(stats.totalTripCost)}</div>
              <div class="stat-label">Trip Expenses</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">${UI.icon('dollar')}</div>
            <div class="stat-info">
              <div class="stat-value">${S.money(stats.totalForkliftCost)}</div>
              <div class="stat-label">Forklift Expenses</div>
            </div>
          </div>
          <div class="stat-card warning">
            <div class="stat-icon">${UI.icon('alert')}</div>
            <div class="stat-info">
              <div class="stat-value">${S.money(stats.totalUnpaidAmount || 0)}</div>
              <div class="stat-label">Unpaid Amount</div>
            </div>
          </div>
        </div>

        <div class="reports-grid">
          <div class="report-card">
            <h3>📊 Monthly Expenses</h3>
            <canvas id="monthlyChart" width="500" height="250"></canvas>
          </div>

          <div class="report-card">
            <h3>🏢 Supplier-wise Breakdown</h3>
            <canvas id="supplierChart" width="500" height="250"></canvas>
          </div>
        </div>

        <div class="report-actions">
          <h2>Export Reports</h2>
          <div class="export-buttons">
            <button class="btn primary" onclick="exportTripsExcel()">
              ${UI.icon('dollar')} Export Trips to Excel
            </button>
            <button class="btn primary" onclick="exportForkliftsExcel()">
              ${UI.icon('dollar')} Export Forklifts to Excel
            </button>
            <button class="btn primary" onclick="exportAllExcel()">
              ${UI.icon('dollar')} Export All Data to Excel
            </button>
            <button class="btn" onclick="exportPDFReport()">
              ${UI.icon('dollar')} Generate PDF Report
            </button>
          </div>
        </div>

        <div class="report-section">
          <h2>Detailed Reports</h2>
          <div class="report-filters">
            <select id="reportMonth" class="filter-select">
              <option value="">All Months</option>
              ${getMonthOptions()}
            </select>
            <select id="reportSupplier" class="filter-select">
              <option value="">All Suppliers</option>
              ${db.suppliers.map(s => `<option value="${s.name}">${s.name}</option>`).join('')}
            </select>
            <button class="btn" onclick="generateDetailedReport()">Generate Report</button>
          </div>
          <div id="detailedReport"></div>
        </div>
      </div>
    `;

    setTimeout(() => {
      renderMonthlyChart();
      renderSupplierChart();
    }, 100);
  }

  function getMonthOptions() {
    const months = new Set();
    const db = S.get();
    
    db.trips.forEach(t => {
      if (t.date) months.add(t.date.substring(0, 7));
    });
    db.forklifts.forEach(f => {
      if (f.startDate) months.add(f.startDate.substring(0, 7));
    });
    
    return Array.from(months).sort().reverse().map(m => {
      const [year, month] = m.split('-');
      const date = new Date(year, month - 1);
      return `<option value="${m}">${date.toLocaleString('default', { month: 'long', year: 'numeric' })}</option>`;
    }).join('');
  }

  function renderMonthlyChart() {
    const canvas = document.getElementById('monthlyChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const db = S.get();
    
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        label: d.toLocaleString('default', { month: 'short' }),
        year: d.getFullYear(),
        month: d.getMonth()
      });
    }
    
    const data = months.map(m => {
      const trips = db.trips.filter(t => {
        const d = new Date(t.date);
        return d.getFullYear() === m.year && d.getMonth() === m.month;
      });
      const forklifts = db.forklifts.filter(f => {
        const d = new Date(f.startDate);
        return d.getFullYear() === m.year && d.getMonth() === m.month;
      });
      
      const tripTotal = trips.reduce((sum, t) => sum + S.num(t.totalAmount), 0);
      const forkliftTotal = forklifts.reduce((sum, f) => sum + S.num(f.totalAmount), 0);
      
      return {
        label: m.label,
        trips: S.round2(tripTotal),
        forklifts: S.round2(forkliftTotal),
        total: S.round2(tripTotal + forkliftTotal)
      };
    });
    
    const maxVal = Math.max(...data.map(d => d.total), 1000);
    const chartWidth = canvas.width;
    const chartHeight = canvas.height;
    const padding = 50;
    const barWidth = (chartWidth - padding * 2) / data.length - 15;
    
    ctx.clearRect(0, 0, chartWidth, chartHeight);
    
    data.forEach((d, i) => {
      const x = padding + i * (barWidth + 15);
      
      // Trips bar
      const tripHeight = (d.trips / maxVal) * (chartHeight - padding * 2);
      const tripY = chartHeight - padding - tripHeight;
      ctx.fillStyle = '#1D6FD0';
      ctx.fillRect(x, tripY, barWidth / 2, tripHeight);
      
      // Forklifts bar
      const forkHeight = (d.forklifts / maxVal) * (chartHeight - padding * 2);
      const forkY = chartHeight - padding - forkHeight;
      ctx.fillStyle = '#C6A15B';
      ctx.fillRect(x + barWidth / 2, forkY, barWidth / 2, forkHeight);
      
      // Labels
      ctx.fillStyle = '#666';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.label, x + barWidth / 2, chartHeight - padding + 20);
      
      if (d.total > 0) {
        ctx.fillStyle = '#333';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(S.money(d.total), x + barWidth / 2, Math.min(tripY, forkY) - 5);
      }
    });
    
    // Legend
    ctx.fillStyle = '#1D6FD0';
    ctx.fillRect(padding, 10, 15, 15);
    ctx.fillStyle = '#333';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Trips', padding + 20, 22);
    
    ctx.fillStyle = '#C6A15B';
    ctx.fillRect(padding + 80, 10, 15, 15);
    ctx.fillStyle = '#333';
    ctx.fillText('Forklifts', padding + 100, 22);
    
    // Axes
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, chartHeight - padding);
    ctx.lineTo(chartWidth - padding, chartHeight - padding);
    ctx.stroke();
  }

  function renderSupplierChart() {
    const canvas = document.getElementById('supplierChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const db = S.get();
    
    // Calculate supplier totals
    const supplierTotals = {};
    db.trips.forEach(t => {
      if (!supplierTotals[t.supplier]) supplierTotals[t.supplier] = 0;
      supplierTotals[t.supplier] += S.num(t.totalAmount);
    });
    db.forklifts.forEach(f => {
      if (!supplierTotals[f.supplier]) supplierTotals[f.supplier] = 0;
      supplierTotals[f.supplier] += S.num(f.totalAmount);
    });
    
    const data = Object.entries(supplierTotals)
      .map(([name, total]) => ({ name, total: S.round2(total) }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
    
    if (data.length === 0) {
      ctx.fillStyle = '#999';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No data available', canvas.width / 2, canvas.height / 2);
      return;
    }
    
    const maxVal = Math.max(...data.map(d => d.total));
    const chartWidth = canvas.width;
    const chartHeight = canvas.height;
    const padding = 50;
    const barHeight = (chartHeight - padding * 2) / data.length - 10;
    
    ctx.clearRect(0, 0, chartWidth, chartHeight);
    
    const colors = ['#1D6FD0', '#C6A15B', '#0B2545', '#28a745', '#dc3545'];
    
    data.forEach((d, i) => {
      const y = padding + i * (barHeight + 10);
      const barWidth = (d.total / maxVal) * (chartWidth - padding * 2 - 150);
      
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(padding, y, barWidth, barHeight);
      
      // Supplier name
      ctx.fillStyle = '#333';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(d.name.substring(0, 20), padding + barWidth + 10, y + barHeight / 2 + 4);
      
      // Amount
      ctx.fillStyle = '#666';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(S.money(d.total), padding + barWidth + 10, y + barHeight / 2 - 8);
    });
    
    // Axes
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, chartHeight - padding);
    ctx.lineTo(chartWidth - padding, chartHeight - padding);
    ctx.stroke();
  }

  window.generateDetailedReport = function() {
    const month = document.getElementById('reportMonth').value;
    const supplier = document.getElementById('reportSupplier').value;
    const db = S.get();
    
    let trips = db.trips;
    let forklifts = db.forklifts;
    
    if (month) {
      trips = trips.filter(t => t.date && t.date.startsWith(month));
      forklifts = forklifts.filter(f => f.startDate && f.startDate.startsWith(month));
    }
    
    if (supplier) {
      trips = trips.filter(t => t.supplier === supplier);
      forklifts = forklifts.filter(f => f.supplier === supplier);
    }
    
    const tripTotal = trips.reduce((sum, t) => sum + S.num(t.totalAmount), 0);
    const forkliftTotal = forklifts.reduce((sum, f) => sum + S.num(f.totalAmount), 0);
    
    const reportDiv = document.getElementById('detailedReport');
    reportDiv.innerHTML = `
      <div class="report-summary">
        <h3>Report Summary</h3>
        <div class="summary-grid">
          <div class="summary-item">
            <div class="summary-label">Trips</div>
            <div class="summary-value">${trips.length}</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">Trip Cost</div>
            <div class="summary-value">${S.money(tripTotal)}</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">Forklift Records</div>
            <div class="summary-value">${forklifts.length}</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">Forklift Cost</div>
            <div class="summary-value">${S.money(forkliftTotal)}</div>
          </div>
          <div class="summary-item highlight">
            <div class="summary-label">Total Cost</div>
            <div class="summary-value">${S.money(tripTotal + forkliftTotal)}</div>
          </div>
        </div>
      </div>
      
      ${trips.length > 0 ? `
        <div class="report-table">
          <h3>Vehicle Trips (${trips.length})</h3>
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Date</th>
                  <th>Supplier</th>
                  <th>Plate No.</th>
                  <th>Route</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${trips.map(t => `
                  <tr>
                    <td>${S.esc(t.id)}</td>
                    <td>${S.esc(t.date)}</td>
                    <td>${S.esc(t.supplier)}</td>
                    <td>${S.esc(t.plateNo)}</td>
                    <td>${S.esc(t.pickupLocation)} → ${S.esc(t.dropoffLocation)}</td>
                    <td>${S.money(t.totalAmount)}</td>
                    <td><span class="badge ${t.paymentStatus === 'Paid' ? 'success' : 'warning'}">${S.esc(t.paymentStatus)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="5"><strong>Total</strong></td>
                  <td><strong>${S.money(tripTotal)}</strong></td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      ` : ''}
      
      ${forklifts.length > 0 ? `
        <div class="report-table">
          <h3>Forklift Records (${forklifts.length})</h3>
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Start Date</th>
                  <th>Supplier</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${forklifts.map(f => `
                  <tr>
                    <td>${S.esc(f.id)}</td>
                    <td>${S.esc(f.startDate)}</td>
                    <td>${S.esc(f.supplier)}</td>
                    <td>${S.esc(f.forkliftType)}</td>
                    <td>${S.esc(f.location)}</td>
                    <td>${S.money(f.totalAmount)}</td>
                    <td><span class="badge ${f.paymentStatus === 'Paid' ? 'success' : 'warning'}">${S.esc(f.paymentStatus)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="5"><strong>Total</strong></td>
                  <td><strong>${S.money(forkliftTotal)}</strong></td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      ` : ''}
    `;
  };

  window.exportTripsExcel = function() {
    const db = S.get();
    if (db.trips.length === 0) {
      UI.toast('No trips to export', 'warning');
      return;
    }
    
    // Create CSV content
    let csv = 'Record ID,Date,Supplier,Vehicle Type,Plate No,Driver,Pickup Location,Drop-off Location,Project,Rate Basis,Rate,Quantity,Total Amount,Payment Status,Notes\n';
    
    db.trips.forEach(t => {
      csv += `"${t.id}","${t.date}","${t.supplier}","${t.vehicleType}","${t.plateNo}","${t.driverName || ''}","${t.pickupLocation}","${t.dropoffLocation}","${t.project || ''}","${t.rateBasis}","${t.rate}","${t.quantity || 1}","${t.totalAmount}","${t.paymentStatus}","${t.notes || ''}"\n`;
    });
    
    // Download CSV
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vehicle-trips-${S.today()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    UI.toast('Trips exported to CSV', 'success');
  };

  window.exportForkliftsExcel = function() {
    const db = S.get();
    if (db.forklifts.length === 0) {
      UI.toast('No forklift records to export', 'warning');
      return;
    }
    
    // Create CSV content
    let csv = 'Record ID,Start Date,End Date,Supplier,Forklift Type,Location,Project,Operator Included,Rate Basis,Billed Qty,Rate,Mobilization,Total Amount,Payment Status,Notes\n';
    
    db.forklifts.forEach(f => {
      csv += `"${f.id}","${f.startDate}","${f.endDate || ''}","${f.supplier}","${f.forkliftType}","${f.location}","${f.project || ''}","${f.operatorIncluded || 'No'}","${f.rateBasis}","${f.billedQty}","${f.rate}","${f.mobilization || 0}","${f.totalAmount}","${f.paymentStatus}","${f.notes || ''}"\n`;
    });
    
    // Download CSV
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forklift-records-${S.today()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    UI.toast('Forklift records exported to CSV', 'success');
  };

  window.exportAllExcel = function() {
    const db = S.get();
    
    // Create comprehensive CSV
    let csv = 'AL BOWRY VEHICLE MANAGEMENT - COMPLETE EXPORT\n';
    csv += `Generated: ${new Date().toLocaleString()}\n\n`;
    
    // Summary
    const stats = S.getStats();
    csv += 'SUMMARY\n';
    csv += `Total Trips,${stats.totalTrips}\n`;
    csv += `Total Forklift Records,${stats.totalForklifts}\n`;
    csv += `Total Trip Cost,${stats.totalTripCost}\n`;
    csv += `Total Forklift Cost,${stats.totalForkliftCost}\n`;
    csv += `Total Cost,${stats.totalCost}\n`;
    csv += `Unpaid Records,${stats.totalUnpaid}\n\n`;
    
    // Trips
    if (db.trips.length > 0) {
      csv += 'VEHICLE TRIPS\n';
      csv += 'Record ID,Date,Supplier,Vehicle Type,Plate No,Driver,Pickup,Drop-off,Amount,Status\n';
      db.trips.forEach(t => {
        csv += `"${t.id}","${t.date}","${t.supplier}","${t.vehicleType}","${t.plateNo}","${t.driverName || ''}","${t.pickupLocation}","${t.dropoffLocation}","${t.totalAmount}","${t.paymentStatus}"\n`;
      });
      csv += '\n';
    }
    
    // Forklifts
    if (db.forklifts.length > 0) {
      csv += 'FORKLIFT RECORDS\n';
      csv += 'Record ID,Start Date,Supplier,Type,Location,Amount,Status\n';
      db.forklifts.forEach(f => {
        csv += `"${f.id}","${f.startDate}","${f.supplier}","${f.forkliftType}","${f.location}","${f.totalAmount}","${f.paymentStatus}"\n`;
      });
      csv += '\n';
    }
    
    // Download CSV
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `al-bowry-vehicle-complete-${S.today()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    UI.toast('Complete data exported to CSV', 'success');
  };

  window.exportPDFReport = function() {
    UI.toast('PDF report generation requires jsPDF library. Use CSV export for now.', 'info');
  };

  // SYNC & EXPORT
  function syncData() {
    if (window.parent && window.parent.syncToCloud) {
      window.parent.syncToCloud('vehicle');
      UI.toast('Syncing with cloud...', 'info');
    } else {
      UI.toast('Sync not available', 'warning');
    }
  }

  function exportExcel() {
    UI.toast('Excel export coming soon...', 'info');
  }

  function showSettings() {
    const db = S.get();
    const firebaseEnabled = db.settings.firebase && db.settings.firebase.enabled;
    
    UI.sheet({
      title: 'Settings',
      size: 'large',
      body: `
        <div class="settings-sections">
          <div class="settings-section">
            <h3>🏢 Company Information</h3>
            <div class="form-grid">
              <div class="form-group full-width">
                <label>Company Name</label>
                <input type="text" id="settingsCompany" value="${S.esc(db.settings.companyName)}">
              </div>
              <div class="form-group full-width">
                <label>Company Address</label>
                <input type="text" id="settingsAddress" value="${S.esc(db.settings.companyAddress)}">
              </div>
              <div class="form-group">
                <label>Currency</label>
                <input type="text" id="settingsCurrency" value="${S.esc(db.settings.currency)}">
              </div>
              <div class="form-group">
                <label>Change Password</label>
                <input type="password" id="settingsPassword" placeholder="New password">
              </div>
            </div>
          </div>

          <div class="settings-section">
            <h3>☁️ Firebase Cloud Sync</h3>
            <div class="info-banner" style="margin-bottom: 1rem;">
              <div class="info-icon">ℹ️</div>
              <div>
                <strong>Enable cloud sync to access your data from any device.</strong><br>
                Get your Firebase credentials from <a href="https://console.firebase.google.com" target="_blank">Firebase Console</a>
              </div>
            </div>
            <div class="form-grid">
              <div class="form-group full-width">
                <label>Firebase API Key</label>
                <input type="text" id="firebaseApiKey" value="${S.esc(db.settings.firebase?.apiKey || '')}" placeholder="AIzaSy...">
              </div>
              <div class="form-group full-width">
                <label>Firebase Project ID</label>
                <input type="text" id="firebaseProjectId" value="${S.esc(db.settings.firebase?.projectId || '')}" placeholder="your-project-id">
              </div>
            </div>
            <div style="margin-top: 1rem; display: flex; gap: 1rem;">
              <button class="btn primary" onclick="connectFirebase()">
                ${firebaseEnabled ? '✓ Connected' : 'Connect Firebase'}
              </button>
              ${firebaseEnabled ? '<button class="btn" onclick="disconnectFirebase()">Disconnect</button>' : ''}
            </div>
          </div>

          <div class="settings-section">
            <h3>📊 Data Management</h3>
            <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
              <button class="btn" onclick="exportAllData()">
                ${UI.icon('dollar')} Export All Data (JSON)
              </button>
              <button class="btn" onclick="importData()">
                ${UI.icon('plus')} Import Data
              </button>
              <button class="btn danger" onclick="clearAllData()">
                ${UI.icon('trash')} Clear All Data
              </button>
            </div>
          </div>
        </div>
      `,
      footer: `
        <button class="btn" onclick="this.closest('.sheet-overlay').remove()">Cancel</button>
        <button class="btn primary" onclick="saveSettings()">${UI.icon('check')} Save Settings</button>
      `
    });
  }

  window.saveSettings = function() {
    const db = S.get();
    db.settings.companyName = document.getElementById('settingsCompany').value;
    db.settings.companyAddress = document.getElementById('settingsAddress').value;
    db.settings.currency = document.getElementById('settingsCurrency').value;
    
    const newPassword = document.getElementById('settingsPassword').value;
    if (newPassword) {
      S.setPassword(newPassword);
      UI.toast('Password changed', 'success');
    }
    
    S.save();
    UI.toast('Settings saved', 'success');
    document.querySelector('.sheet-overlay').remove();
  };

  window.connectFirebase = function() {
    const apiKey = document.getElementById('firebaseApiKey').value.trim();
    const projectId = document.getElementById('firebaseProjectId').value.trim();
    
    if (!apiKey || !projectId) {
      UI.toast('Please enter both API Key and Project ID', 'error');
      return;
    }
    
    UI.toast('Connecting to Firebase...', 'info');
    S.configureFirebase(apiKey, projectId, (success) => {
      if (success) {
        document.querySelector('.sheet-overlay').remove();
        showSettings(); // Refresh settings
      }
    });
  };

  window.disconnectFirebase = function() {
    UI.confirm('Disconnect Firebase', 'Are you sure? Your data will remain on this device only.', () => {
      const db = S.get();
      db.settings.firebase = { enabled: false, apiKey: '', projectId: '' };
      S.save();
      UI.toast('Firebase disconnected', 'success');
      document.querySelector('.sheet-overlay').remove();
      showSettings();
    }, 'Disconnect');
  };

  window.exportAllData = function() {
    const db = S.get();
    const json = JSON.stringify(db, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `al-bowry-vehicle-backup-${S.today()}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
    UI.toast('Data exported successfully', 'success');
  };

  window.importData = function() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result);
          UI.confirm('Import Data', 'This will replace all current data. Continue?', () => {
            localStorage.setItem('albowry_vehicle_db_v1', JSON.stringify(data));
            S.load();
            UI.toast('Data imported successfully', 'success');
            document.querySelector('.sheet-overlay').remove();
            renderPage('dashboard');
          }, 'Import');
        } catch (err) {
          UI.toast('Invalid JSON file', 'error');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  window.clearAllData = function() {
    UI.confirm('Clear All Data', 'This will delete ALL data permanently. This cannot be undone!', () => {
      localStorage.removeItem('albowry_vehicle_db_v1');
      S.load();
      UI.toast('All data cleared', 'success');
      document.querySelector('.sheet-overlay').remove();
      renderPage('dashboard');
    }, 'Clear All');
  };

  // Start app
  init();
})();
