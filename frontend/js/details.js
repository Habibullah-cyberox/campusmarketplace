/**
 * Listing Details Page - JavaScript Module
 * Handles: Coverflow gallery, lightbox, zoom/rotate, chat drawer, share modal, report modal, reviews, related listings
 */

import { showToast, openModal, closeModal } from './core-interactions.js';

// Sample data for the listing
const listingData = {
  id: 1,
  title: "MacBook Air M1 2020 - 8GB/256GB",
  category: "electronics",
  subcategory: "Laptops",
  price: 65000,
  originalPrice: 75000,
  condition: "like_new",
  images: [
    "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1200",
    "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=1200",
    "https://images.unsplash.com/photo-1611184623833-325370646261?w=1200",
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1200",
    "https://images.unsplash.com/photo-1588872657578-7efd1f1555d3?w=1200"
  ],
  featured: true,
  rating: 4.9,
  reviewCount: 23,
  views: 247,
  posted: "2 hours ago",
  location: "Uttara University, Sector 15",
  seller: {
    id: 4,
    name: "Ahmed Hassan",
    avatar: "https://ui-avatars.com/api/?name=Ahmed+Hassan&background=8b3dff&color=fff&size=80",
    universityId: "STU2024001",
    department: "Computer Science & Engineering",
    joined: "January 2024",
    rating: 4.8,
    reviewCount: 23,
    listingsCount: 12,
    soldCount: 8,
    responseRate: 98,
    avgResponseTime: "2h"
  },
  description: `Selling my MacBook Air M1 (2020) in Space Gray. This has been my daily driver for university for the past 2 years and it's still going strong!

**Specs:**
- Apple M1 Chip (8-core CPU, 7-core GPU)
- 8GB Unified Memory
- 256GB SSD Storage
- 13.3" Retina Display (2560 x 1600)
- macOS Sonoma (latest)

**Condition:** Excellent - 92% battery health (cycle count: 342). Minor cosmetic scratch on the bottom case (shown in photos), screen is flawless. No dents, no liquid damage.

**Included:** Original box, 30W USB-C power adapter, USB-C charge cable (2m).

**Reason for selling:** Upgrading to M2 MacBook Air for heavier video editing workloads.

Perfect for CSE students - runs Xcode, VS Code, Docker, and even light video editing smoothly. Great battery life (10+ hours of coding).

Meet on campus at Library or CSE Department. Can show it working before purchase. Cash, bKash, or Nagad accepted.`,
  specs: {
    "Brand": "Apple",
    "Model": "MacBook Air (M1, 2020)",
    "Processor": "Apple M1 (8-core)",
    "RAM": "8GB Unified Memory",
    "Storage": "256GB SSD",
    "Display": "13.3\" Retina (2560×1600)",
    "Color": "Space Gray",
    "Battery Health": "92% (342 cycles)",
    "Condition": "Like New",
    "Warranty": "Apple Limited Warranty (expired)",
    "Includes": "Box, Charger, Cable"
  },
  negotiable: true,
  features: ["delivery", "warranty", "original_box", "accessories"]
};

// Sample reviews
const sampleReviews = [
  {
    id: 1,
    reviewer: { name: "Sarah Ahmed", avatar: "https://ui-avatars.com/api/?name=Sarah+Ahmed&background=ff3d81&color=fff", role: "Electrical Engineering, 2nd Year" },
    rating: 5,
    text: "Excellent laptop! Ahmed was very responsive and let me test it thoroughly before buying. The MacBook works perfectly, battery life is amazing. Highly recommend this seller!",
    date: "3 days ago",
    verified: true,
    sellerReply: null
  },
  {
    id: 2,
    reviewer: { name: "Rahul Karim", avatar: "https://ui-avatars.com/api/?name=Rahul+Karim&background=22d3ee&color=fff", role: "Business Administration, 3rd Year" },
    rating: 5,
    text: "Smooth transaction. Met at the library, laptop was exactly as described. Ahmed even included a laptop sleeve! Great experience overall.",
    date: "1 week ago",
    verified: true,
    sellerReply: "Thanks Rahul! Glad you're happy with it. Good luck with your studies!"
  },
  {
    id: 3,
    reviewer: { name: "Nusrat Jahan", avatar: "https://ui-avatars.com/api/?name=Nusrat+Jahan&background=f59e0b&color=fff", role: "Pharmacy, 1st Year" },
    rating: 4,
    text: "Good laptop for the price. Minor scratch on bottom as mentioned. Ahmed was honest about condition. Would buy from again.",
    date: "2 weeks ago",
    verified: true,
    sellerReply: null
  },
  {
    id: 4,
    reviewer: { name: "Tanvir Islam", avatar: "https://ui-avatars.com/api/?name=Tanvir+Islam&background=10b981&color=fff", role: "Civil Engineering, 4th Year" },
    rating: 5,
    text: "Best deal I found on campus! MacBook runs all my engineering software perfectly. Seller was punctual and professional.",
    date: "3 weeks ago",
    verified: true,
    sellerReply: null
  },
  {
    id: 5,
    reviewer: { name: "New Buyer", avatar: "https://ui-avatars.com/api/?name=New+Buyer&background=8b3dff&color=fff", role: "Computer Science, 1st Year" },
    rating: 5,
    text: "Amazing condition, fast response time. Highly recommended!",
    date: "1 month ago",
    verified: true,
    sellerReply: "Thank you! Enjoy your new MacBook!"
  }
];

// Related listings
const relatedListings = [
  { id: 11, title: "Mechanical Keyboard - Keychron K2", price: 8500, image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=400", condition: "like_new", rating: 4.8, department: "Computer Science" },
  { id: 12, title: "USB-C Hub - Anker 7-in-1", price: 3200, image: "https://images.unsplash.com/photo-1625849149099-3c7a4a3c4c8b?w=400", condition: "new", rating: 4.7, department: "Computer Science" },
  { id: 13, title: "Monitor 27\" 4K - Dell UltraSharp", price: 28000, image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400", condition: "good", rating: 4.9, department: "Computer Science" },
  { id: 14, title: "Wireless Mouse - Logitech MX Master 3S", price: 5500, image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=400", condition: "like_new", rating: 4.8, department: "Electrical Engineering" },
  { id: 15, title: "Laptop Stand - Aluminum Adjustable", price: 1800, image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400", condition: "new", rating: 4.6, department: "Business Administration" },
  { id: 16, title: "External SSD 1TB - Samsung T7", price: 7200, image: "https://images.unsplash.com/photo-1597872208339-9a89b53332ef?w=400", condition: "like_new", rating: 4.9, department: "Computer Science" }
];

// State
let currentSlide = 0;
let currentLightboxSlide = 0;
let currentRating = 0;
let zoomLevel = 1;
let rotation = 0;

// DOM Elements
const coverflowTrack = document.getElementById('coverflow-track');
const galleryThumbnails = document.getElementById('gallery-thumbnails');
const galleryPrev = document.getElementById('gallery-prev');
const galleryNext = document.getElementById('gallery-next');
const zoomInBtn = document.getElementById('zoom-in');
const zoomOutBtn = document.getElementById('zoom-out');
const rotateLeftBtn = document.getElementById('rotate-left');
const rotateRightBtn = document.getElementById('rotate-right');
const resetViewBtn = document.getElementById('reset-view');
const fullscreenBtn = document.getElementById('fullscreen-btn');

const chatDrawer = document.getElementById('chat-drawer');
const chatDrawerBackdrop = document.getElementById('chat-drawer-backdrop');
const chatDrawerClose = document.getElementById('chat-drawer-close');
const contactSellerBtn = document.getElementById('contact-seller-btn');
const messageSellerBtn = document.getElementById('message-seller-btn');
const chatInputForm = document.getElementById('chat-input-form');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');

const shareModal = document.getElementById('share-modal');
const shareModalClose = document.getElementById('share-modal-close');
const shareBtn = document.getElementById('share-btn');
const shareOptions = document.querySelectorAll('.share-option');
const shareLinkContainer = document.getElementById('share-link-container');
const shareLink = document.getElementById('share-link');
const copyLinkBtn = document.getElementById('copy-link-btn');

const reportModal = document.getElementById('report-modal');
const reportModalClose = document.getElementById('report-modal-close');
const reportBtn = document.getElementById('report-btn');
const reportForm = document.getElementById('report-form');

const lightbox = document.getElementById('lightbox');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxPrev = document.getElementById('lightbox-prev');
const lightboxNext = document.getElementById('lightbox-next');
const lightboxImage = document.getElementById('lightbox-image');
const lightboxThumbs = document.getElementById('lightbox-thumbs');

const starRatingInput = document.getElementById('star-rating-input');
const starBtns = document.querySelectorAll('.star-btn');
const reviewText = document.getElementById('review-text');
const submitReviewBtn = document.getElementById('submit-review-btn');
const reviewsList = document.getElementById('reviews-list');

const favoriteBtn = document.getElementById('favorite-btn');
const addToCartBtn = document.getElementById('add-to-cart-btn');
const relatedTrack = document.getElementById('related-track');
const relatedPrev = document.querySelector('.related-nav.prev');
const relatedNext = document.querySelector('.related-nav.next');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initCoverflow();
  initThumbnails();
  initGalleryControls();
  initChatDrawer();
  initShareModal();
  initReportModal();
  initLightbox();
  initStarRating();
  initReviews();
  initRelatedSlider();
  initActionButtons();
  initKeyboardNavigation();
});

// Coverflow Gallery
function initCoverflow() {
  coverflowTrack.innerHTML = listingData.images.map((img, index) => `
    <div class="coverflow-slide ${index === 0 ? 'active' : ''} ${index === 1 ? 'next' : ''} ${index === listingData.images.length - 1 ? 'prev' : ''}" data-index="${index}">
      <img src="${img}" alt="${listingData.title} - Image ${index + 1}" loading="${index === 0 ? 'eager' : 'lazy'}">
    </div>
  `).join('');

  updateCoverflow();
}

function updateCoverflow() {
  const slides = coverflowTrack.querySelectorAll('.coverflow-slide');
  slides.forEach((slide, index) => {
    slide.classList.remove('active', 'prev', 'next');
    const diff = (index - currentSlide + slides.length) % slides.length;
    if (diff === 0) slide.classList.add('active');
    else if (diff === 1) slide.classList.add('next');
    else if (diff === slides.length - 1) slide.classList.add('prev');
  });

  // Update thumbnails
  document.querySelectorAll('.thumbnail-btn').forEach((btn, index) => {
    btn.classList.toggle('active', index === currentSlide);
  });
}

function goToSlide(index) {
  const slides = coverflowTrack.querySelectorAll('.coverflow-slide');
  if (index < 0) index = slides.length - 1;
  if (index >= slides.length) index = 0;

  currentSlide = index;
  updateCoverflow();

  // Animate with GSAP if available
  if (typeof gsap !== 'undefined') {
    gsap.to(slides, {
      opacity: 0.6,
      scale: 0.85,
      duration: 0.4,
      ease: 'power2.out'
    });
    gsap.to(slides[currentSlide], {
      opacity: 1,
      scale: 1,
      duration: 0.4,
      ease: 'power2.out'
    });
  }
}

function nextSlide() { goToSlide(currentSlide + 1); }
function prevSlide() { goToSlide(currentSlide - 1); }

// Thumbnails
function initThumbnails() {
  galleryThumbnails.innerHTML = listingData.images.map((img, index) => `
    <button class="thumbnail-btn ${index === 0 ? 'active' : ''}" data-index="${index}" role="tab" aria-selected="${index === 0}" aria-label="View image ${index + 1}">
      <img src="${img}" alt="" loading="lazy">
    </button>
  `).join('');

  galleryThumbnails.querySelectorAll('.thumbnail-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      goToSlide(parseInt(btn.dataset.index));
    });
  });

  // Scroll to active thumbnail
  const activeThumb = galleryThumbnails.querySelector('.thumbnail-btn.active');
  if (activeThumb) {
    activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center' });
  }
}

// Gallery Controls
function initGalleryControls() {
  galleryPrev.addEventListener('click', prevSlide);
  galleryNext.addEventListener('click', nextSlide);

  zoomInBtn.addEventListener('click', () => adjustZoom(1.2));
  zoomOutBtn.addEventListener('click', () => adjustZoom(0.8));
  rotateLeftBtn.addEventListener('click', () => adjustRotation(-90));
  rotateRightBtn.addEventListener('click', () => adjustRotation(90));
  resetViewBtn.addEventListener('click', resetView);
  fullscreenBtn.addEventListener('click', openLightbox);

  // Wheel zoom on active slide
  coverflowTrack.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      adjustZoom(e.deltaY < 0 ? 1.1 : 0.9);
    }
  }, { passive: false });
}

function adjustZoom(factor) {
  zoomLevel = Math.max(0.5, Math.min(3, zoomLevel * factor));
  applyTransform();
}

function adjustRotation(degrees) {
  rotation = (rotation + degrees) % 360;
  applyTransform();
}

function resetView() {
  zoomLevel = 1;
  rotation = 0;
  applyTransform();
}

function applyTransform() {
  const activeSlide = coverflowTrack.querySelector('.coverflow-slide.active img');
  if (activeSlide) {
    activeSlide.style.transform = `scale(${zoomLevel}) rotate(${rotation}deg)`;
  }
  const lightboxImg = lightboxImage;
  if (lightboxImg && lightbox.classList.contains('open')) {
    lightboxImg.style.transform = `scale(${zoomLevel}) rotate(${rotation}deg)`;
  }
}

// Lightbox
function initLightbox() {
  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
  lightboxNext.addEventListener('click', () => navigateLightbox(1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Build thumbnails
  lightboxThumbs.innerHTML = listingData.images.map((img, index) => `
    <button class="${index === 0 ? 'active' : ''}" data-index="${index}" aria-label="View image ${index + 1}">
      <img src="${img}" alt="">
    </button>
  `).join('');

  lightboxThumbs.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      currentLightboxSlide = parseInt(btn.dataset.index);
      updateLightbox();
    });
  });
}

function openLightbox(index = currentSlide) {
  currentLightboxSlide = index;
  updateLightbox();
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
  resetView();
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
  resetView();
}

function navigateLightbox(direction) {
  const total = listingData.images.length;
  currentLightboxSlide = (currentLightboxSlide + direction + total) % total;
  updateLightbox();
}

function updateLightbox() {
  lightboxImage.src = listingData.images[currentLightboxSlide];
  lightboxImage.alt = `${listingData.title} - Image ${currentLightboxSlide + 1}`;

  lightboxThumbs.querySelectorAll('button').forEach((btn, index) => {
    btn.classList.toggle('active', index === currentLightboxSlide);
  });

  // Scroll thumb into view
  const activeThumb = lightboxThumbs.querySelector('button.active');
  if (activeThumb) {
    activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center' });
  }
}

// Keyboard Navigation
function initKeyboardNavigation() {
  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('open')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigateLightbox(-1);
      if (e.key === 'ArrowRight') navigateLightbox(1);
      return;
    }

    if (chatDrawer.classList.contains('open')) {
      if (e.key === 'Escape') closeChatDrawer();
      return;
    }

    if (shareModal.classList.contains('open') || reportModal.classList.contains('open')) {
      if (e.key === 'Escape') {
        closeShareModal();
        closeReportModal();
      }
      return;
    }

    // Gallery navigation
    if (e.key === 'ArrowLeft') prevSlide();
    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === ' ') {
      e.preventDefault();
      openLightbox();
    }
  });
}

// Chat Drawer
function initChatDrawer() {
  contactSellerBtn.addEventListener('click', openChatDrawer);
  messageSellerBtn.addEventListener('click', openChatDrawer);
  chatDrawerClose.addEventListener('click', closeChatDrawer);
  chatDrawerBackdrop.addEventListener('click', closeChatDrawer);

  chatInputForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const message = chatInput.value.trim();
    if (!message) return;
    sendMessage(message);
    chatInput.value = '';
  });
}

function openChatDrawer() {
  chatDrawer.classList.add('open');
  document.body.style.overflow = 'hidden';
  setTimeout(() => chatInput.focus(), 300);
}

function closeChatDrawer() {
  chatDrawer.classList.remove('open');
  document.body.style.overflow = '';
}

function sendMessage(text) {
  const messageEl = document.createElement('div');
  messageEl.className = 'chat-message sent';
  messageEl.innerHTML = `
    <div class="message-content">
      <div class="message-text">${escapeHtml(text)}</div>
      <div class="message-time">Just now</div>
    </div>
  `;
  chatMessages.appendChild(messageEl);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  // Simulate reply after 1-2 seconds
  setTimeout(() => {
    const replies = [
      "Thanks for your message! I'm available to meet at the library tomorrow between 10am-2pm. Does that work?",
      "Great! The MacBook is still available. I can also meet at the CSE department lobby. What time suits you?",
      "Perfect! Let me know when you're free. I'll bring the charger and box too.",
      "Sounds good. I'll be at the library tomorrow around 11am. See you there!"
    ];
    const reply = replies[Math.floor(Math.random() * replies.length)];
    receiveMessage(reply);
  }, 1000 + Math.random() * 1000);
}

function receiveMessage(text) {
  const messageEl = document.createElement('div');
  messageEl.className = 'chat-message received';
  messageEl.innerHTML = `
    <div class="message-avatar">
      <img src="${listingData.seller.avatar}" alt="${listingData.seller.name}">
    </div>
    <div class="message-content">
      <div class="message-sender">${listingData.seller.name}</div>
      <div class="message-text">${escapeHtml(text)}</div>
      <div class="message-time">Just now</div>
    </div>
  `;
  chatMessages.appendChild(messageEl);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Share Modal
function initShareModal() {
  shareBtn.addEventListener('click', openShareModal);
  shareModalClose.addEventListener('click', closeShareModal);
  shareModal.addEventListener('click', (e) => { if (e.target === shareModal) closeShareModal(); });

  shareOptions.forEach(option => {
    option.addEventListener('click', () => shareVia(option.dataset.platform));
  });

  copyLinkBtn.addEventListener('click', copyShareLink);
}

function openShareModal() {
  shareModal.classList.add('open');
  shareLinkContainer.classList.add('hidden');
  document.body.style.overflow = 'hidden';

  // Generate share link
  const url = window.location.href;
  shareLink.value = url;
}

function closeShareModal() {
  shareModal.classList.remove('open');
  document.body.style.overflow = '';
}

function shareVia(platform) {
  const url = encodeURIComponent(window.location.href);
  const title = encodeURIComponent(listingData.title);
  const text = encodeURIComponent(`Check out this listing: ${listingData.title} for ৳${listingData.price.toLocaleString()}`);

  let shareUrl = '';
  switch (platform) {
    case 'facebook': shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`; break;
    case 'twitter': shareUrl = `https://twitter.com/intent/tweet?url=${url}&text=${text}`; break;
    case 'whatsapp': shareUrl = `https://wa.me/?text=${text}%20${url}`; break;
    case 'messenger': shareUrl = `fb-messenger://share/?link=${url}&app_id=YOUR_APP_ID`; break;
    case 'email': shareUrl = `mailto:?subject=${title}&body=${text}%0A%0A${url}`; break;
    case 'copy': copyShareLink(); return;
  }

  if (shareUrl) window.open(shareUrl, '_blank', 'width=600,height=400');
  if (window.showToast) window.showToast(`Sharing via ${platform.charAt(0).toUpperCase() + platform.slice(1)}...`, 'info');
}

function copyShareLink() {
  navigator.clipboard.writeText(shareLink.value).then(() => {
    shareLinkContainer.classList.remove('hidden');
    if (window.showToast) window.showToast('Link copied to clipboard!', 'success');
    copyLinkBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
    setTimeout(() => copyLinkBtn.innerHTML = '<i class="fa-solid fa-copy"></i>', 2000);
  }).catch(() => {
    if (window.showToast) window.showToast('Failed to copy link', 'error');
  });
}

// Report Modal
function initReportModal() {
  reportBtn.addEventListener('click', openReportModal);
  reportModalClose.addEventListener('click', closeReportModal);
  reportModal.addEventListener('click', (e) => { if (e.target === reportModal) closeReportModal(); });
  reportForm.addEventListener('submit', submitReport);
}

function openReportModal() {
  reportModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeReportModal() {
  reportModal.classList.remove('open');
  document.body.style.overflow = '';
  reportForm.reset();
}

function submitReport(e) {
  e.preventDefault();
  const formData = new FormData(reportForm);
  const reason = formData.get('reason');
  const description = formData.get('description');

  // In production, send to API
  console.log('Report submitted:', { listingId: listingData.id, reason, description });

  closeReportModal();
  if (window.showToast) window.showToast('Report submitted successfully. Our team will review it.', 'success');
}

// Star Rating Input
function initStarRating() {
  starBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentRating = parseInt(btn.dataset.rating);
      updateStarRating();
    });

    btn.addEventListener('mouseenter', () => {
      const rating = parseInt(btn.dataset.rating);
      highlightStars(rating);
    });
  });

  starRatingInput.addEventListener('mouseleave', () => {
    updateStarRating();
  });
}

function highlightStars(rating) {
  starBtns.forEach((btn, index) => {
    const isActive = index < rating;
    btn.classList.toggle('active', isActive);
    btn.querySelector('i').className = isActive ? 'fa-solid fa-star' : 'fa-regular fa-star';
  });
}

function updateStarRating() {
  starBtns.forEach((btn, index) => {
    const isActive = index < currentRating;
    btn.classList.toggle('active', isActive);
    btn.querySelector('i').className = isActive ? 'fa-solid fa-star' : 'fa-regular fa-star';
  });
}

// Reviews
function initReviews() {
  renderReviews();
  submitReviewBtn.addEventListener('click', submitReview);
}

function renderReviews() {
  reviewsList.innerHTML = sampleReviews.map(review => createReviewCard(review)).join('');
}

function createReviewCard(review) {
  const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
  return `
    <article class="review-card">
      <div class="review-header">
        <div class="reviewer-info">
          <img src="${review.reviewer.avatar}" alt="${review.reviewer.name}" class="reviewer-avatar">
          <div>
            <div class="reviewer-name">${review.reviewer.name}</div>
            <div class="reviewer-role">${review.reviewer.role}</div>
          </div>
        </div>
        <div>
          <div class="review-rating">${stars}</div>
          <div class="review-date">${review.date}</div>
        </div>
      </div>
      <p class="review-text">${escapeHtml(review.text)}</p>
      ${review.verified ? '<span class="badge badge-primary" style="font-size: var(--text-xs);"><i class="fa-solid fa-shield-check"></i> Verified Purchase</span>' : ''}
      ${review.sellerReply ? `
        <div class="review-seller-reply">
          <strong><i class="fa-solid fa-reply"></i> Seller's Reply:</strong>
          <p>${escapeHtml(review.sellerReply)}</p>
        </div>
      ` : ''}
    </article>
  `;
}

function submitReview() {
  if (currentRating === 0) {
    if (window.showToast) window.showToast('Please select a rating', 'warning');
    return;
  }

  if (!reviewText.value.trim()) {
    if (window.showToast) window.showToast('Please write a review', 'warning');
    return;
  }

  const newReview = {
    id: Date.now(),
    reviewer: { name: 'You', avatar: 'https://ui-avatars.com/api/?name=You&background=8b3dff&color=fff', role: 'Current User' },
    rating: currentRating,
    text: reviewText.value.trim(),
    date: 'Just now',
    verified: true,
    sellerReply: null
  };

  sampleReviews.unshift(newReview);
  renderReviews();

  currentRating = 0;
  reviewText.value = '';
  updateStarRating();

  if (window.showToast) window.showToast('Review submitted! Thank you for your feedback.', 'success');
}

// Related Listings Slider
function initRelatedSlider() {
  relatedTrack.innerHTML = relatedListings.map(listing => `
    <article class="related-card listing-card glass-card" data-tilt>
      <div class="card-image-wrapper">
        <img src="${listing.image}" alt="${listing.title}" class="card-image" loading="lazy">
        <div class="card-badges">
          <div class="card-badge-left">
            <span class="badge badge-condition-${listing.condition}">${formatCondition(listing.condition)}</span>
          </div>
          <div class="card-badge-right">
            <span class="badge badge-rating"><i class="fa-solid fa-star"></i> ${listing.rating}</span>
          </div>
        </div>
      </div>
      <div class="card-body">
        <h3 class="card-title">${listing.title}</h3>
        <div class="card-bottom">
          <div class="card-price">
            <span class="price-current">৳${listing.price.toLocaleString()}</span>
          </div>
          <div class="card-seller">
            <span class="small" style="color: var(--color-text-muted);">${listing.department}</span>
          </div>
        </div>
      </div>
      <div class="card-footer">
        <a href="details.html?id=${listing.id}" class="btn btn-primary btn-sm w-full">View Details</a>
      </div>
    </article>
  `).join('');

  // Initialize vanilla-tilt
  if (typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(document.querySelectorAll('[data-tilt]'), {
      max: 15, speed: 400, glare: true, 'max-glare': 0.3, perspective: 1000, scale: 1.02
    });
  }

  // Navigation
  let relatedIndex = 0;
  const cardWidth = 280 + 20; // card + gap
  const visibleCards = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1;
  const maxRelatedIndex = Math.max(0, relatedListings.length - visibleCards);

  function updateRelatedSlider() {
    relatedTrack.style.transform = `translateX(-${relatedIndex * cardWidth}px)`;
    relatedPrev.style.opacity = relatedIndex === 0 ? '0.5' : '1';
    relatedNext.style.opacity = relatedIndex >= maxRelatedIndex ? '0.5' : '1';
    relatedPrev.style.pointerEvents = relatedIndex === 0 ? 'none' : 'auto';
    relatedNext.style.pointerEvents = relatedIndex >= maxRelatedIndex ? 'none' : 'auto';
  }

  relatedPrev.addEventListener('click', () => {
    if (relatedIndex > 0) { relatedIndex--; updateRelatedSlider(); }
  });

  relatedNext.addEventListener('click', () => {
    if (relatedIndex < maxRelatedIndex) { relatedIndex++; updateRelatedSlider(); }
  });

  // Touch swipe
  let touchStartX = 0;
  relatedTrack.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  relatedTrack.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0 && relatedIndex < maxRelatedIndex) relatedIndex++;
      else if (diff < 0 && relatedIndex > 0) relatedIndex--;
      updateRelatedSlider();
    }
  }, { passive: true });

  window.addEventListener('resize', () => {
    const newVisible = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1;
    maxRelatedIndex = Math.max(0, relatedListings.length - newVisible);
    if (relatedIndex > maxRelatedIndex) relatedIndex = maxRelatedIndex;
    updateRelatedSlider();
  });

  updateRelatedSlider();
}

// Action Buttons
function initActionButtons() {
  // Favorite
  favoriteBtn.addEventListener('click', () => {
    favoriteBtn.classList.toggle('active');
    const icon = favoriteBtn.querySelector('i');
    icon.className = favoriteBtn.classList.contains('active') ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
    if (window.showToast) {
      window.showToast(favoriteBtn.classList.contains('active') ? 'Added to favorites ❤️' : 'Removed from favorites', 'success');
    }
  });

  // Add to Cart
  addToCartBtn.addEventListener('click', () => {
    if (window.showToast) window.showToast('Added to cart! 🛒', 'success');
    // Update cart count
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
      const count = parseInt(cartCount.textContent) + 1;
      cartCount.textContent = count;
      cartCount.style.display = 'flex';
    }
  });
}

// Utility Functions
function formatCondition(condition) {
  const labels = { new: 'New', like_new: 'Like New', good: 'Good', fair: 'Fair', poor: 'Poor' };
  return labels[condition] || condition;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Make functions globally accessible for inline handlers
window.goToSlide = goToSlide;
window.nextSlide = nextSlide;
window.prevSlide = prevSlide;
window.openLightbox = openLightbox;
window.closeLightbox = closeLightbox;
window.openChatDrawer = openChatDrawer;
window.closeChatDrawer = closeChatDrawer;
window.openShareModal = openShareModal;
window.closeShareModal = closeShareModal;
window.openReportModal = openReportModal;
window.closeReportModal = closeReportModal;