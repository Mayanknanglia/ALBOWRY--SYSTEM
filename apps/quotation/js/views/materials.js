/* ==========================================================================
   Materials Management Views
   ========================================================================== */

window.MaterialsView = (function(){
  
  let searchQuery = '';
  let categoryFilter = '';
  
  /* ==========================================================================
     MAIN MATERIALS PAGE
     ========================================================================== */
  
  function render(container) {
    const materials = S.getAllMaterials();
    const filtered = filterMaterials(materials);
    
    container.innerHTML = `
      <div class="page">
        <div class="page-header">
          <div>
            <h1>Materials Master</h1>
            <p class="page-subtitle">Manage your material database (${materials.length} items)</p>
          </div>
          <div style="display: flex; gap: 0.75rem;">
            <button class="btn btn-secondary" onclick="MaterialsView.importMaterials()">
              ${UI.icon('upload', 16)} Import
            </button>
            <button class="btn btn-secondary" onclick="MaterialsView.exportMaterials()">
              ${UI.icon('download', 16)} Export
            </button>
            <button class="btn btn-primary" onclick="MaterialsView.addMaterial()">
              ${UI.icon('plus', 16)} Add Material
            </button>
          </div>
        </div>
        
        <!-- Filters -->
        <div class="card" style="margin-bottom: 1.5rem;">
          <div class="card-body" style="padding: 1rem;">
            <div style="display: flex; gap: 1rem; align-items: center;">
              <div style="flex: 1; position: relative;">
                <input 
                  type="text" 
                  id="materialSearch" 
                  placeholder="Search materials by name, code, or category..."
                  value="${searchQuery}"
                  style="width: 100%; padding-left: 2.5rem;"
                >
                <span style="position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); color: var(--gray-400);">
                  ${UI.icon('search', 18)}
                </span>
              </div>
              <select id="categoryFilter" style="min-width: 200px;">
                <option value="">All Categories</option>
                ${S.MATERIAL_CATEGORIES.filter(c => !c.parent).map(cat => `
                  <option value="${cat.id}" ${categoryFilter === cat.id ? 'selected' : ''}>${cat.name}</option>
                `).join('')}
              </select>
            </div>
          </div>
        </div>
        
        <!-- Materials Table -->
        <div class="card">
          <div class="card-body">
            ${filtered.length === 0 ? 
              UI.emptyState('materials', 'No Materials Found', materials.length === 0 ? 
                'Add materials to build your quotation database' : 
                'Try adjusting your search or filters') :
              renderMaterialsTable(filtered)
            }
          </div>
        </div>
      </div>
    `;
    
    // Setup event listeners
    document.getElementById('materialSearch').oninput = (e) => {
      searchQuery = e.target.value;
      render(container);
    };
    
    document.getElementById('categoryFilter').onchange = (e) => {
      categoryFilter = e.target.value;
      render(container);
    };
  }
  
  function filterMaterials(materials) {
    let filtered = materials;
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(m => 
        m.name.toLowerCase().includes(query) ||
        (m.code && m.code.toLowerCase().includes(query)) ||
        (m.category && m.category.toLowerCase().includes(query))
      );
    }
    
    if (categoryFilter) {
      filtered = filtered.filter(m => m.category === categoryFilter);
    }
    
    return filtered;
  }
  
  function renderMaterialsTable(materials) {
    return `
      <div class="table-wrapper">
        <table class="table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Category</th>
              <th>Dimensions</th>
              <th>Unit</th>
              <th>Rate</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${materials.map(m => `
              <tr>
                <td><strong>${m.code || '-'}</strong></td>
                <td>${m.name}</td>
                <td>${getCategoryName(m.category) || '-'}</td>
                <td>${m.length && m.width ? `${m.length}×${m.width}${m.thickness ? `×${m.thickness}` : ''} mm` : '-'}</td>
                <td>${m.unit || '-'}</td>
                <td><strong>${S.formatCurrency(m.rate || 0)}</strong></td>
                <td>
                  <span style="color: ${(m.currentStock || 0) < (m.minStock || 0) ? 'var(--error)' : 'var(--success)'}">
                    ${m.currentStock || 0}
                  </span>
                </td>
                <td>
                  <button class="btn-icon" onclick="MaterialsView.editMaterial('${m.id}')" title="Edit">
                    ${UI.icon('edit', 16)}
                  </button>
                  <button class="btn-icon" onclick="MaterialsView.duplicateMaterial('${m.id}')" title="Duplicate">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                    </svg>
                  </button>
                  <button class="btn-icon btn-icon-danger" onclick="MaterialsView.deleteMaterial('${m.id}')" title="Delete">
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
  
  function getCategoryName(categoryId) {
    const category = S.MATERIAL_CATEGORIES.find(c => c.id === categoryId);
    return category ? category.name : null;
  }
  
  /* ==========================================================================
     ADD/EDIT MATERIAL
     ========================================================================== */
  
  function addMaterial() {
    openMaterialSheet();
  }
  
  function editMaterial(id) {
    const material = S.getMaterial(id);
    if (material) {
      openMaterialSheet(material);
    }
  }
  
  function duplicateMaterial(id) {
    const material = S.getMaterial(id);
    if (material) {
      const duplicate = { ...material };
      delete duplicate.id;
      duplicate.code = material.code ? `${material.code}-COPY` : '';
      duplicate.name = `${material.name} (Copy)`;
      openMaterialSheet(duplicate);
    }
  }
  
  function openMaterialSheet(material = null) {
    const isEdit = !!material;
    const m = material || {};
    
    const { close } = UI.sheet({
      title: isEdit ? `Edit Material: ${m.name}` : 'Add New Material',
      subtitle: isEdit ? `ID: ${m.id}` : 'Create a new material entry',
      size: 'large',
      content: `
        <form id="materialForm">
          <!-- Basic Information -->
          <h3 style="margin-bottom: 1rem; color: var(--gray-700);">Basic Information</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 2rem;">
            <div class="form-group">
              <label>Material Code</label>
              <input type="text" name="code" value="${m.code || ''}" placeholder="e.g., MDF-18MM">
            </div>
            
            <div class="form-group">
              <label>Material Name *</label>
              <input type="text" name="name" value="${m.name || ''}" placeholder="e.g., 18mm MDF Sheet" required>
            </div>
            
            <div class="form-group">
              <label>Category *</label>
              <select name="category" required>
                <option value="">Select Category</option>
                ${S.MATERIAL_CATEGORIES.map(cat => `
                  <option value="${cat.id}" ${m.category === cat.id ? 'selected' : ''}>
                    ${cat.parent ? '  └─ ' : ''}${cat.name}
                  </option>
                `).join('')}
              </select>
            </div>
            
            <div class="form-group">
              <label>Brand</label>
              <input type="text" name="brand" value="${m.brand || ''}" placeholder="e.g., Century, Action">
            </div>
            
            <div class="form-group" style="grid-column: 1 / -1;">
              <label>Description</label>
              <textarea name="description" rows="2" placeholder="Material description...">${m.description || ''}</textarea>
            </div>
          </div>
          
          <!-- Dimensions -->
          <h3 style="margin-bottom: 1rem; color: var(--gray-700);">Dimensions & Specifications</h3>
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 2rem;">
            <div class="form-group">
              <label>Length (mm)</label>
              <input type="number" name="length" value="${m.length || ''}" placeholder="2440" step="0.01">
            </div>
            
            <div class="form-group">
              <label>Width (mm)</label>
              <input type="number" name="width" value="${m.width || ''}" placeholder="1220" step="0.01">
            </div>
            
            <div class="form-group">
              <label>Thickness (mm)</label>
              <input type="number" name="thickness" value="${m.thickness || ''}" placeholder="18" step="0.01">
            </div>
            
            <div class="form-group">
              <label>Unit *</label>
              <select name="unit" required>
                <option value="">Select Unit</option>
                ${S.UNITS.map(u => `
                  <option value="${u.id}" ${m.unit === u.id ? 'selected' : ''}>${u.name} (${u.short})</option>
                `).join('')}
              </select>
            </div>
          </div>
          
          <!-- Pricing -->
          <h3 style="margin-bottom: 1rem; color: var(--gray-700);">Pricing & Costs</h3>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 2rem;">
            <div class="form-group">
              <label>Purchase Rate (AED) *</label>
              <input type="number" name="purchaseRate" value="${m.purchaseRate || ''}" placeholder="0.00" step="0.01" required>
            </div>
            
            <div class="form-group">
              <label>Selling Rate (AED)</label>
              <input type="number" name="sellingRate" value="${m.sellingRate || ''}" placeholder="0.00" step="0.01">
            </div>
            
            <div class="form-group">
              <label>Default Wastage (%)</label>
              <input type="number" name="wastage" value="${m.wastage || '10'}" placeholder="10" step="0.1" min="0" max="100">
            </div>
          </div>
          
          <!-- Inventory -->
          <h3 style="margin-bottom: 1rem; color: var(--gray-700);">Inventory</h3>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 2rem;">
            <div class="form-group">
              <label>Current Stock</label>
              <input type="number" name="currentStock" value="${m.currentStock || '0'}" placeholder="0" step="0.01">
            </div>
            
            <div class="form-group">
              <label>Minimum Stock</label>
              <input type="number" name="minStock" value="${m.minStock || '0'}" placeholder="0" step="0.01">
            </div>
            
            <div class="form-group">
              <label>Supplier</label>
              <input type="text" name="supplier" value="${m.supplier || ''}" placeholder="Supplier name">
            </div>
          </div>
          
          <!-- Actions -->
          <div style="display: flex; gap: 0.75rem; justify-content: flex-end; padding-top: 1rem; border-top: 1px solid var(--gray-200);">
            <button type="button" class="btn btn-secondary" onclick="this.closest('.sheet-overlay').remove()">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary">
              ${isEdit ? 'Update Material' : 'Add Material'}
            </button>
          </div>
        </form>
      `
    });
    
    // Setup form submission
    document.getElementById('materialForm').onsubmit = (e) => {
      e.preventDefault();
      
      if (!UI.validateForm(e.target)) return;
      
      const data = UI.formData(e.target);
      
      if (isEdit) {
        S.updateMaterial(m.id, data);
        UI.toast('Material updated successfully!', 'success');
      } else {
        S.addMaterial(data);
        UI.toast('Material added successfully!', 'success');
      }
      
      close();
      render(document.getElementById('content'));
    };
  }
  
  /* ==========================================================================
     DELETE MATERIAL
     ========================================================================== */
  
  function deleteMaterial(id) {
    const material = S.getMaterial(id);
    if (!material) return;
    
    UI.confirm(
      'Delete Material',
      `Are you sure you want to delete "${material.name}"? This action cannot be undone.`,
      () => {
        S.deleteMaterial(id);
        UI.toast('Material deleted successfully!', 'success');
        render(document.getElementById('content'));
      },
      'Delete'
    );
  }
  
  /* ==========================================================================
     IMPORT/EXPORT
     ========================================================================== */
  
  function importMaterials() {
    UI.toast('Import feature coming soon...', 'info');
  }
  
  function exportMaterials() {
    const materials = S.getAllMaterials();
    const csv = convertToCSV(materials);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `materials-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    UI.toast('Materials exported successfully!', 'success');
  }
  
  function convertToCSV(materials) {
    const headers = ['Code', 'Name', 'Category', 'Brand', 'Length', 'Width', 'Thickness', 'Unit', 'Purchase Rate', 'Selling Rate', 'Wastage', 'Current Stock', 'Min Stock', 'Supplier'];
    const rows = materials.map(m => [
      m.code || '',
      m.name || '',
      m.category || '',
      m.brand || '',
      m.length || '',
      m.width || '',
      m.thickness || '',
      m.unit || '',
      m.purchaseRate || '',
      m.sellingRate || '',
      m.wastage || '',
      m.currentStock || '',
      m.minStock || '',
      m.supplier || ''
    ]);
    
    return [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
  }
  
  /* ==========================================================================
     PUBLIC API
     ========================================================================== */
  
  return {
    render,
    addMaterial,
    editMaterial,
    duplicateMaterial,
    deleteMaterial,
    importMaterials,
    exportMaterials
  };
  
})();
