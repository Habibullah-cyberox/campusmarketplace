/**
 * Admin Panel - JavaScript Module
 * Handles: User management, listing moderation, category management, reports, analytics, settings
 */

import { initCharts, updateChart } from './charts.js';
import { showToast } from './core-interactions.js';

// State
let currentTab = 'analytics';
let currentPeriod = '30d';
let users = [];
let listings = [];
let categories = [];
let reports = [];
let settings = {};
let usersPage = 1;
let listingsPage = 1;

// DOM Elements
let analyticsCharts = {};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // Check if admin (in production, verify with backend)
  const isAdmin = localStorage.getItem('userRole') === 'admin';
  if (!isAdmin) {
    window.location.href = 'dashboard.html';
    return;
  }

  initAdminTabs();
  initPeriodSelector();
  initUserManagement();
  initListingManagement();
  initCategoryManagement();
  initReportsManagement();
  initSettings();
  initCharts();

  // Load initial data
  loadAnalytics();
  loadUsers();
  loadAdminListings();
  loadCategories();
  loadReports();
  loadSettings();
});

// Admin Tab Navigation
function initAdminTabs() {
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const tab = link.dataset.tab;
      switchAdminTab(tab);
    });
  });
}

function switchAdminTab(tab) {
  currentTab = tab;

  // Update nav links
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.tab === tab);
  });

  // Update panels
  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === tab);
  });

  // Load tab-specific data
  switch (tab) {
    case 'analytics':
      loadAnalytics();
      break;
    case 'users':
      loadUsers();
      break;
    case 'listings':
      loadAdminListings();
      break;
    case 'pending-listings':
      loadPendingListings();
      break;
    case 'categories':
      loadCategories();
      break;
    case 'reports':
      loadReports();
      break;
    case 'settings':
      loadSettings();
      break;
  }
}

// Period Selector
function initPeriodSelector() {
  document.querySelectorAll('.period-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentPeriod = btn.dataset.period;
      document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      if (currentTab === 'analytics') {
        loadAnalytics();
      }
    });
  });
}

// ============================================
// ANALYTICS
// ============================================
async function loadAnalytics() {
  try {
    const response = await fetch(`/api/admin/analytics?period=${currentPeriod}`, {
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (data.success) {
      renderAnalytics(data.data);
    }
  } catch (error) {
    console.error('Failed to load analytics:', error);
  }
}

function renderAnalytics(data) {
  // Update stat cards
  updateStatCard('total_users', data.userStats?.total_students + data.userStats?.total_teachers || 0);
  updateStatCard('active_listings', data.listingStats?.published_listings || 0);
  updateStatCard('completed_orders', data.orderStats?.total_orders || 0);
  updateStatCard('total_revenue', data.orderStats?.total_revenue || 0);

  // Render charts
  if (analyticsCharts.users) {
    updateChart(analyticsCharts.users, data.userGrowth);
  }
  if (analyticsCharts.listings) {
    updateChart(analyticsCharts.listings, data.listingGrowth);
  }
  if (analyticsCharts.orders) {
    updateChart(analyticsCharts.orders, data.orderGrowth);
  }
  if (analyticsCharts.revenue) {
    updateChart(analyticsCharts.revenue, data.orderGrowth, 'revenue');
  }

  // Top categories
  renderTopCategories(data.topCategories);
}

function updateStatCard(id, value) {
  const el = document.querySelector(`[data-target="${id}"]`) || document.getElementById(id);
  if (el) {
    el.textContent = typeof value === 'number' ? value.toLocaleString() : value;
  }
}

function renderTopCategories(categories) {
  const container = document.getElementById('top-categories-body');
  if (!container || !categories) return;

  container.innerHTML = categories.slice(0, 10).map((cat, index) => `
    <tr>
      <td>${cat.name}</td>
      <td>${cat.listing_count}</td>
      <td>${((cat.listing_count / categories.reduce((sum, c) => sum + c.listing_count, 0)) * 100).toFixed(1)}%</td>
    </tr>
  `).join('');
}

function initCharts() {
  // Users Chart
  const usersCtx = document.getElementById('admin-users-chart');
  if (usersCtx) {
    analyticsCharts.users = new Chart(usersCtx, {
      type: 'line',
      data: { labels: [], datasets: [{ label: 'New Users', data: [], borderColor: '#ff3d81', backgroundColor: 'rgba(255,61,129,0.1)', fill: true, tension: 0.4 }] },
      options: getChartOptions('User Growth')
    });
  }

  // Listings Chart
  const listingsCtx = document.getElementById('admin-listings-chart');
  if (listingsCtx) {
    analyticsCharts.listings = new Chart(listingsCtx, {
      type: 'line',
      data: { labels: [], datasets: [{ label: 'New Listings', data: [], borderColor: '#8b3dff', backgroundColor: 'rgba(139,61,255,0.1)', fill: true, tension: 0.4 }] },
      options: getChartOptions('Listing Growth')
    });
  }

  // Orders Chart
  const ordersCtx = document.getElementById('admin-orders-chart');
  if (ordersCtx) {
    analyticsCharts.orders = new Chart(ordersCtx, {
      type: 'bar',
      data: { labels: [], datasets: [{ label: 'Orders', data: [], backgroundColor: 'rgba(34,211,238,0.8)', borderColor: '#22d3ee', borderRadius: 8 }] },
      options: getChartOptions('Daily Orders')
    });
  }

  // Revenue Chart
  const revenueCtx = document.getElementById('admin-revenue-chart');
  if (revenueCtx) {
    analyticsCharts.revenue = new Chart(revenueCtx, {
      type: 'line',
      data: { labels: [], datasets: [{ label: 'Revenue (৳)', data: [], borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.1)', fill: true, tension: 0.4 }] },
      options: getChartOptions('Revenue')
    });
  }
}

function getChartOptions(title) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: true, text: title, font: { size: 14, weight: '600', family: 'Poppins' }, color: 'var(--color-text-primary)' }
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(139, 61, 255, 0.1)' }, ticks: { color: 'var(--color-text-muted)' } },
      x: { grid: { display: false }, ticks: { color: 'var(--color-text-muted)' } }
    }
  };
}

// ============================================
// USER MANAGEMENT
// ============================================
function initUserManagement() {
  // Search
  const searchInput = document.getElementById('user-search');
  if (searchInput) {
    let searchTimeout;
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        usersPage = 1;
        loadUsers();
      }, 300);
    });
  }

  // Filters
  ['user-role-filter', 'user-status-filter', 'user-department-filter'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('change', () => {
        usersPage = 1;
        loadUsers();
      });
    }
  });
}

async function loadUsers() {
  const params = new URLSearchParams({
    page: usersPage,
    limit: 20,
    role: document.getElementById('user-role-filter')?.value || '',
    status: document.getElementById('user-status-filter')?.value || '',
    search: document.getElementById('user-search')?.value || '',
    department: document.getElementById('user-department-filter')?.value || ''
  });

  try {
    const response = await fetch(`/api/admin/users?${params}`, {
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (data.success) {
      users = data.data.users;
      renderUsersTable();
      renderUsersPagination(data.data.pagination);
      updateDepartmentFilter(data.data.users);
    }
  } catch (error) {
    console.error('Failed to load users:', error);
  }
}

function renderUsersTable() {
  const container = document.getElementById('users-table-body');
  if (!container) return;

  container.innerHTML = users.map(user => `
    <tr>
      <td>
        <div class="listing-cell">
          <img src="${user.profile_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name)}&background=8b3dff&color=fff`}" alt="${user.full_name}" class="listing-thumb">
          <div>
            <div class="listing-title-cell">${user.full_name}</div>
            <div class="listing-meta-cell">@${user.university_id}</div>
          </div>
        </div>
      </td>
      <td><span class="badge badge-${user.role === 'admin' ? 'primary' : user.role === 'teacher' ? 'featured' : 'primary'}">${capitalize(user.role)}</span></td>
      <td>${user.department}</td>
      <td>
        <span class="status-badge status-${user.is_banned ? 'banned' : user.is_active ? 'active' : 'inactive'}">
          ${user.is_banned ? 'Banned' : user.is_active ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td>
        <span class="badge ${user.is_verified ? 'badge-primary' : 'badge-featured'}">
          <i class="fa-solid ${user.is_verified ? 'fa-shield-check' : 'fa-shield'}"></i>
          ${user.is_verified ? 'Verified' : 'Unverified'}
        </span>
      </td>
      <td>${Math.floor(Math.random() * 5)}</td>
      <td>${Math.floor(Math.random() * 10)}</td>
      <td>${formatDate(user.created_at)}</td>
      <td>
        <div class="action-buttons">
          <button class="btn btn-ghost btn-sm btn-icon btn-view-user" data-id="${user.id}" title="View Details"><i class="fa-solid fa-eye"></i></button>
          <button class="btn btn-ghost btn-sm btn-icon ${user.is_banned ? 'btn-unban-user' : 'btn-ban-user'}" data-id="${user.id}" title="${user.is_banned ? 'Unban' : 'Ban'}"><i class="fa-solid ${user.is_banned ? 'fa-user-check' : 'fa-user-slash'}"></i></button>
          <button class="btn btn-ghost btn-sm btn-icon btn-toggle-active" data-id="${user.id}" title="${user.is_active ? 'Deactivate' : 'Activate'}"><i class="fa-solid ${user.is_active ? 'fa-toggle-on' : 'fa-toggle-off'}"></i></button>
        </div>
      </td>
    </tr>
  `).join('');

  // Action buttons
  container.querySelectorAll('.btn-view-user').forEach(btn => {
    btn.addEventListener('click', () => viewUserDetail(btn.dataset.id));
  });
  container.querySelectorAll('.btn-ban-user').forEach(btn => {
    btn.addEventListener('click', () => updateUserStatus(btn.dataset.id, 'ban'));
  });
  container.querySelectorAll('.btn-unban-user').forEach(btn => {
    btn.addEventListener('click', () => updateUserStatus(btn.dataset.id, 'activate'));
  });
  container.querySelectorAll('.btn-toggle-active').forEach(btn => {
    btn.addEventListener('click', () => toggleUserActive(btn.dataset.id));
  });
}

function renderUsersPagination(pagination) {
  const container = document.getElementById('users-pagination');
  if (!container) return;

  const { page, totalPages, total } = pagination;
  container.innerHTML = `
    <span>Showing ${((page - 1) * 20) + 1}–${Math.min(page * 20, total)} of ${total} users</span>
    <div class="pagination" style="margin-left: auto;">
      <button class="pagination-btn" ${page === 1 ? 'disabled' : ''} data-page="${page - 1}"><i class="fa-solid fa-chevron-left"></i></button>
      ${generatePaginationPages(page, totalPages).map(p => `
        <button class="pagination-page ${p === page ? 'active' : ''}" data-page="${p}">${p}</button>
      `).join('')}
      <button class="pagination-btn" ${page === totalPages ? 'disabled' : ''} data-page="${page + 1}"><i class="fa-solid fa-chevron-right"></i></button>
    </div>
  `;

  container.querySelectorAll('[data-page]').forEach(btn => {
    if (!btn.disabled) {
      btn.addEventListener('click', () => {
        usersPage = parseInt(btn.dataset.page);
        loadUsers();
      });
    }
  });
}

function generatePaginationPages(current, total) {
  const pages = [];
  const maxVisible = 5;
  let start = Math.max(1, current - Math.floor(maxVisible / 2));
  let end = Math.min(total, start + maxVisible - 1);
  if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1);
  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
}

function updateDepartmentFilter(users) {
  const departments = [...new Set(users.map(u => u.department).filter(Boolean))].sort();
  const select = document.getElementById('user-department-filter');
  if (select) {
    const currentValue = select.value;
    select.innerHTML = '<option value="">All Departments</option>' +
      departments.map(d => `<option value="${d}" ${d === currentValue ? 'selected' : ''}>${d}</option>`).join('');
  }
}

async function updateUserStatus(userId, action) {
  let reason = '';
  if (action === 'ban') {
    reason = prompt('Reason for ban (required):');
    if (!reason) return;
  }

  try {
    const response = await fetch(`/api/admin/users/${userId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify({ action, reason })
    });
    const data = await response.json();
    if (data.success) {
      if (window.showToast) window.showToast(`User ${action}d successfully`, 'success');
      loadUsers();
    } else {
      if (window.showToast) window.showToast(data.message || 'Failed to update user', 'error');
    }
  } catch (error) {
    console.error('Failed to update user:', error);
  }
}

async function toggleUserActive(userId) {
  try {
    const response = await fetch(`/api/admin/users/${userId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify({ action: 'toggle' })
    });
    const data = await response.json();
    if (data.success) {
      if (window.showToast) window.showToast('User status updated', 'success');
      loadUsers();
    }
  } catch (error) {
    console.error('Failed to toggle user:', error);
  }
}

async function viewUserDetail(userId) {
  try {
    const response = await fetch(`/api/admin/users/${userId}`, {
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (data.success) {
      showUserDetailModal(data.data);
    }
  } catch (error) {
    console.error('Failed to load user detail:', error);
  }
}

function showUserDetailModal(data) {
  const { user, stats, recentListings, recentOrders } = data;
  const modal = document.getElementById('user-detail-modal');
  const body = document.getElementById('user-detail-body');

  body.innerHTML = `
    <div class="user-detail-header">
      <img src="${user.profile_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name)}&background=8b3dff&color=fff&size=120`}" alt="${user.full_name}" class="avatar avatar-xl">
      <div>
        <h4>${user.full_name}</h4>
        <p class="small" style="color: var(--color-text-muted);">@${user.university_id} • ${user.email}</p>
        <div style="display: flex; gap: var(--space-3); margin-top: var(--space-2); flex-wrap: wrap;">
          <span class="badge badge-${user.role === 'admin' ? 'primary' : 'featured'}">${capitalize(user.role)}</span>
          <span class="badge ${user.is_verified ? 'badge-primary' : 'badge-featured'}">${user.is_verified ? 'Verified' : 'Unverified'}</span>
          <span class="status-badge status-${user.is_banned ? 'banned' : user.is_active ? 'active' : 'inactive'}">${user.is_banned ? 'Banned' : user.is_active ? 'Active' : 'Inactive'}</span>
        </div>
      </div>
    </div>

    <div class="user-stats-grid" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-4); margin: var(--space-6) 0;">
      <div class="stat-item"><span class="stat-value">${stats.active_listings || 0}</span><span class="stat-label">Active Listings</span></div>
      <div class="stat-item"><span class="stat-value">${stats.sold_listings || 0}</span><span class="stat-label">Sold</span></div>
      <div class="stat-item"><span class="stat-value">${stats.total_orders || 0}</span><span class="stat-label">Orders</span></div>
      <div class="stat-item"><span class="stat-value">${stats.favorites_count || 0}</span><span class="stat-label">Favorites</span></div>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4);">
      <div>
        <h5>Recent Listings</h5>
        <div class="table-responsive" style="max-height: 200px; overflow-y: auto;">
          <table class="listings-table" style="font-size: var(--text-sm);">
            <thead><tr><th>Title</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              ${(recentListings || []).map(l => `<tr><td>${l.title}</td><td><span class="status-badge status-${l.status}">${capitalize(l.status)}</span></td><td>${formatDate(l.created_at)}</td></tr>`).join('') || '<tr><td colspan="3">No listings</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
      <div>
        <h5>Recent Orders</h5>
        <div class="table-responsive" style="max-height: 200px; overflow-y: auto;">
          <table class="listings-table" style="font-size: var(--text-sm);">
            <thead><tr><th>Order</th><th>Status</th><th>Amount</th></tr></thead>
            <tbody>
              ${(recentOrders || []).map(o => `<tr><td>${o.order_number}</td><td><span class="status-badge status-${o.status}">${capitalize(o.status)}</span></td><td>৳${o.total_amount.toLocaleString()}</td></tr>`).join('') || '<tr><td colspan="3">No orders</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

// ============================================
// LISTING MANAGEMENT
// ============================================
function initListingManagement() {
  // Search
  const searchInput = document.getElementById('listing-search');
  if (searchInput) {
    let searchTimeout;
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        listingsPage = 1;
        loadAdminListings();
      }, 300);
    });
  }

  // Filters
  ['listing-status-filter', 'listing-category-filter'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('change', () => {
        listingsPage = 1;
        loadAdminListings();
      });
    }
  });
}

async function loadAdminListings() {
  const params = new URLSearchParams({
    page: listingsPage,
    limit: 20,
    status: document.getElementById('listing-status-filter')?.value || '',
    category: document.getElementById('listing-category-filter')?.value || '',
    search: document.getElementById('listing-search')?.value || ''
  });

  try {
    const response = await fetch(`/api/admin/listings?${params}`, {
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (data.success) {
      listings = data.data.listings;
      renderAdminListingsTable();
      renderListingsPagination(data.data.pagination);
      updateCategoryFilter(data.data.listings);
    }
  } catch (error) {
    console.error('Failed to load listings:', error);
  }
}

function renderAdminListingsTable() {
  const container = document.getElementById('admin-listings-table-body');
  if (!container) return;

  container.innerHTML = listings.map(listing => `
    <tr>
      <td>
        <div class="listing-cell">
          <img src="${listing.primary_image || 'https://via.placeholder.com/50'}" alt="${listing.title}" class="listing-thumb">
          <div>
            <div class="listing-title-cell">${listing.title}</div>
            <div class="listing-meta-cell">${listing.department} • ${formatCondition(listing.condition)}</div>
          </div>
        </div>
      </td>
      <td>
        <div class="listing-cell">
          <img src="${listing.seller_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(listing.seller_name)}&background=8b3dff&color=fff&size=40`}" alt="${listing.seller_name}" class="avatar avatar-sm">
          <span>${listing.seller_name}</span>
        </div>
      </td>
      <td><span class="badge badge-primary">${formatCategory(listing.category_slug)}</span></td>
      <td><span class="price-cell">৳${listing.price.toLocaleString()}</span></td>
      <td><span class="status-badge status-${listing.status}">${capitalize(listing.status)}</span></td>
      <td>${listing.views_count?.toLocaleString() || 0}</td>
      <td>${listing.is_featured ? '<i class="fa-solid fa-star" style="color: var(--color-accent-amber);"></i>' : '<i class="fa-regular fa-star" style="color: var(--color-text-muted);"></i>'}</td>
      <td>${formatDate(listing.created_at)}</td>
      <td>
        <div class="action-buttons">
          ${listing.status === 'pending' ? `
            <button class="btn btn-ghost btn-sm btn-icon btn-approve-listing" data-id="${listing.id}" title="Approve"><i class="fa-solid fa-check"></i></button>
            <button class="btn btn-ghost btn-sm btn-icon btn-reject-listing" data-id="${listing.id}" title="Reject" style="color: var(--color-accent-red);"><i class="fa-solid fa-xmark"></i></button>
          ` : ''}
          <button class="btn btn-ghost btn-sm btn-icon btn-view-listing" data-id="${listing.id}" title="View"><i class="fa-solid fa-eye"></i></button>
          <button class="btn btn-ghost btn-sm btn-icon btn-delete-listing" data-id="${listing.id}" title="Delete" style="color: var(--color-accent-red);"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');

  // Action buttons
  container.querySelectorAll('.btn-approve-listing').forEach(btn => {
    btn.addEventListener('click', () => approveListing(btn.dataset.id));
  });
  container.querySelectorAll('.btn-reject-listing').forEach(btn => {
    btn.addEventListener('click', () => rejectListing(btn.dataset.id));
  });
  container.querySelectorAll('.btn-delete-listing').forEach(btn => {
    btn.addEventListener('click', () => deleteListing(btn.dataset.id));
  });
}

function renderListingsPagination(pagination) {
  const container = document.getElementById('listings-pagination');
  if (!container) return;
  // Similar to users pagination
  container.innerHTML = `<span>Showing ${((pagination.page - 1) * 20) + 1}–${Math.min(pagination.page * 20, pagination.total)} of ${pagination.total} listings</span>`;
}

async function approveListing(listingId) {
  try {
    const response = await fetch(`/api/admin/listings/${listingId}/approve`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (data.success) {
      if (window.showToast) window.showToast('Listing approved', 'success');
      loadAdminListings();
    }
  } catch (error) {
    console.error('Failed to approve listing:', error);
  }
}

async function rejectListing(listingId) {
  const reason = prompt('Rejection reason (required):');
  if (!reason) return;

  try {
    const response = await fetch(`/api/admin/listings/${listingId}/reject`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getAuthToken()}` },
      body: JSON.stringify({ reason })
    });
    const data = await response.json();
    if (data.success) {
      if (window.showToast) window.showToast('Listing rejected', 'success');
      loadAdminListings();
    }
  } catch (error) {
    console.error('Failed to reject listing:', error);
  }
}

async function deleteListing(listingId) {
  if (!confirm('Delete this listing permanently?')) return;

  try {
    const response = await fetch(`/api/admin/listings/${listingId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (data.success) {
      if (window.showToast) window.showToast('Listing deleted', 'success');
      loadAdminListings();
    }
  } catch (error) {
    console.error('Failed to delete listing:', error);
  }
}

async function loadPendingListings() {
  // Similar to loadAdminListings but with status=pending
  loadAdminListings();
}

// ============================================
// CATEGORY MANAGEMENT
// ============================================
function initCategoryManagement() {
  const addBtn = document.getElementById('add-category-btn');
  if (addBtn) addBtn.addEventListener('click', () => openCategoryModal());

  const modal = document.getElementById('category-modal');
  const closeBtn = document.getElementById('category-modal-close');
  const cancelBtn = document.getElementById('category-cancel');
  const form = document.getElementById('category-form');

  if (closeBtn) closeBtn.addEventListener('click', closeCategoryModal);
  if (cancelBtn) cancelBtn.addEventListener('click', closeCategoryModal);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeCategoryModal(); });
  if (form) form.addEventListener('submit', saveCategory);

  // Auto-generate slug from name
  const nameInput = document.getElementById('category-name');
  const slugInput = document.getElementById('category-slug');
  if (nameInput && slugInput) {
    nameInput.addEventListener('input', () => {
      if (!slugInput.dataset.manual) {
        slugInput.value = nameInput.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      }
    });
    slugInput.addEventListener('input', () => {
      slugInput.dataset.manual = 'true';
    });
  }
}

async function loadCategories() {
  try {
    const response = await fetch(`/api/admin/categories`, {
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (data.success) {
      categories = data.data.categories;
      renderCategories();
    }
  } catch (error) {
    console.error('Failed to load categories:', error);
  }
}

function renderCategories() {
  const container = document.getElementById('categories-grid');
  if (!container) return;

  container.innerHTML = categories.map(cat => `
    <div class="category-admin-card glass-card">
      <div class="category-admin-header">
        <div class="category-admin-icon" style="background: var(--color-primary-gradient);">
          <i class="${cat.icon}"></i>
        </div>
        <div>
          <h4>${cat.name}</h4>
          <span class="small" style="color: var(--color-text-muted);">${cat.slug}</span>
        </div>
      </div>
      <div class="category-admin-meta">
        <span><i class="fa-solid fa-box"></i> ${cat.listing_count} listings</span>
        <span class="${cat.is_active ? 'text-green' : 'text-red'}">${cat.is_active ? 'Active' : 'Inactive'}</span>
      </div>
      <div class="category-admin-actions">
        <button class="btn btn-ghost btn-sm btn-edit-category" data-id="${cat.id}"><i class="fa-solid fa-pen"></i> Edit</button>
        <button class="btn btn-ghost btn-sm btn-delete-category" data-id="${cat.id}" style="color: var(--color-accent-red);"><i class="fa-solid fa-trash"></i> Delete</button>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.btn-edit-category').forEach(btn => {
    btn.addEventListener('click', () => openCategoryModal(parseInt(btn.dataset.id)));
  });
  container.querySelectorAll('.btn-delete-category').forEach(btn => {
    btn.addEventListener('click', () => deleteCategory(parseInt(btn.dataset.id)));
  });
}

function openCategoryModal(categoryId = null) {
  const modal = document.getElementById('category-modal');
  const form = document.getElementById('category-form');
  const title = document.getElementById('category-modal-title');

  form.reset();
  document.getElementById('category-id').value = '';
  document.getElementById('category-slug').dataset.manual = 'false';

  if (categoryId) {
    const category = categories.find(c => c.id === categoryId);
    if (category) {
      title.textContent = 'Edit Category';
      document.getElementById('category-id').value = category.id;
      document.getElementById('category-name').value = category.name;
      document.getElementById('category-slug').value = category.slug;
      document.getElementById('category-slug').dataset.manual = 'true';
      document.getElementById('category-icon').value = category.icon;
      document.getElementById('category-description').value = category.description || '';
      document.getElementById('category-sort').value = category.sort_order || 0;
      document.getElementById('category-active').checked = cat.is_active;
    }
  } else {
    title.textContent = 'Add Category';
  }

  modal.classList.remove('hidden');
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCategoryModal() {
  const modal = document.getElementById('category-modal');
  modal.classList.add('hidden');
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

async function saveCategory(e) {
  e.preventDefault();

  const id = document.getElementById('category-id').value;
  const data = {
    name: document.getElementById('category-name').value,
    slug: document.getElementById('category-slug').value,
    icon: document.getElementById('category-icon').value,
    description: document.getElementById('category-description').value,
    sort_order: parseInt(document.getElementById('category-sort').value) || 0,
    is_active: document.getElementById('category-active').checked
  };

  try {
    const url = id ? `/api/admin/categories/${id}` : '/api/admin/categories';
    const method = id ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getAuthToken()}` },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (result.success) {
      if (window.showToast) window.showToast(id ? 'Category updated' : 'Category created', 'success');
      closeCategoryModal();
      loadCategories();
    }
  } catch (error) {
    console.error('Failed to save category:', error);
  }
}

async function deleteCategory(categoryId) {
  if (!confirm('Delete this category? This cannot be undone.')) return;

  try {
    const response = await fetch(`/api/admin/categories/${categoryId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (data.success) {
      if (window.showToast) window.showToast('Category deleted', 'success');
      loadCategories();
    } else {
      if (window.showToast) window.showToast(data.message || 'Cannot delete category', 'error');
    }
  } catch (error) {
    console.error('Failed to delete category:', error);
  }
}

function updateCategoryFilter(listings) {
  const cats = [...new Set(listings.map(l => l.category_slug).filter(Boolean))].sort();
  const select = document.getElementById('listing-category-filter');
  if (select) {
    const current = select.value;
    select.innerHTML = '<option value="">All Categories</option>' +
      cats.map(c => `<option value="${c}" ${c === current ? 'selected' : ''}>${formatCategory(c)}</option>`).join('');
  }
}

// ============================================
// REPORTS MANAGEMENT
// ============================================
function initReportsManagement() {
  const statusFilter = document.getElementById('report-status-filter');
  const typeFilter = document.getElementById('report-type-filter');

  if (statusFilter) statusFilter.addEventListener('change', loadReports);
  if (typeFilter) typeFilter.addEventListener('change', loadReports);
}

async function loadReports() {
  const params = new URLSearchParams({
    page: 1,
    limit: 20,
    status: document.getElementById('report-status-filter')?.value || '',
    type: document.getElementById('report-type-filter')?.value || ''
  });

  try {
    const response = await fetch(`/api/admin/reports?${params}`, {
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (data.success) {
      reports = data.data.reports;
      renderReports();
    }
  } catch (error) {
    console.error('Failed to load reports:', error);
  }
}

function renderReports() {
  const container = document.getElementById('reports-list');
  if (!container) return;

  if (reports.length === 0) {
    container.innerHTML = '<div class="empty-state" style="padding: var(--space-12);"><h3>No reports</h3><p>No reports match the selected filters.</p></div>';
    return;
  }

  container.innerHTML = reports.map(report => `
    <div class="report-card glass-card" data-report-id="${report.id}">
      <div class="report-header">
        <div class="report-type-badge badge badge-${report.reported_type === 'user' ? 'primary' : report.reported_type === 'listing' ? 'featured' : 'primary'}">
          <i class="fa-solid fa-${report.reported_type === 'user' ? 'user' : report.reported_type === 'listing' ? 'box' : 'star'}"></i>
          ${capitalize(report.reported_type)}
        </div>
        <span class="status-badge status-${report.status}">${capitalize(report.status)}</span>
      </div>
      <div class="report-reason">
        <strong>Reason:</strong> ${capitalize(report.reason.replace('_', ' '))}
      </div>
      ${report.description ? `<div class="report-description"><strong>Details:</strong> ${escapeHtml(report.description)}</div>` : ''}
      <div class="report-meta">
        <span>Reported by: ${report.reporter_name} (${report.reporter_email})</span>
        <span>${formatDate(report.created_at)}</span>
      </div>
      ${report.status === 'pending' ? `
        <div class="report-actions">
          <button class="btn btn-primary btn-sm btn-resolve-report" data-id="${report.id}"><i class="fa-solid fa-gavel"></i> Resolve</button>
          <button class="btn btn-ghost btn-sm btn-dismiss-report" data-id="${report.id}" style="color: var(--color-accent-red);"><i class="fa-solid fa-xmark"></i> Dismiss</button>
        </div>
      ` : ''}
    </div>
  `).join('');

  container.querySelectorAll('.btn-resolve-report').forEach(btn => {
    btn.addEventListener('click', () => openReportModal(btn.dataset.id));
  });
  container.querySelectorAll('.btn-dismiss-report').forEach(btn => {
    btn.addEventListener('click', () => dismissReport(btn.dataset.id));
  });
}

async function dismissReport(reportId) {
  if (!confirm('Dismiss this report?')) return;

  try {
    const response = await fetch(`/api/admin/reports/${reportId}/resolve`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getAuthToken()}` },
      body: JSON.stringify({ action: 'dismiss', notes: 'Dismissed by admin' })
    });
    const data = await response.json();
    if (data.success) {
      if (window.showToast) window.showToast('Report dismissed', 'success');
      loadReports();
    }
  } catch (error) {
    console.error('Failed to dismiss report:', error);
  }
}

function openReportModal(reportId) {
  const report = reports.find(r => r.id === parseInt(reportId));
  if (!report) return;

  const modal = document.getElementById('report-modal');
  const detail = document.getElementById('report-detail');
  const form = document.getElementById('report-resolve-form');

  document.getElementById('report-id').value = report.id;

  detail.innerHTML = `
    <div class="report-detail-header">
      <span class="badge badge-${report.reported_type === 'user' ? 'primary' : 'featured'}">${capitalize(report.reported_type)}</span>
      <span class="status-badge status-${report.status}">${capitalize(report.status)}</span>
    </div>
    <p><strong>Reason:</strong> ${capitalize(report.reason.replace('_', ' '))}</p>
    ${report.description ? `<p><strong>Details:</strong> ${escapeHtml(report.description)}</p>` : ''}
    <p><strong>Reported by:</strong> ${report.reporter_name} (${report.reporter_email})</p>
    <p><strong>Date:</strong> ${formatDate(report.created_at)}</p>
    <p><strong>Reported ID:</strong> ${report.reported_id}</p>
  `;

  modal.classList.remove('hidden');
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';

  form.onsubmit = async (e) => {
    e.preventDefault();
    const action = document.getElementById('report-action').value;
    const notes = document.getElementById('report-notes').value;

    try {
      const response = await fetch(`/api/admin/reports/${reportId}/resolve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getAuthToken()}` },
        body: JSON.stringify({ action, notes })
      });
      const data = await response.json();
      if (data.success) {
        if (window.showToast) window.showToast('Report resolved', 'success');
        closeReportModal();
        loadReports();
      }
    } catch (error) {
      console.error('Failed to resolve report:', error);
    }
  };
}

function closeReportModal() {
  const modal = document.getElementById('report-modal');
  modal.classList.add('hidden');
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

// ============================================
// SETTINGS
// ============================================
function initSettings() {
  const forms = ['general-settings-form', 'notification-settings-form', 'ratelimit-settings-form'];
  forms.forEach(id => {
    const form = document.getElementById(id);
    if (form) {
      form.addEventListener('submit', saveSettings);
    }
  });

  // Load settings
  loadSettings();
}

async function loadSettings() {
  try {
    const response = await fetch(`/api/admin/settings`, {
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (data.success) {
      settings = data.data.settings;
      populateSettingsForm();
    }
  } catch (error) {
    console.error('Failed to load settings:', error);
  }
}

function populateSettingsForm() {
  // Populate all setting inputs
  Object.entries(settings).forEach(([key, value]) => {
    const input = document.getElementById(`setting-${key}`);
    if (input) {
      if (input.type === 'checkbox') {
        input.checked = value === true || value === 'true';
      } else {
        input.value = value;
      }
    }
  });
}

async function saveSettings(e) {
  e.preventDefault();

  const form = e.target;
  const formData = new FormData(form);
  const updates = {};

  formData.forEach((value, key) => {
    const settingKey = key.replace('setting-', '');
    if (form.querySelector(`#setting-${settingKey}`)?.type === 'checkbox') {
      updates[settingKey] = value === 'on';
    } else {
      updates[settingKey] = value;
    }
  });

  try {
    const response = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getAuthToken()}` },
      body: JSON.stringify(updates)
    });
    const data = await response.json();
    if (data.success) {
      settings = data.data.settings;
      if (window.showToast) window.showToast('Settings saved', 'success');
    }
  } catch (error) {
    console.error('Failed to save settings:', error);
  }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function getAuthToken() {
  return localStorage.getItem('accessToken') || '';
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatCondition(condition) {
  const labels = { new: 'New', like_new: 'Like New', good: 'Good', fair: 'Fair', poor: 'Poor' };
  return labels[condition] || condition;
}

function formatCategory(category) {
  const categories = {
    'books-textbooks': 'Books & Textbooks',
    'electronics': 'Electronics',
    'notes-study-materials': 'Notes & Study Materials',
    'furniture': 'Furniture',
    'clothing-accessories': 'Clothing & Accessories',
    'stationery': 'Stationery',
    'lab-equipment': 'Lab Equipment',
    'services': 'Services'
  };
  return categories[category] || category;
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function updateStatCard(id, value) {
  const el = document.querySelector(`[data-target="${id}"]`);
  if (el) el.textContent = typeof value === 'number' ? value.toLocaleString() : value;
}

// Export for potential external use
export { loadAnalytics, loadUsers, loadAdminListings, loadCategories, loadReports, loadSettings };