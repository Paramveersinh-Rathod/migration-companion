// public/js/checklist.js
// Handles all interactions for the Smart Checklist page.

const state = {
  search: '',
  category: 'All',
  sortBy: 'newest',
};

const listPanel = document.getElementById('list-panel');
const emptyState = document.getElementById('empty-state');
const modalOverlay = document.getElementById('modal-overlay');
const itemForm = document.getElementById('item-form');
const modalTitle = document.getElementById('modal-title');

document.addEventListener('DOMContentLoaded', () => {
  loadItems();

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

  document.getElementById('sort-by').addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    loadItems();
  });
});

async function loadItems() {
  try {
    const params = new URLSearchParams();
    if (state.search) params.set('search', state.search);
    if (state.category !== 'All') params.set('category', state.category);
    if (state.sortBy !== 'newest') params.set('sortBy', state.sortBy);

    const { data } = await API.get(`/api/checklist?${params.toString()}`);
    renderItems(data);
  } catch (err) {
    showToast('Failed to load checklist');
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
    row.className = `item-row ${item.completed ? 'completed' : ''}`;
    row.innerHTML = `
      <div class="checkbox ${item.completed ? 'checked' : ''}" data-id="${item._id}">
        ${item.completed ? '✓' : ''}
      </div>
      <div class="item-body">
        <div class="item-title">${escapeHtml(item.title)}</div>
        <div class="item-meta">
          <span class="tag">${escapeHtml(item.category)}</span>
          <span class="tag priority-${item.priority.toLowerCase()}">${item.priority}</span>
        </div>
      </div>
      <div class="item-actions">
        <button class="btn-icon edit-btn" data-id="${item._id}" title="Edit">✏️</button>
        <button class="btn-icon danger delete-btn" data-id="${item._id}" title="Delete">🗑️</button>
      </div>
    `;
    listPanel.appendChild(row);

    row.querySelector('.checkbox').addEventListener('click', () => toggleComplete(item));
    row.querySelector('.edit-btn').addEventListener('click', () => openEditModal(item));
    row.querySelector('.delete-btn').addEventListener('click', () => deleteItem(item._id));
  });
}

async function toggleComplete(item) {
  try {
    await API.put(`/api/checklist/${item._id}`, { completed: !item.completed });
    loadItems();
  } catch (err) {
    showToast('Could not update task');
  }
}

function openAddModal() {
  itemForm.reset();
  document.getElementById('item-id').value = '';
  modalTitle.textContent = 'Add Task';
  modalOverlay.classList.add('open');
}

function openEditModal(item) {
  document.getElementById('item-id').value = item._id;
  document.getElementById('item-title').value = item.title;
  document.getElementById('item-category').value = item.category;
  document.getElementById('item-priority').value = item.priority;
  document.getElementById('item-completed').checked = item.completed;
  modalTitle.textContent = 'Edit Task';
  modalOverlay.classList.add('open');
}

function closeModal() {
  modalOverlay.classList.remove('open');
}

async function handleFormSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('item-id').value;
  const payload = {
    title: document.getElementById('item-title').value.trim(),
    category: document.getElementById('item-category').value,
    priority: document.getElementById('item-priority').value,
    completed: document.getElementById('item-completed').checked,
  };

  try {
    if (id) {
      await API.put(`/api/checklist/${id}`, payload);
      showToast('Task updated');
    } else {
      await API.post('/api/checklist', payload);
      showToast('Task added');
    }
    closeModal();
    loadItems();
  } catch (err) {
    showToast(err.message || 'Could not save task');
  }
}

async function deleteItem(id) {
  if (!confirm('Delete this task?')) return;
  try {
    await API.delete(`/api/checklist/${id}`);
    showToast('Task deleted');
    loadItems();
  } catch (err) {
    showToast('Could not delete task');
  }
}
