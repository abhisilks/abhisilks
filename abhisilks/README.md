# 🛍️ AbhiSilks — Premium Handloom Saree Boutique

A full-stack MERN e-commerce application for AbhiSilks, featuring a luxurious storefront and a complete admin dashboard.

---

## 🎨 Design System
- **Primary Color:** Deep Maroon `#800000`
- **Accent Color:** Gold `#d4af37`
- **Background:** Silk Cream `#fdf6ee`
- **Fonts:** Playfair Display (headings) + Inter (body)

---

## 📁 Project Structure

```
abhisilks/
├── client/                    # React Frontend (Vite + Tailwind)
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js           # Axios instance with JWT interceptors
│   │   ├── components/
│   │   │   ├── Navbar.jsx          # Top navigation with search & cart
│   │   │   ├── Footer.jsx          # Site footer
│   │   │   ├── CartDrawer.jsx      # Slide-out cart panel
│   │   │   ├── ProductCard.jsx     # Product display card
│   │   │   ├── ProtectedRoute.jsx  # Route guards (auth + admin)
│   │   │   └── admin/
│   │   │       └── AdminLayout.jsx # Admin sidebar + header layout
│   │   ├── context/
│   │   │   ├── AuthContext.jsx     # JWT auth state
│   │   │   ├── CartContext.jsx     # Shopping cart state
│   │   │   └── ToastContext.jsx    # Toast notifications
│   │   ├── pages/
│   │   │   ├── Home.jsx            # Storefront with hero + products
│   │   │   ├── AuthPage.jsx        # Login / Register
│   │   │   ├── Checkout.jsx        # 4-step checkout flow
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.jsx   # Stats + charts
│   │   │       ├── AdminProducts.jsx    # Full inventory CRUD
│   │   │       ├── AdminCategories.jsx  # Category management
│   │   │       └── AdminOrders.jsx      # Order tracking
│   │   ├── App.jsx                # Router (storefront + /admin)
│   │   ├── main.jsx               # React entry point
│   │   └── index.css              # Tailwind + custom styles
│   ├── index.html                 # Google Fonts + meta
│   ├── tailwind.config.js         # Maroon/Gold theme
│   ├── postcss.config.js
│   ├── vite.config.js             # Vite + /api proxy
│   └── package.json
│
├── server/
│   ├── server.js                  # Express API (all routes)
│   ├── seed.js                    # Database seeder
│   ├── .env                       # Environment variables
│   └── package.json
│
└── package.json                   # Root (concurrently dev script)
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally (`mongodb://localhost:27017`)
- npm or yarn

### 1. Install Dependencies

```bash
# Root
npm install

# Server
cd server && npm install

# Client
cd ../client && npm install
```

### 2. Configure Environment

Edit `server/.env` if needed:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/abhisilks
JWT_SECRET=your_super_secret_key_here
```

### 3. Seed the Database

```bash
cd server
node seed.js
```

Output:
```
✅ Connected to MongoDB for seeding...
👑 Admin created: admin@abhisilks.com / admin@abhisilks2024
👤 Demo customer created: customer@example.com / customer123
📂 Created 8 categories
🛍️  Created 12 products
📦 Created 5 sample orders
✅ AbhiSilks database seeded successfully!
```

### 4. Run Development Servers

```bash
# From root (runs both server + client simultaneously)
npm run dev
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api

---

## 🔐 Demo Credentials

| Role     | Email                    | Password              |
|----------|--------------------------|-----------------------|
| Admin    | admin@abhisilks.com      | admin@abhisilks2024   |
| Customer | customer@example.com     | customer123           |

---

## 🛠️ Key Features

### 🏪 Storefront
- **Hero Carousel** — Auto-rotating slides with CTA
- **Category Filter Bar** — Sticky, horizontally scrollable pills
- **Product Grid** — Responsive 2–4 column layout with shimmer loading
- **Product Cards** — Quick-add, wishlist, badges (Featured, Discount, Low Stock)
- **Slide-out Cart** — Full CRUD: add, remove, quantity update, clear
- **Search** — Real-time debounced search across title/category/color
- **Checkout Flow** — 4-step: Review → Delivery → Payment (UPI/Card/COD) → Confirmation

### 👑 Admin Panel (`/admin`)
- **Dashboard** — Revenue metrics, 7-day bar chart, order status breakdown
- **Inventory** — Add/Edit/Delete products with image preview and stock tracking
- **Categories** — Dynamic add/edit/remove with slug auto-generation
- **Orders** — View all orders, one-click status updates (Mark as Shipped/Delivered)

### 🔒 Auth System
- JWT-based authentication (7-day tokens)
- bcrypt password hashing
- Role-based access (`customer` | `admin`)
- Protected routes with redirect-back-to-intended-page

---

## 🔌 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |

### Products
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/products` | Public | List products (filter, search, sort) |
| GET | `/api/products/:id` | Public | Get single product |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |

### Categories
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/categories` | Public | List all categories |
| POST | `/api/categories` | Admin | Create category |
| PUT | `/api/categories/:id` | Admin | Update category |
| DELETE | `/api/categories/:id` | Admin | Delete category |

### Orders
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/orders` | Admin | List all orders |
| POST | `/api/orders` | Public | Place order |
| PUT | `/api/orders/:id` | Admin | Update order status |

### Admin
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/admin/stats` | Admin | Dashboard statistics |

---

## ⚡ Performance Notes
- React Context API (no Redux overhead)
- Lazy-loaded pages with Suspense
- Vite code-splitting (vendor, icons, http chunks)
- Image lazy loading on product cards
- Debounced search (400ms)
- Optimised for 4GB RAM machines

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6, Tailwind CSS 3, Vite |
| Icons | Lucide React |
| HTTP Client | Axios |
| Backend | Node.js, Express 4 |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| Dev | Nodemon, Concurrently |
