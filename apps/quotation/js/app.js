/* ==========================================================================
   AL BOWRY QUOTATION - Enterprise Application v2.0
   Main Application Controller
   ========================================================================== */

(function(){
  'use strict';
  
  let currentPage = 'dashboard';
  let isUnlocked = false;
  
  /* ==========================================================================
     INITIALIZATION
     ========================================================================== */
  
  function init() {
    setupLoginScreen();
    setupNavigation();
    setupTopbar();
    
    // Check if already unlocked (remember session)
    if (sessionStorage.getItem('quotation_unlocked') === 'true') {
      unlock();
    }
  }
  
  /* ==========================================================================
     LOGIN SCREEN
     ========================================================================== */
  
  function setupLoginScreen() {
    const form = document.getElementById('loginForm');
    const passwordInput = document.getElementById('loginPassword');
    const errorDiv = document.getElementById('loginError');
    
    if (!form) return;
    
    form.onsubmit = (e) => {
      e.preventDefault();
      const password = passwordInput.value;
      
      if (S.checkPassword(password)) {
        unlock();
      } else {
        errorDiv.textContent = 'Incorrect password';
        errorDiv.hidden = false;
        passwordInput.value = '';
        passwordInput.focus();
      }
    };
    
    setTimeout(() => passwordInput?.focus(), 100);
  }
  
  function unlock() {
    isUnlocked = true;
    document.getElementById('loginOverlay').classList.remove('show');
    document.getElementById('app').style.display = 'block';
    sessionStorage.setItem('quotation_unlocked', 'true');
    
    // Check for default password
    if (S.isDefaultPassword()) {
      setTimeout(() => {
        UI.toast('Please change the default password in Settings', 'warning');
      }, 1000);
    }
    
    renderPage('dashboard');
  }
  
  function lock() {
    isUnlocked = false;
    document.getElementById('loginOverlay').classList.add('show');
    document.getElementById('app').style.display = 'none';
    sessionStorage.removeItem('quotation_unlocked');
    
    const passwordInput = document.getElementById('loginPassword');
    const errorDiv = document.getElementById('loginError');
    
    if (passwordInput) passwordInput.value = '';
    if (errorDiv) errorDiv.hidden = true;
  }
  
  /* ==========================================================================
     NAVIGATION
     ========================================================================== */
  
  function setupNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.onclick = () => {
        const page = item.dataset.page;
        if (page) renderPage(page);
      };
    });
  }
  
  function renderPage(page) {
    currentPage = page;
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === page);
    });
    
    // Render page content
    const content = document.getElementById('content');
    
    switch(page) {
      case 'dashboard':
        renderDashboard(content);
        break;
      case 'materials':
        renderMaterials(content);
        break;
      case 'customers':
        renderCustomers(content);
        break;
      case 'quotations':
        renderQuotations(content);
        break;
      case 'projects':
        renderProjects(content);
        break;
      case 'inventory':
        renderInventory(content);
        break;
      case 'reports':
        renderReports(content);
        break;
      case 'settings':
        renderSettings(content);
        break;
      default:
        content.innerHTML = '<div class="page"><h1>Page Not Found</h1></div>';
    }
  }
  
  /* ==========================================================================
     TOPBAR
     ========================================================================== */
  
  function setupTopbar() {
    const lockBtn = document.getElementById('lockBtn');
    const syncBtn = document.getElementById('syncBtn');
    const settingsBtn = document.getElementById('settingsBtn');
    
    if (lockBtn) lockBtn.onclick = lock;
    if (syncBtn) syncBtn.onclick = syncData;
    if (settingsBtn) settingsBtn.onclick = () => renderPage('settings');
  }
  
  function syncData() {
    UI.toast('Syncing data...', 'info');
    
    setTimeout(() => {
      S.save();
      UI.toast('Data synced successfully!', 'success');
    }, 500);
  }
  
  /* ==========================================================================
     DASHBOARD
     ========================================================================== */
  
  function renderDashboard(container) {
    const db = S.get();
    const quotations = db.quotations || [];
    const customers = db.customers || [];
    const materials = db.materials || [];
    
    // Calculate stats
    const totalQuotations = quotations.length;
    const approvedQuotations = quotations.filter(q => q.status === 'approved').length;
    const totalRevenue = quotations
      .filter(q => q.status === 'approved' || q.status === 'converted')
      .reduce((sum, q) => sum + (q.totals?.grandTotal || 0), 0);
    
    const pendingQuotations = quotations.filter(q => 
      q.status === 'draft' || q.status === 'sent' || q.status === 'viewed'
    ).length;
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <div>
            <h1>Dashboard</h1>
            <p class="page-subtitle">Welcome to AL BOWRY Quotation Management System</p>
          </div>
          <button class="btn btn-primary" onclick="QuotationsView.newQuotation()">
            ${UI.icon('plus')} New Quotation
          </button>
        </div>
        
        <!-- KPI Cards -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
              ${UI.icon('quotations', 32)}
            </div>
            <div class="stat-content">
              <div class="stat-label">Total Quotations</div>
              <div class="stat-value">${totalQuotations}</div>
              <div class="stat-change positive">
                <span>↑</span> ${approvedQuotations} approved
              </div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
              ${UI.icon('customers', 32)}
            </div>
            <div class="stat-content">
              <div class="stat-label">Total Customers</div>
              <div class="stat-value">${customers.length}</div>
              <div class="stat-change">Active clients</div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
              ${UI.icon('reports', 32)}
            </div>
            <div class="stat-content">
              <div class="stat-label">Total Revenue</div>
              <div class="stat-value">${S.formatCurrency(totalRevenue)}</div>
              <div class="stat-change positive">From approved quotes</div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);">
              ${UI.icon('materials', 32)}
            </div>
            <div class="stat-content">
              <div class="stat-label">Materials Database</div>
              <div class="stat-value">${materials.length}</div>
              <div class="stat-change">${pendingQuotations} pending quotes</div>
            </div>
          </div>
        </div>
        
        <!-- Recent Quotations -->
        <div class="card" style="margin-top: 24px;">
          <div class="card-header">
            <h2>Recent Quotations</h2>
            <button class="btn btn-secondary btn-sm" onclick="renderPage('quotations')">
              View All ${UI.icon('eye', 16)}
            </button>
          </div>
          <div class="card-body">
            ${renderRecentQuotations(quotations.slice(-5).reverse())}
          </div>
        </div>
      </div>
    `;
  }
  
  function renderRecentQuotations(quotations) {
    if (quotations.length === 0) {
      return UI.emptyState('quotations', 'No Quotations Yet', 'Create your first quotation to get started');
    }
    
    return `
      <div class="table-wrapper">
        <table class="table">
          <thead>
            <tr>
              <th>Number</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${quotations.map(q => {
              const customer = S.getCustomer(q.customerId);
              return `
                <tr>
                  <td><strong>${q.number}</strong></td>
                  <td>${customer?.name || 'N/A'}</td>
                  <td>${S.formatDate(q.createdAt)}</td>
                  <td><strong>${S.formatCurrency(q.totals?.grandTotal || 0)}</strong></td>
                  <td>${UI.statusBadge(q.status, S.QUOTE_STATUSES)}</td>
                  <td>
                    <button class="btn-icon" onclick="window.quotationApp.viewQuotation('${q.id}')" title="View">
                      ${UI.icon('eye', 16)}
                    </button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }
  
  /* ==========================================================================
     MATERIALS PAGE
     ========================================================================== */
  
  function renderMaterials(container) {
    MaterialsView.render(container);
  }
  
  /* ==========================================================================
     CUSTOMERS PAGE
     ========================================================================== */
  
  function renderCustomers(container) {
    CustomersView.render(container);
  }
  
  /* ==========================================================================
     QUOTATIONS PAGE
     ========================================================================== */
  
  function renderQuotations(container) {
    QuotationsView.render(container);
  }
  
  /* ==========================================================================
     OTHER PAGES (Placeholder)
     ========================================================================== */
  
  function renderProjects(container) {
    container.innerHTML = `
      <div class="page">
        <h1>Projects</h1>
        <p>Coming soon...</p>
      </div>
    `;
  }
  
  function renderInventory(container) {
    container.innerHTML = `
      <div class="page">
        <h1>Inventory</h1>
        <p>Coming soon...</p>
      </div>
    `;
  }
  
  function renderReports(container) {
    container.innerHTML = `
      <div class="page">
        <h1>Reports</h1>
        <p>Coming soon...</p>
      </div>
    `;
  }
  
  function renderSettings(container) {
    container.innerHTML = `
      <div class="page">
        <h1>Settings</h1>
        <p>Coming soon...</p>
      </div>
    `;
  }
  
  /* ==========================================================================
     PUBLIC API
     ========================================================================== */
  
  window.quotationApp = {
    goToPage: renderPage,
    newQuotation: () => UI.toast('Quotation builder coming soon...', 'info'),
    viewQuotation: (id) => UI.toast(`View quotation ${id}`, 'info'),
    editQuotation: (id) => UI.toast(`Edit quotation ${id}`, 'info'),
    deleteQuotation: (id) => {
      UI.confirm('Delete Quotation', 'Are you sure you want to delete this quotation?', () => {
        S.deleteQuotation(id);
        UI.toast('Quotation deleted', 'success');
        renderPage('quotations');
      });
    },
    addMaterial: () => UI.toast('Material form coming soon...', 'info'),
    editMaterial: (id) => UI.toast(`Edit material ${id}`, 'info'),
    deleteMaterial: (id) => {
      UI.confirm('Delete Material', 'Are you sure you want to delete this material?', () => {
        S.deleteMaterial(id);
        UI.toast('Material deleted', 'success');
        renderPage('materials');
      });
    },
    addCustomer: () => UI.toast('Customer form coming soon...', 'info'),
    editCustomer: (id) => UI.toast(`Edit customer ${id}`, 'info'),
    deleteCustomer: (id) => {
      UI.confirm('Delete Customer', 'Are you sure you want to delete this customer?', () => {
        S.deleteCustomer(id);
        UI.toast('Customer deleted', 'success');
        renderPage('customers');
      });
    }
  };
  
  /* ==========================================================================
     START APPLICATION
     ========================================================================== */
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  
})();
