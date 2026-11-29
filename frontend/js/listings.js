/**
 * Listings Page - JavaScript Module
 * Handles: Filtering, sorting, view toggle, pagination, dual-handle price slider
 */

import { showToast } from './core-interactions.js';

// Sample listing data (in production, this would come from API)
const sampleListings = [
  {
    id: 1,
    title: "MacBook Air M1 2020 - 8GB/256GB",
    category: "electronics",
    department: "Computer Science",
    price: 65000,
    originalPrice: 75000,
    condition: "good",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600",
    featured: true,
    rating: 4.9,
    seller: { name: "Ahmed Hassan", avatar: "https://ui-avatars.com/api/?name=Ahmed+Hassan&background=8b3dff&color=fff" },
    posted: "2 hours ago",
    negotiable: true,
    features: ["delivery", "warranty", "original_box"]
  },
  {
    id: 2,
    title: "Data Structures & Algorithms - Cormen 3rd Edition",
    category: "books-textbooks",
    department: "Computer Science",
    price: 1800,
    originalPrice: 2500,
    condition: "like_new",
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600",
    featured: true,
    rating: 4.8,
    seller: { name: "Ahmed Hassan", avatar: "https://ui-avatars.com/api/?name=Ahmed+Hassan&background=8b3dff&color=fff" },
    posted: "5 hours ago",
    negotiable: true,
    features: ["original_box"]
  },
  {
    id: 3,
    title: "CSE 301 Complete Lecture Notes + Past Papers",
    category: "notes-study-materials",
    department: "Computer Science",
    price: 500,
    originalPrice: 800,
    condition: "like_new",
    image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600",
    featured: false,
    rating: 4.7,
    seller: { name: "Sarah Ahmed", avatar: "https://ui-avatars.com/api/?name=Sarah+Ahmed&background=ff3d81&color=fff" },
    posted: "1 day ago",
    negotiable: false,
    features: ["accessories"]
  },
  {
    id: 4,
    title: "Ergonomic Study Chair - Mesh Back",
    category: "furniture",
    department: "Electrical Engineering",
    price: 3500,
    originalPrice: 5500,
    condition: "good",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600",
    featured: true,
    rating: 4.6,
    seller: { name: "Rahul Karim", avatar: "https://ui-avatars.com/api/?name=Rahul+Karim&background=22d3ee&color=fff" },
    posted: "6 hours ago",
    negotiable: true,
    features: ["delivery"]
  },
  {
    id: 5,
    title: "Engineering Mathematics - Kreyszig 10th Edition",
    category: "books-textbooks",
    department: "Electrical Engineering",
    price: 1200,
    originalPrice: 1800,
    condition: "good",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600",
    featured: false,
    rating: 4.5,
    seller: { name: "Sarah Ahmed", avatar: "https://ui-avatars.com/api/?name=Sarah+Ahmed&background=ff3d81&color=fff" },
    posted: "3 days ago",
    negotiable: true,
    features: []
  },
  {
    id: 6,
    title: "Premium Stationery Set - Unused Gift Set",
    category: "stationery",
    department: "Business Administration",
    price: 2200,
    originalPrice: 3000,
    condition: "new",
    image: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=600",
    featured: true,
    rating: 5.0,
    seller: { name: "Rahul Karim", avatar: "https://ui-avatars.com/api/?name=Rahul+Karim&background=22d3ee&color=fff" },
    posted: "3 hours ago",
    negotiable: false,
    features: ["original_box", "accessories"]
  },
  {
    id: 7,
    title: "Lab Coat & Safety Goggles Set",
    category: "lab-equipment",
    department: "Pharmacy",
    price: 800,
    originalPrice: 1200,
    condition: "like_new",
    image: "https://images.unsplash.com/photo-1584030373822-4518d60b0b97?w=600",
    featured: false,
    rating: 4.8,
    seller: { name: "Nusrat Jahan", avatar: "https://ui-avatars.com/api/?name=Nusrat+Jahan&background=f59e0b&color=fff" },
    posted: "1 day ago",
    negotiable: true,
    features: []
  },
  {
    id: 8,
    title: "Academic Writing & Proofreading Service",
    category: "services",
    department: "Pharmacy",
    price: 200,
    originalPrice: null,
    condition: "new",
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f9?w=600",
    featured: false,
    rating: 4.9,
    seller: { name: "Nusrat Jahan", avatar: "https://ui-avatars.com/api/?name=Nusrat+Jahan&background=f59e0b&color=fff" },
    posted: "4 hours ago",
    negotiable: true,
    features: ["delivery"]
  },
  {
    id: 9,
    title: "iPad Air 4th Gen 64GB + Apple Pencil",
    category: "electronics",
    department: "Civil Engineering",
    price: 42000,
    originalPrice: 50000,
    condition: "like_new",
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600",
    featured: true,
    rating: 4.9,
    seller: { name: "Tanvir Islam", avatar: "https://ui-avatars.com/api/?name=Tanvir+Islam&background=10b981&color=fff" },
    posted: "1 day ago",
    negotiable: true,
    features: ["warranty", "original_box", "accessories"]
  },
  {
    id: 10,
    title: "North Face Backpack - Borealis 28L",
    category: "clothing-accessories",
    department: "Civil Engineering",
    price: 4500,
    originalPrice: 8500,
    condition: "good",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
    featured: false,
    rating: 4.7,
    seller: { name: "Tanvir Islam", avatar: "https://ui-avatars.com/api/?name=Tanvir+Islam&background=10b981&color=fff" },
    posted: "4 hours ago",
    negotiable: true,
    features: ["accessories"]
  },
  {
    id: 11,
    title: "Mechanical Keyboard - Keychron K2",
    category: "electronics",
    department: "Computer Science",
    price: 8500,
    originalPrice: 11000,
    condition: "like_new",
    image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=600",
    featured: false,
    rating: 4.8,
    seller: { name: "Ahmed Hassan", avatar: "https://ui-avatars.com/api/?name=Ahmed+Hassan&background=8b3dff&color=fff" },
    posted: "2 days ago",
    negotiable: true,
    features: ["original_box", "accessories"]
  },
  {
    id: 12,
    title: "Calculus Early Transcendentals - Stewart 8th Ed",
    category: "books-textbooks",
    department: "Mechanical Engineering",
    price: 1500,
    originalPrice: 2200,
    condition: "good",
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600",
    featured: false,
    rating: 4.6,
    seller: { name: "New Seller", avatar: "https://ui-avatars.com/api/?name=New+Seller&background=8b3dff&color=fff" },
    posted: "1 week ago",
    negotiable: true,
    features: []
  }
];

// State
let currentListings = [...sampleListings];
let filteredListings = [...sampleListings];
let currentPage = 1;
const itemsPerPage = 12;
let currentView = 'grid';
let currentSort = 'newest';

// DOM Elements
const listingsGrid = document.getElementById('listings-grid');
const resultsCount = document.getElementById('results-count');
const emptyState = document.getElementById('empty-state');
const skeletonGrid = document.getElementById('skeleton-grid');
const pagination = document.getElementById('pagination');
const paginationPages = document.getElementById('pagination-pages');
const viewBtns = document.querySelectorAll('.view-btn');
const sortSelect = document.getElementById('sort-select');
const filterSidebar = document.getElementById('filters-sidebar');
const filterToggleMobile = document.getElementById('filter-toggle-mobile');
const filterOverlay = document.createElement('div');
const clearFiltersBtn = document.getElementById('clear-filters');
const applyFiltersMobileBtn = document.getElementById('apply-filters-mobile');
const clearAllFiltersBtn = document.getElementById('clear-all-filters-btn');
const filterBadge = document.getElementById('filter-badge');

// Price slider elements
const priceMinInput = document.getElementById('price-min');
const priceMaxInput = document.getElementById('price-max');
const priceSliderMin = document.getElementById('price-slider-min');
const priceSliderMax = document.getElementById('price-slider-max');
const sliderTrack = document.getElementById('slider-track');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // Create filter overlay
  filterOverlay.className = 'filter-overlay';
  document.body.appendChild(filterOverlay);

  // Parse URL params for initial filters
  parseURLFilters();

  // Initialize components
  initPriceSlider();
  initViewToggle();
  initSorting();
  initFilters();
  initMobileFilters();
  initPagination();
  renderListings();
  updateResultsCount();
  updateFilterBadge();
});

// Parse URL parameters for initial filters
function parseURLFilters() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('category')) {
    const checkbox = document.querySelector(`input[name="category"][value="${params.get('category')}"]`);
    if (checkbox) checkbox.checked = true;
  }
  if (params.get('department')) {
    const checkbox = document.querySelector(`input[name="department"][value="${params.get('department')}"]`);
    if (checkbox) checkbox.checked = true;
  }
  if (params.get('q')) {
    document.getElementById('filter-keyword').value = params.get('q');
  }
}

// Price Slider
function initPriceSlider() {
  const updateTrack = () => {
    const min = parseInt(priceSliderMin.value);
    const max = parseInt(priceSliderMax.value);
    const minPercent = (min / 100000) * 100;
    const maxPercent = (max / 100000) * 100;
    sliderTrack.style.setProperty('--min', minPercent + '%');
    sliderTrack.style.setProperty('--max', maxPercent + '%');
    sliderTrack.style.background = `linear-gradient(to right, var(--color-bg-tertiary) ${minPercent}%, var(--color-primary-gradient) ${minPercent}%, var(--color-primary-gradient) ${maxPercent}%, var(--color-bg-tertiary) ${maxPercent}%)`;
  };

  const syncInputs = (fromSlider = false) => {
    if (fromSlider) {
      priceMinInput.value = priceSliderMin.value;
      priceMaxInput.value = priceSliderMax.value;
    } else {
      priceSliderMin.value = priceMinInput.value || 0;
      priceSliderMax.value = priceMaxInput.value || 100000;
    }
    // Ensure min <= max
    if (parseInt(priceSliderMin.value) > parseInt(priceSliderMax.value)) {
      priceSliderMin.value = priceSliderMax.value;
      priceMinInput.value = priceMaxInput.value;
    }
    updateTrack();
    applyFilters();
  };

  priceSliderMin.addEventListener('input', () => syncInputs(true));
  priceSliderMax.addEventListener('input', () => syncInputs(true));
  priceMinInput.addEventListener('change', () => syncInputs(false));
  priceMaxInput.addEventListener('change', () => syncInputs(false));

  updateTrack();
}

// View Toggle
function initViewToggle() {
  viewBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      if (view === currentView) return;

      currentView = view;
      listingsGrid.dataset.view = view;

      viewBtns.forEach(b => {
        b.classList.toggle('active', b.dataset.view === view);
        b.setAttribute('aria-pressed', b.dataset.view === view);
      });

      // Re-render with animation
      renderListings(true);
    });
  });
}

// Sorting
function initSorting() {
  sortSelect.addEventListener('change', () => {
    currentSort = sortSelect.value;
    applySorting();
    renderListings(true);
  });
}

function applySorting() {
  switch (currentSort) {
    case 'newest':
      filteredListings.sort((a, b) => b.id - a.id);
      break;
    case 'oldest':
      filteredListings.sort((a, b) => a.id - b.id);
      break;
    case 'price-low':
      filteredListings.sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      filteredListings.sort((a, b) => b.price - a.price);
      break;
    case 'popular':
      filteredListings.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      break;
    case 'rating':
      filteredListings.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      break;
  }
}

// Filters
function initFilters() {
  // Keyword search with debounce
  const keywordInput = document.getElementById('filter-keyword');
  let keywordTimeout;
  keywordInput.addEventListener('input', () => {
    clearTimeout(keywordTimeout);
    keywordTimeout = setTimeout(() => {
      applyFilters();
    }, 300);
  });

  // Checkbox filters
  document.querySelectorAll('.filter-option input[type="checkbox"]').forEach(checkbox => {
    checkbox.addEventListener('change', () => {
      applyFilters();
      updateFilterBadge();
    });
  });

  // Clear filters
  clearFiltersBtn.addEventListener('click', () => {
    clearAllFilters();
  });

  clearAllFiltersBtn.addEventListener('click', () => {
    clearAllFilters();
  });
}

function applyFilters() {
  showSkeleton();

  // Simulate API delay
  setTimeout(() => {
    const keyword = document.getElementById('filter-keyword').value.toLowerCase().trim();
    const categories = Array.from(document.querySelectorAll('input[name="category"]:checked')).map(cb => cb.value);
    const departments = Array.from(document.querySelectorAll('input[name="department"]:checked')).map(cb => cb.value);
    const conditions = Array.from(document.querySelectorAll('input[name="condition"]:checked')).map(cb => cb.value);
    const availability = Array.from(document.querySelectorAll('input[name="availability"]:checked')).map(cb => cb.value);
    const features = Array.from(document.querySelectorAll('input[name="features"]:checked')).map(cb => cb.value);
    const priceMin = parseInt(priceMinInput.value) || 0;
    const priceMax = parseInt(priceMaxInput.value) || 100000;

    filteredListings = sampleListings.filter(listing => {
      // Keyword
      if (keyword && !listing.title.toLowerCase().includes(keyword) &&
          !listing.category.toLowerCase().includes(keyword) &&
          !listing.department.toLowerCase().includes(keyword)) {
        return false;
      }

      // Category
      if (categories.length && !categories.includes(listing.category)) {
        return false;
      }

      // Department
      if (departments.length && !departments.includes(listing.department)) {
        return false;
      }

      // Condition
      if (conditions.length && !conditions.includes(listing.condition)) {
        return false;
      }

      // Availability
      if (availability.includes('featured') && !listing.featured) {
        return false;
      }
      if (availability.includes('negotiable') && !listing.negotiable) {
        return false;
      }

      // Features
      if (features.length && !features.every(f => listing.features.includes(f))) {
        return false;
      }

      // Price range
      if (listing.price < priceMin || listing.price > priceMax) {
        return false;
      }

      return true;
    });

    // Apply sorting
    applySorting();

    // Reset to first page
    currentPage = 1;

    renderListings();
    updateResultsCount();
    updatePagination();
  }, 300);
}

function clearAllFilters() {
  document.getElementById('filter-keyword').value = '';
  document.querySelectorAll('.filter-option input[type="checkbox"]').forEach(cb => {
    cb.checked = false;
  });
  // Keep "Available Now" checked
  document.querySelector('input[name="availability"][value="available"]').checked = true;

  priceMinInput.value = '';
  priceMaxInput.value = '';
  priceSliderMin.value = 0;
  priceSliderMax.value = 100000;

  initPriceSlider(); // Update track
  applyFilters();
  updateFilterBadge();
}

function updateFilterBadge() {
  const activeFilters = document.querySelectorAll('.filter-option input[type="checkbox"]:checked').length;
  const keyword = document.getElementById('filter-keyword').value.trim();
  const priceMin = priceMinInput.value;
  const priceMax = priceMaxInput.value;

  let count = activeFilters;
  if (keyword) count++;
  if (priceMin || priceMax) count++;

  if (filterBadge) {
    filterBadge.textContent = count;
    filterBadge.style.display = count > 0 ? 'flex' : 'none';
  }
}

// Mobile Filters
function initMobileFilters() {
  filterToggleMobile.addEventListener('click', () => {
    const isOpen = filterSidebar.classList.toggle('open');
    filterToggleMobile.setAttribute('aria-expanded', isOpen);
    filterToggleMobile.querySelector('i').className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-filter';
    filterOverlay.classList.toggle('active', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  filterOverlay.addEventListener('click', () => {
    filterSidebar.classList.remove('open');
    filterToggleMobile.setAttribute('aria-expanded', 'false');
    filterToggleMobile.querySelector('i').className = 'fa-solid fa-filter';
    filterOverlay.classList.remove('active');
    document.body.style.overflow = '';
  });

  applyFiltersMobileBtn.addEventListener('click', () => {
    filterSidebar.classList.remove('open');
    filterToggleMobile.setAttribute('aria-expanded', 'false');
    filterToggleMobile.querySelector('i').className = 'fa-solid fa-filter';
    filterOverlay.classList.remove('active');
    document.body.style.overflow = '';
  });
}

// Render Listings
function renderListings(animate = false) {
  if (filteredListings.length === 0) {
    listingsGrid.innerHTML = '';
    listingsGrid.style.display = 'none';
    emptyState.classList.remove('hidden');
    pagination.style.display = 'none';
    return;
  }

  listingsGrid.style.display = 'grid';
  emptyState.classList.add('hidden');
  pagination.style.display = 'flex';

  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const pageListings = filteredListings.slice(start, end);

  listingsGrid.innerHTML = pageListings.map((listing, index) => createListingCard(listing, index)).join('');

  // Initialize vanilla-tilt for new cards
  if (typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(document.querySelectorAll('[data-tilt]'), {
      max: 15,
      speed: 400,
      glare: true,
      'max-glare': 0.3,
      perspective: 1000,
      scale: 1.02,
      transition: true,
      reset: true
    });
  }

  // Add favorite button listeners
  document.querySelectorAll('.favorite-btn').forEach(btn => {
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

  // Animate cards on render
  if (animate && typeof gsap !== 'undefined') {
    gsap.fromTo('.listing-card',
      { opacity: 0, y: 30, scale: 0.95 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.5,
        stagger: 0.05,
        ease: 'power3.out'
      }
    );
  }
}

function createListingCard(listing, index) {
  const conditionLabels = {
    new: 'New',
    like_new: 'Like New',
    good: 'Good',
    fair: 'Fair',
    poor: 'Poor'
  };

  const conditionClass = `badge-condition-${listing.condition}`;

  return `
    <article class="listing-card glass-card" role="listitem" data-tilt style="animation-delay: ${index * 50}ms">
      <div class="card-image-wrapper">
        <img src="${listing.image}" alt="${listing.title}" class="card-image" loading="lazy">
        <div class="card-badges">
          <div class="card-badge-left">
            ${listing.featured ? '<span class="badge badge-featured"><i class="fa-solid fa-star"></i> Featured</span>' : ''}
            <span class="badge ${conditionClass}">${conditionLabels[listing.condition]}</span>
          </div>
          <div class="card-badge-right">
            <span class="badge badge-rating"><i class="fa-solid fa-star"></i> ${listing.rating}</span>
            <button class="favorite-btn" aria-label="${listing.featured ? 'Remove from' : 'Add to'} favorites" title="${listing.featured ? 'Remove from favorites' : 'Add to favorites'}">
              <i class="fa-${listing.featured ? 'solid' : 'regular'} fa-heart"></i>
            </button>
          </div>
        </div>
      </div>
      <div class="card-body">
        <div class="card-meta">
          <span class="badge badge-primary">${formatCategory(listing.category)}</span>
          <span class="small" style="color: var(--color-text-muted);">${listing.department}</span>
        </div>
        <h3 class="card-title">${listing.title}</h3>
        <p class="card-description">${getDescription(listing)}</p>
        <div class="card-bottom">
          <div class="card-price">
            <span class="price-current">৳${listing.price.toLocaleString()}</span>
            ${listing.originalPrice ? `<span class="price-original">৳${listing.originalPrice.toLocaleString()}</span>` : ''}
          </div>
          <div class="card-seller">
            <img src="${listing.seller.avatar}" alt="" class="avatar">
            <span>${listing.seller.name}</span>
          </div>
        </div>
      </div>
      <div class="card-footer">
        <div class="card-footer-left">
          <span class="small" style="color: var(--color-text-muted);"><i class="fa-regular fa-clock"></i> ${listing.posted}</span>
          ${listing.negotiable ? '<span class="badge badge-primary" style="font-size: var(--text-xs); padding: 2px 8px;"><i class="fa-solid fa-handshake"></i> Negotiable</span>' : ''}
        </div>
        <div class="card-footer-right">
          <a href="details.html?id=${listing.id}" class="btn btn-primary btn-sm">View Details</a>
        </div>
      </div>
    </article>
  `;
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

function getDescription(listing) {
  const descriptions = {
    1: "Space Gray, 92% battery health. Comes with original charger & box. Minor scratch on bottom.",
    2: "Excellent condition, barely used. Perfect for CSE 201/301 courses. No highlighting inside.",
    3: "Complete handwritten notes for Database Systems. Includes 5 years past papers with solutions.",
    4: "Black mesh ergonomic chair with lumbar support. Height adjustable, 360° swivel.",
    5: "Advanced Engineering Mathematics by Erwin Kreyszig. Required for EEE 201, 203.",
    6: "Leuchtturm1917 notebook (A5), Lamy Safari fountain pen, Mildliners (15 colors). Never opened.",
    7: "White cotton lab coat (Size M) + ANSI Z87.1 safety goggles. Barely used, washed once.",
    8: "Thesis/dissertation proofreading, essay editing, citation formatting (APA/IEEE). 3 yrs exp.",
    9: "Rose Gold, 95% battery health. Includes Apple Pencil 2 & Paperlike screen protector.",
    10: "Grey/Black, 28L capacity. Laptop sleeve fits 15\". Water resistant. Used 1 semester.",
    11: "Hot-swappable, RGB backlight, Gateron switches. Includes keycap puller & extra switches.",
    12: "Calculus: Early Transcendentals by James Stewart. Required for ME 101, 102. Good condition."
  };
  return descriptions[listing.id] || "Quality item from a verified campus seller. Check details for more info.";
}

// Pagination
function initPagination() {
  // Event delegation for pagination buttons
  pagination.addEventListener('click', (e) => {
    const btn = e.target.closest('.pagination-btn, .pagination-page');
    if (!btn) return;

    if (btn.classList.contains('pagination-page')) {
      const page = parseInt(btn.dataset.page);
      if (page && page !== currentPage) {
        goToPage(page);
      }
    } else if (btn.classList.contains('pagination-btn')) {
      if (btn.querySelector('.fa-angle-double-left')) {
        goToPage(1);
      } else if (btn.querySelector('.fa-chevron-left')) {
        goToPage(currentPage - 1);
      } else if (btn.querySelector('.fa-chevron-right')) {
        goToPage(currentPage + 1);
      } else if (btn.querySelector('.fa-angle-double-right')) {
        goToPage(getTotalPages());
      }
    }
  });
}

function updatePagination() {
  const totalPages = getTotalPages();
  if (totalPages <= 1) {
    pagination.style.display = 'none';
    return;
  }

  pagination.style.display = 'flex';
  paginationPages.innerHTML = '';

  const maxVisiblePages = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  // First page
  if (startPage > 1) {
    addPageButton(1);
    if (startPage > 2) {
      addEllipsis();
    }
  }

  // Page numbers
  for (let i = startPage; i <= endPage; i++) {
    addPageButton(i);
  }

  // Last page
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      addEllipsis();
    }
    addPageButton(totalPages);
  }

  // Update prev/next buttons
  const prevBtn = pagination.querySelector('.fa-chevron-left').closest('button');
  const nextBtn = pagination.querySelector('.fa-chevron-right').closest('button');
  const firstBtn = pagination.querySelector('.fa-angle-double-left').closest('button');
  const lastBtn = pagination.querySelector('.fa-angle-double-right').closest('button');

  prevBtn.disabled = currentPage === 1;
  firstBtn.disabled = currentPage === 1;
  nextBtn.disabled = currentPage === totalPages;
  lastBtn.disabled = currentPage === totalPages;
}

function addPageButton(page) {
  const btn = document.createElement('button');
  btn.className = `pagination-page ${page === currentPage ? 'active' : ''}`;
  btn.dataset.page = page;
  btn.textContent = page;
  btn.setAttribute('aria-label', `Page ${page}`);
  btn.setAttribute('aria-current', page === currentPage ? 'page' : 'false');
  paginationPages.appendChild(btn);
}

function addEllipsis() {
  const span = document.createElement('span');
  span.className = 'pagination-ellipsis';
  span.textContent = '...';
  paginationPages.appendChild(span);
}

function goToPage(page) {
  const totalPages = getTotalPages();
  if (page < 1 || page > totalPages) return;

  currentPage = page;
  renderListings(true);
  updatePagination();

  // Scroll to top of listings
  listingsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function getTotalPages() {
  return Math.ceil(filteredListings.length / itemsPerPage);
}

// Results Count
function updateResultsCount() {
  const total = filteredListings.length;
  const start = (currentPage - 1) * itemsPerPage + 1;
  const end = Math.min(currentPage * itemsPerPage, total);

  if (resultsCount) {
    resultsCount.innerHTML = total > 0
      ? `Showing <strong>${start}</strong>–<strong>${end}</strong> of <strong>${total}</strong> results`
      : `No results found`;
  }
}

// Skeleton Loader
function showSkeleton() {
  listingsGrid.style.display = 'none';
  skeletonGrid.classList.remove('hidden');
  emptyState.classList.add('hidden');

  setTimeout(() => {
    skeletonGrid.classList.add('hidden');
  }, 600);
}

// Export for potential external use
export { sampleListings, filteredListings, currentListings };