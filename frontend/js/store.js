/**
 * Seller Store Page - JavaScript Module
 * Handles: Store listings, reviews, tabs, categories
 */

import { showToast } from './core-interactions.js';

const storeListings = [
  {
    id: 1,
    title: "Data Structures & Algorithms - Cormen 3rd Edition",
    category: "books-textbooks",
    price: 1800,
    originalPrice: 2500,
    condition: "like_new",
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600",
    rating: 4.8,
    featured: true,
    negotiable: true
  },
  {
    id: 2,
    title: "MacBook Air M1 2020 - 8GB/256GB",
    category: "electronics",
    price: 65000,
    originalPrice: 75000,
    condition: "good",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600",
    rating: 4.9,
    featured: true,
    negotiable: true
  },
  {
    id: 3,
    title: "Ergonomic Study Chair - Mesh Back",
    category: "furniture",
    price: 3500,
    originalPrice: 5500,
    condition: "good",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600",
    rating: 4.6,
    featured: false,
    negotiable: true
  },
  {
    id: 4,
    title: "Premium Stationery Set - Unused Gift Set",
    category: "stationery",
    price: 2200,
    originalPrice: 3000,
    condition: "new",
    image: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=600",
    rating: 5.0,
    featured: true,
    negotiable: false
  },
  {
    id: 5,
    title: "Lab Coat & Safety Goggles Set",
    category: "lab-equipment",
    price: 800,
    originalPrice: 1200,
    condition: "like_new",
    image: "https://images.unsplash.com/photo-1584030373822-4518d60b0b97?w=600",
    rating: 4.8,
    featured: false,
    negotiable: true
  },
  {
    id: 6,
    title: "Academic Writing & Proofreading Service",
    category: "services",
    price: 200,
    originalPrice: null,
    condition: "new",
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f9?w=600",
    rating: 4.9,
    featured: false,
    negotiable: true
  },
  {
    id: 7,
    title: "iPad Air 4th Gen 64GB + Apple Pencil",
    category: "electronics",
    price: 42000,
    originalPrice: 50000,
    condition: "like_new",
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600",
    rating: 4.9,
    featured: true,
    negotiable: true
  },
  {
    id: 8,
    title: "North Face Backpack - Borealis 28L",
    category: "clothing-accessories",
    price: 4500,
    originalPrice: 8500,
    condition: "good",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
    rating: 4.7,
    featured: false,
    negotiable: true
  },
  {
    id: 9,
    title: "Mechanical Keyboard - Keychron K2",
    category: "electronics",
    price: 8500,
    originalPrice: 11000,
    condition: "like_new",
    image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=600",
    rating: 4.8,
    featured: false,
    negotiable: true
  },
  {
    id: 10,
    title: "Calculus Early Transcendentals - Stewart 8th Ed",
    category: "books-textbooks",
    price: 1500,
    originalPrice: 2200,
    condition: "good",
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600",
    rating: 4.6,
    featured: false,
    negotiable: true
  },
  {
    id: 11,
    title: "USB-C Hub 7-in-1 Adapter",
    category: "electronics",
    price: 1200,
    originalPrice: 1800,
    condition: "new",
    image: "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600",
    rating: 4.7,
    featured: false,
    negotiable: true
  },
  {
    id: 12,
    title: "Wireless Mouse - Logitech MX Master 3S",
    category: "electronics",
    price: 6500,
    originalPrice: 9000,
    condition: "like_new",
    image: "https://images.unsplash.com/photo-1615662631190-c8f781a63f71?w=600",
    rating: 4.9,
    featured: false,
    negotiable: true
  }
];

const storeReviews = [
  {
    id: 1,
    reviewer: { name: "Sarah Ahmed", avatar: "https://ui-avatars.com/api/?name=Sarah+Ahmed&background=ff3d81&color=fff" },
    rating: 5,
    title: "Perfect condition MacBook!",
    comment: "Bought the MacBook Air M1 from Ahmed. Condition was exactly as described - 92% battery health, minor scratch only on bottom. Transaction was smooth, met at the library. Highly recommend!",
    date: "2024-11-20",
    verified: true,
    listingTitle: "MacBook Air M1 2020"
  },
  {
    id: 2,
    reviewer: { name: "Tanvir Islam", avatar: "https://ui-avatars.com/api/?name=Tanvir+Islam&background=10b981&color=fff" },
    rating: 5,
    title: "Great textbook for CSE 301",
    comment: "Cormen book is in like-new condition. No highlighting or damage. Saved me ৳700 vs bookstore price. Fast response and easy meetup at CSE dept.",
    date: "2024-11-21",
    verified: true,
    listingTitle: "Data Structures & Algorithms - Cormen 3rd Edition"
  },
  {
    id: 3,
    reviewer: { name: "Nusrat Jahan", avatar: "https://ui-avatars.com/api/?name=Nusrat+Jahan&background=f59e0b&color=fff" },
    rating: 4,
    title: "Good chair, minor scratch",
    comment: "Chair is comfortable and ergonomic as described. There was a small scratch on one armrest that wasn't mentioned, but Ahmed gave a small discount. Still good value overall.",
    date: "2024-11-19",
    verified: true,
    listingTitle: "Ergonomic Study Chair - Mesh Back"
  },
  {
    id: 4,
    reviewer: { name: "Rahul Karim", avatar: "https://ui-avatars.com/api/?name=Rahul+Karim&background=22d3ee&color=fff" },
    rating: 5,
    title: "Excellent stationery set",
    comment: "The Lamy Safari pen writes beautifully and the notebook is premium quality. Was a gift set so everything was sealed. Great for taking notes in lectures.",
    date: "2024-11-18",
    verified: true,
    listingTitle: "Premium Stationery Set"
  },
  {
    id: 5,
    reviewer: { name: "New Buyer", avatar: "https://ui-avatars.com/api/?name=New+Buyer&background=8b3dff&color=fff" },
    rating: 5,
    title: "Fast and professional",
    comment: "Bought the iPad Air. Ahmed responded within 30 minutes, we met at the library the same day. Item was exactly as described with Apple Pencil and screen protector. 5 stars!",
    date: "2024-11-17",
    verified: true,
    listingTitle: "iPad Air 4th Gen 64GB + Apple Pencil"
  }
];

const storeCategories = [
  { name: 'Electronics', count: 5, filter: 'electronics' },
  { name: 'Books & Textbooks', count: 2, filter: 'books-textbooks' },
  { name: 'Furniture', count: 1, filter: 'furniture' },
  { name: 'Stationery', count: 1, filter: 'stationery' },
  { name: 'Lab Equipment', count: 1, filter: 'lab-equipment' },
  { name: 'Clothing & Accessories', count: 1, filter: 'clothing-accessories' },
  { name: 'Services', count: 1, filter: 'services' }
];

let currentStoreTab = 'listings';
let currentFilter = 'all';
let currentSort = 'newest';

document.addEventListener('DOMContentLoaded', () => {
  renderStoreListings();
  renderStoreCategories();
  renderStoreReviews();
  initStoreTabs();
  initStoreFilters();
  initStoreSort();
  initVanillaTilt();
});

function initStoreTabs() {
  const tabs = document.querySelectorAll('.store-nav-tab');
  const panels = document.querySelectorAll('.store-tab-panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetTab = tab.dataset.tab;

      // Update tabs
      tabs.forEach(t => {
        t.classList.toggle('active', t.dataset.tab === targetTab);
        t.setAttribute('aria-selected', t.dataset.tab === targetTab);
      });

      // Update panels
      panels.forEach(p => {
        p.classList.toggle('active', p.id === `${targetTab}-tab`);
      });

      currentStoreTab = targetTab;
    });
  });
}

function initStoreFilters() {
  const filterBtns = document.querySelectorAll('.store-filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filter === currentFilter));
      renderStoreListings();
    });
  });
}

function initStoreSort() {
  const sortSelect = document.getElementById('store-sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      currentSort = sortSelect.value;
      renderStoreListings();
    });
  }
}

function renderStoreListings() {
  const grid = document.getElementById('store-listings-grid');
  if (!grid) return;

  let filtered = [...storeListings];

  // Apply filter
  if (currentFilter !== 'all') {
    filtered = filtered.filter(l => l.category === currentFilter);
  }

  // Apply sort
  switch (currentSort) {
    case 'price-low':
      filtered.sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      filtered.sort((a, b) => b.price - a.price);
      break;
    case 'popular':
      filtered.sort((a, b) => b.rating - a.rating);
      break;
    case 'newest':
    default:
      // Keep original order (newest first)
      break;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1; padding: var(--space-12);">
        <h3>No listings found</h3>
        <p>No listings match the selected filter.</p>
        <button class="btn btn-primary" onclick="clearStoreFilter()">Clear Filter</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map((listing, index) => `
    <article class="listing-card glass-card" role="listitem" data-tilt style="animation-delay: ${index * 50}ms">
      <div class="card-image-wrapper">
        <img src="${listing.image}" alt="${listing.title}" class="card-image" loading="lazy">
        <div class="card-badges">
          <div class="card-badge-left">
            ${listing.featured ? '<span class="badge badge-featured"><i class="fa-solid fa-star"></i> Featured</span>' : ''}
            <span class="badge badge-condition-${listing.condition}">${formatCondition(listing.condition)}</span>
          </div>
          <div class="card-badge-right">
            <span class="badge badge-rating"><i class="fa-solid fa-star"></i> ${listing.rating}</span>
            <button class="favorite-btn" aria-label="Add to favorites"><i class="fa-regular fa-heart"></i></button>
          </div>
        </div>
      </div>
      <div class="card-body">
        <div class="card-meta">
          <span class="badge badge-primary">${formatCategory(listing.category)}</span>
        </div>
        <h3 class="card-title">${listing.title}</h3>
        <div class="card-bottom">
          <div class="card-price">
            <span class="price-current">৳${listing.price.toLocaleString()}</span>
            ${listing.originalPrice ? `<span class="price-original">৳${listing.originalPrice.toLocaleString()}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="card-footer">
        <span class="small" style="color: var(--color-text-muted);"><i class="fa-regular fa-clock"></i> Posted recently</span>
        <a href="../pages/details.html?id=${listing.id}" class="btn btn-primary btn-sm">View Details</a>
      </div>
    </article>
  `).join('');

  // Initialize vanilla-tilt
  if (typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(grid.querySelectorAll('[data-tilt]'), {
      max: 15, speed: 400, glare: true, 'max-glare': 0.3, perspective: 1000, scale: 1.02
    });
  }

  // Favorite buttons
  grid.querySelectorAll('.favorite-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.classList.toggle('active');
      const icon = btn.querySelector('i');
      icon.className = btn.classList.contains('active') ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
      if (window.showToast) {
        window.showToast(btn.classList.contains('active') ? 'Added to favorites' : 'Removed from favorites', 'success');
      }
    });
  });
}

function renderStoreCategories() {
  const container = document.getElementById('store-categories-list');
  if (!container) return;

  container.innerHTML = storeCategories.map(cat => `
    <li>
      <a href="#" class="category-link" data-filter="${cat.filter}">
        <span class="category-name">${cat.name}</span>
        <span class="category-count">${cat.count}</span>
      </a>
    </li>
  `).join('');

  // Add click listeners
  container.querySelectorAll('.category-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const filter = link.dataset.filter;
      currentFilter = filter;
      document.querySelectorAll('.store-filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
      });
      renderStoreListings();
      // Scroll to listings
      document.getElementById('listings-tab')?.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function renderStoreReviews() {
  const container = document.getElementById('store-reviews-list');
  if (!container) return;

  container.innerHTML = storeReviews.map((review, index) => `
    <article class="review-card" style="animation-delay: ${index * 100}ms">
      <div class="review-header">
        <div class="reviewer-info">
          <img src="${review.reviewer.avatar}" alt="${review.reviewer.name}" class="reviewer-avatar">
          <div>
            <div class="reviewer-name">${review.reviewer.name}</div>
            <div class="review-meta">
              <span class="badge badge-primary">${review.listingTitle}</span>
              <span class="review-rating">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</span>
              <span class="review-date">${formatDate(review.date)}</span>
              ${review.verified ? '<span class="badge badge-primary" style="font-size: var(--text-xs);"><i class="fa-solid fa-shield-check"></i> Verified Purchase</span>' : ''}
            </div>
          </div>
        </div>
      </div>
      <h4 class="review-title">${review.title}</h4>
      <p class="review-text">${escapeHtml(review.comment)}</p>
    </article>
  `).join('');
}

function initVanillaTilt() {
  if (typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(document.querySelectorAll('[data-tilt]'), {
      max: 15, speed: 400, glare: true, 'max-glare': 0.3, perspective: 1000, scale: 1.02, transition: true, reset: true
    });
  }
}

// Utility Functions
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

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Make functions globally accessible
window.clearStoreFilter = () => {
  currentFilter = 'all';
  document.querySelectorAll('.store-filter-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.filter === 'all'));
  renderStoreListings();
};