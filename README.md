# Uttara University Campus Marketplace

A modern, full-stack campus marketplace exclusively for Uttara University students and teachers. Built with a stunning 3D glassmorphism design system, real-time features, and comprehensive admin panel.

## 🌟 Features

### For Buyers
- **Browse & Search** - Advanced filtering by category, department, price, condition
- **Favorites & Wishlist** - Save items for later
- **Shopping Cart & Checkout** - Multiple payment methods (Cash on Delivery, bKash, Nagad)
- **Order Tracking** - Real-time order status updates
- **Real-time Chat** - Communicate directly with sellers
- **Reviews & Ratings** - Rate purchases and read reviews

### For Sellers
- **Listing Management** - Create, edit, and manage listings with drag-and-drop image upload
- **Order Management** - Accept, process, and mark orders as delivered
- **Earnings Analytics** - Interactive charts (Chart.js) for sales, revenue, views
- **Performance Tracking** - Top products, conversion rates, customer insights
- **Review Management** - Respond to buyer reviews

### Admin Panel
- **User Management** - View, ban, activate/deactivate users
- **Listing Moderation** - Approve/reject pending listings
- **Category Management** - CRUD operations for categories
- **Report Handling** - Review and resolve user reports
- **Platform Analytics** - Comprehensive dashboard with Chart.js visualizations
- **Site Settings** - Configure platform fees, limits, notifications

### 3D Visual Design
- **Three.js Hero Scene** - Interactive floating campus objects (books, laptop, backpack, etc.)
- **Glassmorphism UI** - Frosted glass cards with gradient borders
- **GSAP Animations** - Smooth scroll-triggered animations
- **Custom Cursor** - Animated glow follower
- **Dark/Light Theme** - Full theme switching support
- **Vanilla Tilt** - 3D card hover effects
- **Lenis Smooth Scroll** - Buttery smooth scrolling

## 🛠 Tech Stack

### Frontend
- **HTML5, CSS3, Vanilla JavaScript (ES Modules)**
- **Three.js** - 3D hero scene and animations
- **GSAP + ScrollTrigger** - Premium animations
- **Lenis** - Smooth scrolling
- **vanilla-tilt.js** - 3D card tilt effects
- **Chart.js** - Analytics dashboards
- **Font Awesome** - Icons
- **Google Fonts** - Poppins + Space Grotesk

### Backend
- **Node.js + Express.js** - REST API
- **MySQL (XAMPP)** - Database via mysql2
- **Socket.io** - Real-time chat and notifications
- **JWT** - Authentication with access/refresh tokens
- **bcryptjs** - Password hashing
- **Multer** - File uploads
- **Nodemailer** - Email OTP verification
- **Helmet + Rate Limiting** - Security

## 📋 Prerequisites

- **XAMPP** (Apache + MySQL)
- **Node.js** v18+
- **npm** v9+

## 🚀 Quick Start

### 1. Database Setup
1. Start XAMPP (Apache + MySQL)
2. Open phpMyAdmin (http://localhost/phpmyadmin)
3. Create database: `campus_marketplace`
4. Import `database.sql` file

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials and email settings
npm install
npm start
```
Server runs on http://localhost:3000

### 3. Frontend Setup
Open `frontend/pages/index.html` in a browser, or serve with a local server:
```bash
cd frontend
# Using Python
python -m http.server 5500
# Or using Node.js
npx serve -p 5500
```
Visit http://localhost:5500

## ⚙️ Configuration

### Environment Variables (.env)
```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=campus_marketplace

# JWT
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars

# Email (Gmail SMTP example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Frontend URL
FRONTEND_URL=http://localhost:5500
```

### University Email Domain
Default: `@uttarauniversity.edu.bd`
Configure in `.env` or database `settings` table.

## 📁 Project Structure

```
campusmarketplace/
├── backend/
│   ├── config/
│   │   └── db.js              # MySQL connection pool
│   ├── controllers/
│   │   ├── authController.js  # Auth, OTP, password reset
│   │   ├── messageController.js # Chat, conversations
│   │   ├── notificationController.js # Notifications
│   │   ├── searchController.js  # Search, suggestions
│   │   └── adminController.js   # Admin panel logic
│   ├── middleware/
│   │   ├── auth.js           # JWT, roles, validation
│   │   ├── validation.js     # Express-validator rules
│   │   ├── errorHandler.js   # Global error handling
│   │   └── upload.js         # Multer file uploads
│   ├── routes/
│   │   ├── auth.js
│   │   ├── listings.js
│   │   ├── categories.js
│   │   ├── favorites.js
│   │   ├── cart.js
│   │   ├── orders.js
│   │   ├── messages.js
│   │   ├── reviews.js
│   │   ├── notifications.js
│   │   ├── dashboard.js
│   │   ├── admin.js
│   │   └── search.js
│   ├── socket.js             # Socket.io real-time handlers
│   ├── server.js             # Express entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── pages/
│   │   ├── index.html        # Homepage with 3D hero
│   │   ├── listings.html     # Browse all listings
│   │   ├── details.html      # Listing detail with 3D gallery
│   │   ├── dashboard.html    # Buyer/Seller dashboards
│   │   ├── admin.html        # Admin panel
│   │   └── auth.html         # Login/Register
│   ├── css/
│   │   ├── design-system.css # CSS variables, utilities
│   │   ├── components.css    # Navbar, hero, cards, etc.
│   │   ├── listings.css      # Listings page styles
│   │   ├── details.css       # Detail page styles
│   │   ├── dashboard.css     # Dashboard styles
│   │   ├── admin.css         # Admin panel styles
│   │   └── chat-search.css   # Chat & search components
│   ├── js/
│   │   ├── main.js           # Core: Lenis, GSAP, cursor, theme
│   │   ├── listings.js       # Listings page logic
│   │   ├── details.js        # Detail page: gallery, chat, reviews
│   │   ├── dashboard.js      # Buyer dashboard
│   │   ├── dashboard-seller.js # Seller dashboard
│   │   ├── admin.js          # Admin panel
│   │   ├── chat.js           # Real-time chat
│   │   ├── search.js         # Search suggestions, history
│   │   ├── socket-client.js  # Socket.io client
│   │   └── charts.js         # Chart.js helpers
│   ├── 3d/
│   │   └── three-setup.js    # Three.js hero scene
│   └── assets/
├── database.sql              # Complete MySQL schema
└── README.md
```

## 🔐 Authentication Flow

1. **Register** - University email + ID validation
2. **Email OTP** - 6-digit code sent via Nodemailer
3. **Login** - Email OR University ID + password
4. **JWT Tokens** - 15min access + 7day refresh
5. **Role-based Access** - Student, Teacher, Admin

## 💬 Real-time Features

- **Socket.io** - WebSocket connections with JWT auth
- **Chat Rooms** - Per-conversation rooms
- **Typing Indicators** - Real-time typing status
- **Online Status** - User presence tracking
- **Notifications** - Instant push notifications

## 🎨 Design System

### Colors
- **Primary Gradient**: `#ff3d81` → `#8b3dff`
- **Accent Cyan**: `#22d3ee`
- **Accent Amber**: `#f59e0b`
- **Dark BG**: `#0d0820` / `#120a2a`
- **Light BG**: `#f5f6fa`

### Typography
- **Display**: Space Grotesk
- **Body**: Poppins
- **Weights**: 300-800

### Glassmorphism
- `backdrop-filter: blur(16px)`
- Semi-transparent backgrounds
- Gradient borders
- Layered shadows

## 📱 Responsive Breakpoints
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

## ♿ Accessibility
- ARIA labels and roles
- Keyboard navigation
- Focus indicators
- Color contrast compliance
- Reduced motion support

## 🔧 Development

### Backend Development
```bash
cd backend
npm run dev  # Auto-reload with --watch
```

### Frontend Development
Just edit files in `frontend/` - no build step required.

## 📦 Production Deployment

1. Set `NODE_ENV=production`
2. Use strong JWT secrets
3. Configure reverse proxy (Nginx)
4. Enable HTTPS
5. Set up PM2 for process management
6. Configure MySQL for production
7. Set up email service (SendGrid, AWS SES)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Open Pull Request

## 📄 License

MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- Three.js for 3D graphics
- GSAP for animations
- Chart.js for analytics
- Font Awesome for icons
- Unsplash for placeholder images

---

**Built with ❤️ for Uttara University Community**