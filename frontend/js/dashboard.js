/**
 * Dashboard Page - JavaScript Module
 * Handles: Tab navigation, buyer/seller mode switch, stat counters, orders, cart, favorites, messages, notifications, profile, security
 */

import { initSellerDashboard } from './dashboard-seller.js';
import { showToast } from './core-interactions.js';

// Sample Data
const sampleOrders = [
  {
    id: 1,
    orderNumber: "ORD-20241122-001",
    date: "2024-11-20",
    status: "delivered",
    items: [
      { id: 3, title: "CSE 301 Complete Lecture Notes + Past Papers", price: 500, quantity: 1, image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=200", seller: "Sarah Ahmed" }
    ],
    subtotal: 500,
    shipping: 60,
    platformFee: 25,
    total: 585,
    paymentMethod: "cash_on_delivery",
    deliveryLocation: "Uttara University Library",
    tracking: "DEL-789456123"
  },
  {
    id: 2,
    orderNumber: "ORD-20241122-002",
    date: "2024-11-22",
    status: "confirmed",
    items: [
      { id: 1, title: "Data Structures & Algorithms - Cormen 3rd Edition", price: 1800, quantity: 1, image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=200", seller: "Ahmed Hassan" }
    ],
    subtotal: 1800,
    shipping: 80,
    platformFee: 90,
    total: 1970,
    paymentMethod: "bkash",
    deliveryLocation: "CSE Department Lobby",
    tracking: null
  },
  {
    id: 3,
    orderNumber: "ORD-20241122-003",
    date: "2024-11-22",
    status: "processing",
    items: [
      { id: 7, title: "Lab Coat & Safety Goggles Set", price: 800, quantity: 1, image: "https://images.unsplash.com/photo-1584030373822-4518d60b0b97?w=200", seller: "Nusrat Jahan" }
    ],
    subtotal: 800,
    shipping: 60,
    platformFee: 40,
    total: 900,
    paymentMethod: "nagad",
    deliveryLocation: "Campus Cafeteria",
    tracking: null
  }
];

const sampleCartItems = [
  {
    id: 6,
    listingId: 6,
    title: "Premium Stationery Set - Unused Gift Set",
    price: 2200,
    quantity: 1,
    image: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=200",
    seller: "Rahul Karim",
    maxQuantity: 1
  },
  {
    id: 10,
    listingId: 10,
    title: "North Face Backpack - Borealis 28L",
    price: 4500,
    quantity: 1,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=200",
    seller: "Tanvir Islam",
    maxQuantity: 1
  }
];

const sampleFavorites = [
  { id: 2, title: "MacBook Air M1 2020 - 8GB/256GB", price: 65000, originalPrice: 75000, condition: "good", image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400", rating: 4.9, department: "Computer Science", featured: true, negotiable: true },
  { id: 1, title: "Data Structures & Algorithms - Cormen 3rd Edition", price: 1800, originalPrice: 2500, condition: "like_new", image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400", rating: 4.8, department: "Computer Science", featured: true, negotiable: true },
  { id: 3, title: "CSE 301 Complete Lecture Notes + Past Papers", price: 500, originalPrice: 800, condition: "like_new", image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400", rating: 4.7, department: "Computer Science", featured: false, negotiable: false },
  { id: 4, title: "Ergonomic Study Chair - Mesh Back", price: 3500, originalPrice: 5500, condition: "good", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400", rating: 4.6, department: "Electrical Engineering", featured: true, negotiable: true },
  { id: 9, title: "iPad Air 4th Gen 64GB + Apple Pencil", price: 42000, originalPrice: 50000, condition: "like_new", image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400", rating: 4.9, department: "Civil Engineering", featured: true, negotiable: true }
];

const sampleConversations = [
  {
    id: 1,
    partner: { name: "Sarah Ahmed", avatar: "https://ui-avatars.com/api/?name=Sarah+Ahmed&background=ff3d81&color=fff", role: "Seller" },
    listing: { id: 3, title: "CSE 301 Complete Lecture Notes + Past Papers" },
    lastMessage: "Yes, it includes all past papers with solutions!",
    lastTime: "2h ago",
    unread: 1,
    messages: [
      { sender: "me", text: "Hi, is the CSE 301 notes still available?", time: "3h ago" },
      { sender: "them", text: "Yes, it is! Includes all past papers too.", time: "2h ago" },
      { sender: "me", text: "Great! Can we meet at the library tomorrow?", time: "2h ago" },
      { sender: "them", text: "Yes, it includes all past papers with solutions!", time: "1h ago" }
    ]
  },
  {
    id: 2,
    partner: { name: "Ahmed Hassan", avatar: "https://ui-avatars.com/api/?name=Ahmed+Hassan&background=8b3dff&color=fff", role: "Seller" },
    listing: { id: 1, title: "Data Structures & Algorithms - Cormen 3rd Edition" },
    lastMessage: "Yes, condition is like new. When can you pick up?",
    lastTime: "5h ago",
    unread: 0,
    messages: [
      { sender: "me", text: "Is the Cormen book still for sale?", time: "6h ago" },
      { sender: "them", text: "Yes, condition is like new. When can you pick up?", time: "5h ago" }
    ]
  },
  {
    id: 3,
    partner: { name: "Nusrat Jahan", avatar: "https://ui-avatars.com/api/?name=Nusrat+Jahan&background=f59e0b&color=fff", role: "Seller" },
    listing: { id: 7, title: "Lab Coat & Safety Goggles Set" },
    lastMessage: "Size M. Fits 5'8\"-5'10\" perfectly.",
    lastTime: "1d ago",
    unread: 0,
    messages: [
      { sender: "me", text: "Interested in the lab coat set. What size?", time: "1d ago" },
      { sender: "them", text: "Size M. Fits 5'8\"-5'10\" perfectly.", time: "23h ago" }
    ]
  }
];

const sampleNotifications = [
  { id: 1, type: "order", title: "Order Confirmed", message: "Your order ORD-20241122-001 has been confirmed by the seller.", time: "10 min ago", read: false, icon: "order" },
  { id: 2, type: "message", title: "New Message", message: "You have a new message from Sarah Ahmed about CSE 301 notes.", time: "1 hour ago", read: false, icon: "message" },
  { id: 3, type: "review", title: "New Review", message: "Ahmed Hassan left you a 5-star review!", time: "3 hours ago", read: false, icon: "review" },
  { id: 4, type: "order", title: "Order Delivered", message: "Your order ORD-20241122-001 has been delivered.", time: "1 day ago", read: true, icon: "order" },
  { id: 5, type: "system", title: "Welcome!", message: "Welcome to Uttara University Campus Marketplace! Complete your profile to get started.", time: "2 days ago", read: true, icon: "system" },
  { id: 6, type: "message", title: "New Message", message: "Nusrat Jahan replied to your inquiry about Lab Coat.", time: "3 days ago", read: true, icon: "message" }
];

const sampleActivity = [
  { type: "order", title: "Order Delivered", meta: "ORD-20241122-001 · ৳585", time: "2 hours ago", icon: "order" },
  { type: "favorite", title: "Added to Favorites", meta: "MacBook Air M1 2020", time: "5 hours ago", icon: "favorite" },
  { type: "message", title: "New Message", meta: "From Sarah Ahmed · CSE 301 Notes", time: "1 day ago", icon: "message" },
  { type: "review", title: "Review Submitted", meta: "5★ for Lab Coat & Safety Goggles", time: "2 days ago", icon: "review" },
  { type: "order", title: "Order Confirmed", meta: "ORD-20241122-002 · ৳1,970", time: "3 days ago", icon: "order" },
  { type: "favorite", title: "Added to Favorites", meta: "iPad Air 4th Gen 64GB", time: "4 days ago", icon: "favorite" }
];

// State
let currentTab = 'overview';
let currentMode = 'buyer';
let activeConversation = null;
let favoritesView = 'grid';

// DOM Elements
const tabPanels = document.querySelectorAll('.tab-panel');
const navLinks = document.querySelectorAll('.nav-link');
const buyerModeBtn = document.getElementById('buyer-mode-btn');
const sellerModeBtn = document.getElementById('seller-mode-btn');
const sidebar = document.getElementById('dashboard-sidebar');
const sidebarToggle = document.getElementById('sidebar-toggle');
const sidebarOverlay = document.createElement('div');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // Create sidebar overlay
  sidebarOverlay.className = 'sidebar-overlay';
  document.body.appendChild(sidebarOverlay);

  // Parse URL for initial tab
  const hash = window.location.hash.slice(1);
  if (hash && document.getElementById(hash)) {
    currentTab = hash;
  }

  // Parse URL for mode
  const params = new URLSearchParams(window.location.search);
  if (params.get('tab') === 'seller') {
    currentMode = 'seller';
  }

  initModeSwitcher();
  initTabNavigation();
  initSidebar();
  initStatCounters();
  renderAll();
  initOrderFilters();
  initCart();
  initFavorites();
  initMessages();
  initNotifications();
  initProfileForm();
  initPasswordStrength();
  initOrderModal();
  initVanillaTilt();

  // Handle hash changes
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.slice(1);
    if (hash && document.getElementById(hash)) {
      switchTab(hash);
    }
  });
});

// Mode Switcher
function initModeSwitcher() {
  buyerModeBtn.addEventListener('click', () => switchMode('buyer'));
  sellerModeBtn.addEventListener('click', () => switchMode('seller'));
}

function switchMode(mode) {
  currentMode = mode;
  buyerModeBtn.classList.toggle('active', mode === 'buyer');
  sellerModeBtn.classList.toggle('active', mode === 'seller');

  // Update URL
  const url = new URL(window.location);
  url.searchParams.set('tab', mode);
  window.history.replaceState({}, '', url);

  // Re-render tabs for seller mode
  renderNavigation();
  switchTab('overview');
}

function renderNavigation() {
  const navList = document.querySelector('.nav-list');
  if (!navList) return;

  if (currentMode === 'seller') {
    navList.innerHTML = `
      <li class="nav-section"><span class="nav-section-title">Seller Dashboard</span></li>
      <li><a href="#overview" class="nav-link" data-tab="overview"><i class="fa-solid fa-gauge-high"></i><span>Overview</span></a></li>
      <li><a href="#listings" class="nav-link" data-tab="listings"><i class="fa-solid fa-box"></i><span>My Listings</span><span class="nav-badge">12</span></a></li>
      <li><a href="#add-listing" class="nav-link" data-tab="add-listing"><i class="fa-solid fa-plus"></i><span>Add Listing</span></a></li>
      <li><a href="#seller-orders" class="nav-link" data-tab="seller-orders"><i class="fa-solid fa-receipt"></i><span>Orders Received</span><span class="nav-badge">5</span></a></li>
      <li><a href="#earnings" class="nav-link" data-tab="earnings"><i class="fa-solid fa-chart-line"></i><span>Earnings</span></a></li>
      <li><a href="#reviews" class="nav-link" data-tab="reviews"><i class="fa-solid fa-star"></i><span>Reviews</span></a></li>
      <li class="nav-section"><span class="nav-section-title">Account</span></li>
      <li><a href="#profile" class="nav-link" data-tab="profile"><i class="fa-solid fa-user"></i><span>Profile Settings</span></a></li>
      <li><a href="#security" class="nav-link" data-tab="security"><i class="fa-solid fa-shield"></i><span>Security</span></a></li>
    `;
  } else {
    navList.innerHTML = `
      <li class="nav-section"><span class="nav-section-title">Buyer Dashboard</span></li>
      <li><a href="#overview" class="nav-link active" data-tab="overview"><i class="fa-solid fa-gauge-high"></i><span>Overview</span></a></li>
      <li><a href="#orders" class="nav-link" data-tab="orders"><i class="fa-solid fa-box"></i><span>My Orders</span><span class="nav-badge">3</span></a></li>
      <li><a href="#cart" class="nav-link" data-tab="cart"><i class="fa-solid fa-cart-shopping"></i><span>Cart & Checkout</span><span class="nav-badge">2</span></a></li>
      <li><a href="#favorites" class="nav-link" data-tab="favorites"><i class="fa-solid fa-heart"></i><span>Favorites</span><span class="nav-badge">5</span></a></li>
      <li><a href="#messages" class="nav-link" data-tab="messages"><i class="fa-solid fa-message"></i><span>Messages</span><span class="nav-badge">2</span></a></li>
      <li><a href="#notifications" class="nav-link" data-tab="notifications"><i class="fa-solid fa-bell"></i><span>Notifications</span><span class="nav-badge">3</span></a></li>
      <li class="nav-section"><span class="nav-section-title">Account</span></li>
      <li><a href="#profile" class="nav-link" data-tab="profile"><i class="fa-solid fa-user"></i><span>Profile Settings</span></a></li>
      <li><a href="#security" class="nav-link" data-tab="security"><i class="fa-solid fa-shield"></i><span>Security</span></a></li>
    `;
  }

  // Re-attach event listeners
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const tab = link.dataset.tab;
      switchTab(tab);
    });
  });
}

// Tab Navigation
function initTabNavigation() {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const tab = link.dataset.tab;
      switchTab(tab);
    });
  });

  // Quick action buttons
  document.querySelectorAll('[data-tab]').forEach(btn => {
    if (btn.tagName === 'A' || btn.tagName === 'BUTTON') {
      btn.addEventListener('click', (e) => {
        if (btn.tagName === 'A') e.preventDefault();
        const tab = btn.dataset.tab;
        switchTab(tab);
      });
    }
  });
}

function switchTab(tab) {
  if (!document.getElementById(tab)) return;

  currentTab = tab;

  // Update nav links
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.tab === tab);
  });

  // Update panels
  tabPanels.forEach(panel => {
    panel.classList.toggle('active', panel.id === tab);
  });

  // Update URL hash
  window.history.replaceState({}, '', `#${tab}`);

  // Close mobile sidebar
  closeSidebar();

  // Re-initialize vanilla-tilt for new panels
  if (typeof VanillaTilt !== 'undefined') {
    setTimeout(() => {
      VanillaTilt.init(document.querySelectorAll('[data-tilt]'), {
        max: 15, speed: 400, glare: true, 'max-glare': 0.3, perspective: 1000, scale: 1.02
      });
    }, 100);
  }

  // Initialize charts for earnings tab
  if (tab === 'earnings') {
    initEarningsCharts();
  }
}

// Sidebar
function initSidebar() {
  sidebarToggle.addEventListener('click', toggleSidebar);
  sidebarOverlay.addEventListener('click', closeSidebar);
}

function toggleSidebar() {
  sidebar.classList.toggle('open');
  sidebarOverlay.classList.toggle('active');
  document.body.style.overflow = sidebar.classList.contains('open') ? 'hidden' : '';
}

function closeSidebar() {
  sidebar.classList.remove('open');
  sidebarOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

// Stat Counters
function initStatCounters() {
  const statValues = document.querySelectorAll('.stat-value[data-target]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.animated) {
        entry.target.dataset.animated = 'true';
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statValues.forEach(el => observer.observe(el));
}

function animateCounter(element) {
  const target = parseFloat(element.dataset.target);
  const suffix = element.dataset.suffix || '';
  const isDecimal = target % 1 !== 0;
  const duration = 2000;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = target * eased;
    element.textContent = isDecimal ? current.toFixed(1) + suffix : Math.floor(current).toLocaleString() + suffix;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      element.textContent = isDecimal ? target.toFixed(1) + suffix : target.toLocaleString() + suffix;
    }
  }
  requestAnimationFrame(update);
}

// Render All
function renderAll() {
  renderActivity();
  renderOrders();
  renderCart();
  renderFavorites();
  renderConversations();
  renderNotifications();
  updateCartSummary();
  updateCartCount();
  updateFavoritesCount();
}

// Activity Timeline
function renderActivity() {
  const container = document.getElementById('activity-timeline');
  if (!container) return;

  container.innerHTML = sampleActivity.map(activity => `
    <div class="activity-item">
      <div class="activity-icon ${activity.icon}">
        <i class="fa-solid ${getActivityIcon(activity.type)}"></i>
      </div>
      <div class="activity-content">
        <div class="activity-title">${activity.title}</div>
        <div class="activity-meta">${activity.meta}</div>
      </div>
      <div class="activity-time">${activity.time}</div>
    </div>
  `).join('');
}

function getActivityIcon(type) {
  const icons = {
    order: 'fa-box',
    favorite: 'fa-heart',
    message: 'fa-message',
    review: 'fa-star'
  };
  return icons[type] || 'fa-circle';
}

// Orders
function initOrderFilters() {
  const filter = document.getElementById('order-status-filter');
  if (filter) {
    filter.addEventListener('change', renderOrders);
  }
}

function renderOrders() {
  const container = document.getElementById('orders-list');
  if (!container) return;

  const filter = document.getElementById('order-status-filter');
  const statusFilter = filter ? filter.value : 'all';

  const filtered = statusFilter === 'all'
    ? sampleOrders
    : sampleOrders.filter(o => o.status === statusFilter);

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: var(--space-12);">
        <h3>No orders found</h3>
        <p>No orders match the selected filter.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(order => createOrderCard(order)).join('');

  // Add event listeners for action buttons
  container.querySelectorAll('.btn-view-order').forEach(btn => {
    btn.addEventListener('click', () => viewOrder(btn.dataset.orderId));
  });
  container.querySelectorAll('.btn-cancel-order').forEach(btn => {
    btn.addEventListener('click', () => cancelOrder(btn.dataset.orderId));
  });
  container.querySelectorAll('.btn-reorder').forEach(btn => {
    btn.addEventListener('click', () => reorder(btn.dataset.orderId));
  });
}

function createOrderCard(order) {
  const statusIcons = {
    pending: 'fa-clock',
    confirmed: 'fa-check-circle',
    processing: 'fa-cogs',
    shipped: 'fa-truck',
    delivered: 'fa-check-double',
    cancelled: 'fa-xmark-circle'
  };

  const itemsHtml = order.items.map(item => `
    <div class="order-item">
      <img src="${item.image}" alt="${item.title}" class="order-item-image">
      <div class="order-item-info">
        <div class="order-item-title">${item.title}</div>
        <div class="order-item-meta">
          <span>Qty: ${item.quantity}</span>
          <span>৳${item.price.toLocaleString()}</span>
          <span>Sold by ${item.seller}</span>
        </div>
      </div>
    </div>
  `).join('');

  return `
    <article class="order-card">
      <div class="order-header">
        <div class="order-id">
          <span class="order-number">${order.orderNumber}</span>
          <span class="order-date">${formatDate(order.date)}</span>
        </div>
        <div class="order-status">
          <span class="status-badge status-${order.status}">
            <i class="fa-solid ${statusIcons[order.status]}"></i>
            ${capitalize(order.status)}
          </span>
        </div>
      </div>
      <div class="order-body">
        <div class="order-items">${itemsHtml}</div>
        <div class="order-footer">
          <div class="order-total">
            <span class="order-total-label">Total:</span>
            <span class="order-total-amount">৳${order.total.toLocaleString()}</span>
          </div>
          <div class="order-actions">
            <button class="btn btn-secondary btn-sm btn-view-order" data-order-id="${order.id}">
              <i class="fa-solid fa-eye"></i> View
            </button>
            ${order.status !== 'delivered' && order.status !== 'cancelled' ? `
              <button class="btn btn-ghost btn-sm btn-cancel-order" data-order-id="${order.id}">
                <i class="fa-solid fa-xmark"></i> Cancel
              </button>
            ` : ''}
            ${order.status === 'delivered' ? `
              <button class="btn btn-outline btn-sm btn-reorder" data-order-id="${order.id}">
                <i class="fa-solid fa-redo"></i> Reorder
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    </article>
  `;
}

function viewOrder(orderId) {
  const order = sampleOrders.find(o => o.id === parseInt(orderId));
  if (!order) return;

  if (window.showToast) {
    window.showToast(`Opening order ${order.orderNumber}...`, 'info');
  }
  // In production, navigate to order detail page
}

function cancelOrder(orderId) {
  if (confirm('Are you sure you want to cancel this order?')) {
    if (window.showToast) {
      window.showToast('Order cancellation requested', 'success');
    }
    // In production, call API
  }
}

function reorder(orderId) {
  if (window.showToast) {
    window.showToast('Items added to cart!', 'success');
  }
  // In production, add items to cart
}

// Cart
function initCart() {
  // Quantity buttons
  document.addEventListener('click', (e) => {
    if (e.target.closest('.quantity-btn')) {
      const btn = e.target.closest('.quantity-btn');
      const input = btn.parentElement.querySelector('.quantity-input');
      const isPlus = btn.textContent.includes('+') || btn.querySelector('.fa-plus');
      let value = parseInt(input.value);
      value = isPlus ? value + 1 : Math.max(1, value - 1);
      input.value = value;
      updateCartItemTotal(btn.closest('.cart-item'));
      updateCartSummary();
    }

    if (e.target.closest('.cart-item-remove')) {
      const item = e.target.closest('.cart-item');
      const listingId = parseInt(item.dataset.listingId);
      removeCartItem(listingId);
    }
  });

  // Quantity input change
  document.addEventListener('change', (e) => {
    if (e.target.classList.contains('quantity-input')) {
      const item = e.target.closest('.cart-item');
      updateCartItemTotal(item);
      updateCartSummary();
    }
  });

  // Place order
  const placeOrderBtn = document.getElementById('place-order-btn');
  if (placeOrderBtn) {
    placeOrderBtn.addEventListener('click', placeOrder);
  }
}

function renderCart() {
  const container = document.getElementById('cart-items');
  if (!container) return;

  if (sampleCartItems.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: var(--space-12);">
        <h3>Your cart is empty</h3>
        <p>Add some items to get started.</p>
        <a href="listings.html" class="btn btn-primary"><i class="fa-solid fa-magnifying-glass"></i> Browse Listings</a>
      </div>
    `;
    return;
  }

  container.innerHTML = sampleCartItems.map(item => `
    <article class="cart-item" data-listing-id="${item.listingId}">
      <img src="${item.image}" alt="${item.title}" class="cart-item-image">
      <div class="cart-item-info">
        <div class="cart-item-title">${item.title}</div>
        <div class="cart-item-seller">Sold by ${item.seller}</div>
      </div>
      <div class="cart-item-price">৳${item.price.toLocaleString()}</div>
      <div class="cart-item-quantity">
        <button class="quantity-btn" aria-label="Decrease"><i class="fa-solid fa-minus"></i></button>
        <input type="number" class="quantity-input" value="${item.quantity}" min="1" max="${item.maxQuantity}" readonly>
        <button class="quantity-btn" aria-label="Increase"><i class="fa-solid fa-plus"></i></button>
      </div>
      <div class="cart-item-total">৳${(item.price * item.quantity).toLocaleString()}</div>
      <button class="cart-item-remove" aria-label="Remove item"><i class="fa-solid fa-trash"></i></button>
    </article>
  `).join('');
}

function updateCartItemTotal(itemElement) {
  const price = parseInt(itemElement.querySelector('.cart-item-price').textContent.replace(/[^0-9]/g, ''));
  const quantity = parseInt(itemElement.querySelector('.quantity-input').value);
  const totalEl = itemElement.querySelector('.cart-item-total');
  totalEl.textContent = `৳${(price * quantity).toLocaleString()}`;
}

function updateCartSummary() {
  const items = document.querySelectorAll('.cart-item');
  let subtotal = 0;
  let itemCount = 0;

  items.forEach(item => {
    const price = parseInt(item.querySelector('.cart-item-price').textContent.replace(/[^0-9]/g, ''));
    const quantity = parseInt(item.querySelector('.quantity-input').value);
    subtotal += price * quantity;
    itemCount += quantity;
  });

  const shipping = subtotal > 0 ? 120 : 0;
  const platformFee = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + platformFee;

  const subtotalEl = document.getElementById('subtotal');
  const shippingEl = document.getElementById('shipping');
  const feeEl = document.getElementById('platform-fee');
  const totalEl = document.getElementById('total');
  const countEl = document.getElementById('cart-item-count');

  if (subtotalEl) subtotalEl.textContent = `৳${subtotal.toLocaleString()}`;
  if (shippingEl) shippingEl.textContent = `৳${shipping.toLocaleString()}`;
  if (feeEl) feeEl.textContent = `৳${platformFee.toLocaleString()}`;
  if (totalEl) totalEl.textContent = `৳${total.toLocaleString()}`;
  if (countEl) countEl.textContent = itemCount;

  // Update place order button
  const placeOrderBtn = document.getElementById('place-order-btn');
  if (placeOrderBtn) {
    placeOrderBtn.innerHTML = `<i class="fa-solid fa-lock"></i> Place Order - ৳${total.toLocaleString()}`;
    placeOrderBtn.disabled = itemCount === 0;
  }
}

function removeCartItem(listingId) {
  const index = sampleCartItems.findIndex(i => i.listingId === listingId);
  if (index > -1) {
    sampleCartItems.splice(index, 1);
    renderCart();
    updateCartSummary();
    updateCartCount();
    if (window.showToast) window.showToast('Item removed from cart', 'info');
  }
}

function updateCartCount() {
  const count = sampleCartItems.length;
  const cartCount = document.getElementById('cart-count');
  if (cartCount) {
    cartCount.textContent = count;
    cartCount.style.display = count > 0 ? 'flex' : 'none';
  }
}

function placeOrder() {
  if (sampleCartItems.length === 0) return;

  // Generate order number
  const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;

  // Create new order
  const newOrder = {
    id: sampleOrders.length + 1,
    orderNumber,
    date: new Date().toISOString().split('T')[0],
    status: 'pending',
    items: sampleCartItems.map(item => ({
      id: item.listingId,
      title: item.title,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
      seller: item.seller
    })),
    subtotal: sampleCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    shipping: 120,
    platformFee: Math.round(sampleCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0) * 0.05),
    total: 0,
    paymentMethod: document.querySelector('input[name="payment"]:checked')?.value || 'cod',
    deliveryLocation: document.getElementById('delivery-location')?.value || 'library',
    tracking: null
  };
  newOrder.total = newOrder.subtotal + newOrder.shipping + newOrder.platformFee;

  // Add to orders
  sampleOrders.unshift(newOrder);

  // Clear cart
  sampleCartItems.length = 0;

  // Update UI
  renderCart();
  updateCartSummary();
  updateCartCount();
  renderOrders();

  // Show confirmation modal
  const orderModal = document.getElementById('order-modal');
  const orderNumberEl = document.getElementById('order-number');
  if (orderModal && orderNumberEl) {
    orderNumberEl.textContent = orderNumber;
    orderModal.classList.remove('hidden');
    orderModal.classList.add('open');
  }

  if (window.showToast) {
    window.showToast('Order placed successfully!', 'success');
  }
}

function initOrderModal() {
  const modal = document.getElementById('order-modal');
  const closeBtn = document.getElementById('order-modal-close');

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeOrderModal();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', closeOrderModal);
  }
}

function closeOrderModal() {
  const modal = document.getElementById('order-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('open');
  }
  switchTab('orders');
}

// Favorites
function initFavorites() {
  // View toggle
  document.querySelectorAll('#favorites .view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      favoritesView = btn.dataset.view;
      const grid = document.getElementById('favorites-grid');
      if (grid) grid.dataset.view = favoritesView;

      document.querySelectorAll('#favorites .view-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.view === favoritesView);
        b.setAttribute('aria-pressed', b.dataset.view === favoritesView);
      });
    });
  });

  // Clear all
  const clearBtn = document.getElementById('clear-favorites');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (confirm('Remove all favorites?')) {
        sampleFavorites.length = 0;
        renderFavorites();
        updateFavoritesCount();
        if (window.showToast) window.showToast('All favorites cleared', 'info');
      }
    });
  }

  // Favorite buttons on cards (delegated)
  document.addEventListener('click', (e) => {
    if (e.target.closest('.favorite-btn')) {
      const btn = e.target.closest('.favorite-btn');
      btn.classList.toggle('active');
      const icon = btn.querySelector('i');
      icon.className = btn.classList.contains('active') ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
    }
  });
}

function renderFavorites() {
  const grid = document.getElementById('favorites-grid');
  const empty = document.getElementById('favorites-empty');
  if (!grid) return;

  if (sampleFavorites.length === 0) {
    grid.style.display = 'none';
    if (empty) empty.style.display = 'flex';
    return;
  }

  grid.style.display = 'grid';
  if (empty) empty.style.display = 'none';

  grid.innerHTML = sampleFavorites.map((item, index) => `
    <article class="listing-card glass-card" role="listitem" data-tilt style="animation-delay: ${index * 50}ms">
      <div class="card-image-wrapper">
        <img src="${item.image}" alt="${item.title}" class="card-image" loading="lazy">
        <div class="card-badges">
          <div class="card-badge-left">
            ${item.featured ? '<span class="badge badge-featured"><i class="fa-solid fa-star"></i> Featured</span>' : ''}
            <span class="badge badge-condition-${item.condition}">${formatCondition(item.condition)}</span>
          </div>
          <div class="card-badge-right">
            <span class="badge badge-rating"><i class="fa-solid fa-star"></i> ${item.rating}</span>
            <button class="favorite-btn active" aria-label="Remove from favorites"><i class="fa-solid fa-heart"></i></button>
          </div>
        </div>
      </div>
      <div class="card-body">
        <div class="card-meta">
          <span class="badge badge-primary">${formatCategory(item.category)}</span>
          <span class="small" style="color: var(--color-text-muted);">${item.department}</span>
        </div>
        <h3 class="card-title">${item.title}</h3>
        <div class="card-bottom">
          <div class="card-price">
            <span class="price-current">৳${item.price.toLocaleString()}</span>
            ${item.originalPrice ? `<span class="price-original">৳${item.originalPrice.toLocaleString()}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="card-footer">
        <a href="details.html?id=${item.id}" class="btn btn-primary btn-sm w-full">View Details</a>
      </div>
    </article>
  `).join('');

  // Initialize vanilla-tilt
  if (typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(grid.querySelectorAll('[data-tilt]'), {
      max: 15, speed: 400, glare: true, 'max-glare': 0.3, perspective: 1000, scale: 1.02
    });
  }
}

function updateFavoritesCount() {
  const count = sampleFavorites.length;
  const badge = document.querySelector('.nav-link[data-tab="favorites"] .nav-badge');
  if (badge) badge.textContent = count;
  const actionBadge = document.querySelector('.quick-action-btn[data-tab="favorites"] .action-badge');
  if (actionBadge) actionBadge.textContent = count;
  const gridCount = document.getElementById('cart-item-count'); // Reusing for favorites too
  if (gridCount) gridCount.textContent = count;
}

// Messages
function initMessages() {
  renderConversations();
}

function renderConversations() {
  const container = document.getElementById('conversations-list');
  if (!container) return;

  container.innerHTML = sampleConversations.map((conv, index) => `
    <div class="conversation-item ${index === 0 ? 'active' : ''}" data-conv-id="${conv.id}">
      <img src="${conv.partner.avatar}" alt="${conv.partner.name}" class="conversation-avatar">
      <div class="conversation-info">
        <div class="conversation-name">${conv.partner.name}</div>
        <div class="conversation-preview listing"><i class="fa-solid fa-tag"></i> ${conv.listing.title}</div>
      </div>
      <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px;">
        <span class="conversation-time">${conv.lastTime}</span>
        ${conv.unread > 0 ? `<span class="conversation-unread">${conv.unread}</span>` : ''}
      </div>
    </div>
  `).join('');

  // Add click listeners
  container.querySelectorAll('.conversation-item').forEach(item => {
    item.addEventListener('click', () => openConversation(parseInt(item.dataset.convId)));
  });

  // Open first conversation by default
  if (sampleConversations.length > 0) {
    openConversation(sampleConversations[0].id);
  }
}

function openConversation(convId) {
  const conv = sampleConversations.find(c => c.id === convId);
  if (!conv) return;

  activeConversation = conv;

  // Update active state
  document.querySelectorAll('.conversation-item').forEach(item => {
    item.classList.toggle('active', parseInt(item.dataset.convId) === convId);
  });

  // Show chat area
  const placeholder = document.querySelector('.chat-placeholder');
  const active = document.getElementById('chat-active');
  const messages = document.getElementById('chat-messages');

  if (placeholder) placeholder.classList.add('hidden');
  if (active) active.classList.remove('hidden');

  // Update header
  document.getElementById('chat-partner-avatar').src = conv.partner.avatar;
  document.getElementById('chat-partner-name').textContent = conv.partner.name;
  document.getElementById('chat-partner-listing').innerHTML = `<i class="fa-solid fa-tag"></i> ${conv.listing.title}`;

  // Render messages
  if (messages) {
    messages.innerHTML = conv.messages.map(msg => `
      <div class="chat-message ${msg.sender === 'me' ? 'sent' : 'received'}">
        ${msg.sender !== 'me' ? `<div class="message-avatar"><img src="${conv.partner.avatar}" alt="${conv.partner.name}"></div>` : ''}
        <div class="message-content">
          ${msg.sender !== 'me' ? `<div class="message-sender">${conv.partner.name}</div>` : ''}
          <div class="message-text">${escapeHtml(msg.text)}</div>
          <div class="message-time">${msg.time}</div>
        </div>
      </div>
    `).join('');
    messages.scrollTop = messages.scrollHeight;
  }

  // Close button
  const closeBtn = document.getElementById('chat-close');
  if (closeBtn) {
    closeBtn.onclick = closeConversation;
  }

  // Input form
  const form = document.getElementById('chat-input-form');
  const input = document.getElementById('chat-input');
  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      sendMessageToConversation(convId, text);
      input.value = '';
    };
  }
}

function closeConversation() {
  activeConversation = null;
  const placeholder = document.query('.chat-placeholder');
  const active = document.getElementById('chat-active');
  if (placeholder) placeholder.classList.remove('hidden');
  if (active) active.classList.add('hidden');
  document.querySelectorAll('.conversation-item').forEach(item => item.classList.remove('active'));
}

function sendMessageToConversation(convId, text) {
  const conv = sampleConversations.find(c => c.id === convId);
  if (!conv) return;

  const newMsg = { sender: 'me', text, time: 'Just now' };
  conv.messages.push(newMsg);
  conv.lastMessage = text;
  conv.lastTime = 'Just now';

  // Re-render messages
  const messages = document.getElementById('chat-messages');
  if (messages) {
    const msgEl = document.createElement('div');
    msgEl.className = 'chat-message sent';
    msgEl.innerHTML = `
      <div class="message-content">
        <div class="message-text">${escapeHtml(text)}</div>
        <div class="message-time">Just now</div>
      </div>
    `;
    messages.appendChild(msgEl);
    messages.scrollTop = messages.scrollHeight;
  }

  // Simulate reply
  setTimeout(() => {
    const replies = [
      "Thanks! I'll get back to you soon.",
      "Sure thing! Let me know when you're free.",
      "Sounds good. I'm available tomorrow afternoon.",
      "Perfect! I'll message you with details."
    ];
    const reply = replies[Math.floor(Math.random() * replies.length)];
    receiveMessageFromConversation(convId, reply);
  }, 1000 + Math.random() * 2000);
}

function receiveMessageFromConversation(convId, text) {
  const conv = sampleConversations.find(c => c.id === convId);
  if (!conv) return;

  const newMsg = { sender: 'them', text, time: 'Just now' };
  conv.messages.push(newMsg);
  conv.lastMessage = text;
  conv.lastTime = 'Just now';
  conv.unread = (conv.unread || 0) + 1;

  // Update unread badge
  const item = document.querySelector(`.conversation-item[data-conv-id="${convId}"]`);
  if (item) {
    let badge = item.querySelector('.conversation-unread');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'conversation-unread';
      item.querySelector('.conversation-info').parentElement.appendChild(badge);
    }
    badge.textContent = conv.unread;
  }

  // If conversation is open, add message
  if (activeConversation && activeConversation.id === convId) {
    const messages = document.getElementById('chat-messages');
    if (messages) {
      const msgEl = document.createElement('div');
      msgEl.className = 'chat-message received';
      msgEl.innerHTML = `
        <div class="message-avatar"><img src="${conv.partner.avatar}" alt="${conv.partner.name}"></div>
        <div class="message-content">
          <div class="message-sender">${conv.partner.name}</div>
          <div class="message-text">${escapeHtml(text)}</div>
          <div class="message-time">Just now</div>
        </div>
      `;
      messages.appendChild(msgEl);
      messages.scrollTop = messages.scrollHeight;
    }
  }
}

// Notifications
function initNotifications() {
  renderNotifications();

  // Mark all read
  const markAllRead = document.getElementById('mark-all-read');
  if (markAllRead) {
    markAllRead.addEventListener('click', () => {
      sampleNotifications.forEach(n => n.read = true);
      renderNotifications();
      updateNotificationCount();
      if (window.showToast) window.showToast('All notifications marked as read', 'success');
    });
  }

  // Clear all
  const clearAll = document.getElementById('clear-notifications');
  if (clearAll) {
    clearAll.addEventListener('click', () => {
      if (confirm('Clear all notifications?')) {
        sampleNotifications.length = 0;
        renderNotifications();
        updateNotificationCount();
        if (window.showToast) window.showToast('All notifications cleared', 'info');
      }
    });
  }
}

function renderNotifications() {
  const container = document.getElementById('notifications-list');
  if (!container) return;

  if (sampleNotifications.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: var(--space-12);">
        <h3>No notifications</h3>
        <p>You're all caught up!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = sampleNotifications.map(notif => `
    <div class="notification-item ${notif.read ? '' : 'unread'}" data-notif-id="${notif.id}">
      <div class="notification-icon ${notif.icon}">
        <i class="fa-solid ${getNotificationIcon(notif.type)}"></i>
      </div>
      <div class="notification-content">
        <div class="notification-title">${notif.title}</div>
        <div class="notification-message">${notif.message}</div>
        <div class="notification-time">${notif.time}</div>
      </div>
      <div class="notification-actions-inline">
        ${!notif.read ? `<button class="btn btn-ghost btn-sm btn-icon" data-action="mark-read" aria-label="Mark as read"><i class="fa-solid fa-check"></i></button>` : ''}
        <button class="btn btn-ghost btn-sm btn-icon" data-action="delete" aria-label="Delete"><i class="fa-solid fa-trash"></i></button>
      </div>
    </div>
  `).join('');

  // Action buttons
  container.querySelectorAll('[data-action="mark-read"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = parseInt(btn.closest('.notification-item').dataset.notifId);
      const notif = sampleNotifications.find(n => n.id === id);
      if (notif) { notif.read = true; renderNotifications(); updateNotificationCount(); }
    });
  });

  container.querySelectorAll('[data-action="delete"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = parseInt(btn.closest('.notification-item').dataset.notifId);
      const index = sampleNotifications.findIndex(n => n.id === id);
      if (index > -1) { sampleNotifications.splice(index, 1); renderNotifications(); updateNotificationCount(); }
    });
  });
}

function getNotificationIcon(type) {
  const icons = { order: 'fa-box', message: 'fa-message', review: 'fa-star', system: 'fa-bell' };
  return icons[type] || 'fa-bell';
}

function updateNotificationCount() {
  const unread = sampleNotifications.filter(n => !n.read).length;
  const badge = document.getElementById('notification-count');
  if (badge) {
    badge.textContent = unread;
    badge.style.display = unread > 0 ? 'flex' : 'none';
  }
  const navBadge = document.querySelector('.nav-link[data-tab="notifications"] .nav-badge');
  if (navBadge) navBadge.textContent = unread;
}

// Profile Form
function initProfileForm() {
  const form = document.getElementById('profile-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (window.showToast) window.showToast('Profile updated successfully!', 'success');
  });

  // Photo upload
  const photoInput = document.getElementById('profile-photo-input');
  const photoPreview = document.getElementById('profile-photo-preview');
  if (photoInput && photoPreview) {
    photoInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => { photoPreview.src = e.target.result; };
        reader.readAsDataURL(file);
      }
    });
  }
}

// Password Strength
function initPasswordStrength() {
  const newPassword = document.getElementById('new-password');
  const strengthFill = document.getElementById('strength-fill');
  const strengthText = document.getElementById('strength-text');
  const passwordForm = document.getElementById('password-form');

  if (newPassword) {
    newPassword.addEventListener('input', () => {
      const password = newPassword.value;
      const strength = calculatePasswordStrength(password);
      updateStrengthUI(strengthFill, strengthText, strength);
    });
  }

  if (passwordForm) {
    passwordForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const current = document.getElementById('current-password').value;
      const newPass = document.getElementById('new-password').value;
      const confirm = document.getElementById('confirm-password').value;

      if (newPass !== confirm) {
        if (window.showToast) window.showToast('Passwords do not match', 'error');
        return;
      }

      if (calculatePasswordStrength(newPass) < 3) {
        if (window.showToast) window.showToast('Password is too weak', 'warning');
        return;
      }

      if (window.showToast) window.showToast('Password updated successfully!', 'success');
      passwordForm.reset();
      if (strengthFill) strengthFill.style.width = '0%';
      if (strengthText) strengthText.textContent = 'Password strength';
    });
  }

  // Password toggles
  document.querySelectorAll('.password-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      const icon = btn.querySelector('i');
      if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'fa-regular fa-eye-slash';
      } else {
        input.type = 'password';
        icon.className = 'fa-regular fa-eye';
      }
    });
  });
}

function calculatePasswordStrength(password) {
  let strength = 0;
  if (password.length >= 8) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[a-z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;
  return Math.min(strength, 5);
}

function updateStrengthUI(fill, text, strength) {
  const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
  const classes = ['weak', 'weak', 'fair', 'good', 'strong', 'strong'];

  if (fill) {
    fill.style.width = `${(strength / 5) * 100}%`;
    fill.className = `strength-fill ${classes[strength]}`;
  }
  if (text) text.textContent = labels[strength] || 'Password strength';
}

// Earnings Charts (Seller Mode)
function initEarningsCharts() {
  if (typeof Chart === 'undefined') return;

  // Sales Chart
  const salesCtx = document.getElementById('sales-chart');
  if (salesCtx && !salesCtx.chart) {
    salesCtx.chart = new Chart(salesCtx, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Sales (৳)',
          data: [1200, 1900, 3000, 5000, 2300, 3400, 4100],
          borderColor: '#ff3d81',
          backgroundColor: 'rgba(255, 61, 129, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(139, 61, 255, 0.1)' } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  // Earnings Chart
  const earningsCtx = document.getElementById('earnings-chart');
  if (earningsCtx && !earningsCtx.chart) {
    earningsCtx.chart = new Chart(earningsCtx, {
      type: 'bar',
      data: {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        datasets: [{
          label: 'Earnings (৳)',
          data: [8500, 12000, 9800, 15200],
          backgroundColor: 'linear-gradient(135deg, #ff3d81, #8b3dff)',
          borderRadius: 8,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(139, 61, 255, 0.1)' } },
          x: { grid: { display: false } }
        }
      }
    });
  }
}

// Vanilla Tilt
function initVanillaTilt() {
  if (typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(document.querySelectorAll('[data-tilt]'), {
      max: 15, speed: 400, glare: true, 'max-glare': 0.3, perspective: 1000, scale: 1.02, transition: true, reset: true
    });
  }
}

// Utility Functions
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

// Initialize Seller Dashboard
function initSellerMode() {
  if (currentMode === 'seller') {
    // Add seller-mode class to body for CSS targeting
    document.body.classList.add('seller-mode');
    initSellerDashboard();
  } else {
    document.body.classList.remove('seller-mode');
  }
}

// Call initSellerMode after mode switch
const originalSwitchMode = switchMode;
switchMode = function(mode) {
  originalSwitchMode(mode);
  initSellerMode();
};

// Initial call
initSellerMode();

// Export for potential external use
export { sampleOrders, sampleCartItems, sampleFavorites, sampleConversations, sampleNotifications };