// Prisma Seed Script for CampusMarket
// Run with: npx prisma db seed

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Hash passwords
  const adminPassword = await bcrypt.hash('Admin@123', 12);
  const teacherPassword = await bcrypt.hash('Teacher@123', 12);
  const studentPassword = await bcrypt.hash('Student@123', 12);

  // ============================================
  // SETTINGS
  // ============================================
  const settings = [
    { key: 'site_name', value: 'Uttara University Campus Marketplace', type: 'string', description: 'Site name', isPublic: true },
    { key: 'site_tagline', value: 'Your Campus. Your Marketplace.', type: 'string', description: 'Site tagline', isPublic: true },
    { key: 'university_email_domain', value: '@uttarauniversity.edu.bd', type: 'string', description: 'Allowed email domain', isPublic: true },
    { key: 'max_listing_images', value: '10', type: 'number', description: 'Maximum images per listing', isPublic: true },
    { key: 'max_image_size_mb', value: '5', type: 'number', description: 'Maximum image size in MB', isPublic: true },
    { key: 'listing_expiry_days', value: '30', type: 'number', description: 'Default listing expiry in days', isPublic: true },
    { key: 'platform_fee_percent', value: '5', type: 'number', description: 'Platform fee percentage', isPublic: false },
    { key: 'featured_listing_fee', value: '100', type: 'number', description: 'Fee for featured listing (BDT)', isPublic: false },
    { key: 'max_chat_per_day', value: '50', type: 'number', description: 'Max chat messages per day per user', isPublic: false },
    { key: 'enable_email_notifications', value: 'true', type: 'boolean', description: 'Enable email notifications', isPublic: false },
    { key: 'maintenance_mode', value: 'false', type: 'boolean', description: 'Site maintenance mode', isPublic: true },
  ];

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: setting,
      create: setting,
    });
  }
  console.log('✅ Settings seeded');

  // ============================================
  // CATEGORIES
  // ============================================
  const categories = [
    { name: 'Books & Textbooks', slug: 'books-textbooks', icon: 'fa-book', description: 'Academic books, textbooks, study guides', sortOrder: 1 },
    { name: 'Electronics', slug: 'electronics', icon: 'fa-laptop', description: 'Laptops, phones, tablets, accessories', sortOrder: 2 },
    { name: 'Laptops & Accessories', slug: 'laptops-accessories', icon: 'fa-laptop', description: 'Laptops, chargers, bags, peripherals', sortOrder: 3 },
    { name: 'Calculators', slug: 'calculators', icon: 'fa-calculator', description: 'Scientific, graphing, financial calculators', sortOrder: 4 },
    { name: 'Stationery', slug: 'stationery', icon: 'fa-pen', description: 'Pens, notebooks, organizers, supplies', sortOrder: 5 },
    { name: 'Clothing & Accessories', slug: 'clothing-accessories', icon: 'fa-tshirt', description: 'Clothes, shoes, bags, accessories', sortOrder: 6 },
    { name: 'Furniture', slug: 'furniture', icon: 'fa-couch', description: 'Desks, chairs, shelves, dorm furniture', sortOrder: 7 },
    { name: 'Hostel Essentials', slug: 'hostel-essentials', icon: 'fa-bed', description: 'Bedding, storage, kitchen, bathroom items', sortOrder: 8 },
    { name: 'Sports Equipment', slug: 'sports-equipment', icon: 'fa-dumbbell', description: 'Gym equipment, sports gear, bicycles', sortOrder: 9 },
    { name: 'Bicycles', slug: 'bicycles', icon: 'fa-bicycle', description: 'Bikes, accessories, parts, locks', sortOrder: 10 },
    { name: 'Lab Equipment', slug: 'lab-equipment', icon: 'fa-flask', description: 'Scientific equipment, lab coats, tools', sortOrder: 11 },
    { name: 'Art & Crafts', slug: 'art-crafts', icon: 'fa-palette', description: 'Art supplies, craft materials, DIY kits', sortOrder: 12 },
    { name: 'Other Products', slug: 'other', icon: 'fa-box', description: 'Miscellaneous items', sortOrder: 13 },
    { name: 'Services', slug: 'services', icon: 'fa-concierge-bell', description: 'Tutoring, printing, design, freelance', sortOrder: 14 },
    { name: 'Notes & Study Materials', slug: 'notes-study-materials', icon: 'fa-file-alt', description: 'Lecture notes, summaries, past papers', sortOrder: 15 },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
  }
  console.log('✅ Categories seeded');

  // ============================================
  // USERS
  // ============================================
  // Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@uttarauniversity.edu.bd' },
    update: {},
    create: {
      role: 'ADMIN',
      marketplaceRole: 'BUYER',
      fullName: 'System Administrator',
      universityId: 'ADMIN001',
      email: 'admin@uttarauniversity.edu.bd',
      phone: '+8801XXXXXXXXX',
      department: 'Administration',
      passwordHash: adminPassword,
      isVerified: true,
      isActive: true,
      emailVerifiedAt: new Date(),
    },
  });

  // Teachers
  const teacher1 = await prisma.user.upsert({
    where: { email: 'mrahman@uttarauniversity.edu.bd' },
    update: {},
    create: {
      role: 'TEACHER',
      marketplaceRole: 'BOTH',
      fullName: 'Dr. Mohammad Rahman',
      universityId: 'TCH001',
      email: 'mrahman@uttarauniversity.edu.bd',
      phone: '+8801712345678',
      department: 'Computer Science',
      passwordHash: teacherPassword,
      isVerified: true,
      isActive: true,
      emailVerifiedAt: new Date(),
    },
  });

  const teacher2 = await prisma.user.upsert({
    where: { email: 'fatima.begum@uttarauniversity.edu.bd' },
    update: {},
    create: {
      role: 'TEACHER',
      marketplaceRole: 'BUYER',
      fullName: 'Prof. Fatima Begum',
      universityId: 'TCH002',
      email: 'fatima.begum@uttarauniversity.edu.bd',
      phone: '+8801812345678',
      department: 'Business Administration',
      passwordHash: teacherPassword,
      isVerified: true,
      isActive: true,
      emailVerifiedAt: new Date(),
    },
  });

  // Students
  const student1 = await prisma.user.upsert({
    where: { email: 'ahmed.hassan@uttarauniversity.edu.bd' },
    update: {},
    create: {
      role: 'STUDENT',
      marketplaceRole: 'BOTH',
      fullName: 'Ahmed Hassan',
      universityId: 'STU2024001',
      email: 'ahmed.hassan@uttarauniversity.edu.bd',
      phone: '+8801912345678',
      department: 'Computer Science',
      passwordHash: studentPassword,
      isVerified: true,
      isActive: true,
      emailVerifiedAt: new Date(),
    },
  });

  const student2 = await prisma.user.upsert({
    where: { email: 'sarah.ahmed@uttarauniversity.edu.bd' },
    update: {},
    create: {
      role: 'STUDENT',
      marketplaceRole: 'BOTH',
      fullName: 'Sarah Ahmed',
      universityId: 'STU2024002',
      email: 'sarah.ahmed@uttarauniversity.edu.bd',
      phone: '+8801612345678',
      department: 'Electrical Engineering',
      passwordHash: studentPassword,
      isVerified: true,
      isActive: true,
      emailVerifiedAt: new Date(),
    },
  });

  const student3 = await prisma.user.upsert({
    where: { email: 'rahul.karim@uttarauniversity.edu.bd' },
    update: {},
    create: {
      role: 'STUDENT',
      marketplaceRole: 'BOTH',
      fullName: 'Rahul Karim',
      universityId: 'STU2024003',
      email: 'rahul.karim@uttarauniversity.edu.bd',
      phone: '+8801512345678',
      department: 'Business Administration',
      passwordHash: studentPassword,
      isVerified: true,
      isActive: true,
      emailVerifiedAt: new Date(),
    },
  });

  const student4 = await prisma.user.upsert({
    where: { email: 'nusrat.jahan@uttarauniversity.edu.bd' },
    update: {},
    create: {
      role: 'STUDENT',
      marketplaceRole: 'BOTH',
      fullName: 'Nusrat Jahan',
      universityId: 'STU2024004',
      email: 'nusrat.jahan@uttarauniversity.edu.bd',
      phone: '+8801412345678',
      department: 'Pharmacy',
      passwordHash: studentPassword,
      isVerified: true,
      isActive: true,
      emailVerifiedAt: new Date(),
    },
  });

  const student5 = await prisma.user.upsert({
    where: { email: 'tanvir.islam@uttarauniversity.edu.bd' },
    update: {},
    create: {
      role: 'STUDENT',
      marketplaceRole: 'BOTH',
      fullName: 'Tanvir Islam',
      universityId: 'STU2024005',
      email: 'tanvir.islam@uttarauniversity.edu.bd',
      phone: '+8801312345678',
      department: 'Civil Engineering',
      passwordHash: studentPassword,
      isVerified: true,
      isActive: true,
      emailVerifiedAt: new Date(),
    },
  });

  console.log('✅ Users seeded');

  // ============================================
  // LISTINGS
  // ============================================
  const booksCategory = await prisma.category.findUnique({ where: { slug: 'books-textbooks' } });
  const electronicsCategory = await prisma.category.findUnique({ where: { slug: 'electronics' } });
  const notesCategory = await prisma.category.findUnique({ where: { slug: 'notes-study-materials' } });
  const furnitureCategory = await prisma.category.findUnique({ where: { slug: 'furniture' } });
  const stationeryCategory = await prisma.category.findUnique({ where: { slug: 'stationery' } });
  const labCategory = await prisma.category.findUnique({ where: { slug: 'lab-equipment' } });
  const clothingCategory = await prisma.category.findUnique({ where: { slug: 'clothing-accessories' } });
  const servicesCategory = await prisma.category.findUnique({ where: { slug: 'services' } });

  const listings = [
    {
      sellerId: student1.id,
      categoryId: booksCategory.id,
      title: 'Data Structures & Algorithms - Cormen 3rd Edition',
      slug: 'data-structures-algorithms-cormen-3rd',
      description: 'Excellent condition, barely used. Perfect for CSE 201/301 courses. No highlighting or writing inside. Original price ৳2,500.',
      price: 1800.00,
      originalPrice: 2500.00,
      condition: 'LIKE_NEW',
      department: 'Computer Science',
      isFeatured: true,
      isNegotiable: true,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: student1.id,
      categoryId: electronicsCategory.id,
      title: 'MacBook Air M1 2020 - 8GB/256GB',
      slug: 'macbook-air-m1-2020-8gb-256gb',
      description: 'Space Gray, 8GB RAM, 256GB SSD. Battery health 92%. Comes with original charger and box. Minor scratch on bottom case. Used for 2 years for programming.',
      price: 65000.00,
      originalPrice: 75000.00,
      condition: 'GOOD',
      department: 'Computer Science',
      isFeatured: true,
      isNegotiable: true,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: student2.id,
      categoryId: notesCategory.id,
      title: 'CSE 301 Complete Lecture Notes + Past Papers',
      slug: 'cse-301-lecture-notes-past-papers',
      description: 'Complete handwritten notes for Database Systems (CSE 301). Includes all 12 chapters, 5 years of past papers with solutions, and lab guides. A+ guaranteed material.',
      price: 500.00,
      originalPrice: 800.00,
      condition: 'LIKE_NEW',
      department: 'Computer Science',
      isFeatured: false,
      isNegotiable: false,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: student2.id,
      categoryId: furnitureCategory.id,
      title: 'Ergonomic Study Chair - Mesh Back',
      slug: 'ergonomic-study-chair-mesh-back',
      description: 'Black mesh ergonomic chair with lumbar support. Height adjustable, 360° swivel. Used for 1 year, very comfortable for long study sessions.',
      price: 3500.00,
      originalPrice: 5500.00,
      condition: 'GOOD',
      department: 'Electrical Engineering',
      isFeatured: false,
      isNegotiable: true,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: student3.id,
      categoryId: booksCategory.id,
      title: 'Engineering Mathematics - Kreyszig 10th Ed',
      slug: 'engineering-mathematics-kreyszig-10th',
      description: 'Advanced Engineering Mathematics by Erwin Kreyszig. Required for EEE 201, 203. Good condition with some pencil notes in margins.',
      price: 1200.00,
      originalPrice: 1800.00,
      condition: 'GOOD',
      department: 'Electrical Engineering',
      isFeatured: false,
      isNegotiable: true,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: student3.id,
      categoryId: stationeryCategory.id,
      title: 'Premium Stationery Set - Unused',
      slug: 'premium-stationery-set-unused',
      description: 'Complete set: Leuchtturm1917 notebook (A5), Lamy Safari fountain pen, Mildliners (15 colors), sticky notes, washi tapes. Gift set, never opened.',
      price: 2200.00,
      originalPrice: 3000.00,
      condition: 'NEW',
      department: 'Business Administration',
      isFeatured: true,
      isNegotiable: false,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: student4.id,
      categoryId: labCategory.id,
      title: 'Lab Coat & Safety Goggles Set',
      slug: 'lab-coat-safety-goggles-set',
      description: 'White cotton lab coat (Size M) + ANSI Z87.1 safety goggles. Required for Pharmacy lab courses. Barely used, washed once.',
      price: 800.00,
      originalPrice: 1200.00,
      condition: 'LIKE_NEW',
      department: 'Pharmacy',
      isFeatured: false,
      isNegotiable: true,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: student4.id,
      categoryId: servicesCategory.id,
      title: 'Academic Writing & Proofreading Service',
      slug: 'academic-writing-proofreading-service',
      description: 'Offering thesis/dissertation proofreading, essay editing, citation formatting (APA/IEEE). 3 years experience. ৳200 per 1000 words. 24hr turnaround.',
      price: 200.00,
      originalPrice: null,
      condition: 'NEW',
      department: 'Pharmacy',
      isFeatured: false,
      isNegotiable: true,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: student5.id,
      categoryId: electronicsCategory.id,
      title: 'iPad Air 4th Gen 64GB + Apple Pencil',
      slug: 'ipad-air-4th-gen-64gb-apple-pencil',
      description: 'Rose Gold, 64GB WiFi. Includes Apple Pencil 2nd gen and Paperlike screen protector. 95% battery health. Perfect for notes and design.',
      price: 42000.00,
      originalPrice: 50000.00,
      condition: 'LIKE_NEW',
      department: 'Civil Engineering',
      isFeatured: true,
      isNegotiable: true,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: student5.id,
      categoryId: clothingCategory.id,
      title: 'North Face Backpack - Borealis 28L',
      slug: 'north-face-backpack-borealis-28l',
      description: 'Grey/Black, 28L capacity. Laptop sleeve fits 15". Water resistant. Used for 1 semester, excellent condition. Retail ৳8,500.',
      price: 4500.00,
      originalPrice: 8500.00,
      condition: 'GOOD',
      department: 'Civil Engineering',
      isFeatured: false,
      isNegotiable: true,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  ];

  const createdListings = [];
  for (const listing of listings) {
    const created = await prisma.listing.create({
      data: listing,
    });
    createdListings.push(created);
  }
  console.log('✅ Listings seeded');

  // ============================================
  // LISTING IMAGES
  // ============================================
  const images = [
    { listingId: createdListings[0].id, imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800', altText: 'Data Structures Book Cover', sortOrder: 0, isPrimary: true },
    { listingId: createdListings[0].id, imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800', altText: 'Book Interior Pages', sortOrder: 1, isPrimary: false },
    { listingId: createdListings[1].id, imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800', altText: 'MacBook Air M1', sortOrder: 0, isPrimary: true },
    { listingId: createdListings[1].id, imageUrl: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800', altText: 'MacBook Side View', sortOrder: 1, isPrimary: false },
    { listingId: createdListings[2].id, imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800', altText: 'Lecture Notes', sortOrder: 0, isPrimary: true },
    { listingId: createdListings[3].id, imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800', altText: 'Ergonomic Chair', sortOrder: 0, isPrimary: true },
    { listingId: createdListings[4].id, imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800', altText: 'Engineering Math Book', sortOrder: 0, isPrimary: true },
    { listingId: createdListings[5].id, imageUrl: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=800', altText: 'Stationery Set', sortOrder: 0, isPrimary: true },
    { listingId: createdListings[6].id, imageUrl: 'https://images.unsplash.com/photo-1584030373822-4518d60b0b97?w=800', altText: 'Lab Coat Set', sortOrder: 0, isPrimary: true },
    { listingId: createdListings[7].id, imageUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f9?w=800', altText: 'Writing Service', sortOrder: 0, isPrimary: true },
    { listingId: createdListings[8].id, imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800', altText: 'iPad Air', sortOrder: 0, isPrimary: true },
    { listingId: createdListings[8].id, imageUrl: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=800', altText: 'iPad with Pencil', sortOrder: 1, isPrimary: false },
    { listingId: createdListings[9].id, imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800', altText: 'North Face Backpack', sortOrder: 0, isPrimary: true },
  ];

  for (const image of images) {
    await prisma.listingImage.create({ data: image });
  }
  console.log('✅ Listing images seeded');

  // ============================================
  // FAVORITES
  // ============================================
  const favorites = [
    { userId: student1.id, listingId: createdListings[1].id }, // Ahmed likes MacBook
    { userId: student1.id, listingId: createdListings[8].id }, // Ahmed likes iPad
    { userId: student2.id, listingId: createdListings[0].id }, // Sarah likes Cormen
    { userId: student2.id, listingId: createdListings[5].id }, // Sarah likes Stationery
    { userId: student3.id, listingId: createdListings[2].id }, // Rahul likes Notes
    { userId: student3.id, listingId: createdListings[7].id }, // Rahul likes Writing Service
    { userId: student4.id, listingId: createdListings[3].id }, // Nusrat likes Chair
    { userId: student4.id, listingId: createdListings[9].id }, // Nusrat likes Backpack
    { userId: student5.id, listingId: createdListings[0].id }, // Tanvir likes Cormen
    { userId: student5.id, listingId: createdListings[4].id }, // Tanvir likes Kreyszig
  ];

  for (const fav of favorites) {
    await prisma.favorite.create({ data: fav }).catch(() => {}); // Ignore duplicates
  }
  console.log('✅ Favorites seeded');

  // ============================================
  // CART ITEMS
  // ============================================
  // Ensure carts exist
  await prisma.cart.upsert({
    where: { userId: student1.id },
    create: { userId: student1.id },
    update: {},
  });
  await prisma.cart.upsert({
    where: { userId: student2.id },
    create: { userId: student2.id },
    update: {},
  });

  await prisma.cartItem.create({
    data: { cartId: (await prisma.cart.findUnique({ where: { userId: student1.id } })).id, listingId: createdListings[5].id, quantity: 1 },
  }).catch(() => {});

  await prisma.cartItem.create({
    data: { cartId: (await prisma.cart.findUnique({ where: { userId: student2.id } })).id, listingId: createdListings[9].id, quantity: 1 },
  }).catch(() => {});
  console.log('✅ Cart items seeded');

  // ============================================
  // ORDERS
  // ============================================
  const order1 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-20241122-001',
      buyerId: student1.id,
      sellerId: student2.id,
      status: 'DELIVERED',
      subtotal: 500.00,
      shippingFee: 60.00,
      platformFee: 25.00,
      totalAmount: 585.00,
      paymentMethod: 'CASH_ON_DELIVERY',
      paymentStatus: 'PAID',
      shippingAddress: 'Uttara University, Sector 15, Dhaka',
      shippingPhone: '+8801912345678',
      confirmedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      deliveredAt: new Date(),
      items: {
        create: {
          listingId: createdListings[2].id,
          quantity: 1,
          unitPrice: 500.00,
          totalPrice: 500.00,
        },
      },
    },
  });

  const order2 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-20241122-002',
      buyerId: student2.id,
      sellerId: student1.id,
      status: 'CONFIRMED',
      subtotal: 1800.00,
      shippingFee: 80.00,
      platformFee: 90.00,
      totalAmount: 1970.00,
      paymentMethod: 'BKASH',
      paymentStatus: 'PAID',
      shippingAddress: 'Uttara University, Sector 15, Dhaka',
      shippingPhone: '+8801812345678',
      confirmedAt: new Date(),
      items: {
        create: {
          listingId: createdListings[0].id,
          quantity: 1,
          unitPrice: 1800.00,
          totalPrice: 1800.00,
        },
      },
    },
  });

  const order3 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-20241122-003',
      buyerId: student3.id,
      sellerId: student4.id,
      status: 'PROCESSING',
      subtotal: 800.00,
      shippingFee: 60.00,
      platformFee: 40.00,
      totalAmount: 900.00,
      paymentMethod: 'NAGAD',
      paymentStatus: 'PAID',
      shippingAddress: 'Uttara University, Sector 15, Dhaka',
      shippingPhone: '+8801512345678',
      confirmedAt: new Date(),
      items: {
        create: {
          listingId: createdListings[6].id,
          quantity: 1,
          unitPrice: 800.00,
          totalPrice: 800.00,
        },
      },
    },
  });
  console.log('✅ Orders seeded');

  // ============================================
  // CONVERSATIONS & MESSAGES
  // ============================================
  const conv1 = await prisma.conversation.create({
    data: {
      user1Id: student1.id,
      user2Id: student2.id,
      listingId: createdListings[2].id,
      lastMessageAt: new Date(),
      user2UnreadCount: 1,
      messages: {
        create: [
          { senderId: student1.id, receiverId: student2.id, listingId: createdListings[2].id, message: 'Hi, is the CSE 301 notes still available?', messageType: 'TEXT', isRead: true, createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000) },
          { senderId: student2.id, receiverId: student1.id, listingId: createdListings[2].id, message: 'Yes, it is! Includes all past papers too.', messageType: 'TEXT', isRead: true, createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000) },
          { senderId: student1.id, receiverId: student2.id, listingId: createdListings[2].id, message: 'Great! Can we meet at the library tomorrow?', messageType: 'TEXT', isRead: false, createdAt: new Date(Date.now() - 30 * 60 * 1000) },
        ],
      },
    },
  });

  const conv2 = await prisma.conversation.create({
    data: {
      user1Id: student1.id,
      user2Id: student2.id,
      listingId: createdListings[0].id,
      lastMessageAt: new Date(),
      user1UnreadCount: 1,
      messages: {
        create: [
          { senderId: student2.id, receiverId: student1.id, listingId: createdListings[0].id, message: 'Is the Cormen book still for sale?', messageType: 'TEXT', isRead: true, createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000) },
          { senderId: student1.id, receiverId: student2.id, listingId: createdListings[0].id, message: 'Yes, condition is like new. When can you pick up?', messageType: 'TEXT', isRead: false, createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000) },
        ],
      },
    },
  });

  const conv3 = await prisma.conversation.create({
    data: {
      user1Id: student3.id,
      user2Id: student4.id,
      listingId: createdListings[6].id,
      lastMessageAt: new Date(Date.now() - 23 * 60 * 60 * 1000),
      messages: {
        create: [
          { senderId: student3.id, receiverId: student4.id, listingId: createdListings[6].id, message: 'Interested in the lab coat set. What size?', messageType: 'TEXT', isRead: true, createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
          { senderId: student4.id, receiverId: student3.id, listingId: createdListings[6].id, message: 'Size M. Fits 5\'8"-5\'10" perfectly.', messageType: 'TEXT', isRead: true, createdAt: new Date(Date.now() - 23 * 60 * 60 * 1000) },
        ],
      },
    },
  });
  console.log('✅ Conversations & messages seeded');

  // ============================================
  // REVIEWS
  // ============================================
  await prisma.review.create({
    data: {
      orderId: order1.id,
      reviewerId: student1.id,
      revieweeId: student2.id,
      listingId: createdListings[2].id,
      rating: 5,
      comment: 'Excellent notes! Got A+ in the exam. Very organized and complete.',
      isVerifiedPurchase: true,
    },
  });

  await prisma.review.create({
    data: {
      orderId: order1.id,
      reviewerId: student2.id,
      revieweeId: student1.id,
      listingId: createdListings[2].id,
      rating: 5,
      comment: 'Great buyer, smooth transaction. Paid promptly and communicated well.',
      isVerifiedPurchase: true,
    },
  });
  console.log('✅ Reviews seeded');

  // ============================================
  // NOTIFICATIONS
  // ============================================
  const notifications = [
    { userId: student1.id, type: 'ORDER', title: 'Order Confirmed', message: 'Your order ORD-20241122-001 has been confirmed by the seller.', data: { orderId: order1.id }, isRead: false },
    { userId: student1.id, type: 'MESSAGE', title: 'New Message', message: 'You have a new message from Sarah Ahmed about CSE 301 notes.', data: { conversationId: conv1.id }, isRead: false },
    { userId: student2.id, type: 'ORDER', title: 'New Order', message: 'You received a new order ORD-20241122-002 for Data Structures book.', data: { orderId: order2.id }, isRead: false },
    { userId: student2.id, type: 'REVIEW', title: 'New Review', message: 'Ahmed Hassan left you a 5-star review!', data: { reviewId: 1 }, isRead: false },
    { userId: student3.id, type: 'ORDER', title: 'Order Processing', message: 'Your order ORD-20241122-003 is being prepared for shipment.', data: { orderId: order3.id }, isRead: false },
  ];

  for (const notif of notifications) {
    await prisma.notification.create({ data: notif });
  }
  console.log('✅ Notifications seeded');

  // ============================================
  // ADDRESSES
  // ============================================
  await prisma.address.createMany({
    data: [
      { userId: student1.id, label: 'Home', building: 'Student Center', room: 'Room 201', landmark: 'Near Library', isDefault: true },
      { userId: student2.id, label: 'Hostel', building: 'Girls Hostel A', room: 'Room 105', landmark: 'Near Cafeteria', isDefault: true },
      { userId: student3.id, label: 'Department', building: 'CSE Building', room: 'Lab 301', landmark: '3rd Floor', isDefault: true },
    ],
  });
  console.log('✅ Addresses seeded');

  console.log('🎉 Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });