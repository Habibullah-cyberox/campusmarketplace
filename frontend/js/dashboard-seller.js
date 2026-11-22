/**
 * Seller Dashboard - JavaScript Module
 * Handles: My Listings, Add/Edit Listing, Orders Received, Earnings Analytics, Reviews
 * This extends the main dashboard.js for seller mode
 */

// Sample Seller Data
const sellerListings = [
  {
    id: 1,
    title: "Data Structures & Algorithms - Cormen 3rd Edition",
    category: "books-textbooks",
    price: 1800,
    originalPrice: 2500,
    condition: "like_new",
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400",
    status: "published",
    featured: true,
    views: 247,
    favorites: 12,
    chats: 3,
    postedDate: "2024-11-15",
    expiryDate: "2024-12-15",
    department: "Computer Science",
    negotiable: true
  },
  {
    id: 2,
    title: "MacBook Air M1 2020 - 8GB/256GB",
    category: "electronics",
    price: 65000,
    originalPrice: 75000,
    condition: "good",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400",
    status: "published",
    featured: true,
    views: 189,
    favorites: 8,
    chats: 5,
    postedDate: "2024-11-20",
    expiryDate: "2024-12-20",
    department: "Computer Science",
    negotiable: true
  },
  {
    id: 3,
    title: "Ergonomic Study Chair - Mesh Back",
    category: "furniture",
    price: 3500,
    originalPrice: 5500,
    condition: "good",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400",
    status: "published",
    featured: false,
    views: 89,
    favorites: 3,
    chats: 1,
    postedDate: "2024-11-18",
    expiryDate: "2024-12-18",
    department: "Electrical Engineering",
    negotiable: true
  },
  {
    id: 4,
    title: "Premium Stationery Set - Unused Gift Set",
    category: "stationery",
    price: 2200,
    originalPrice: 3000,
    condition: "new",
    image: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400",
    status: "pending",
    featured: false,
    views: 12,
    favorites: 0,
    chats: 0,
    postedDate: "2024-11-22",
    expiryDate: "2024-12-22",
    department: "Business Administration",
    negotiable: false
  },
  {
    id: 5,
    title: "Old Calculus Textbook",
    category: "books-textbooks",
    price: 500,
    originalPrice: 800,
    condition: "fair",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
    status: "sold",
    featured: false,
    views: 45,
    favorites: 1,
    chats: 2,
    postedDate: "2024-10-15",
    expiryDate: "2024-11-15",
    department: "Mechanical Engineering",
    negotiable: true,
    soldDate: "2024-11-10",
    soldPrice: 450
  },
  {
    id: 6,
    title: "Broken Keyboard",
    category: "electronics",
    price: 1000,
    originalPrice: 1500,
    condition: "poor",
    image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=400",
    status: "rejected",
    featured: false,
    views: 5,
    favorites: 0,
    chats: 0,
    postedDate: "2024-11-10",
    expiryDate: "2024-12-10",
    department: "Computer Science",
    negotiable: false,
    rejectionReason: "Item condition does not match description. Please provide accurate condition."
  },
  {
    id: 7,
    title: "iPad Air 4th Gen 64GB + Apple Pencil",
    category: "electronics",
    price: 42000,
    originalPrice: 50000,
    condition: "like_new",
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400",
    status: "published",
    featured: true,
    views: 312,
    favorites: 15,
    chats: 7,
    postedDate: "2024-11-10",
    expiryDate: "2024-12-10",
    department: "Civil Engineering",
    negotiable: true
  },
  {
    id: 8,
    title: "North Face Backpack - Borealis 28L",
    category: "clothing-accessories",
    price: 4500,
    originalPrice: 8500,
    condition: "good",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400",
    status: "expired",
    featured: false,
    views: 67,
    favorites: 2,
    chats: 1,
    postedDate: "2024-10-01",
    expiryDate: "2024-11-01",
    department: "Civil Engineering",
    negotiable: true
  }
];

const sellerOrders = [
  {
    id: 1,
    orderNumber: "ORD-20241122-002",
    date: "2024-11-22",
    status: "confirmed",
    buyer: { name: "Sarah Ahmed", avatar: "https://ui-avatars.com/api/?name=Sarah+Ahmed&background=ff3d81&color=fff", id: 5 },
    items: [{ id: 1, title: "Data Structures & Algorithms - Cormen 3rd Edition", price: 1800, quantity: 1, image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=100" }],
    total: 1970,
    paymentMethod: "bkash",
    deliveryLocation: "CSE Department Lobby"
  },
  {
    id: 2,
    orderNumber: "ORD-20241122-005",
    date: "2024-11-22",
    status: "pending",
    buyer: { name: "Rahul Karim", avatar: "https://ui-avatars.com/api/?name=Rahul+Karim&background=22d3ee&color=fff", id: 6 },
    items: [{ id: 7, title: "iPad Air 4th Gen 64GB + Apple Pencil", price: 42000, quantity: 1, image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=100" }],
    total: 44200,
    paymentMethod: "nagad",
    deliveryLocation: "Campus Library"
  },
  {
    id: 3,
    orderNumber: "ORD-20241121-003",
    date: "2024-11-21",
    status: "processing",
    buyer: { name: "Tanvir Islam", avatar: "https://ui-avatars.com/api/?name=Tanvir+Islam&background=10b981&color=fff", id: 8 },
    items: [{ id: 2, title: "MacBook Air M1 2020 - 8GB/256GB", price: 65000, quantity: 1, image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=100" }],
    total: 68200,
    paymentMethod: "cod",
    deliveryLocation: "Main Gate"
  },
  {
    id: 4,
    orderNumber: "ORD-20241120-001",
    date: "2024-11-20",
    status: "delivered",
    buyer: { name: "Nusrat Jahan", avatar: "https://ui-avatars.com/api/?name=Nusrat+Jahan&background=f59e0b&color=fff", id: 7 },
    items: [{ id: 3, title: "Ergonomic Study Chair - Mesh Back", price: 3500, quantity: 1, image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=100" }],
    total: 3660,
    paymentMethod: "cod",
    deliveryLocation: "EEE Department"
  },
  {
    id: 5,
    orderNumber: "ORD-20241119-002",
    date: "2024-11-19",
    status: "cancelled",
    buyer: { name: "New Buyer", avatar: "https://ui-avatars.com/api/?name=New+Buyer&background=8b3dff&color=fff", id: 9 },
    items: [{ id: 4, title: "Premium Stationery Set - Unused Gift Set", price: 2200, quantity: 1, image: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=100" }],
    total: 2350,
    paymentMethod: "bkash",
    deliveryLocation: "CSE Department"
  }
];

const sellerReviews = [
  {
    id: 1,
    orderId: 1,
    listingId: 3,
    listingTitle: "CSE 301 Complete Lecture Notes + Past Papers",
    reviewer: { name: "Ahmed Hassan", avatar: "https://ui-avatars.com/api/?name=Ahmed+Hassan&background=8b3dff&color=fff" },
    rating: 5,
    comment: "Excellent notes! Got A+ in the exam. Very organized and complete.",
    date: "2024-11-21",
    verified: true,
    sellerReply: "Thank you Ahmed! So glad the notes helped you ace the exam. Good luck with your studies!"
  },
  {
    id: 2,
    orderId: 1,
    listingId: 1,
    listingTitle: "Data Structures & Algorithms - Cormen 3rd Edition",
    reviewer: { name: "Sarah Ahmed", avatar: "https://ui-avatars.com/api/?name=Sarah+Ahmed&background=ff3d81&color=fff" },
    rating: 5,
    comment: "Book is in perfect condition as described. Fast transaction.",
    date: "2024-11-22",
    verified: true,
    sellerReply: null
  },
  {
    id: 3,
    orderId: 4,
    listingId: 3,
    listingTitle: "Ergonomic Study Chair - Mesh Back",
    reviewer: { name: "Nusrat Jahan", avatar: "https://ui-avatars.com/api/?name=Nusrat+Jahan&background=f59e0b&color=fff" },
    rating: 4,
    comment: "Chair is comfortable but had a small scratch not mentioned. Still good value.",
    date: "2024-11-20",
    verified: true,
    sellerReply: "Sorry about the scratch! I missed it when listing. Thanks for the honest feedback."
  },
  {
    id: 4,
    orderId: 3,
    listingId: 2,
    listingTitle: "MacBook Air M1 2020 - 8GB/256GB",
    reviewer: { name: "Tanvir Islam", avatar: "https://ui-avatars.com/api/?name=Tanvir+Islam&background=10b981&color=fff" },
    rating: 5,
    comment: "Amazing laptop! Runs all my engineering software smoothly. Seller was professional.",
    date: "2024-11-21",
    verified: true,
    sellerReply: null
  }
];

// Earnings Data for Charts
const earningsData = {
  daily: {
    labels: ['Nov 16', 'Nov 17', 'Nov 18', 'Nov 19', 'Nov 20', 'Nov 21', 'Nov 22'],
    sales: [1, 0, 2, 1, 3, 1, 2],
    revenue: [1800, 0, 5300, 3500, 68200, 42000, 1970],
    views: [45, 32, 78, 56, 123, 89, 67]
  },
  weekly: {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    sales: [3, 5, 4, 6],
    revenue: [8500, 12000, 9800, 15200],
    views: [234, 312, 289, 356]
  },
  monthly: {
    labels: ['Aug', 'Sep', 'Oct', 'Nov'],
    sales: [12, 18, 15, 22],
    revenue: [25000, 38000, 32000, 45800],
    views: [890, 1200, 1100, 1450]
  }
};

const topProducts = [
  { title: "MacBook Air M1 2020", sales: 2, revenue: 130000, views: 312 },
  { title: "iPad Air 4th Gen", sales: 1, revenue: 42000, views: 189 },
  { title: "Data Structures Book", sales: 3, revenue: 5400, views: 247 },
  { title: "Ergonomic Chair", sales: 2, revenue: 7000, views: 89 },
  { title: "Stationery Set", sales: 1, revenue: 2200, views: 56 }
];

// State
let currentSellerTab = 'listings';
let listingsFilter = 'all';
let editingListingId = null;
let uploadedImages = [];

// Initialize Seller Dashboard
export function initSellerDashboard() {
  // Only run if in seller mode
  if (!document.body.classList.contains('seller-mode')) return;

  initSellerTabs();
  initListingsManagement();
  initAddListingForm();
  initOrdersReceived();
  initEarningsCharts();
  initReviewsManagement();
  initImageUpload();
}

// Seller Tab Navigation
function initSellerTabs() {
  const sellerTabs = ['listings', 'add-listing', 'seller-orders', 'earnings', 'reviews'];

  sellerTabs.forEach(tab => {
    const panel = document.getElementById(tab);
    const link = document.querySelector(`.nav-link[data-tab="${tab}"]`);

    if (panel && link) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        switchSellerTab(tab);
      });
    }
  });

  // Initialize first tab
  switchSellerTab('listings');
}

function switchSellerTab(tab) {
  currentSellerTab = tab;

  // Update nav links
  document.querySelectorAll('.nav-link[data-tab]').forEach(link => {
    link.classList.toggle('active', link.dataset.tab === tab);
  });

  // Update panels
  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === tab);
  });

  // Update URL
  window.history.replaceState({}, '', `#${tab}`);

  // Initialize charts when earnings tab is shown
  if (tab === 'earnings') {
    setTimeout(initEarningsCharts, 100);
  }

  // Re-initialize vanilla-tilt
  if (typeof VanillaTilt !== 'undefined') {
    setTimeout(() => {
      VanillaTilt.init(document.querySelectorAll('[data-tilt]'), {
        max: 15, speed: 400, glare: true, 'max-glare': 0.3, perspective: 1000, scale: 1.02
      });
    }, 100);
  }
}

// ============================================
// MY LISTINGS MANAGEMENT
// ============================================
function initListingsManagement() {
  renderListingsTable();
  initListingsFilters();
  initListingActions();
}

function renderListingsTable() {
  const container = document.getElementById('listings-table-container');
  if (!container) return;

  let filtered = sellerListings;
  if (listingsFilter !== 'all') {
    filtered = sellerListings.filter(l => l.status === listingsFilter);
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: var(--space-12);">
        <h3>No listings found</h3>
        <p>No listings match the selected filter.</p>
        <button class="btn btn-primary" onclick="clearListingsFilter()">Clear Filter</button>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="table-responsive">
      <table class="listings-table">
        <thead>
          <tr>
            <th>Listing</th>
            <th>Category</th>
            <th>Price</th>
            <th>Status</th>
            <th>Views</th>
            <th>Favorites</th>
            <th>Chats</th>
            <th>Posted</th>
            <th>Expires</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map(listing => createListingRow(listing)).join('')}
        </tbody>
      </table>
    </div>
    <div class="table-pagination">
      <span>Showing ${filtered.length} of ${sellerListings.length} listings</span>
    </div>
  `;
}

function createListingRow(listing) {
  const statusClass = `status-${listing.status}`;
  const statusIcons = {
    published: 'fa-check-circle',
    pending: 'fa-clock',
    sold: 'fa-check-double',
    rejected: 'fa-xmark-circle',
    expired: 'fa-clock',
    draft: 'fa-edit'
  };

  const statusLabels = {
    published: 'Published',
    pending: 'Pending Review',
    sold: 'Sold',
    rejected: 'Rejected',
    expired: 'Expired',
    draft: 'Draft'
  };

  return `
    <tr data-listing-id="${listing.id}">
      <td>
        <div class="listing-cell">
          <img src="${listing.image}" alt="${listing.title}" class="listing-thumb">
          <div>
            <div class="listing-title-cell">${listing.title}</div>
            <div class="listing-meta-cell">${listing.department} • ${listing.condition}</div>
          </div>
        </div>
      </td>
      <td><span class="badge badge-primary">${formatCategory(listing.category)}</span></td>
      <td><span class="price-cell">৳${listing.price.toLocaleString()}</span></td>
      <td>
        <span class="status-badge ${statusClass}">
          <i class="fa-solid ${statusIcons[listing.status]}"></i>
          ${statusLabels[listing.status]}
          ${listing.featured ? '<i class="fa-solid fa-star featured-star"></i>' : ''}
        </span>
      </td>
      <td>${listing.views.toLocaleString()}</td>
      <td><i class="fa-solid fa-heart" style="color: var(--color-accent-red);"></i> ${listing.favorites}</td>
      <td><i class="fa-solid fa-message" style="color: var(--color-accent-cyan);"></i> ${listing.chats}</td>
      <td>${formatDate(listing.postedDate)}</td>
      <td>${formatDate(listing.expiryDate)} ${listing.status === 'expired' ? '<span class="expired-label">(Expired)</span>' : ''}</td>
      <td>
        <div class="action-buttons">
          <button class="btn btn-ghost btn-sm btn-icon btn-edit" data-id="${listing.id}" aria-label="Edit" title="Edit"><i class="fa-solid fa-pen"></i></button>
          ${listing.status === 'published' ? `
            <button class="btn btn-ghost btn-sm btn-icon btn-toggle-featured" data-id="${listing.id}" aria-label="${listing.featured ? 'Remove featured' : 'Make featured'}" title="${listing.featured ? 'Remove featured' : 'Make featured'}">
              <i class="fa-${listing.featured ? 'solid' : 'regular'} fa-star"></i>
            </button>
          ` : ''}
          ${listing.status === 'published' || listing.status === 'pending' ? `
            <button class="btn btn-ghost btn-sm btn-icon btn-mark-sold" data-id="${listing.id}" aria-label="Mark as sold" title="Mark as sold"><i class="fa-solid fa-tag"></i></button>
          ` : ''}
          <button class="btn btn-ghost btn-sm btn-icon btn-delete" data-id="${listing.id}" aria-label="Delete" title="Delete" style="color: var(--color-accent-red);"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `;
}

function initListingsFilters() {
  const filterBtns = document.querySelectorAll('.listing-filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      listingsFilter = btn.dataset.filter;
      filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filter === listingsFilter));
      renderListingsTable();
    });
  });
}

function initListingActions() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.action-buttons button');
    if (!btn) return;

    const listingId = parseInt(btn.dataset.id);
    const listing = sellerListings.find(l => l.id === listingId);
    if (!listing) return;

    if (btn.classList.contains('btn-edit')) {
      openEditListing(listing);
    } else if (btn.classList.contains('btn-toggle-featured')) {
      toggleFeatured(listingId);
    } else if (btn.classList.contains('btn-mark-sold')) {
      markAsSold(listingId);
    } else if (btn.classList.contains('btn-delete')) {
      deleteListing(listingId);
    }
  });
}

function openEditListing(listing) {
  editingListingId = listing.id;
  switchSellerTab('add-listing');

  // Populate form
  setTimeout(() => {
    populateListingForm(listing);
    document.getElementById('add-listing-form-title').textContent = 'Edit Listing';
    document.getElementById('submit-listing-btn').innerHTML = '<i class="fa-solid fa-save"></i> Update Listing';
  }, 200);
}

function populateListingForm(listing) {
  document.getElementById('listing-title').value = listing.title;
  document.getElementById('listing-category').value = listing.category;
  document.getElementById('listing-price').value = listing.price;
  document.getElementById('listing-original-price').value = listing.originalPrice || '';
  document.getElementById('listing-condition').value = listing.condition;
  document.getElementById('listing-department').value = listing.department;
  document.getElementById('listing-description').value = `Selling my ${listing.title.toLowerCase()}. This has been my daily driver for university and it's still going strong!

**Condition:** ${formatCondition(listing.condition)}. Minor cosmetic wear as shown in photos.

**Included:** Original accessories.

Perfect for students. Meet on campus at Library or Department. Cash, bKash, or Nagad accepted.`;
  document.getElementById('listing-negotiable').checked = listing.negotiable;
  document.getElementById('listing-featured').checked = listing.featured;

  // Load images
  uploadedImages = [listing.image];
  renderImagePreviews();
}

function toggleFeatured(listingId) {
  const listing = sellerListings.find(l => l.id === listingId);
  if (!listing) return;

  listing.featured = !listing.featured;
  if (window.showToast) {
    window.showToast(listing.featured ? 'Listing marked as featured ⭐' : 'Featured status removed', 'success');
  }
  renderListingsTable();
}

function markAsSold(listingId) {
  if (!confirm('Mark this listing as sold? This action cannot be undone.')) return;

  const listing = sellerListings.find(l => l.id === listingId);
  if (!listing) return;

  listing.status = 'sold';
  listing.soldDate = new Date().toISOString().split('T')[0];
  listing.soldPrice = listing.price;

  // Add to orders
  const newOrder = {
    id: sellerOrders.length + 1,
    orderNumber: `ORD-${Date.now().toString().slice(-6)}`,
    date: listing.soldDate,
    status: 'delivered',
    buyer: { name: 'Buyer', avatar: 'https://ui-avatars.com/api/?name=Buyer&background=8b3dff&color=fff' },
    items: [{ id: listing.id, title: listing.title, price: listing.price, quantity: 1, image: listing.image }],
    total: listing.price + 120 + Math.round(listing.price * 0.05),
    paymentMethod: 'cod',
    deliveryLocation: 'Campus'
  };
  sellerOrders.unshift(newOrder);

  if (window.showToast) window.showToast('Listing marked as sold! 💰', 'success');
  renderListingsTable();
}

function deleteListing(listingId) {
  if (!confirm('Delete this listing permanently? This cannot be undone.')) return;

  const index = sellerListings.findIndex(l => l.id === listingId);
  if (index > -1) {
    sellerListings.splice(index, 1);
    if (window.showToast) window.showToast('Listing deleted', 'info');
    renderListingsTable();
  }
}

function clearListingsFilter() {
  listingsFilter = 'all';
  document.querySelectorAll('.listing-filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
  renderListingsTable();
}

// ============================================
// ADD/EDIT LISTING FORM
// ============================================
function initAddListingForm() {
  const form = document.getElementById('add-listing-form');
  if (!form) return;

  form.addEventListener('submit', handleListingSubmit);

  // Category change - update department suggestions
  const categorySelect = document.getElementById('listing-category');
  if (categorySelect) {
    categorySelect.addEventListener('change', updateDepartmentSuggestions);
  }

  // Character counter for description
  const description = document.getElementById('listing-description');
  if (description) {
    description.addEventListener('input', updateCharCount);
  }

  // Reset form when switching to add-listing tab
  const addListingLink = document.querySelector('.nav-link[data-tab="add-listing"]');
  if (addListingLink) {
    addListingLink.addEventListener('click', () => {
      if (!editingListingId) resetListingForm();
    });
  }
}

function resetListingForm() {
  const form = document.getElementById('add-listing-form');
  if (form) form.reset();

  editingListingId = null;
  uploadedImages = [];
  renderImagePreviews();

  document.getElementById('add-listing-form-title').textContent = 'Add New Listing';
  document.getElementById('submit-listing-btn').innerHTML = '<i class="fa-solid fa-plus"></i> Create Listing';
  document.getElementById('listing-featured').checked = false;
  updateCharCount();
}

function updateDepartmentSuggestions() {
  const category = document.getElementById('listing-category').value;
  const departmentSelect = document.getElementById('listing-department');

  const categoryDepartments = {
    'books-textbooks': ['Computer Science', 'Electrical Engineering', 'Business Administration', 'Pharmacy', 'Civil Engineering', 'Mechanical Engineering', 'Architecture', 'Economics', 'English', 'Law'],
    'electronics': ['Computer Science', 'Electrical Engineering', 'Mechanical Engineering'],
    'notes-study-materials': ['Computer Science', 'Electrical Engineering', 'Business Administration', 'Pharmacy', 'Civil Engineering', 'Mechanical Engineering', 'Architecture', 'Economics', 'English', 'Law'],
    'furniture': ['All Departments'],
    'clothing-accessories': ['All Departments'],
    'stationery': ['All Departments'],
    'lab-equipment': ['Pharmacy', 'Civil Engineering', 'Mechanical Engineering', 'Architecture'],
    'services': ['All Departments']
  };

  if (category && categoryDepartments[category]) {
    // Highlight relevant departments
    Array.from(departmentSelect.options).forEach(opt => {
      opt.style.fontWeight = categoryDepartments[category].includes(opt.value) || categoryDepartments[category].includes('All Departments') ? '600' : '400';
      opt.style.color = categoryDepartments[category].includes(opt.value) || categoryDepartments[category].includes('All Departments') ? 'var(--color-primary-start)' : '';
    });
  }
}

function updateCharCount() {
  const description = document.getElementById('listing-description');
  const counter = document.getElementById('description-count');
  if (description && counter) {
    counter.textContent = `${description.value.length}/5000`;
    counter.style.color = description.value.length > 4500 ? 'var(--color-accent-red)' : 'var(--color-text-muted)';
  }
}

function handleListingSubmit(e) {
  e.preventDefault();

  const formData = {
    title: document.getElementById('listing-title').value,
    category: document.getElementById('listing-category').value,
    price: parseFloat(document.getElementById('listing-price').value),
    originalPrice: parseFloat(document.getElementById('listing-original-price').value) || null,
    condition: document.getElementById('listing-condition').value,
    department: document.getElementById('listing-department').value,
    description: document.getElementById('listing-description').value,
    negotiable: document.getElementById('listing-negotiable').checked,
    featured: document.getElementById('listing-featured').checked,
    images: uploadedImages.length > 0 ? uploadedImages : ['https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600']
  };

  // Validation
  if (!formData.title || !formData.category || !formData.price || !formData.condition || !formData.department || !formData.description) {
    if (window.showToast) window.showToast('Please fill all required fields', 'error');
    return;
  }

  if (uploadedImages.length === 0) {
    if (window.showToast) window.showToast('Please add at least one image', 'error');
    return;
  }

  if (editingListingId) {
    // Update existing
    const index = sellerListings.findIndex(l => l.id === editingListingId);
    if (index > -1) {
      sellerListings[index] = { ...sellerListings[index], ...formData, image: formData.images[0] };
      if (window.showToast) window.showToast('Listing updated successfully!', 'success');
    }
  } else {
    // Create new
    const newListing = {
      id: Math.max(...sellerListings.map(l => l.id)) + 1,
      ...formData,
      image: formData.images[0],
      status: 'pending',
      featured: formData.featured,
      views: 0,
      favorites: 0,
      chats: 0,
      postedDate: new Date().toISOString().split('T')[0],
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };
    sellerListings.unshift(newListing);
    if (window.showToast) window.showToast('Listing created! Pending review.', 'success');
  }

  resetListingForm();
  switchSellerTab('listings');
}

// Image Upload
function initImageUpload() {
  const dropzone = document.getElementById('image-dropzone');
  const fileInput = document.getElementById('image-upload-input');

  if (!dropzone || !fileInput) return;

  // Click to upload
  dropzone.addEventListener('click', () => fileInput.click());

  // Drag and drop
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('drag-over');
  });

  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('drag-over');
  });

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    handleFiles(files);
  });

  fileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files).filter(f => f.type.startsWith('image/'));
    handleFiles(files);
    fileInput.value = '';
  });
}

function handleFiles(files) {
  const maxFiles = 10;
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (uploadedImages.length + files.length > maxFiles) {
    if (window.showToast) window.showToast(`Maximum ${maxFiles} images allowed`, 'error');
    return;
  }

  files.forEach(file => {
    if (file.size > maxSize) {
      if (window.showToast) window.showToast(`${file.name} is too large (max 5MB)`, 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      uploadedImages.push(e.target.result);
      renderImagePreviews();
    };
    reader.readAsDataURL(file);
  }
}

function renderImagePreviews() {
  const container = document.getElementById('image-previews');
  if (!container) return;

  if (uploadedImages.length === 0) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = uploadedImages.map((img, index) => `
    <div class="image-preview">
      <img src="${img}" alt="Preview ${index + 1}">
      <button type="button" class="image-remove" data-index="${index}" aria-label="Remove image"><i class="fa-solid fa-xmark"></i></button>
      ${index === 0 ? '<span class="primary-badge">Primary</span>' : ''}
    </div>
  `).join('');

  // Remove buttons
  container.querySelectorAll('.image-remove').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const index = parseInt(btn.dataset.index);
      uploadedImages.splice(index, 1);
      renderImagePreviews();
    });
  });
}

// ============================================
// ORDERS RECEIVED
// ============================================
function initOrdersReceived() {
  renderSellerOrders();
  initSellerOrderFilters();
}

function renderSellerOrders() {
  const container = document.getElementById('seller-orders-list');
  if (!container) return;

  const filter = document.getElementById('seller-order-status-filter');
  const statusFilter = filter ? filter.value : 'all';

  let filtered = sellerOrders;
  if (statusFilter !== 'all') {
    filtered = sellerOrders.filter(o => o.status === statusFilter);
  }

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state" style="padding: var(--space-12);"><h3>No orders</h3><p>No orders match the selected filter.</p></div>`;
    return;
  }

  container.innerHTML = filtered.map(order => createSellerOrderCard(order)).join('');

  // Action buttons
  container.querySelectorAll('.btn-accept-order').forEach(btn => {
    btn.addEventListener('click', () => acceptOrder(parseInt(btn.dataset.orderId)));
  });
  container.querySelectorAll('.btn-reject-order').forEach(btn => {
    btn.addEventListener('click', () => rejectOrder(parseInt(btn.dataset.orderId)));
  });
  container.querySelectorAll('.btn-mark-delivered').forEach(btn => {
    btn.addEventListener('click', () => markDelivered(parseInt(btn.dataset.orderId)));
  });
  container.querySelectorAll('.btn-view-order-detail').forEach(btn => {
    btn.addEventListener('click', () => viewSellerOrderDetail(parseInt(btn.dataset.orderId)));
  });
}

function createSellerOrderCard(order) {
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
        <div class="order-item-meta">Qty: ${item.quantity} • ৳${item.price.toLocaleString()}</div>
      </div>
    </div>
  `).join('');

  let actionsHtml = '';
  switch (order.status) {
    case 'pending':
      actionsHtml = `
        <button class="btn btn-primary btn-sm btn-accept-order" data-order-id="${order.id}"><i class="fa-solid fa-check"></i> Accept</button>
        <button class="btn btn-ghost btn-sm btn-reject-order" data-order-id="${order.id}" style="color: var(--color-accent-red);"><i class="fa-solid fa-xmark"></i> Reject</button>
      `;
      break;
    case 'confirmed':
      actionsHtml = `
        <button class="btn btn-primary btn-sm btn-mark-delivered" data-order-id="${order.id}"><i class="fa-solid fa-truck"></i> Mark Delivered</button>
        <button class="btn btn-secondary btn-sm btn-view-order-detail" data-order-id="${order.id}"><i class="fa-solid fa-eye"></i> View</button>
      `;
      break;
    case 'processing':
      actionsHtml = `
        <button class="btn btn-primary btn-sm btn-mark-delivered" data-order-id="${order.id}"><i class="fa-solid fa-truck"></i> Mark Delivered</button>
        <button class="btn btn-secondary btn-sm btn-view-order-detail" data-order-id="${order.id}"><i class="fa-solid fa-eye"></i> View</button>
      `;
      break;
    case 'delivered':
      actionsHtml = `<button class="btn btn-secondary btn-sm btn-view-order-detail" data-order-id="${order.id}"><i class="fa-solid fa-eye"></i> View Details</button>`;
      break;
    default:
      actionsHtml = `<button class="btn btn-secondary btn-sm btn-view-order-detail" data-order-id="${order.id}"><i class="fa-solid fa-eye"></i> View</button>`;
  }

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
        <div class="buyer-info">
          <img src="${order.buyer.avatar}" alt="${order.buyer.name}" class="avatar avatar-sm">
          <div>
            <div class="buyer-name">${order.buyer.name}</div>
            <div class="buyer-meta">Buyer • ${order.paymentMethod.toUpperCase()}</div>
          </div>
        </div>
        <div class="order-items">${itemsHtml}</div>
        <div class="order-footer">
          <div class="order-total">
            <span class="order-total-label">Total:</span>
            <span class="order-total-amount">৳${order.total.toLocaleString()}</span>
          </div>
          <div class="order-actions">${actionsHtml}</div>
        </div>
      </div>
    </article>
  `;
}

function initSellerOrderFilters() {
  const filter = document.getElementById('seller-order-status-filter');
  if (filter) {
    filter.addEventListener('change', renderSellerOrders);
  }
}

function acceptOrder(orderId) {
  const order = sellerOrders.find(o => o.id === orderId);
  if (!order) return;

  order.status = 'confirmed';
  if (window.showToast) window.showToast('Order accepted! Buyer notified.', 'success');
  renderSellerOrders();
}

function rejectOrder(orderId) {
  const reason = prompt('Reason for rejection (optional):');
  const order = sellerOrders.find(o => o.id === orderId);
  if (!order) return;

  order.status = 'cancelled';
  order.rejectionReason = reason;
  if (window.showToast) window.showToast('Order rejected.', 'info');
  renderSellerOrders();
}

function markDelivered(orderId) {
  const order = sellerOrders.find(o => o.id === orderId);
  if (!order) return;

  order.status = 'delivered';
  if (window.showToast) window.showToast('Order marked as delivered! 📦', 'success');
  renderSellerOrders();
}

function viewSellerOrderDetail(orderId) {
  const order = sellerOrders.find(o => o.id === orderId);
  if (!order || !window.showToast) return;
  window.showToast(`Opening order ${order.orderNumber}...`, 'info');
}

// ============================================
// EARNINGS CHARTS
// ============================================
function initEarningsCharts() {
  if (typeof Chart === 'undefined') return;

  // Destroy existing charts
  ['sales-chart', 'revenue-chart', 'views-chart', 'top-products-chart'].forEach(id => {
    const ctx = document.getElementById(id);
    if (ctx && ctx.chart) {
      ctx.chart.destroy();
    }
  });

  // Sales Chart
  const salesCtx = document.getElementById('sales-chart');
  if (salesCtx) {
    salesCtx.chart = new Chart(salesCtx, {
      type: 'line',
      data: {
        labels: earningsData.daily.labels,
        datasets: [{
          label: 'Sales',
          data: earningsData.daily.sales,
          borderColor: '#ff3d81',
          backgroundColor: 'rgba(255, 61, 129, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#ff3d81'
        }]
      },
      options: getChartOptions('Sales This Week')
    });
  }

  // Revenue Chart
  const revenueCtx = document.getElementById('revenue-chart');
  if (revenueCtx) {
    revenueCtx.chart = new Chart(revenueCtx, {
      type: 'bar',
      data: {
        labels: earningsData.weekly.labels,
        datasets: [{
          label: 'Revenue (৳)',
          data: earningsData.weekly.revenue,
          backgroundColor: 'rgba(139, 61, 255, 0.8)',
          borderColor: '#8b3dff',
          borderWidth: 1,
          borderRadius: 8,
          borderSkipped: false
        }]
      },
      options: getChartOptions('Weekly Revenue')
    });
  }

  // Views Chart
  const viewsCtx = document.getElementById('views-chart');
  if (viewsCtx) {
    viewsCtx.chart = new Chart(viewsCtx, {
      type: 'line',
      data: {
        labels: earningsData.daily.labels,
        datasets: [{
          label: 'Views',
          data: earningsData.daily.views,
          borderColor: '#22d3ee',
          backgroundColor: 'rgba(34, 211, 238, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#22d3ee'
        }]
      },
      options: getChartOptions('Listing Views')
    });
  }

  // Top Products Chart
  const topProductsCtx = document.getElementById('top-products-chart');
  if (topProductsCtx) {
    topProductsCtx.chart = new Chart(topProductsCtx, {
      type: 'doughnut',
      data: {
        labels: topProducts.map(p => p.title),
        datasets: [{
          data: topProducts.map(p => p.revenue),
          backgroundColor: [
            'rgba(255, 61, 129, 0.8)',
            'rgba(139, 61, 255, 0.8)',
            'rgba(34, 211, 238, 0.8)',
            'rgba(245, 158, 11, 0.8)',
            'rgba(34, 197, 94, 0.8)'
          ],
          borderWidth: 0,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { padding: 15, usePointStyle: true } },
          tooltip: {
            callbacks: {
              label: (context) => {
                const product = topProducts[context.dataIndex];
                return `${product.title}: ৳${product.revenue.toLocaleString()} (${product.sales} sales)`;
              }
            }
          }
        },
        cutout: '60%'
      }
    });
  }

  // Period selector
  document.querySelectorAll('.period-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      updateChartsPeriod(btn.dataset.period);
    });
  });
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
    },
    interaction: { intersect: false, mode: 'index' }
  };
}

function updateChartsPeriod(period) {
  // In production, fetch new data and update charts
  if (window.showToast) window.showToast(`Showing ${period} data`, 'info');
}

// ============================================
// REVIEWS MANAGEMENT
// ============================================
function initReviewsManagement() {
  renderSellerReviews();
}

function renderSellerReviews() {
  const container = document.getElementById('seller-reviews-list');
  if (!container) return;

  if (sellerReviews.length === 0) {
    container.innerHTML = `<div class="empty-state" style="padding: var(--space-12);"><h3>No reviews yet</h3><p>Reviews will appear here when buyers leave feedback.</p></div>`;
    return;
  }

  container.innerHTML = sellerReviews.map(review => createSellerReviewCard(review)).join('');

  // Reply buttons
  container.querySelectorAll('.btn-reply-review').forEach(btn => {
    btn.addEventListener('click', () => replyToReview(parseInt(btn.dataset.reviewId)));
  });
}

function createSellerReviewCard(review) {
  const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);

  return `
    <article class="review-card">
      <div class="review-header">
        <div class="reviewer-info">
          <img src="${review.reviewer.avatar}" alt="${review.reviewer.name}" class="reviewer-avatar">
          <div>
            <div class="reviewer-name">${review.reviewer.name}</div>
            <div class="review-meta">
              <span class="badge badge-primary">${review.listingTitle}</span>
              <span class="review-rating">${stars}</span>
              <span class="review-date">${formatDate(review.date)}</span>
              ${review.verified ? '<span class="badge badge-primary" style="font-size: var(--text-xs);"><i class="fa-solid fa-shield-check"></i> Verified</span>' : ''}
            </div>
          </div>
        </div>
      </div>
      <p class="review-text">${escapeHtml(review.comment)}</p>
      ${review.sellerReply ? `
        <div class="seller-reply">
          <strong><i class="fa-solid fa-reply"></i> Your Reply:</strong>
          <p>${escapeHtml(review.sellerReply)}</p>
        </div>
      ` : `
        <div class="review-reply-form" id="reply-form-${review.id}" style="display: none;">
          <textarea class="form-textarea" placeholder="Write your reply..." rows="2"></textarea>
          <div style="display: flex; gap: var(--space-2); margin-top: var(--space-2);">
            <button class="btn btn-primary btn-sm btn-submit-reply" data-review-id="${review.id}"><i class="fa-solid fa-paper-plane"></i> Send Reply</button>
            <button class="btn btn-ghost btn-sm btn-cancel-reply"><i class="fa-solid fa-xmark"></i> Cancel</button>
          </div>
        </div>
        <button class="btn btn-ghost btn-sm btn-reply-review" data-review-id="${review.id}"><i class="fa-solid fa-reply"></i> Reply</button>
      `}
    </article>
  `;
}

function replyToReview(reviewId) {
  const form = document.getElementById(`reply-form-${reviewId}`);
  const btn = document.querySelector(`.btn-reply-review[data-review-id="${reviewId}"]`);
  if (form) {
    form.style.display = 'block';
    if (btn) btn.style.display = 'none';
    form.querySelector('textarea').focus();
  }

  // Submit reply
  form.querySelector('.btn-submit-reply').onclick = () => {
    const textarea = form.querySelector('textarea');
    const replyText = textarea.value.trim();
    if (!replyText) return;

    const review = sellerReviews.find(r => r.id === reviewId);
    if (review) {
      review.sellerReply = replyText;
      if (window.showToast) window.showToast('Reply sent!', 'success');
      renderSellerReviews();
    }
  };

  // Cancel reply
  form.querySelector('.btn-cancel-reply').onclick = () => {
    form.style.display = 'none';
    if (btn) btn.style.display = 'inline-flex';
  };
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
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

// Make functions globally accessible
window.clearListingsFilter = clearListingsFilter;
window.switchSellerTab = switchSellerTab;