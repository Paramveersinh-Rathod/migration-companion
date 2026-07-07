// public/js/shopping.js
// Handles all interactions for the Shopping List page.

const state = {
  search: '',
  category: 'All',
};

const listPanel = document.getElementById('list-panel');
const emptyState = document.getElementById('empty-state');
const modalOverlay = document.getElementById('modal-overlay');
const itemForm = document.getElementById('item-form');
const modalTitle = document.getElementById('modal-title');

document.addEventListener('DOMContentLoaded', () => {
  loadItems();
  loadStats();

  document.getElementById('add-btn').addEventListener('click', openAddModal);
  document.getElementById('cancel-btn').addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  itemForm.addEventListener('submit', handleFormSubmit);

  let searchTimeout;
  document.getElementById('search-input').addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      state.search = e.target.value.trim();
      loadItems();
    }, 300);
  });

  document.getElementById('filter-category').addEventListener('change', (e) => {
    state.category = e.target.value;
    loadItems();
  });
});

async function loadItems() {
  try {
    const params = new URLSearchParams();
    if (state.search) params.set('search', state.search);
    if (state.category !== 'All') params.set('category', state.category);

    const { data } = await API.get(`/api/shopping?${params.toString()}`);
    renderItems(data);
  } catch (err) {
    showToast('Failed to load shopping list');
  }
}

async function loadStats() {
  try {
    const { data } = await API.get('/api/shopping/stats/summary');
    document.getElementById('stat-estimated').textContent = formatCurrency(data.totalEstimatedCost);
    document.getElementById('stat-spent').textContent = formatCurrency(data.totalSpent);
    document.getElementById('stat-progress').textContent = `${data.purchasedItems}/${data.totalItems}`;
  } catch (err) {
    showToast('Failed to load stats');
  }
}

function renderItems(items) {
  listPanel.innerHTML = '';

  if (!items.length) {
    emptyState.style.display = 'block';
    return;
  }
  emptyState.style.display = 'none';

  items.forEach((item) => {
    const row = document.createElement('div');
    row.className = `item-row ${item.purchased ? 'completed' : ''}`;
    row.innerHTML = `
      <div class="checkbox ${item.purchased ? 'checked' : ''}" data-id="${item._id}">
        ${item.purchased ? '✓' : ''}
      </div>
      <div class="item-body">
        <div class="item-title">${escapeHtml(item.name)} ${item.quantity > 1 ? `× ${item.quantity}` : ''}</div>
        <div class="item-meta">
          <span class="tag">${escapeHtml(item.category)}</span>
        </div>
      </div>
      <div class="item-price">${item.estimatedPrice ? formatCurrency(item.estimatedPrice * item.quantity) : '—'}</div>
      <div class="item-actions">
        <button class="btn-icon edit-btn" data-id="${item._id}" title="Edit">✏️</button>
        <button class="btn-icon danger delete-btn" data-id="${item._id}" title="Delete">🗑️</button>
      </div>
    `;
    listPanel.appendChild(row);

    row.querySelector('.checkbox').addEventListener('click', () => togglePurchased(item));
    row.querySelector('.edit-btn').addEventListener('click', () => openEditModal(item));
    row.querySelector('.delete-btn').addEventListener('click', () => deleteItem(item._id));
  });
}

async function togglePurchased(item) {
  try {
    await API.put(`/api/shopping/${item._id}`, { purchased: !item.purchased });
    loadItems();
    loadStats();
  } catch (err) {
    showToast('Could not update item');
  }
}

function openAddModal() {
  itemForm.reset();
  document.getElementById('item-id').value = '';
  document.getElementById('item-quantity').value = 1;
  modalTitle.textContent = 'Add Item';
  modalOverlay.classList.add('open');
}

function openEditModal(item) {
  document.getElementById('item-id').value = item._id;
  document.getElementById('item-name').value = item.name;
  document.getElementById('item-category').value = item.category;
  document.getElementById('item-quantity').value = item.quantity;
  document.getElementById('item-price').value = item.estimatedPrice || '';
  document.getElementById('item-purchased').checked = item.purchased;
  modalTitle.textContent = 'Edit Item';
  modalOverlay.classList.add('open');
}

function closeModal() {
  modalOverlay.classList.remove('open');
}

async function handleFormSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('item-id').value;
  const payload = {
    name: document.getElementById('item-name').value.trim(),
    category: document.getElementById('item-category').value,
    quantity: Number(document.getElementById('item-quantity').value) || 1,
    estimatedPrice: Number(document.getElementById('item-price').value) || 0,
    purchased: document.getElementById('item-purchased').checked,
  };

  try {
    if (id) {
      await API.put(`/api/shopping/${id}`, payload);
      showToast('Item updated');
    } else {
      await API.post('/api/shopping', payload);
      showToast('Item added');
    }
    closeModal();
    loadItems();
    loadStats();
  } catch (err) {
    showToast(err.message || 'Could not save item');
  }
}

async function deleteItem(id) {
  if (!confirm('Delete this item?')) return;
  try {
    await API.delete(`/api/shopping/${id}`);
    showToast('Item deleted');
    loadItems();
    loadStats();
  } catch (err) {
    showToast('Could not delete item');
  }
}
