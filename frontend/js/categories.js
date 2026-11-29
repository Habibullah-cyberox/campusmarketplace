/**
 * Categories Page JavaScript
 * Handles: Category cards, subcategories, departments, filtering
 */

import { showToast } from './core-interactions.js';

const CATEGORIES = [
  { id: 'books-textbooks', name: 'Books & Textbooks', icon: 'fa-book', count: 342, color: '#8b3dff', subcategories: ['Engineering Textbooks', 'Medical Books', 'Business Books', 'Law Books', 'Arts & Humanities', 'Exam Prep', 'Reference Books', 'Used Textbooks'] },
  { id: 'electronics', name: 'Electronics', icon: 'fa-laptop', count: 187, color: '#ff3d81', subcategories: ['Phones & Tablets', 'Laptops & Accessories', 'Audio & Headphones', 'Gaming', 'Cameras', 'Wearables', 'Smart Home', 'Components'] },
  { id: 'laptops-accessories', name: 'Laptops & Accessories', icon: 'fa-laptop', count: 156, color: '#22d3ee', subcategories: ['Laptops', 'Chargers', 'Laptop Bags', 'Stands & Docks', 'External Drives', 'Mouse & Keyboards', 'Screen Protectors', 'Cooling Pads'] },
  { id: 'calculators', name: 'Calculators', icon: 'fa-calculator', count: 45, color: '#f59e0b', subcategories: ['Scientific', 'Graphing', 'Financial', 'Basic', 'Engineering Approved', 'Exam Approved', 'Accessories'] },
  { id: 'stationery', name: 'Stationery', icon: 'fa-pen', count: 203, color: '#ef4444', subcategories: ['Notebooks & Journals', 'Pens & Pencils', 'Highlighters & Markers', 'Planners & Organizers', 'Folders & Binders', 'Sticky Notes', 'Desk Accessories', 'Art Supplies'] },
  { id: 'fashion-clothing', name: 'Fashion & Clothing', icon: 'fa-tshirt', count: 134, color: '#8b3dff', subcategories: ['T-Shirts & Tops', 'Hoodies & Sweatshirts', 'Jackets', 'Pants & Jeans', 'Dresses & Skirts', 'Shoes', 'Accessories', 'Traditional Wear'] },
  { id: 'furniture', name: 'Furniture', icon: 'fa-couch', count: 89, color: '#22d3ee', subcategories: ['Desks & Tables', 'Chairs', 'Beds & Mattresses', 'Shelves & Storage', 'Sofas', 'Room Dividers', 'Decor', 'Hostel Essentials'] },
  { id: 'hostel-essentials', name: 'Hostel Essentials', icon: 'fa-bed', count: 167, color: '#f59e0b', subcategories: ['Bedding', 'Storage Solutions', 'Laundry', 'Kitchen Appliances', 'Bathroom Essentials', 'Cleaning Supplies', 'Room Decor', 'Study Lamps'] },
  { id: 'sports-equipment', name: 'Sports Equipment', icon: 'fa-dumbbell', count: 78, color: '#22c55e', subcategories: ['Fitness & Gym', 'Cricket', 'Football', 'Badminton', 'Table Tennis', 'Yoga & Pilates', 'Outdoor Gear', 'Supplements'] },
  { id: 'bicycles', name: 'Bicycles', icon: 'fa-bicycle', count: 34, color: '#ef4444', subcategories: ['Road Bikes', 'Mountain Bikes', 'Hybrid Bikes', 'Folding Bikes', 'Electric Bikes', 'Accessories', 'Parts', 'Locks & Security'] },
  { id: 'lab-equipment', name: 'Lab Equipment', icon: 'fa-flask', count: 92, color: '#8b3dff', subcategories: ['Glassware', 'Instruments', 'Safety Gear', 'Chemicals', 'Models & Charts', 'Microscopes', 'Measuring Tools', 'Consumables'] },
  { id: 'art-crafts', name: 'Art & Crafts', icon: 'fa-palette', count: 56, color: '#ff3d81', subcategories: ['Drawing & Sketching', 'Painting Supplies', 'Craft Materials', 'Calligraphy', 'DIY Kits', 'Sculpture', 'Photography', 'Digital Art Tools'] },
  { id: 'other', name: 'Other Products', icon: 'fa-box', count: 41, color: '#6b7280', subcategories: ['Miscellaneous', 'Collectibles', 'Gift Items', 'Seasonal', 'Free Items', 'Services'] }
];

const DEPARTMENTS = [
  { id: 'computer-science', name: 'Computer Science & Engineering', icon: 'fa-code', count: 892 },
  { id: 'electrical-engineering', name: 'Electrical & Electronic Engineering', icon: 'fa-bolt', count: 567 },
  { id: 'business-administration', name: 'Business Administration', icon: 'fa-briefcase', count: 445 },
  { id: 'pharmacy', name: 'Pharmacy', icon: 'fa-pills', count: 334 },
  { id: 'civil-engineering', name: 'Civil Engineering', icon: 'fa-building', count: 298 },
  { id: 'mechanical-engineering', name: 'Mechanical Engineering', icon: 'fa-cog', count: 276 },
  { id: 'architecture', name: 'Architecture', icon: 'fa-drafting-compass', count: 189 },
  { id: 'economics', name: 'Economics', icon: 'fa-chart-line', count: 156 },
  { id: 'english', name: 'English', icon: 'fa-book-open', count: 134 },
  { id: 'law', name: 'Law', icon: 'fa-gavel', count: 112 }
];

document.addEventListener('DOMContentLoaded', () => {
  renderCategories();
  renderSubcategories();
  renderDepartments();
  initAnimations();
});

function renderCategories() {
  const grid = document.getElementById('categories-grid');
  if (!grid) return;

  grid.innerHTML = CATEGORIES.map((cat, index) => `
    <article class="category-card-3d glass-card" role="listitem" data-tilt data-aos="fade-up" data-aos-delay="${(index % 6) * 100}" style="--card-color: ${cat.color};">
      <a href="listings.html?category=${cat.id}" class="category-card-link">
        <div class="category-card-icon" style="background: linear-gradient(135deg, ${cat.color}, ${adjustColor(cat.color, -20)})">
          <i class="fa-solid ${cat.icon}"></i>
        </div>
        <h3 class="category-card-name">${cat.name}</h3>
        <span class="category-card-count">${cat.count} items</span>
        <div class="category-card-arrow"><i class="fa-solid fa-chevron-right"></i></div>
      </a>
    </article>
  `).join('');

  // Initialize VanillaTilt for new cards
  if (typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(document.querySelectorAll('#categories-grid [data-tilt]'), {
      max: 15, speed: 400, glare: true, 'max-glare': 0.3, perspective: 1000, scale: 1.02
    });
  }
}

function renderSubcategories() {
  const grid = document.getElementById('subcategories-grid');
  if (!grid) return;

  // Show top subcategories from all categories
  const topSubcategories = CATEGORIES.flatMap(cat =>
    cat.subcategories.slice(0, 3).map(sub => ({ category: cat.id, categoryName: cat.name, name: sub }))
  ).slice(0, 12);

  grid.innerHTML = topSubcategories.map((sub, index) => `
    <a href="listings.html?category=${sub.category}&subcategory=${encodeURIComponent(sub.name)}" class="subcategory-card glass-card" data-aos="fade-up" data-aos-delay="${(index % 4) * 100}">
      <span class="subcategory-name">${sub.name}</span>
      <span class="subcategory-parent">${sub.categoryName}</span>
    </a>
  `).join('');
}

function renderDepartments() {
  const grid = document.getElementById('departments-grid');
  if (!grid) return;

  grid.innerHTML = DEPARTMENTS.map((dept, index) => `
    <a href="listings.html?department=${dept.id}" class="department-card glass-card" data-aos="fade-up" data-aos-delay="${(index % 5) * 100}">
      <div class="department-icon">
        <i class="fa-solid ${dept.icon}"></i>
      </div>
      <h3 class="department-name">${dept.name}</h3>
      <span class="department-count">${dept.count} listings</span>
    </a>
  `).join('');
}

function adjustColor(color, amount) {
  const hex = color.replace('#', '');
  const num = parseInt(hex, 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
  const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

function initAnimations() {
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 600,
      easing: 'ease-out-cubic',
      once: true,
      disable: window.matchMedia('(prefers-reduced-motion: reduce)').matches
    });
  }

  // GSAP animations for category cards
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.utils.toArray('.category-card-3d').forEach((card, i) => {
      gsap.fromTo(card,
        { opacity: 0, y: 40, scale: 0.9 },
        {
          opacity: 1, y: 0, scale: 1,
          duration: 0.6, delay: i * 0.05,
          ease: 'back.out(1.5)',
          scrollTrigger: { trigger: card, start: 'top 85%', toggleActions: 'play none none reverse' }
        }
      );
    });

    gsap.utils.toArray('.subcategory-card').forEach((card, i) => {
      gsap.fromTo(card,
        { opacity: 0, y: 30 },
        {
          opacity: 1, y: 0,
          duration: 0.5, delay: i * 0.03,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 90%', toggleActions: 'play none none reverse' }
        }
      );
    });

    gsap.utils.toArray('.department-card').forEach((card, i) => {
      gsap.fromTo(card,
        { opacity: 0, y: 30, scale: 0.95 },
        {
          opacity: 1, y: 0, scale: 1,
          duration: 0.5, delay: i * 0.04,
          ease: 'back.out(1.2)',
          scrollTrigger: { trigger: card, start: 'top 90%', toggleActions: 'play none none reverse' }
        }
      );
    });

    // Counter animations
    gsap.utils.toArray('.story-stat .stat-value').forEach(el => {
      const target = parseFloat(el.dataset.target) || 0;
      const suffix = el.dataset.suffix || '';
      const isDecimal = target % 1 !== 0;

      gsap.fromTo(el, { textContent: 0 },
        {
          textContent: target,
          duration: 2,
          ease: 'power3.out',
          snap: { textContent: isDecimal ? 0.1 : 1 },
          scrollTrigger: { trigger: el, start: 'top 80%', toggleActions: 'play none none reverse' },
          onUpdate: function() {
            el.textContent = (isDecimal ? this.targets()[0].textContent.toFixed(1) : Math.floor(this.targets()[0].textContent)) + suffix;
          }
        }
      );
    });
  }
}

export { CATEGORIES, DEPARTMENTS };