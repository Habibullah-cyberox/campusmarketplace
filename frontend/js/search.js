/**
 * Search Module - Search suggestions, recently viewed, search history
 */

import { showToast } from './core-interactions.js';

// State
let searchHistory = [];
let recentlyViewed = [];
let searchSuggestions = [];
let searchDebounceTimer = null;

// DOM Elements
let searchInput = null;
let searchSuggestionsDropdown = null;
let recentlyViewedContainer = null;

// Initialize
export function initSearch() {
  searchInput = document.querySelector('.search-input, #filter-keyword, #search-keyword');
  searchSuggestionsDropdown = document.getElementById('search-suggestions');
  recentlyViewedContainer = document.getElementById('recently-viewed');

  // Load from localStorage
  loadSearchHistory();
  loadRecentlyViewed();

  if (searchInput) {
    setupSearchInput();
  }

  if (recentlyViewedContainer) {
    renderRecentlyViewed();
  }
}

// Setup search input with suggestions
function setupSearchInput() {
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();

    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
      if (query.length >= 2) {
        fetchSuggestions(query);
      } else {
        hideSuggestions();
      }
    }, 300);
  });

  searchInput.addEventListener('focus', () => {
    const query = searchInput.value.trim();
    if (query.length >= 2) {
      fetchSuggestions(query);
    } else if (searchHistory.length > 0) {
      showHistorySuggestions();
    }
  });

  // Hide suggestions when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-bar-glass, .search-bar-floating, #search-suggestions')) {
      hideSuggestions();
    }
  });

  // Keyboard navigation
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      hideSuggestions();
      searchInput.blur();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      navigateSuggestions(e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Enter') {
      selectHighlightedSuggestion();
    }
  });
}

// Fetch search suggestions from API
async function fetchSuggestions(query) {
  try {
    const response = await fetch(`/api/search/suggestions?q=${encodeURIComponent(query)}`, {
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (data.success) {
      searchSuggestions = data.data.suggestions;
      showSuggestions();
    }
  } catch (error) {
    console.error('Failed to fetch suggestions:', error);
    showHistorySuggestions();
  }
}

// Show suggestions dropdown
function showSuggestions() {
  if (!searchSuggestionsDropdown) {
    createSuggestionsDropdown();
  }

  const suggestions = [...searchSuggestions, ...searchHistory.slice(0, 3)].slice(0, 8);

  if (suggestions.length === 0) {
    hideSuggestions();
    return;
  }

  searchSuggestionsDropdown.innerHTML = suggestions.map((suggestion, index) => `
    <div class="suggestion-item" data-index="${index}" data-value="${escapeHtml(suggestion)}" role="option">
      <i class="fa-solid fa-magnifying-glass"></i>
      <span>${escapeHtml(suggestion)}</span>
      ${searchHistory.includes(suggestion) ? '<i class="fa-solid fa-clock-rotate-left history-badge"></i>' : ''}
    </div>
  `).join('');

  searchSuggestionsDropdown.classList.add('show');

  // Add click listeners
  searchSuggestionsDropdown.querySelectorAll('.suggestion-item').forEach(item => {
    item.addEventListener('click', () => {
      searchInput.value = item.dataset.value;
      addToSearchHistory(item.dataset.value);
      hideSuggestions();
      searchInput.form?.submit();
    });
  });
}

// Show history-based suggestions
function showHistorySuggestions() {
  if (!searchSuggestionsDropdown) {
    createSuggestionsDropdown();
  }

  if (searchHistory.length === 0) {
    hideSuggestions();
    return;
  }

  searchSuggestionsDropdown.innerHTML = `
    <div class="suggestion-header">Recent Searches</div>
    ${searchHistory.slice(0, 5).map((term, index) => `
      <div class="suggestion-item history-item" data-index="${index}" data-value="${escapeHtml(term)}" role="option">
        <i class="fa-solid fa-clock-rotate-left"></i>
        <span>${escapeHtml(term)}</span>
        <button class="suggestion-remove" data-term="${escapeHtml(term)}" aria-label="Remove from history"><i class="fa-solid fa-xmark"></i></button>
      </div>
    `).join('')}
    <div class="suggestion-footer">
      <button class="btn btn-ghost btn-sm" id="clear-history-btn">Clear History</button>
    </div>
  `;

  searchSuggestionsDropdown.classList.add('show');

  // Add listeners
  searchSuggestionsDropdown.querySelectorAll('.suggestion-item.history-item').forEach(item => {
    item.addEventListener('click', (e) => {
      if (!e.target.closest('.suggestion-remove')) {
        searchInput.value = item.dataset.value;
        hideSuggestions();
        searchInput.form?.submit();
      }
    });
  });

  searchSuggestionsDropdown.querySelectorAll('.suggestion-remove').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      removeFromSearchHistory(btn.dataset.term);
      showHistorySuggestions();
    });
  });

  const clearBtn = searchSuggestionsDropdown.querySelector('#clear-history-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      clearSearchHistory();
      hideSuggestions();
    });
  }
}

// Create suggestions dropdown element
function createSuggestionsDropdown() {
  searchSuggestionsDropdown = document.createElement('div');
  searchSuggestionsDropdown.id = 'search-suggestions';
  searchSuggestionsDropdown.className = 'search-suggestions-dropdown';
  searchSuggestionsDropdown.setAttribute('role', 'listbox');
  searchInput.parentElement.appendChild(searchSuggestionsDropdown);
}

// Hide suggestions dropdown
function hideSuggestions() {
  if (searchSuggestionsDropdown) {
    searchSuggestionsDropdown.classList.remove('show');
  }
}

// Navigate suggestions with keyboard
function navigateSuggestions(direction) {
  if (!searchSuggestionsDropdown || !searchSuggestionsDropdown.classList.contains('show')) return;

  const items = searchSuggestionsDropdown.querySelectorAll('.suggestion-item');
  const currentIndex = Array.from(items).findIndex(item => item.classList.contains('highlighted'));
  let newIndex = currentIndex + direction;

  if (newIndex < 0) newIndex = items.length - 1;
  if (newIndex >= items.length) newIndex = 0;

  items.forEach((item, index) => {
    item.classList.toggle('highlighted', index === newIndex);
  });

  items[newIndex]?.scrollIntoView({ block: 'nearest' });
}

// Select highlighted suggestion
function selectHighlightedSuggestion() {
  const highlighted = searchSuggestionsDropdown?.querySelector('.suggestion-item.highlighted');
  if (highlighted) {
    searchInput.value = highlighted.dataset.value;
    addToSearchHistory(highlighted.dataset.value);
    hideSuggestions();
    searchInput.form?.submit();
  }
}

// Search History Management
function loadSearchHistory() {
  try {
    const history = localStorage.getItem('searchHistory');
    searchHistory = history ? JSON.parse(history) : [];
  } catch {
    searchHistory = [];
  }
}

function saveSearchHistory() {
  localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
}

function addToSearchHistory(term) {
  term = term.trim();
  if (!term || term.length < 2) return;

  searchHistory = searchHistory.filter(t => t.toLowerCase() !== term.toLowerCase());
  searchHistory.unshift(term);
  searchHistory = searchHistory.slice(0, 20);
  saveSearchHistory();
}

function removeFromSearchHistory(term) {
  searchHistory = searchHistory.filter(t => t !== term);
  saveSearchHistory();
}

function clearSearchHistory() {
  searchHistory = [];
  saveSearchHistory();
}

// Recently Viewed Management
function loadRecentlyViewed() {
  try {
    const viewed = localStorage.getItem('recentlyViewed');
    recentlyViewed = viewed ? JSON.parse(viewed) : [];
  } catch {
    recentlyViewed = [];
  }
}

function saveRecentlyViewed() {
  localStorage.setItem('recentlyViewed', JSON.stringify(recentlyViewed));
}

export function addToRecentlyViewed(listing) {
  if (!listing || !listing.id) return;

  recentlyViewed = recentlyViewed.filter(l => l.id !== listing.id);
  recentlyViewed.unshift({
    id: listing.id,
    title: listing.title,
    price: listing.price,
    image: listing.image,
    category: listing.category,
    department: listing.department,
    viewedAt: Date.now()
  });
  recentlyViewed = recentlyViewed.slice(0, 10);
  saveRecentlyViewed();

  if (recentlyViewedContainer) {
    renderRecentlyViewed();
  }
}

function renderRecentlyViewed() {
  if (!recentlyViewedContainer) return;

  if (recentlyViewed.length === 0) {
    recentlyViewedContainer.innerHTML = `
      <div class="empty-state" style="padding: var(--space-6);">
        <p>No recently viewed items</p>
      </div>
    `;
    return;
  }

  recentlyViewedContainer.innerHTML = `
    <h4 class="recently-viewed-title">Recently Viewed</h4>
    <div class="recently-viewed-grid">
      ${recentlyViewed.map(item => `
        <a href="details.html?id=${item.id}" class="recently-viewed-item">
          <img src="${item.image}" alt="${item.title}" loading="lazy">
          <div class="recently-viewed-info">
            <span class="recently-viewed-title">${item.title}</span>
            <span class="recently-viewed-price">৳${item.price.toLocaleString()}</span>
          </div>
        </a>
      `).join('')}
    </div>
  `;
}

// Get auth token
function getAuthToken() {
  return localStorage.getItem('accessToken') || '';
}

// Escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  initSearch();
});

export { initSearch, addToRecentlyViewed, addToSearchHistory };