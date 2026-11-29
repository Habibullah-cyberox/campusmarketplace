-- Uttara University Campus Marketplace Database Schema
-- Run this in phpMyAdmin after starting XAMPP MySQL
-- Database: campus_marketplace


CREATE DATABASE IF NOT EXISTS `campus_marketplace` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `campus_marketplace`;

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE `users` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `role` ENUM('student', 'teacher', 'admin') NOT NULL DEFAULT 'student',
    `full_name` VARCHAR(150) NOT NULL,
    `university_id` VARCHAR(50) NOT NULL, -- Student ID or Teacher ID
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(20) NULL,
    `department` VARCHAR(100) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `profile_image` VARCHAR(500) NULL DEFAULT 'https://ui-avatars.com/api/?name=User&background=8b3dff&color=fff',
    `is_verified` BOOLEAN NOT NULL DEFAULT FALSE,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `is_banned` BOOLEAN NOT NULL DEFAULT FALSE,
    `ban_reason` TEXT NULL,
    `last_login_at` TIMESTAMP NULL,
    `email_verified_at` TIMESTAMP NULL,
    `remember_token` VARCHAR(100) NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_email` (`email`),
    UNIQUE KEY `uk_university_id` (`university_id`),
    INDEX `idx_role` (`role`),
    INDEX `idx_department` (`department`),
    INDEX `idx_is_verified` (`is_verified`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- CATEGORIES TABLE
-- ============================================
CREATE TABLE `categories` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `slug` VARCHAR(120) NOT NULL,
    `icon` VARCHAR(100) NOT NULL, -- Font Awesome icon class
    `description` TEXT NULL,
    `image` VARCHAR(500) NULL,
    `parent_id` INT UNSIGNED NULL,
    `sort_order` INT NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_slug` (`slug`),
    INDEX `idx_parent_id` (`parent_id`),
    INDEX `idx_is_active` (`is_active`),
    FOREIGN KEY (`parent_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- LISTINGS TABLE
-- ============================================
CREATE TABLE `listings` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `seller_id` BIGINT UNSIGNED NOT NULL,
    `category_id` INT UNSIGNED NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `slug` VARCHAR(220) NOT NULL,
    `description` TEXT NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `original_price` DECIMAL(10, 2) NULL,
    `condition` ENUM('new', 'like_new', 'good', 'fair', 'poor') NOT NULL DEFAULT 'good',
    `department` VARCHAR(100) NOT NULL,
    `location` VARCHAR(200) NULL DEFAULT 'Uttara University Campus',
    `is_featured` BOOLEAN NOT NULL DEFAULT FALSE,
    `is_negotiable` BOOLEAN NOT NULL DEFAULT TRUE,
    `status` ENUM('draft', 'pending', 'published', 'sold', 'rejected', 'expired') NOT NULL DEFAULT 'draft',
    `rejection_reason` TEXT NULL,
    `views_count` INT UNSIGNED NOT NULL DEFAULT 0,
    `favorites_count` INT UNSIGNED NOT NULL DEFAULT 0,
    `chat_count` INT UNSIGNED NOT NULL DEFAULT 0,
    `expires_at` TIMESTAMP NULL,
    `published_at` TIMESTAMP NULL,
    `sold_at` TIMESTAMP NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_slug` (`slug`),
    INDEX `idx_seller_id` (`seller_id`),
    INDEX `idx_category_id` (`category_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_is_featured` (`is_featured`),
    INDEX `idx_department` (`department`),
    INDEX `idx_price` (`price`),
    INDEX `idx_created_at` (`created_at`),
    INDEX `idx_expires_at` (`expires_at`),
    FULLTEXT KEY `ft_title_desc` (`title`, `description`),
    FOREIGN KEY (`seller_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- LISTING IMAGES TABLE
-- ============================================
CREATE TABLE `listing_images` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `listing_id` BIGINT UNSIGNED NOT NULL,
    `image_url` VARCHAR(500) NOT NULL,
    `alt_text` VARCHAR(255) NULL,
    `sort_order` INT NOT NULL DEFAULT 0,
    `is_primary` BOOLEAN NOT NULL DEFAULT FALSE,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_listing_id` (`listing_id`),
    INDEX `idx_is_primary` (`is_primary`),
    FOREIGN KEY (`listing_id`) REFERENCES `listings`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- FAVORITES TABLE
-- ============================================
CREATE TABLE `favorites` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `listing_id` BIGINT UNSIGNED NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_user_listing` (`user_id`, `listing_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_listing_id` (`listing_id`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`listing_id`) REFERENCES `listings`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- CART TABLE
-- ============================================
CREATE TABLE `cart` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `listing_id` BIGINT UNSIGNED NOT NULL,
    `quantity` INT UNSIGNED NOT NULL DEFAULT 1,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_user_listing` (`user_id`, `listing_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_listing_id` (`listing_id`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`listing_id`) REFERENCES `listings`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- ORDERS TABLE
-- ============================================
CREATE TABLE `orders` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_number` VARCHAR(30) NOT NULL,
    `buyer_id` BIGINT UNSIGNED NOT NULL,
    `seller_id` BIGINT UNSIGNED NOT NULL,
    `status` ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded', 'disputed') NOT NULL DEFAULT 'pending',
    `subtotal` DECIMAL(10, 2) NOT NULL,
    `shipping_fee` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `platform_fee` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `total_amount` DECIMAL(10, 2) NOT NULL,
    `payment_method` ENUM('cash_on_delivery', 'bkash', 'nagad', 'card', 'bank_transfer') NOT NULL DEFAULT 'cash_on_delivery',
    `payment_status` ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
    `payment_transaction_id` VARCHAR(100) NULL,
    `shipping_address` TEXT NOT NULL,
    `shipping_phone` VARCHAR(20) NOT NULL,
    `notes` TEXT NULL,
    `cancelled_by` BIGINT UNSIGNED NULL,
    `cancelled_reason` TEXT NULL,
    `confirmed_at` TIMESTAMP NULL,
    `shipped_at` TIMESTAMP NULL,
    `delivered_at` TIMESTAMP NULL,
    `cancelled_at` TIMESTAMP NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_order_number` (`order_number`),
    INDEX `idx_buyer_id` (`buyer_id`),
    INDEX `idx_seller_id` (`seller_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_payment_status` (`payment_status`),
    INDEX `idx_created_at` (`created_at`),
    FOREIGN KEY (`buyer_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`seller_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`cancelled_by`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- ORDER ITEMS TABLE
-- ============================================
CREATE TABLE `order_items` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id` BIGINT UNSIGNED NOT NULL,
    `listing_id` BIGINT UNSIGNED NOT NULL,
    `quantity` INT UNSIGNED NOT NULL DEFAULT 1,
    `unit_price` DECIMAL(10, 2) NOT NULL,
    `total_price` DECIMAL(10, 2) NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_order_id` (`order_id`),
    INDEX `idx_listing_id` (`listing_id`),
    FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`listing_id`) REFERENCES `listings`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- MESSAGES TABLE (Chat)
-- ============================================
CREATE TABLE `messages` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `conversation_id` BIGINT UNSIGNED NOT NULL,
    `sender_id` BIGINT UNSIGNED NOT NULL,
    `receiver_id` BIGINT UNSIGNED NOT NULL,
    `listing_id` BIGINT UNSIGNED NULL,
    `message` TEXT NOT NULL,
    `message_type` ENUM('text', 'image', 'system', 'offer') NOT NULL DEFAULT 'text',
    `is_read` BOOLEAN NOT NULL DEFAULT FALSE,
    `read_at` TIMESTAMP NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_conversation_id` (`conversation_id`),
    INDEX `idx_sender_id` (`sender_id`),
    INDEX `idx_receiver_id` (`receiver_id`),
    INDEX `idx_listing_id` (`listing_id`),
    INDEX `idx_is_read` (`is_read`),
    INDEX `idx_created_at` (`created_at`),
    FOREIGN KEY (`sender_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`receiver_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`listing_id`) REFERENCES `listings`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- CONVERSATIONS TABLE
-- ============================================
CREATE TABLE `conversations` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user1_id` BIGINT UNSIGNED NOT NULL,
    `user2_id` BIGINT UNSIGNED NOT NULL,
    `listing_id` BIGINT UNSIGNED NULL,
    `last_message_id` BIGINT UNSIGNED NULL,
    `last_message_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `user1_unread_count` INT UNSIGNED NOT NULL DEFAULT 0,
    `user2_unread_count` INT UNSIGNED NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_users_listing` (`user1_id`, `user2_id`, `listing_id`),
    INDEX `idx_user1_id` (`user1_id`),
    INDEX `idx_user2_id` (`user2_id`),
    INDEX `idx_listing_id` (`listing_id`),
    INDEX `idx_last_message_at` (`last_message_at`),
    FOREIGN KEY (`user1_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`user2_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`listing_id`) REFERENCES `listings`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`last_message_id`) REFERENCES `messages`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- REVIEWS TABLE
-- ============================================
CREATE TABLE `reviews` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id` BIGINT UNSIGNED NOT NULL,
    `reviewer_id` BIGINT UNSIGNED NOT NULL,
    `reviewee_id` BIGINT UNSIGNED NOT NULL,
    `listing_id` BIGINT UNSIGNED NOT NULL,
    `rating` TINYINT UNSIGNED NOT NULL CHECK (`rating` BETWEEN 1 AND 5),
    `comment` TEXT NULL,
    `is_verified_purchase` BOOLEAN NOT NULL DEFAULT TRUE,
    `seller_reply` TEXT NULL,
    `replied_at` TIMESTAMP NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_order_reviewer` (`order_id`, `reviewer_id`),
    INDEX `idx_reviewee_id` (`reviewee_id`),
    INDEX `idx_listing_id` (`listing_id`),
    INDEX `idx_rating` (`rating`),
    INDEX `idx_created_at` (`created_at`),
    FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`reviewer_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`reviewee_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`listing_id`) REFERENCES `listings`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- REPORTS TABLE
-- ============================================
CREATE TABLE `reports` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `reporter_id` BIGINT UNSIGNED NOT NULL,
    `reported_type` ENUM('listing', 'user', 'review', 'message') NOT NULL,
    `reported_id` BIGINT UNSIGNED NOT NULL,
    `reason` ENUM('spam', 'inappropriate', 'fake', 'scam', 'duplicate', 'offensive', 'copyright', 'other') NOT NULL,
    `description` TEXT NULL,
    `status` ENUM('pending', 'reviewing', 'resolved', 'dismissed') NOT NULL DEFAULT 'pending',
    `admin_notes` TEXT NULL,
    `resolved_by` BIGINT UNSIGNED NULL,
    `resolved_at` TIMESTAMP NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_reporter_id` (`reporter_id`),
    INDEX `idx_reported_type_id` (`reported_type`, `reported_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_created_at` (`created_at`),
    FOREIGN KEY (`reporter_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`resolved_by`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE `notifications` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `type` ENUM('order', 'message', 'review', 'favorite', 'listing', 'system', 'payment', 'admin') NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `message` TEXT NOT NULL,
    `data` JSON NULL, -- Additional data (order_id, listing_id, etc.)
    `is_read` BOOLEAN NOT NULL DEFAULT FALSE,
    `read_at` TIMESTAMP NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_type` (`type`),
    INDEX `idx_is_read` (`is_read`),
    INDEX `idx_created_at` (`created_at`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- OTP CODES TABLE
-- ============================================
CREATE TABLE `otp_codes` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(255) NOT NULL,
    `code` VARCHAR(6) NOT NULL,
    `type` ENUM('email_verification', 'password_reset', 'login_2fa') NOT NULL,
    `expires_at` TIMESTAMP NOT NULL,
    `is_used` BOOLEAN NOT NULL DEFAULT FALSE,
    `attempts` INT UNSIGNED NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_email_type` (`email`, `type`),
    INDEX `idx_expires_at` (`expires_at`),
    INDEX `idx_is_used` (`is_used`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SESSIONS TABLE (for refresh tokens)
-- ============================================
CREATE TABLE `sessions` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `refresh_token` VARCHAR(500) NOT NULL,
    `user_agent` TEXT NULL,
    `ip_address` VARCHAR(45) NULL,
    `expires_at` TIMESTAMP NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_refresh_token` (`refresh_token`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_expires_at` (`expires_at`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SETTINGS TABLE (site-wide settings)
-- ============================================
CREATE TABLE `settings` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `key` VARCHAR(100) NOT NULL,
    `value` TEXT NOT NULL,
    `type` ENUM('string', 'number', 'boolean', 'json') NOT NULL DEFAULT 'string',
    `description` TEXT NULL,
    `is_public` BOOLEAN NOT NULL DEFAULT FALSE,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_key` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SEED DATA
-- ============================================

-- Insert Categories
INSERT INTO `categories` (`name`, `slug`, `icon`, `description`, `sort_order`) VALUES
('Books & Textbooks', 'books-textbooks', 'fa-book', 'Academic books, textbooks, study guides', 1),
('Electronics', 'electronics', 'fa-laptop', 'Laptops, phones, tablets, accessories', 2),
('Notes & Study Materials', 'notes-study-materials', 'fa-file-alt', 'Lecture notes, summaries, past papers', 3),
('Furniture', 'furniture', 'fa-couch', 'Desks, chairs, shelves, dorm furniture', 4),
('Clothing & Accessories', 'clothing-accessories', 'fa-tshirt', 'Clothes, shoes, bags, accessories', 5),
('Stationery', 'stationery', 'fa-pen', 'Pens, notebooks, organizers, supplies', 6),
('Lab Equipment', 'lab-equipment', 'fa-flask', 'Scientific equipment, lab coats, tools', 7),
('Services', 'services', 'fa-concierge-bell', 'Tutoring, printing, design, freelance', 8),
('Sports & Fitness', 'sports-fitness', 'fa-dumbbell', 'Gym equipment, sports gear, bicycles', 9),
('Home & Kitchen', 'home-kitchen', 'fa-utensils', 'Appliances, cookware, decor, bedding', 10);

-- Insert Departments (as reference - not a separate table, used in users/listings)
-- Departments: CSE, EEE, BBA, English, Law, Pharmacy, Civil, Mechanical, Architecture, Economics

-- Insert Site Settings
INSERT INTO `settings` (`key`, `value`, `type`, `description`, `is_public`) VALUES
('site_name', 'Uttara University Campus Marketplace', 'string', 'Site name', TRUE),
('site_tagline', 'Buy & Sell within Campus', 'string', 'Site tagline', TRUE),
('university_email_domain', '@uttarauniversity.edu.bd', 'string', 'Allowed email domain', TRUE),
('max_listing_images', '10', 'number', 'Maximum images per listing', TRUE),
('max_image_size_mb', '5', 'number', 'Maximum image size in MB', TRUE),
('listing_expiry_days', '30', 'number', 'Default listing expiry in days', TRUE),
('platform_fee_percent', '5', 'number', 'Platform fee percentage', FALSE),
('featured_listing_fee', '100', 'number', 'Fee for featured listing (BDT)', FALSE),
('max_chat_per_day', '50', 'number', 'Max chat messages per day per user', FALSE),
('enable_email_notifications', 'true', 'boolean', 'Enable email notifications', FALSE),
('maintenance_mode', 'false', 'boolean', 'Site maintenance mode', TRUE);

-- Create Admin User (password: Admin@123 - will be hashed in backend)
-- Email: admin@uttarauniversity.edu.bd
-- University ID: ADMIN001
INSERT INTO `users` (`role`, `full_name`, `university_id`, `email`, `phone`, `department`, `password_hash`, `is_verified`, `is_active`, `email_verified_at`) VALUES
('admin', 'System Administrator', 'ADMIN001', 'admin@uttarauniversity.edu.bd', '+8801XXXXXXXXX', 'Administration', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S', TRUE, TRUE, NOW());

-- Create Sample Teacher (password: Teacher@123)
INSERT INTO `users` (`role`, `full_name`, `university_id`, `email`, `phone`, `department`, `password_hash`, `is_verified`, `is_active`, `email_verified_at`) VALUES
('teacher', 'Dr. Mohammad Rahman', 'TCH001', 'mrahman@uttarauniversity.edu.bd', '+8801712345678', 'Computer Science', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S', TRUE, TRUE, NOW()),
('teacher', 'Prof. Fatima Begum', 'TCH002', 'fatima.begum@uttarauniversity.edu.bd', '+8801812345678', 'Business Administration', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S', TRUE, TRUE, NOW());

-- Create Sample Students (password: Student@123)
INSERT INTO `users` (`role`, `full_name`, `university_id`, `email`, `phone`, `department`, `password_hash`, `is_verified`, `is_active`, `email_verified_at`) VALUES
('student', 'Ahmed Hassan', 'STU2024001', 'ahmed.hassan@uttarauniversity.edu.bd', '+8801912345678', 'Computer Science', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S', TRUE, TRUE, NOW()),
('student', 'Sarah Ahmed', 'STU2024002', 'sarah.ahmed@uttarauniversity.edu.bd', '+8801612345678', 'Electrical Engineering', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S', TRUE, TRUE, NOW()),
('student', 'Rahul Karim', 'STU2024003', 'rahul.karim@uttarauniversity.edu.bd', '+8801512345678', 'Business Administration', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S', TRUE, TRUE, NOW()),
('student', 'Nusrat Jahan', 'STU2024004', 'nusrat.jahan@uttarauniversity.edu.bd', '+8801412345678', 'Pharmacy', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S', TRUE, TRUE, NOW()),
('student', 'Tanvir Islam', 'STU2024005', 'tanvir.islam@uttarauniversity.edu.bd', '+8801312345678', 'Civil Engineering', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S', TRUE, TRUE, NOW());

-- Insert Sample Listings
INSERT INTO `listings` (`seller_id`, `category_id`, `title`, `slug`, `description`, `price`, `original_price`, `condition`, `department`, `is_featured`, `is_negotiable`, `status`, `published_at`, `expires_at`) VALUES
(4, 1, 'Data Structures & Algorithms - Cormen 3rd Edition', 'data-structures-algorithms-cormen-3rd', 'Excellent condition, barely used. Perfect for CSE 201/301 courses. No highlighting or writing inside. Original price ৳2,500.', 1800.00, 2500.00, 'like_new', 'Computer Science', TRUE, TRUE, 'published', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY)),
(4, 2, 'MacBook Air M1 2020 - 8GB/256GB', 'macbook-air-m1-2020-8gb-256gb', 'Space Gray, 8GB RAM, 256GB SSD. Battery health 92%. Comes with original charger and box. Minor scratch on bottom case. Used for 2 years for programming.', 65000.00, 75000.00, 'good', 'Computer Science', TRUE, TRUE, 'published', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY)),
(5, 3, 'CSE 301 Complete Lecture Notes + Past Papers', 'cse-301-lecture-notes-past-papers', 'Complete handwritten notes for Database Systems (CSE 301). Includes all 12 chapters, 5 years of past papers with solutions, and lab guides. A+ guaranteed material.', 500.00, 800.00, 'like_new', 'Computer Science', FALSE, FALSE, 'published', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY)),
(5, 4, 'Ergonomic Study Chair - Mesh Back', 'ergonomic-study-chair-mesh-back', 'Black mesh ergonomic chair with lumbar support. Height adjustable, 360° swivel. Used for 1 year, very comfortable for long study sessions.', 3500.00, 5500.00, 'good', 'Electrical Engineering', FALSE, TRUE, 'published', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY)),
(6, 1, 'Engineering Mathematics - Kreyszig 10th Ed', 'engineering-mathematics-kreyszig-10th', 'Advanced Engineering Mathematics by Erwin Kreyszig. Required for EEE 201, 203. Good condition with some pencil notes in margins.', 1200.00, 1800.00, 'good', 'Electrical Engineering', FALSE, TRUE, 'published', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY)),
(6, 6, 'Premium Stationery Set - Unused', 'premium-stationery-set-unused', 'Complete set: Leuchtturm1917 notebook (A5), Lamy Safari fountain pen, Mildliners (15 colors), sticky notes, washi tapes. Gift set, never opened.', 2200.00, 3000.00, 'new', 'Business Administration', TRUE, FALSE, 'published', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY)),
(7, 7, 'Lab Coat & Safety Goggles Set', 'lab-coat-safety-goggles-set', 'White cotton lab coat (Size M) + ANSI Z87.1 safety goggles. Required for Pharmacy lab courses. Barely used, washed once.', 800.00, 1200.00, 'like_new', 'Pharmacy', FALSE, TRUE, 'published', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY)),
(7, 8, 'Academic Writing & Proofreading Service', 'academic-writing-proofreading-service', 'Offering thesis/dissertation proofreading, essay editing, citation formatting (APA/IEEE). 3 years experience. ৳200 per 1000 words. 24hr turnaround.', 200.00, NULL, 'new', 'Pharmacy', FALSE, TRUE, 'published', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY)),
(8, 2, 'iPad Air 4th Gen 64GB + Apple Pencil', 'ipad-air-4th-gen-64gb-apple-pencil', 'Rose Gold, 64GB WiFi. Includes Apple Pencil 2nd gen and Paperlike screen protector. 95% battery health. Perfect for notes and design.', 42000.00, 50000.00, 'like_new', 'Civil Engineering', TRUE, TRUE, 'published', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY)),
(8, 5, 'North Face Backpack - Borealis 28L', 'north-face-backpack-borealis-28l', 'Grey/Black, 28L capacity. Laptop sleeve fits 15\". Water resistant. Used for 1 semester, excellent condition. Retail ৳8,500.', 4500.00, 8500.00, 'good', 'Civil Engineering', FALSE, TRUE, 'published', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY));

-- Insert Listing Images (using placeholder images)
INSERT INTO `listing_images` (`listing_id`, `image_url`, `alt_text`, `sort_order`, `is_primary`) VALUES
(1, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800', 'Data Structures Book Cover', 0, TRUE),
(1, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800', 'Book Interior Pages', 1, FALSE),
(2, 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800', 'MacBook Air M1', 0, TRUE),
(2, 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800', 'MacBook Side View', 1, FALSE),
(3, 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800', 'Lecture Notes', 0, TRUE),
(4, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800', 'Ergonomic Chair', 0, TRUE),
(5, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800', 'Engineering Math Book', 0, TRUE),
(6, 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=800', 'Stationery Set', 0, TRUE),
(7, 'https://images.unsplash.com/photo-1584030373822-4518d60b0b97?w=800', 'Lab Coat Set', 0, TRUE),
(8, 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f9?w=800', 'Writing Service', 0, TRUE),
(9, 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800', 'iPad Air', 0, TRUE),
(9, 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=800', 'iPad with Pencil', 1, FALSE),
(10, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800', 'North Face Backpack', 0, TRUE);

-- Insert Sample Favorites
INSERT INTO `favorites` (`user_id`, `listing_id`) VALUES
(4, 2), (4, 9),
(5, 1), (5, 6),
(6, 3), (6, 8),
(7, 4), (7, 10),
(8, 1), (8, 5);

-- Insert Sample Cart Items
INSERT INTO `cart` (`user_id`, `listing_id`, `quantity`) VALUES
(4, 6, 1),
(5, 10, 1);

-- Insert Sample Orders
INSERT INTO `orders` (`order_number`, `buyer_id`, `seller_id`, `status`, `subtotal`, `shipping_fee`, `platform_fee`, `total_amount`, `payment_method`, `payment_status`, `shipping_address`, `shipping_phone`, `confirmed_at`) VALUES
('ORD-20241122-001', 4, 5, 'delivered', 500.00, 60.00, 25.00, 585.00, 'cash_on_delivery', 'paid', 'Uttara University, Sector 15, Dhaka', '+8801912345678', DATE_SUB(NOW(), INTERVAL 5 DAY)),
('ORD-20241122-002', 5, 4, 'confirmed', 1800.00, 80.00, 90.00, 1970.00, 'bkash', 'paid', 'Uttara University, Sector 15, Dhaka', '+8801812345678', NOW()),
('ORD-20241122-003', 6, 7, 'processing', 800.00, 60.00, 40.00, 900.00, 'nagad', 'paid', 'Uttara University, Sector 15, Dhaka', '+8801512345678', NOW());

INSERT INTO `order_items` (`order_id`, `listing_id`, `quantity`, `unit_price`, `total_price`) VALUES
(1, 3, 1, 500.00, 500.00),
(2, 1, 1, 1800.00, 1800.00),
(3, 7, 1, 800.00, 800.00);

-- Insert Sample Conversations & Messages
INSERT INTO `conversations` (`user1_id`, `user2_id`, `listing_id`, `last_message_at`, `user1_unread_count`, `user2_unread_count`) VALUES
(4, 5, 3, NOW(), 0, 1),
(5, 4, 1, NOW(), 1, 0),
(6, 7, 7, NOW(), 0, 0);

INSERT INTO `messages` (`conversation_id`, `sender_id`, `receiver_id`, `listing_id`, `message`, `message_type`, `is_read`, `created_at`) VALUES
(1, 4, 5, 3, 'Hi, is the CSE 301 notes still available?', 'text', TRUE, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(1, 5, 4, 3, 'Yes, it is! Includes all past papers too.', 'text', TRUE, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(1, 4, 5, 3, 'Great! Can we meet at the library tomorrow?', 'text', FALSE, DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
(2, 5, 4, 1, 'Is the Cormen book still for sale?', 'text', TRUE, DATE_SUB(NOW(), INTERVAL 3 HOUR)),
(2, 4, 5, 1, 'Yes, condition is like new. When can you pick up?', 'text', FALSE, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(3, 6, 7, 7, 'Interested in the lab coat set. What size?', 'text', TRUE, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(3, 7, 6, 7, 'Size M. Fits 5\'8\"-5\'10\" perfectly.', 'text', TRUE, DATE_SUB(NOW(), INTERVAL 23 HOUR));

-- Update conversations last_message_id
UPDATE `conversations` SET `last_message_id` = (SELECT MAX(`id`) FROM `messages` WHERE `conversation_id` = 1) WHERE `id` = 1;
UPDATE `conversations` SET `last_message_id` = (SELECT MAX(`id`) FROM `messages` WHERE `conversation_id` = 2) WHERE `id` = 2;
UPDATE `conversations` SET `last_message_id` = (SELECT MAX(`id`) FROM `messages` WHERE `conversation_id` = 3) WHERE `id` = 3;

-- Insert Sample Reviews
INSERT INTO `reviews` (`order_id`, `reviewer_id`, `reviewee_id`, `listing_id`, `rating`, `comment`, `is_verified_purchase`) VALUES
(1, 4, 5, 3, 5, 'Excellent notes! Got A+ in the exam. Very organized and complete.', TRUE),
(1, 5, 4, 3, 5, 'Great buyer, smooth transaction. Paid promptly and communicated well.', TRUE);

-- Insert Sample Notifications
INSERT INTO `notifications` (`user_id`, `type`, `title`, `message`, `data`, `is_read`) VALUES
(4, 'order', 'Order Confirmed', 'Your order ORD-20241122-001 has been confirmed by the seller.', '{"order_id": 1}', FALSE),
(4, 'message', 'New Message', 'You have a new message from Sarah Ahmed about CSE 301 notes.', '{"conversation_id": 1}', FALSE),
(5, 'order', 'New Order', 'You received a new order ORD-20241122-002 for Data Structures book.', '{"order_id": 2}', FALSE),
(5, 'review', 'New Review', 'Ahmed Hassan left you a 5-star review!', '{"review_id": 1}', FALSE),
(6, 'order', 'Order Processing', 'Your order ORD-20241122-003 is being prepared for shipment.', '{"order_id": 3}', FALSE);

-- ============================================
-- VIEWS FOR COMMON QUERIES
-- ============================================

-- View: Active Listings with Seller Info
CREATE OR REPLACE VIEW `v_active_listings` AS
SELECT
    l.`id`,
    l.`title`,
    l.`slug`,
    l.`description`,
    l.`price`,
    l.`original_price`,
    l.`condition`,
    l.`department`,
    l.`is_featured`,
    l.`is_negotiable`,
    l.`views_count`,
    l.`favorites_count`,
    l.`chat_count`,
    l.`published_at`,
    l.`expires_at`,
    c.`name` AS `category_name`,
    c.`slug` AS `category_slug`,
    c.`icon` AS `category_icon`,
    u.`id` AS `seller_id`,
    u.`full_name` AS `seller_name`,
    u.`university_id` AS `seller_university_id`,
    u.`department` AS `seller_department`,
    u.`profile_image` AS `seller_image`,
    u.`is_verified` AS `seller_verified`,
    (SELECT `image_url` FROM `listing_images` WHERE `listing_id` = l.`id` AND `is_primary` = TRUE LIMIT 1) AS `primary_image`
FROM `listings` l
JOIN `categories` c ON l.`category_id` = c.`id`
JOIN `users` u ON l.`seller_id` = u.`id`
WHERE l.`status` = 'published'
  AND l.`expires_at` > NOW()
  AND u.`is_active` = TRUE
  AND u.`is_banned` = FALSE;

-- View: User Dashboard Stats
CREATE OR REPLACE VIEW `v_user_stats` AS
SELECT
    u.`id` AS `user_id`,
    (SELECT COUNT(*) FROM `listings` WHERE `seller_id` = u.`id` AND `status` = 'published') AS `active_listings`,
    (SELECT COUNT(*) FROM `listings` WHERE `seller_id` = u.`id` AND `status` = 'sold') AS `sold_listings`,
    (SELECT COUNT(*) FROM `orders` WHERE `buyer_id` = u.`id`) AS `total_orders`,
    (SELECT COUNT(*) FROM `favorites` WHERE `user_id` = u.`id`) AS `favorites_count`,
    (SELECT COALESCE(SUM(`total_amount`), 0) FROM `orders` WHERE `buyer_id` = u.`id` AND `payment_status` = 'paid') AS `total_spent`,
    (SELECT COALESCE(SUM(`total_amount`), 0) FROM `orders` WHERE `seller_id` = u.`id` AND `payment_status` = 'paid') AS `total_earnings`,
    (SELECT AVG(`rating`) FROM `reviews` WHERE `reviewee_id` = u.`id`) AS `avg_rating`,
    (SELECT COUNT(*) FROM `reviews` WHERE `reviewee_id` = u.`id`) AS `review_count`
FROM `users` u
WHERE u.`is_active` = TRUE;

-- View: Conversation List with Last Message
-- NOTE: `other_user_id` / `other_user_name` / `other_user_image` are
-- computed in the application layer (pick the user who is NOT the current
-- user). MySQL views cannot reference session/user variables, so both
-- participants' info is exposed here.
CREATE OR REPLACE VIEW `v_conversations` AS
SELECT
    c.`id`,
    c.`user1_id`,
    c.`user2_id`,
    c.`listing_id`,
    c.`last_message_at`,
    c.`user1_unread_count`,
    c.`user2_unread_count`,
    l.`title` AS `listing_title`,
    l.`slug` AS `listing_slug`,
    li.`image_url` AS `listing_image`,
    u1.`id` AS `user1_db_id`,
    u1.`full_name` AS `user1_name`,
    u1.`profile_image` AS `user1_image`,
    u2.`id` AS `user2_db_id`,
    u2.`full_name` AS `user2_name`,
    u2.`profile_image` AS `user2_image`,
    m.`message` AS `last_message`,
    m.`message_type` AS `last_message_type`,
    m.`is_read` AS `last_message_read`
FROM `conversations` c
LEFT JOIN `listings` l ON c.`listing_id` = l.`id`
LEFT JOIN `listing_images` li ON l.`id` = li.`listing_id` AND li.`is_primary` = TRUE
LEFT JOIN `users` u1 ON c.`user1_id` = u1.`id`
LEFT JOIN `users` u2 ON c.`user2_id` = u2.`id`
LEFT JOIN `messages` m ON c.`last_message_id` = m.`id`;

-- ============================================
-- STORED PROCEDURES
-- ============================================
-- NOTE: DELIMITER is required here and below. Without it, the client splits
-- the script on every ';' inside the BEGIN ... END body and the CREATE fails.

DELIMITER //

-- Procedure: Mark Listing as Sold
CREATE PROCEDURE `sp_mark_listing_sold`(IN p_listing_id BIGINT UNSIGNED, IN p_buyer_id BIGINT UNSIGNED)
BEGIN
    DECLARE v_seller_id BIGINT UNSIGNED;
    DECLARE v_title VARCHAR(200);

    SELECT `seller_id`, `title` INTO v_seller_id, v_title
    FROM `listings` WHERE `id` = p_listing_id;

    UPDATE `listings`
    SET `status` = 'sold', `sold_at` = NOW()
    WHERE `id` = p_listing_id;

    -- Notify seller
    INSERT INTO `notifications` (`user_id`, `type`, `title`, `message`, `data`)
    VALUES (v_seller_id, 'listing', 'Listing Sold',
        CONCAT('Your listing "', v_title, '" has been sold!'),
        JSON_OBJECT('listing_id', p_listing_id, 'buyer_id', p_buyer_id));

    -- Notify buyer
    INSERT INTO `notifications` (`user_id`, `type`, `title`, `message`, `data`)
    VALUES (p_buyer_id, 'order', 'Purchase Complete',
        CONCAT('You have successfully purchased "', v_title, '"'),
        JSON_OBJECT('listing_id', p_listing_id));
END //

-- Procedure: Create Conversation
CREATE PROCEDURE `sp_get_or_create_conversation`(
    IN p_user1_id BIGINT UNSIGNED,
    IN p_user2_id BIGINT UNSIGNED,
    IN p_listing_id BIGINT UNSIGNED,
    OUT p_conversation_id BIGINT UNSIGNED
)
BEGIN
    DECLARE v_id BIGINT UNSIGNED;

    SELECT `id` INTO v_id
    FROM `conversations`
    WHERE ((`user1_id` = p_user1_id AND `user2_id` = p_user2_id)
        OR (`user1_id` = p_user2_id AND `user2_id` = p_user1_id))
      AND (`listing_id` = p_listing_id OR (`listing_id` IS NULL AND p_listing_id IS NULL))
    LIMIT 1;

    IF v_id IS NULL THEN
        INSERT INTO `conversations` (`user1_id`, `user2_id`, `listing_id`)
        VALUES (LEAST(p_user1_id, p_user2_id), GREATEST(p_user1_id, p_user2_id), p_listing_id);
        SET v_id = LAST_INSERT_ID();
    END IF;

    SET p_conversation_id = v_id;
END //

-- Procedure: Update Unread Counts
CREATE PROCEDURE `sp_update_unread_counts`(IN p_conversation_id BIGINT UNSIGNED, IN p_receiver_id BIGINT UNSIGNED)
BEGIN
    UPDATE `conversations`
    SET
        `user1_unread_count` = CASE WHEN `user1_id` = p_receiver_id THEN `user1_unread_count` + 1 ELSE `user1_unread_count` END,
        `user2_unread_count` = CASE WHEN `user2_id` = p_receiver_id THEN `user2_unread_count` + 1 ELSE `user2_unread_count` END,
        `last_message_at` = NOW()
    WHERE `id` = p_conversation_id;
END //

-- Procedure: Clean Expired OTPs
CREATE PROCEDURE `sp_clean_expired_otps`()
BEGIN
    DELETE FROM `otp_codes` WHERE `expires_at` < NOW() OR `is_used` = TRUE;
END //

-- Procedure: Clean Expired Sessions
CREATE PROCEDURE `sp_clean_expired_sessions`()
BEGIN
    DELETE FROM `sessions` WHERE `expires_at` < NOW();
END //

-- Procedure: Get Seller Analytics
CREATE PROCEDURE `sp_get_seller_analytics`(IN p_seller_id BIGINT UNSIGNED, IN p_days INT)
BEGIN
    -- Sales over time
    SELECT
        DATE(`created_at`) AS `date`,
        COUNT(*) AS `orders`,
        COALESCE(SUM(`total_amount`), 0) AS `revenue`
    FROM `orders`
    WHERE `seller_id` = p_seller_id
      AND `created_at` >= DATE_SUB(NOW(), INTERVAL p_days DAY)
      AND `payment_status` = 'paid'
    GROUP BY DATE(`created_at`)
    ORDER BY `date`;

    -- Top products
    SELECT
        l.`id`, l.`title`, l.`price`,
        COUNT(oi.`id`) AS `sales_count`,
        COALESCE(SUM(oi.`total_price`), 0) AS `total_revenue`
    FROM `order_items` oi
    JOIN `orders` o ON oi.`order_id` = o.`id`
    JOIN `listings` l ON oi.`listing_id` = l.`id`
    WHERE o.`seller_id` = p_seller_id
      AND o.`created_at` >= DATE_SUB(NOW(), INTERVAL p_days DAY)
      AND o.`payment_status` = 'paid'
    GROUP BY l.`id`
    ORDER BY `sales_count` DESC
    LIMIT 10;

    -- Views vs Sales
    SELECT
        l.`id`, l.`title`, l.`views_count`,
        COALESCE(sales.`sales_count`, 0) AS `sales_count`
    FROM `listings` l
    LEFT JOIN (
        SELECT oi.`listing_id`, COUNT(*) AS `sales_count`
        FROM `order_items` oi
        JOIN `orders` o ON oi.`order_id` = o.`id`
        WHERE o.`seller_id` = p_seller_id
          AND o.`created_at` >= DATE_SUB(NOW(), INTERVAL p_days DAY)
          AND o.`payment_status` = 'paid'
        GROUP BY oi.`listing_id`
    ) sales ON l.`id` = sales.`listing_id`
    WHERE l.`seller_id` = p_seller_id
    ORDER BY l.`views_count` DESC
    LIMIT 20;
END //


-- ============================================
-- TRIGGERS
-- ============================================


-- Trigger: Update listing favorites_count on favorite insert
DELIMITER //
CREATE TRIGGER `trg_favorite_insert` AFTER INSERT ON `favorites`
FOR EACH ROW
BEGIN
    UPDATE `listings` SET `favorites_count` = `favorites_count` + 1 WHERE `id` = NEW.`listing_id`;
END //
DELIMITER ;

-- Trigger: Update listing favorites_count on favorite delete
DELIMITER //
CREATE TRIGGER `trg_favorite_delete` AFTER DELETE ON `favorites`
FOR EACH ROW
BEGIN
    UPDATE `listings` SET `favorites_count` = `favorites_count` - 1 WHERE `id` = OLD.`listing_id`;
END //
DELIMITER ;

-- Trigger: Update conversation unread counts on message insert
DELIMITER //
CREATE TRIGGER `trg_message_insert` AFTER INSERT ON `messages`
FOR EACH ROW
BEGIN
    UPDATE `conversations`
    SET
        `last_message_id` = NEW.`id`,
        `last_message_at` = NEW.`created_at`,
        `user1_unread_count` = CASE WHEN `user1_id` = NEW.`receiver_id` THEN `user1_unread_count` + 1 ELSE `user1_unread_count` END,
        `user2_unread_count` = CASE WHEN `user2_id` = NEW.`receiver_id` THEN `user2_unread_count` + 1 ELSE `user2_unread_count` END
    WHERE `id` = NEW.`conversation_id`;
END //
DELIMITER ;

-- Note: Create listing_views table for tracking views (created before triggers)
CREATE TABLE IF NOT EXISTS `listing_views` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `listing_id` BIGINT UNSIGNED NOT NULL,
    `user_id` BIGINT UNSIGNED NULL,
    `ip_address` VARCHAR(45) NULL,
    `user_agent` TEXT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_listing_id` (`listing_id`),
    INDEX `idx_created_at` (`created_at`),
    FOREIGN KEY (`listing_id`) REFERENCES `listings`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Trigger: Update listing views_count
DELIMITER //
CREATE TRIGGER `trg_listing_view` AFTER INSERT ON `listing_views`
FOR EACH ROW
BEGIN
    UPDATE `listings` SET `views_count` = `views_count` + 1 WHERE `id` = NEW.`listing_id`;
END //
DELIMITER ;

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Composite indexes for common query patterns
CREATE INDEX `idx_listings_status_featured` ON `listings`(`status`, `is_featured`, `created_at`);
CREATE INDEX `idx_listings_seller_status` ON `listings`(`seller_id`, `status`);
CREATE INDEX `idx_listings_category_status` ON `listings`(`category_id`, `status`);
CREATE INDEX `idx_listings_dept_status` ON `listings`(`department`, `status`);
CREATE INDEX `idx_orders_buyer_status` ON `orders`(`buyer_id`, `status`);
CREATE INDEX `idx_orders_seller_status` ON `orders`(`seller_id`, `status`);
CREATE INDEX `idx_messages_convo_created` ON `messages`(`conversation_id`, `created_at`);
CREATE INDEX `idx_notifications_user_read` ON `notifications`(`user_id`, `is_read`, `created_at`);
CREATE INDEX `idx_reviews_reviewee_rating` ON `reviews`(`reviewee_id`, `rating`);

-- ============================================
-- FINAL NOTES
-- ============================================
-- 1. Run this entire file in phpMyAdmin SQL tab
-- 2. Default password for all seeded users: [Role]@123 (e.g., Student@123, Teacher@123, Admin@123)
-- 3. All passwords are hashed with bcrypt (cost 12)
-- 4. University email domain: @uttarauniversity.edu.bd
-- 5. Remember to configure .env with database credentials
-- 6. Run sp_clean_expired_otps() and sp_clean_expired_sessions() via cron job daily