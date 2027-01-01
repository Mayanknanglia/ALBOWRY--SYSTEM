/* ==========================================================================
   Quotation Management Views - Smart Quotation Builder
   ========================================================================== */

window.QuotationsView = (function(){
  
  let searchQuery = '';
  let statusFilter = '';
  
  /* ==========================================================================
     MAIN QUOTATIONS PAGE
     ========================================================================== */
  
  function render(container) {
    const quotations = S.getAllQuotations();
    const filtered = filterQuotations(quotations);
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <div>
            <h1>Quotations</h1>
            <p class="page-subtitle">Manage all your quotations (${quotations.length} total)</p>
          </div>
          <button class="btn btn-primary" onclick="QuotationsView.newQuotation()">
            ${UI.icon('plus', 16)} New Quotation
          </button>
        </div>
        
        <!-- Filters -->
        <div class="card" style="margin-bottom: 1.5rem;">
          <div class="card-body" style="padding: 1rem;">
            <div style="display: flex; gap: 1rem; align-items: center;">
              <div style="flex: 1; position: relative;">
                <input 
                  type="text" 
                  id="quotationSearch" 
                  placeholder="Search by quotation number, customer name..."
                  value="${searchQuery}"
                  style="width: 100%; padding-left: 2.5rem;"
                >
                <span style="position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); color: var(--gray-400);">
                  ${UI.icon('search', 18)}
                </span>
              </div>
              <select id="statusFilter" style="min-width: 180px;">
                <option value="">All Statuses</option>
                ${S.QUOTE_STATUSES.map(s => `
                  <option value="${s.id}" ${statusFilter === s.id ? 'selected' : ''}>${s.icon} ${s.name}</option>
                `).join('')}
              </select>
            </div>
          </div>
        </div>
        
        <!-- Quotations Table -->
        <div class="card">
          <div class="card-body">
            ${filtered.length === 0 ? 
              UI.emptyState('quotations', 'No Quotations Found', quotations.length === 0 ? 
                'Create your first quotation to get started' : 
                'Try adjusting your search or filters') :
              renderQuotationsTable(filtered)
            }
          </div>
        </div>
      </div>
    `;
    
    // Setup event listeners
    document.getElementById('quotationSearch').oninput = (e) => {
      searchQuery = e.target.value;
      render(container);
    };
    
    document.getElementById('statusFilter').onchange = (e) => {
      statusFilter = e.target.value;
      render(container);
    };
  }
  
  function filterQuotations(quotations) {
    let filtered = quotations;
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(q => {
        const customer = S.getCustomer(q.customerId);
        return q.number.toLowerCase().includes(query) ||
               (customer && customer.name.toLowerCase().includes(query));
      });
    }
    
    if (statusFilter) {
      filtered = filtered.filter(q => q.status === statusFilter);
    }
    
    return filtered;
  }
  
  function renderQuotationsTable(quotations) {
    return `
      <div class="table-wrapper">
        <table class="table">
          <thead>
            <tr>
              <th>Number</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Valid Until</th>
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
                  <td>${S.formatDate(q.validUntil)}</td>
                  <td><strong>${S.formatCurrency(q.totals?.grandTotal || 0)}</strong></td>
                  <td>${UI.statusBadge(q.status, S.QUOTE_STATUSES)}</td>
                  <td>
                    <button class="btn-icon" onclick="QuotationsView.viewQuotation('${q.id}')" title="View">
                      ${UI.icon('eye', 16)}
                    </button>
                    <button class="btn-icon" onclick="QuotationsView.editQuotation('${q.id}')" title="Edit">
                      ${UI.icon('edit', 16)}
                    </button>
                    <button class="btn-icon" onclick="QuotationsView.generatePDF('${q.id}')" title="PDF">
                      ${UI.icon('download', 16)}
                    </button>
                    <button class="btn-icon btn-icon-danger" onclick="QuotationsView.deleteQuotation('${q.id}')" title="Delete">
                      ${UI.icon('trash', 16)}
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
     SMART QUOTATION BUILDER
     ========================================================================== */
  
  function newQuotation() {
    openQuotationBuilder();
  }
  
  function editQuotation(id) {
    const quotation = S.getQuotation(id);
    if (quotation) {
      openQuotationBuilder(quotation);
    }
  }
  
  function openQuotationBuilder(quotation = null) {
    const isEdit = !!quotation;
    const q = quotation || {
      id: null,
      number: S.generateQuotationNumber(),
      customerId: '',
      project: '',
      items: [],
      discountPercent: 0,
      notes: '',
      status: 'draft'
    };
    
    const { close, overlay } = UI.sheet({
      title: isEdit ? `Edit Quotation: ${q.number}` : 'New Quotation',
      subtitle: isEdit ? `ID: ${q.id}` : `Quotation #: ${q.number}`,
      size: 'large',
      content: `
        <div id="quotationBuilder" style="display: grid; grid-template-columns: 1fr 350px; gap: 1.5rem; height: calc(90vh - 200px);">
          
          <!-- Left Panel: Main Content -->
          <div style="display: flex; flex-direction: column; gap: 1.5rem; overflow-y: auto;">
            
            <!-- Customer & Project Info -->
            <div class="card">
              <div class="card-body">
                <h3 style="margin-bottom: 1rem;">Customer & Project Details</h3>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                  <div class="form-group">
                    <label>Customer *</label>
                    <select id="customerId" required>
                      <option value="">Select Customer</option>
                      ${S.getAllCustomers().map(c => `
                        <option value="${c.id}" ${q.customerId === c.id ? 'selected' : ''}>${c.name}${c.company ? ` (${c.company})` : ''}</option>
                      `).join('')}
                    </select>
                  </div>
                  
                  <div class="form-group">
                    <label>Project Name</label>
                    <input type="text" id="project" value="${q.project || ''}" placeholder="e.g., Villa Renovation">
                  </div>
                  
                  <div class="form-group">
                    <label>Valid Until</label>
                    <input type="date" id="validUntil" value="${q.validUntil ? q.validUntil.split('T')[0] : new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]}">
                  </div>
                  
                  <div class="form-group">
                    <label>Status</label>
                    <select id="status">
                      ${S.QUOTE_STATUSES.map(s => `
                        <option value="${s.id}" ${q.status === s.id ? 'selected' : ''}>${s.icon} ${s.name}</option>
                      `).join('')}
                    </select>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Items -->
            <div class="card" style="flex: 1;">
              <div class="card-header">
                <h3>Quotation Items</h3>
                <button class="btn btn-sm btn-primary" onclick="QuotationsView.addItem()">
                  ${UI.icon('plus', 14)} Add Item
                </button>
              </div>
              <div class="card-body" id="itemsList" style="padding: 0;">
                ${renderItemsList(q.items)}
              </div>
            </div>
            
            <!-- Notes -->
            <div class="card">
              <div class="card-body">
                <h3 style="margin-bottom: 1rem;">Notes & Terms</h3>
                <textarea id="notes" rows="3" placeholder="Additional notes, terms & conditions...">${q.notes || ''}</textarea>
              </div>
            </div>
          </div>
          
          <!-- Right Panel: Summary -->
          <div style="display: flex; flex-direction: column; gap: 1rem;">
            <div class="card" style="position: sticky; top: 0;">
              <div class="card-body">
                <h3 style="margin-bottom: 1rem;">Summary</h3>
                <div id="quotationSummary">
                  ${renderSummary(q)}
                </div>
                
                <div style="margin-top: 1.5rem;">
                  <div class="form-group">
                    <label>Discount (%)</label>
                    <input type="number" id="discountPercent" value="${q.discountPercent || 0}" min="0" max="100" step="0.1" onchange="QuotationsView.updateSummary()">
                  </div>
                </div>
                
                <div style="display: flex; flex-direction: column; gap: 0.5rem; margin-top: 1.5rem; padding-top: 1rem; border-top: 2px solid var(--gray-200);">
                  <button class="btn btn-secondary" onclick="this.closest('.sheet-overlay').remove()">
                    Cancel
                  </button>
                  <button class="btn btn-primary" onclick="QuotationsView.saveQuotation('${q.id || ''}')">
                    ${isEdit ? 'Update Quotation' : 'Save Quotation'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `
    });
    
    // Store quotation data in overlay for access
    overlay.quotationData = q;
  }
  
  function renderItemsList(items) {
    if (items.length === 0) {
      return '<div style="padding: 2rem; text-align: center; color: var(--gray-500);">No items added yet. Click "Add Item" to start.</div>';
    }
    
    return items.map((item, index) => renderItemRow(item, index)).join('');
  }
  
  function renderItemRow(item, index) {
    return `
      <div class="item-row" style="padding: 1rem; border-bottom: 1px solid var(--gray-200);" data-index="${index}">
        <div style="display: grid; grid-template-columns: 1fr 100px 100px 120px 40px; gap: 0.75rem; align-items: start;">
          <div>
            <input type="text" class="item-name" value="${item.name || ''}" placeholder="Item name" style="font-weight: 600; margin-bottom: 0.5rem;" onchange="QuotationsView.updateItem(${index})">
            <textarea class="item-description" rows="2" placeholder="Description..." style="font-size: 0.875rem;" onchange="QuotationsView.updateItem(${index})">${item.description || ''}</textarea>
          </div>
          
          <div>
            <label style="font-size: 0.75rem; color: var(--gray-500);">Qty</label>
            <input type="number" class="item-quantity" value="${item.quantity || 1}" min="0" step="0.01" onchange="QuotationsView.updateItem(${index})">
          </div>
          
          <div>
            <label style="font-size: 0.75rem; color: var(--gray-500);">Unit Price</label>
            <input type="number" class="item-unitPrice" value="${item.unitPrice || 0}" min="0" step="0.01" onchange="QuotationsView.updateItem(${index})">
          </div>
          
          <div style="text-align: right;">
            <label style="font-size: 0.75rem; color: var(--gray-500);">Total</label>
            <div style="font-weight: 700; font-size: 1.125rem; color: var(--primary);">
              ${S.formatCurrency((item.quantity || 0) * (item.unitPrice || 0))}
            </div>
          </div>
          
          <div style="display: flex; align-items: center; justify-content: center; padding-top: 1.5rem;">
            <button class="btn-icon btn-icon-danger" onclick="QuotationsView.removeItem(${index})" title="Remove">
              ${UI.icon('trash', 16)}
            </button>
          </div>
        </div>
      </div>
    `;
  }
  
  function renderSummary(q) {
    const items = q.items || [];
    const subtotal = items.reduce((sum, item) => sum + ((item.quantity || 0) * (item.unitPrice || 0)), 0);
    const discount = subtotal * ((q.discountPercent || 0) / 100);
    const afterDiscount = subtotal - discount;
    const vat = afterDiscount * (S.get().settings.quotation.vatRate / 100);
    const grandTotal = afterDiscount + vat;
    
    return `
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--gray-600);">Subtotal:</span>
          <span style="font-weight: 600;">${S.formatCurrency(subtotal)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; color: var(--error);">
          <span>Discount (${q.discountPercent || 0}%):</span>
          <span style="font-weight: 600;">-${S.formatCurrency(discount)}</span>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--gray-600);">VAT (${S.get().settings.quotation.vatRate}%):</span>
          <span style="font-weight: 600;">${S.formatCurrency(vat)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding-top: 0.75rem; border-top: 2px solid var(--gray-200); font-size: 1.25rem;">
          <span style="font-weight: 700;">Grand Total:</span>
          <span style="font-weight: 800; color: var(--success);">${S.formatCurrency(grandTotal)}</span>
        </div>
      </div>
    `;
  }
  
  /* ==========================================================================
     ITEM MANAGEMENT
     ========================================================================== */
  
  function addItem() {
    const overlay = document.querySelector('.sheet-overlay');
    const q = overlay.quotationData;
    
    q.items.push({
      name: '',
      description: '',
      quantity: 1,
      unitPrice: 0,
      unitCost: 0
    });
    
    // Re-render items list
    document.getElementById('itemsList').innerHTML = renderItemsList(q.items);
    updateSummary();
  }
  
  function updateItem(index) {
    const overlay = document.querySelector('.sheet-overlay');
    const q = overlay.quotationData;
    const row = document.querySelector(`.item-row[data-index="${index}"]`);
    
    q.items[index] = {
      name: row.querySelector('.item-name').value,
      description: row.querySelector('.item-description').value,
      quantity: parseFloat(row.querySelector('.item-quantity').value) || 0,
      unitPrice: parseFloat(row.querySelector('.item-unitPrice').value) || 0,
      unitCost: q.items[index].unitCost || 0
    };
    
    // Update total display
    const total = q.items[index].quantity * q.items[index].unitPrice;
    row.querySelector('div[style*="text-align: right"] > div[style*="font-weight: 700"]').textContent = S.formatCurrency(total);
    
    updateSummary();
  }
  
  function removeItem(index) {
    UI.confirm('Remove Item', 'Are you sure you want to remove this item?', () => {
      const overlay = document.querySelector('.sheet-overlay');
      const q = overlay.quotationData;
      
      q.items.splice(index, 1);
      
      // Re-render items list
      document.getElementById('itemsList').innerHTML = renderItemsList(q.items);
      updateSummary();
    });
  }
  
  function updateSummary() {
    const overlay = document.querySelector('.sheet-overlay');
    const q = overlay.quotationData;
    
    q.discountPercent = parseFloat(document.getElementById('discountPercent').value) || 0;
    
    document.getElementById('quotationSummary').innerHTML = renderSummary(q);
  }
  
  /* ==========================================================================
     SAVE QUOTATION
     ========================================================================== */
  
  function saveQuotation(id) {
    const overlay = document.querySelector('.sheet-overlay');
    const q = overlay.quotationData;
    
    // Collect form data
    q.customerId = document.getElementById('customerId').value;
    q.project = document.getElementById('project').value;
    q.validUntil = document.getElementById('validUntil').value;
    q.status = document.getElementById('status').value;
    q.notes = document.getElementById('notes').value;
    q.discountPercent = parseFloat(document.getElementById('discountPercent').value) || 0;
    
    // Validate
    if (!q.customerId) {
      UI.toast('Please select a customer', 'error');
      return;
    }
    
    if (q.items.length === 0) {
      UI.toast('Please add at least one item', 'error');
      return;
    }
    
    // Calculate totals
    q.totals = S.calculateQuotationTotals(q);
    
    // Save
    if (id) {
      S.updateQuotation(id, q);
      UI.toast('Quotation updated successfully!', 'success');
    } else {
      S.addQuotation(q);
      UI.toast('Quotation created successfully!', 'success');
    }
    
    overlay.remove();
    render(document.getElementById('content'));
  }
  
  /* ==========================================================================
     VIEW QUOTATION
     ========================================================================== */
  
  function viewQuotation(id) {
    const quotation = S.getQuotation(id);
    if (!quotation) return;
    
    const customer = S.getCustomer(quotation.customerId);
    
    UI.sheet({
      title: `Quotation: ${quotation.number}`,
      subtitle: customer?.name || 'N/A',
      size: 'large',
      content: `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2rem;">
          <div>
            <h3 style="margin-bottom: 1rem; color: var(--gray-700);">Customer Details</h3>
            <div style="background: var(--gray-50); padding: 1rem; border-radius: 8px;">
              <div style="font-weight: 700; font-size: 1.125rem; margin-bottom: 0.5rem;">${customer?.name || 'N/A'}</div>
              ${customer?.company ? `<div style="color: var(--gray-600); margin-bottom: 0.5rem;">${customer.company}</div>` : ''}
              ${customer?.phone ? `<div style="color: var(--gray-600);">${customer.phone}</div>` : ''}
              ${customer?.email ? `<div style="color: var(--gray-600);">${customer.email}</div>` : ''}
            </div>
          </div>
          
          <div>
            <h3 style="margin-bottom: 1rem; color: var(--gray-700);">Quotation Details</h3>
            <div style="background: var(--gray-50); padding: 1rem; border-radius: 8px;">
              <div style="margin-bottom: 0.5rem;"><strong>Project:</strong> ${quotation.project || 'N/A'}</div>
              <div style="margin-bottom: 0.5rem;"><strong>Date:</strong> ${S.formatDate(quotation.createdAt)}</div>
              <div style="margin-bottom: 0.5rem;"><strong>Valid Until:</strong> ${S.formatDate(quotation.validUntil)}</div>
              <div><strong>Status:</strong> ${UI.statusBadge(quotation.status, S.QUOTE_STATUSES)}</div>
            </div>
          </div>
        </div>
        
        <h3 style="margin-bottom: 1rem; color: var(--gray-700);">Items</h3>
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${quotation.items.map(item => `
                <tr>
                  <td>
                    <div style="font-weight: 600;">${item.name}</div>
                    ${item.description ? `<div style="font-size: 0.875rem; color: var(--gray-600);">${item.description}</div>` : ''}
                  </td>
                  <td>${item.quantity}</td>
                  <td>${S.formatCurrency(item.unitPrice)}</td>
                  <td><strong>${S.formatCurrency(item.quantity * item.unitPrice)}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        
        <div style="margin-top: 2rem; display: flex; justify-content: flex-end;">
          <div style="min-width: 300px;">
            ${renderSummary(quotation)}
          </div>
        </div>
        
        ${quotation.notes ? `
          <div style="margin-top: 2rem;">
            <h3 style="margin-bottom: 1rem; color: var(--gray-700);">Notes</h3>
            <div style="background: var(--gray-50); padding: 1rem; border-radius: 8px;">
              ${quotation.notes}
            </div>
          </div>
        ` : ''}
        
        <div style="display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: 2rem; padding-top: 1rem; border-top: 1px solid var(--gray-200);">
          <button class="btn btn-secondary" onclick="QuotationsView.generatePDF('${quotation.id}')">
            ${UI.icon('download', 16)} Download PDF
          </button>
          <button class="btn btn-primary" onclick="this.closest('.sheet-overlay').remove(); QuotationsView.editQuotation('${quotation.id}')">
            ${UI.icon('edit', 16)} Edit Quotation
          </button>
        </div>
      `
    });
  }
  
  /* ==========================================================================
     PDF GENERATION
     ========================================================================== */
  
  function generatePDF(id) {
    const quotation = S.getQuotation(id);
    if (!quotation) return;
    
    const customer = S.getCustomer(quotation.customerId);
    const settings = S.get().settings;
    
    // Create PDF content
    const pdfContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Quotation ${quotation.number}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
          .header { display: flex; justify-content: space-between; margin-bottom: 40px; border-bottom: 3px solid #667eea; padding-bottom: 20px; }
          .company-info h1 { font-size: 24px; color: #667eea; margin-bottom: 5px; }
          .company-info p { font-size: 12px; color: #666; margin: 2px 0; }
          .quote-info { text-align: right; }
          .quote-info h2 { font-size: 20px; color: #333; margin-bottom: 10px; }
          .quote-info p { font-size: 12px; margin: 3px 0; }
          .customer-section { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px; }
          .customer-box, .project-box { background: #f9fafb; padding: 15px; border-radius: 8px; }
          .customer-box h3, .project-box h3 { font-size: 14px; color: #667eea; margin-bottom: 10px; text-transform: uppercase; }
          .customer-box p, .project-box p { font-size: 12px; margin: 5px 0; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          th { background: #667eea; color: white; padding: 12px; text-align: left; font-size: 12px; }
          td { padding: 12px; border-bottom: 1px solid #e5e7eb; font-size: 12px; }
          .total-section { margin-left: auto; width: 300px; }
          .total-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px; }
          .total-row.grand { border-top: 2px solid #667eea; margin-top: 10px; padding-top: 15px; font-size: 16px; font-weight: bold; color: #667eea; }
          .notes { margin-top: 30px; padding: 15px; background: #f9fafb; border-radius: 8px; font-size: 12px; }
          .footer { margin-top: 50px; text-align: center; font-size: 11px; color: #999; border-top: 1px solid #e5e7eb; padding-top: 20px; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="company-info">
            <h1>${settings.company.name}</h1>
            <p>${settings.company.address}</p>
            <p>Phone: ${settings.company.phone}</p>
            <p>Email: ${settings.company.email}</p>
            <p>TRN: ${settings.company.trn}</p>
          </div>
          <div class="quote-info">
            <h2>QUOTATION</h2>
            <p><strong>Quote #:</strong> ${quotation.number}</p>
            <p><strong>Date:</strong> ${S.formatDate(quotation.createdAt)}</p>
            <p><strong>Valid Until:</strong> ${S.formatDate(quotation.validUntil)}</p>
          </div>
        </div>
        
        <div class="customer-section">
          <div class="customer-box">
            <h3>Bill To</h3>
            <p><strong>${customer?.name || 'N/A'}</strong></p>
            ${customer?.company ? `<p>${customer.company}</p>` : ''}
            ${customer?.phone ? `<p>Phone: ${customer.phone}</p>` : ''}
            ${customer?.email ? `<p>Email: ${customer.email}</p>` : ''}
            ${customer?.address ? `<p>${customer.address}</p>` : ''}
          </div>
          <div class="project-box">
            <h3>Project Details</h3>
            <p><strong>Project:</strong> ${quotation.project || 'N/A'}</p>
            <p><strong>Status:</strong> ${quotation.status}</p>
          </div>
        </div>
        
        <table>
          <thead>
            <tr>
              <th style="width: 50%;">Description</th>
              <th style="width: 15%; text-align: center;">Qty</th>
              <th style="width: 17%; text-align: right;">Unit Price</th>
              <th style="width: 18%; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${quotation.items.map(item => `
              <tr>
                <td>
                  <strong>${item.name}</strong>
                  ${item.description ? `<br><span style="color: #666;">${item.description}</span>` : ''}
                </td>
                <td style="text-align: center;">${item.quantity}</td>
                <td style="text-align: right;">${S.formatCurrency(item.unitPrice)}</td>
                <td style="text-align: right;"><strong>${S.formatCurrency(item.quantity * item.unitPrice)}</strong></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        
        <div class="total-section">
          <div class="total-row">
            <span>Subtotal:</span>
            <span>${S.formatCurrency(quotation.totals?.subtotal || 0)}</span>
          </div>
          ${quotation.discountPercent > 0 ? `
            <div class="total-row" style="color: #ef4444;">
              <span>Discount (${quotation.discountPercent}%):</span>
              <span>-${S.formatCurrency(quotation.totals?.discount || 0)}</span>
            </div>
          ` : ''}
          <div class="total-row">
            <span>VAT (${settings.quotation.vatRate}%):</span>
            <span>${S.formatCurrency(quotation.totals?.vat || 0)}</span>
          </div>
          <div class="total-row grand">
            <span>Grand Total:</span>
            <span>${S.formatCurrency(quotation.totals?.grandTotal || 0)}</span>
          </div>
        </div>
        
        ${quotation.notes ? `
          <div class="notes">
            <strong>Notes & Terms:</strong><br>
            ${quotation.notes}
          </div>
        ` : ''}
        
        <div class="footer">
          <p>Thank you for your business!</p>
          <p>${settings.company.name} | ${settings.company.website}</p>
        </div>
        
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;
    
    // Open in new window for printing
    const printWindow = window.open('', '_blank');
    printWindow.document.write(pdfContent);
    printWindow.document.close();
    
    UI.toast('PDF generated! Use browser print dialog to save as PDF.', 'success');
  }
  
  /* ==========================================================================
     DELETE QUOTATION
     ========================================================================== */
  
  function deleteQuotation(id) {
    const quotation = S.getQuotation(id);
    if (!quotation) return;
    
    UI.confirm(
      'Delete Quotation',
      `Are you sure you want to delete quotation "${quotation.number}"? This action cannot be undone.`,
      () => {
        S.deleteQuotation(id);
        UI.toast('Quotation deleted successfully!', 'success');
        render(document.getElementById('content'));
      },
      'Delete'
    );
  }
  
  /* ==========================================================================
     PUBLIC API
     ========================================================================== */
  
  return {
    render,
    newQuotation,
    editQuotation,
    viewQuotation,
    deleteQuotation,
    generatePDF,
    addItem,
    updateItem,
    removeItem,
    updateSummary,
    saveQuotation
  };
  
})();
