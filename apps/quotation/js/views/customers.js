/* ==========================================================================
   Customer Management Views
   ========================================================================== */

window.CustomersView = (function(){
  
  let searchQuery = '';
  
  /* ==========================================================================
     MAIN CUSTOMERS PAGE
     ========================================================================== */
  
  function render(container) {
    const customers = S.getAllCustomers();
    const filtered = filterCustomers(customers);
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <div>
            <h1>Customers</h1>
            <p class="page-subtitle">Manage your customer database (${customers.length} customers)</p>
          </div>
          <div style="display: flex; gap: 0.75rem;">
            <button class="btn btn-secondary" onclick="CustomersView.exportCustomers()">
              ${UI.icon('download', 16)} Export
            </button>
            <button class="btn btn-primary" onclick="CustomersView.addCustomer()">
              ${UI.icon('plus', 16)} Add Customer
            </button>
          </div>
        </div>
        
        <!-- Search -->
        <div class="card" style="margin-bottom: 1.5rem;">
          <div class="card-body" style="padding: 1rem;">
            <div style="position: relative;">
              <input 
                type="text" 
                id="customerSearch" 
                placeholder="Search customers by name, company, phone, or email..."
                value="${searchQuery}"
                style="width: 100%; padding-left: 2.5rem;"
              >
              <span style="position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); color: var(--gray-400);">
                ${UI.icon('search', 18)}
              </span>
            </div>
          </div>
        </div>
        
        <!-- Customers Table -->
        <div class="card">
          <div class="card-body">
            ${filtered.length === 0 ? 
              UI.emptyState('customers', 'No Customers Found', customers.length === 0 ? 
                'Add customers to start creating quotations' : 
                'Try adjusting your search') :
              renderCustomersTable(filtered)
            }
          </div>
        </div>
      </div>
    `;
    
    // Setup event listeners
    document.getElementById('customerSearch').oninput = (e) => {
      searchQuery = e.target.value;
      render(container);
    };
  }
  
  function filterCustomers(customers) {
    if (!searchQuery) return customers;
    
    const query = searchQuery.toLowerCase();
    return customers.filter(c => 
      c.name.toLowerCase().includes(query) ||
      (c.company && c.company.toLowerCase().includes(query)) ||
      (c.phone && c.phone.includes(query)) ||
      (c.email && c.email.toLowerCase().includes(query))
    );
  }
  
  function renderCustomersTable(customers) {
    return `
      <div class="table-wrapper">
        <table class="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Company</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Quotations</th>
              <th>Total Revenue</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${customers.map(c => `
              <tr>
                <td><strong>${c.name}</strong></td>
                <td>${c.company || '-'}</td>
                <td>${c.phone || '-'}</td>
                <td>${c.email || '-'}</td>
                <td>${c.totalQuotations || 0}</td>
                <td><strong>${S.formatCurrency(c.totalRevenue || 0)}</strong></td>
                <td>
                  <button class="btn-icon" onclick="CustomersView.viewCustomer('${c.id}')" title="View">
                    ${UI.icon('eye', 16)}
                  </button>
                  <button class="btn-icon" onclick="CustomersView.editCustomer('${c.id}')" title="Edit">
                    ${UI.icon('edit', 16)}
                  </button>
                  <button class="btn-icon btn-icon-danger" onclick="CustomersView.deleteCustomer('${c.id}')" title="Delete">
                    ${UI.icon('trash', 16)}
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }
  
  /* ==========================================================================
     VIEW CUSTOMER
     ========================================================================== */
  
  function viewCustomer(id) {
    const customer = S.getCustomer(id);
    if (!customer) return;
    
    const quotations = S.getAllQuotations().filter(q => q.customerId === id);
    
    UI.sheet({
      title: customer.name,
      subtitle: customer.company || 'Individual Customer',
      size: 'large',
      content: `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
          <!-- Customer Details -->
          <div>
            <h3 style="margin-bottom: 1rem; color: var(--gray-700);">Contact Information</h3>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
              <div>
                <div style="font-size: 0.875rem; color: var(--gray-500);">Phone</div>
                <div style="font-weight: 600;">${customer.phone || 'Not provided'}</div>
              </div>
              <div>
                <div style="font-size: 0.875rem; color: var(--gray-500);">Email</div>
                <div style="font-weight: 600;">${customer.email || 'Not provided'}</div>
              </div>
              <div>
                <div style="font-size: 0.875rem; color: var(--gray-500);">Address</div>
                <div style="font-weight: 600;">${customer.address || 'Not provided'}</div>
              </div>
              ${customer.trn ? `
                <div>
                  <div style="font-size: 0.875rem; color: var(--gray-500);">TRN</div>
                  <div style="font-weight: 600;">${customer.trn}</div>
                </div>
              ` : ''}
            </div>
          </div>
          
          <!-- Statistics -->
          <div>
            <h3 style="margin-bottom: 1rem; color: var(--gray-700);">Business Statistics</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
              <div class="card" style="padding: 1rem; text-align: center;">
                <div style="font-size: 2rem; font-weight: 800; color: var(--primary);">${customer.totalQuotations || 0}</div>
                <div style="font-size: 0.875rem; color: var(--gray-600);">Quotations</div>
              </div>
              <div class="card" style="padding: 1rem; text-align: center;">
                <div style="font-size: 2rem; font-weight: 800; color: var(--success);">${S.formatCurrency(customer.totalRevenue || 0)}</div>
                <div style="font-size: 0.875rem; color: var(--gray-600);">Total Revenue</div>
              </div>
            </div>
          </div>
        </div>
        
        ${customer.notes ? `
          <div style="margin-top: 2rem;">
            <h3 style="margin-bottom: 1rem; color: var(--gray-700);">Notes</h3>
            <div style="background: var(--gray-50); padding: 1rem; border-radius: 8px;">
              ${customer.notes}
            </div>
          </div>
        ` : ''}
        
        <!-- Quotation History -->
        <div style="margin-top: 2rem;">
          <h3 style="margin-bottom: 1rem; color: var(--gray-700);">Quotation History (${quotations.length})</h3>
          ${quotations.length === 0 ? 
            '<p style="color: var(--gray-500);">No quotations yet</p>' :
            `
              <div class="table-wrapper">
                <table class="table">
                  <thead>
                    <tr>
                      <th>Number</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${quotations.slice(0, 10).map(q => `
                      <tr>
                        <td><strong>${q.number}</strong></td>
                        <td>${S.formatDate(q.createdAt)}</td>
                        <td>${S.formatCurrency(q.totals?.grandTotal || 0)}</td>
                        <td>${UI.statusBadge(q.status, S.QUOTE_STATUSES)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `
          }
        </div>
      `
    });
  }
  
  /* ==========================================================================
     ADD/EDIT CUSTOMER
     ========================================================================== */
  
  function addCustomer() {
    openCustomerSheet();
  }
  
  function editCustomer(id) {
    const customer = S.getCustomer(id);
    if (customer) {
      openCustomerSheet(customer);
    }
  }
  
  function openCustomerSheet(customer = null) {
    const isEdit = !!customer;
    const c = customer || {};
    
    const { close } = UI.sheet({
      title: isEdit ? `Edit Customer: ${c.name}` : 'Add New Customer',
      subtitle: isEdit ? `ID: ${c.id}` : 'Create a new customer entry',
      size: 'medium',
      content: `
        <form id="customerForm">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group" style="grid-column: 1 / -1;">
              <label>Customer Name *</label>
              <input type="text" name="name" value="${c.name || ''}" placeholder="e.g., Mr. Ahmed Al Maktoum" required>
            </div>
            
            <div class="form-group" style="grid-column: 1 / -1;">
              <label>Company Name</label>
              <input type="text" name="company" value="${c.company || ''}" placeholder="e.g., ABC Trading LLC">
            </div>
            
            <div class="form-group">
              <label>Phone *</label>
              <input type="tel" name="phone" value="${c.phone || ''}" placeholder="+971-50-1234567" required>
            </div>
            
            <div class="form-group">
              <label>Email</label>
              <input type="email" name="email" value="${c.email || ''}" placeholder="email@example.com">
            </div>
            
            <div class="form-group" style="grid-column: 1 / -1;">
              <label>Address</label>
              <textarea name="address" rows="2" placeholder="Full address...">${c.address || ''}</textarea>
            </div>
            
            <div class="form-group">
              <label>TRN (Tax Registration Number)</label>
              <input type="text" name="trn" value="${c.trn || ''}" placeholder="100123456700003">
            </div>
            
            <div class="form-group">
              <label>Contact Person</label>
              <input type="text" name="contactPerson" value="${c.contactPerson || ''}" placeholder="Primary contact">
            </div>
            
            <div class="form-group" style="grid-column: 1 / -1;">
              <label>Notes</label>
              <textarea name="notes" rows="3" placeholder="Additional notes about this customer...">${c.notes || ''}</textarea>
            </div>
          </div>
          
          <!-- Actions -->
          <div style="display: flex; gap: 0.75rem; justify-content: flex-end; padding-top: 1rem; border-top: 1px solid var(--gray-200); margin-top: 1rem;">
            <button type="button" class="btn btn-secondary" onclick="this.closest('.sheet-overlay').remove()">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary">
              ${isEdit ? 'Update Customer' : 'Add Customer'}
            </button>
          </div>
        </form>
      `
    });
    
    // Setup form submission
    document.getElementById('customerForm').onsubmit = (e) => {
      e.preventDefault();
      
      if (!UI.validateForm(e.target)) return;
      
      const data = UI.formData(e.target);
      
      if (isEdit) {
        S.updateCustomer(c.id, data);
        UI.toast('Customer updated successfully!', 'success');
      } else {
        S.addCustomer(data);
        UI.toast('Customer added successfully!', 'success');
      }
      
      close();
      render(document.getElementById('content'));
    };
  }
  
  /* ==========================================================================
     DELETE CUSTOMER
     ========================================================================== */
  
  function deleteCustomer(id) {
    const customer = S.getCustomer(id);
    if (!customer) return;
    
    // Check if customer has quotations
    const quotations = S.getAllQuotations().filter(q => q.customerId === id);
    if (quotations.length > 0) {
      UI.toast(`Cannot delete customer with ${quotations.length} quotation(s)`, 'error');
      return;
    }
    
    UI.confirm(
      'Delete Customer',
      `Are you sure you want to delete "${customer.name}"? This action cannot be undone.`,
      () => {
        S.deleteCustomer(id);
        UI.toast('Customer deleted successfully!', 'success');
        render(document.getElementById('content'));
      },
      'Delete'
    );
  }
  
  /* ==========================================================================
     EXPORT
     ========================================================================== */
  
  function exportCustomers() {
    const customers = S.getAllCustomers();
    const csv = convertToCSV(customers);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customers-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    UI.toast('Customers exported successfully!', 'success');
  }
  
  function convertToCSV(customers) {
    const headers = ['Name', 'Company', 'Phone', 'Email', 'Address', 'TRN', 'Contact Person', 'Total Quotations', 'Total Revenue', 'Notes'];
    const rows = customers.map(c => [
      c.name || '',
      c.company || '',
      c.phone || '',
      c.email || '',
      c.address || '',
      c.trn || '',
      c.contactPerson || '',
      c.totalQuotations || 0,
      c.totalRevenue || 0,
      c.notes || ''
    ]);
    
    return [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
  }
  
  /* ==========================================================================
     PUBLIC API
     ========================================================================== */
  
  return {
    render,
    viewCustomer,
    addCustomer,
    editCustomer,
    deleteCustomer,
    exportCustomers
  };
  
})();
