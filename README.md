# 🌊 ShopWave — Production-Ready MERN E-Commerce App

A full-stack e-commerce application built with **MongoDB, Express.js, React.js, and Node.js** featuring JWT authentication, role-based access, admin dashboard, payment integration, image uploads, and more.

---

## 📁 Project Structure

```
mern-ecommerce/
├── backend/
│   ├── config/
│   │   ├── db.js                  # MongoDB connection
│   │   └── cloudinary.js          # Cloudinary + Multer config
│   ├── controllers/
│   │   ├── authController.js      # Register, login, profile
│   │   ├── productController.js   # CRUD + search + reviews
│   │   ├── cartController.js      # Cart operations
│   │   ├── orderController.js     # Order creation & tracking
│   │   ├── adminController.js     # Admin dashboard & management
│   │   └── paymentController.js   # Stripe + dummy payment
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT protect + admin guard
│   │   ├── errorMiddleware.js     # Global error handler
│   │   └── validationMiddleware.js # express-validator rules
│   ├── models/
│   │   ├── User.js                # User model (bcrypt, cart)
│   │   ├── Product.js             # Product model (reviews)
│   │   └── Order.js               # Order model
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── uploadRoutes.js
│   │   └── paymentRoutes.js
│   ├── utils/
│   │   └── seeder.js              # Database seeder script
│   ├── server.js                  # Express entry point
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Navbar.jsx + .css
│   │   │   │   ├── Footer.jsx + .css
│   │   │   │   ├── ProductCard.jsx + .css
│   │   │   │   ├── ProtectedRoute.jsx
│   │   │   │   └── UIComponents.jsx    # Spinner, Pagination, etc.
│   │   │   └── admin/
│   │   │       ├── AdminLayout.jsx + .css
│   │   ├── context/
│   │   │   ├── AuthContext.js         # Global auth state
│   │   │   └── CartContext.js         # Global cart state
│   │   ├── pages/
│   │   │   ├── HomePage.jsx + .css
│   │   │   ├── ProductDetailPage.jsx + .css
│   │   │   ├── CartPage.jsx + .css
│   │   │   ├── CheckoutPage.jsx + .css
│   │   │   ├── OrderSuccessPage.jsx + .css
│   │   │   ├── OrdersPage.jsx + .css
│   │   │   ├── OrderDetailPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── AuthPages.css
│   │   │   ├── ProfilePage.jsx + .css
│   │   │   ├── NotFoundPage.jsx
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.jsx + .css
│   │   │       ├── AdminProducts.jsx
│   │   │       ├── AdminOrders.jsx
│   │   │       ├── AdminUsers.jsx
│   │   │       └── AdminPages.css
│   │   ├── styles/
│   │   │   └── global.css             # Design system & CSS vars
│   │   ├── utils/
│   │   │   ├── api.js                 # Axios instance + all API calls
│   │   │   └── helpers.js             # Utility functions
│   │   ├── App.js                     # Routes
│   │   └── index.js                   # Entry point
│   ├── package.json
│   └── .env.example
│
├── package.json                       # Root scripts (concurrently)
├── .gitignore
└── README.md
```

---

## ⚡ Quick Start (Local Development)

### Prerequisites
- Node.js v18+ and npm
- MongoDB (local) **or** MongoDB Atlas account (free)
- Git

### Step 1 — Clone & Install

```bash
git clone https://github.com/yourusername/mern-ecommerce.git
cd mern-ecommerce

# Install all dependencies (root + backend + frontend)
npm run install-all
```

### Step 2 — Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/mern-ecommerce

JWT_SECRET=your_super_secret_key_min_32_chars
JWT_EXPIRE=30d

# Optional: Cloudinary for image upload
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Optional: Stripe for real payments
STRIPE_SECRET_KEY=sk_test_...

FRONTEND_URL=http://localhost:3000
```

### Step 3 — Configure Frontend Environment

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### Step 4 — Seed the Database

```bash
npm run seed
```

This creates:
- ✅ **Admin account**: `admin@shopwave.com` / `admin123`
- ✅ **User account**: `john@example.com` / `password123`
- ✅ **12 sample products** across all categories

### Step 5 — Run Development Servers

```bash
# From the root directory — starts both backend (port 5000) and frontend (port 3000)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## 🔑 Default Credentials

| Role  | Email                   | Password     |
|-------|-------------------------|--------------|
| Admin | admin@shopwave.com      | admin123     |
| User  | john@example.com        | password123  |
| User  | jane@example.com        | password123  |

> 💡 The Login page has quick "Demo" buttons to auto-fill these credentials.

---

## 🔌 API Reference

### Auth
| Method | Endpoint              | Access  | Description         |
|--------|-----------------------|---------|---------------------|
| POST   | /api/auth/register    | Public  | Register new user   |
| POST   | /api/auth/login       | Public  | Login, get JWT      |
| GET    | /api/auth/profile     | Private | Get current user    |
| PUT    | /api/auth/profile     | Private | Update profile      |

### Products
| Method | Endpoint                    | Access  | Description                   |
|--------|-----------------------------|---------|-------------------------------|
| GET    | /api/products               | Public  | List with search/filter/sort  |
| GET    | /api/products/:id           | Public  | Single product with reviews   |
| GET    | /api/products/categories    | Public  | Get all categories            |
| POST   | /api/products               | Admin   | Create product                |
| PUT    | /api/products/:id           | Admin   | Update product                |
| DELETE | /api/products/:id           | Admin   | Delete product                |
| POST   | /api/products/:id/reviews   | Private | Add review                    |

### Cart
| Method | Endpoint             | Access  | Description         |
|--------|----------------------|---------|---------------------|
| GET    | /api/cart            | Private | Get user's cart     |
| POST   | /api/cart            | Private | Add item to cart    |
| PUT    | /api/cart/:productId | Private | Update quantity     |
| DELETE | /api/cart/:productId | Private | Remove item         |
| DELETE | /api/cart            | Private | Clear entire cart   |

### Orders
| Method | Endpoint                 | Access  | Description         |
|--------|--------------------------|---------|---------------------|
| POST   | /api/orders              | Private | Place new order     |
| GET    | /api/orders/my-orders    | Private | Get my orders       |
| GET    | /api/orders/:id          | Private | Get single order    |
| PUT    | /api/orders/:id/pay      | Private | Mark as paid        |

### Admin
| Method | Endpoint                        | Access | Description          |
|--------|---------------------------------|--------|----------------------|
| GET    | /api/admin/stats                | Admin  | Dashboard stats      |
| GET    | /api/admin/orders               | Admin  | All orders           |
| PUT    | /api/admin/orders/:id/status    | Admin  | Update order status  |
| GET    | /api/admin/users                | Admin  | All users            |
| PUT    | /api/admin/users/:id/role       | Admin  | Change user role     |
| DELETE | /api/admin/users/:id            | Admin  | Delete user          |

### Payment
| Method | Endpoint                              | Access  | Description              |
|--------|---------------------------------------|---------|--------------------------|
| POST   | /api/payment/create-payment-intent    | Private | Stripe payment intent    |
| POST   | /api/payment/dummy                    | Private | Dummy card processing    |

---

## ✨ Features Checklist

### Authentication & Security
- [x] JWT-based authentication (30-day expiry)
- [x] Password hashing with bcrypt (12 salt rounds)
- [x] Role-based access control (`user` / `admin`)
- [x] Protected routes (frontend + backend)
- [x] Rate limiting (100 req / 15 min)
- [x] Helmet.js security headers
- [x] CORS configured for frontend origin

### Shopping Experience
- [x] Product listing with 12-per-page pagination
- [x] Full-text search (name, description, brand)
- [x] Category filtering (10 categories)
- [x] Price range filter
- [x] Sort by: newest, popular, price asc/desc, rating
- [x] Featured products filter
- [x] Product detail page with image gallery
- [x] Customer reviews & star ratings
- [x] Add to cart / remove / update quantity
- [x] Stock validation (can't order more than available)
- [x] Wishlist button (UI placeholder)

### Checkout & Orders
- [x] 3-step checkout: Shipping → Payment → Review
- [x] Dummy card payment (test mode)
- [x] Stripe payment intent (when configured)
- [x] Cash on delivery option
- [x] GST (18%) calculation
- [x] Free shipping on orders ≥ ₹999
- [x] Order confirmation page
- [x] My Orders list with pagination
- [x] Order detail view

### Admin Dashboard
- [x] Revenue stats with bar chart (last 6 months)
- [x] Order status breakdown visualization
- [x] Recent orders & top-selling products
- [x] Product CRUD with image upload
- [x] Order status management (5 statuses)
- [x] User management (promote/demote/delete)

### UX & Design
- [x] Fully responsive (mobile-first)
- [x] Loading skeletons for product grid
- [x] Toast notifications for all actions
- [x] Empty states with helpful CTAs
- [x] 404 page
- [x] Password strength indicator on register
- [x] Demo account quick-fill buttons

---

## 🚀 Deployment

### 1. Deploy Database — MongoDB Atlas

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) → Create free cluster
2. Add a database user (username + password)
3. Add `0.0.0.0/0` to IP Allowlist (for Render)
4. Copy connection string → replace `<password>` with your password

### 2. Deploy Backend — Render

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → **New Web Service**
3. Connect your GitHub repo
4. Set configuration:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add all environment variables from `backend/.env.example`:
   ```
   NODE_ENV=production
   MONGO_URI=<your Atlas connection string>
   JWT_SECRET=<strong random string>
   FRONTEND_URL=https://your-app.vercel.app
   CLOUDINARY_CLOUD_NAME=...
   CLOUDINARY_API_KEY=...
   CLOUDINARY_API_SECRET=...
   ```
6. Deploy → copy the Render URL (e.g. `https://shopwave-api.onrender.com`)

### 3. Deploy Frontend — Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo
3. Set configuration:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Create React App
4. Add environment variables:
   ```
   REACT_APP_API_URL=https://shopwave-api.onrender.com/api
   REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_live_...
   ```
5. Deploy → your app is live! 🎉

### 4. Seed Production Database

After backend is deployed, trigger the seeder once:

```bash
# Set MONGO_URI to your Atlas connection string, then:
cd backend
npm run seed
```

---

## ⚙️ Optional Integrations

### Cloudinary (Image Upload)
1. Create free account at [cloudinary.com](https://cloudinary.com)
2. Copy Cloud Name, API Key, API Secret to `.env`
3. Images will auto-upload when creating/editing products

### Stripe (Real Payments)
1. Create account at [stripe.com](https://stripe.com)
2. Copy **Secret Key** (backend) and **Publishable Key** (frontend) to `.env`
3. For webhooks: run `stripe listen --forward-to localhost:5000/api/payment/webhook`

**Test Cards:**
| Card Number         | Result  |
|---------------------|---------|
| 4111 1111 1111 1111 | Success |
| 4000 0000 0000 0002 | Decline |

---

## 🛠️ Tech Stack

| Layer     | Technology                                    |
|-----------|-----------------------------------------------|
| Frontend  | React 18, React Router v6, Axios, Context API |
| Styling   | Pure CSS with CSS Variables (no UI library)   |
| Backend   | Node.js, Express.js 4                         |
| Database  | MongoDB with Mongoose ODM                     |
| Auth      | JWT + bcryptjs                                |
| Uploads   | Multer + Cloudinary                           |
| Payment   | Stripe + Dummy processor                      |
| Security  | Helmet, express-rate-limit, CORS              |
| Validation| express-validator                             |
| Dev Tools | Nodemon, Concurrently                         |
| Deploy    | Vercel (frontend) + Render (backend) + Atlas  |

---

## 📜 Scripts Reference

```bash
# Root
npm run install-all    # Install all dependencies
npm run dev            # Run frontend + backend concurrently
npm run seed           # Seed database with sample data
npm run seed:destroy   # Remove all seeded data
npm run build          # Build frontend for production

# Backend only
cd backend
npm run dev            # Nodemon dev server
npm start              # Production server
npm run seed           # Seed DB

# Frontend only
cd frontend
npm start              # Development server
npm run build          # Production build
```

---

## 📝 License

MIT License — free to use for personal and commercial projects.

---

Made with ❤️ using the MERN Stack
