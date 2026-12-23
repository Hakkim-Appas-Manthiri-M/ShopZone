# ShopZone — Full-Stack E-Commerce Platform

A neat, light-theme modern e-commerce application built with **React.js**, **Bootstrap 5**, **JavaScript**, **Framer Motion**, **Lucide React**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)**.

## Features

### Storefront
- Editorial light-theme **Home Page** with animated hero banner, floating trust chips, value props strip, 6-department category grid, filterable trending products, promo banner, testimonials, and newsletter signup.
- **Shop / Catalog Page** with live search, category/price/deals/stock filters, sorting, pagination, and mobile filter drawer.
- **Product Detail Page** with image gallery, color/size selectors, quantity stepper, Add to Bag / Buy Now, wishlist toggle, specifications table, real customer reviews (persisted to MongoDB), and related items.
- **Slide-Over Cart Drawer & Full Cart Page** with free-shipping progress bar, promo codes (`WELCOME10`, `SAVE25`), and real-time subtotal calculation.
- **Checkout & Order Confirmation** with shipping address, delivery method, payment options (`card`, `upi`, `cod`), server-verified order pricing, and stock decrementing.
- **Customer Account**: Profile & address management, My Orders with status stepper & cancellation, and Wishlist.

### Role-Restricted Admin Panel (`/admin`)
- Strictly restricted to **`role: 'admin'`** users on both:
  - **Backend API**: All `/api/admin/*` routes enforce `protect` + `adminOnly` middleware (`401`/`403`).
  - **Frontend UI**: Admin link only appears when `user.role === 'admin'`; navigating directly to `/admin` as a normal user displays an `Access Restricted` screen.
  - Self-registration (`/api/auth/register`) always enforces `role: 'user'`.
- **Dashboard**: Revenue/orders/products/users KPI cards, animated 6-month revenue bar chart, order status breakdown, recent orders, low-stock alerts.
- **Products**: Full CRUD with image URL **or** direct file upload (`multer`), category filters, featured/active toggles, variants.
- **Orders**: Filter/search orders, inspect full order details, live status updates.
- **Users**: Manage user roles (`user` ↔ `admin` with self-demote protection) and remove users.
- **Coupons**: Create, pause/activate, and delete discount codes.

## Quick Start

### 1. Configure MongoDB
Update `server/.env` with your local MongoDB URI or MongoDB Atlas connection string:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/shopzone
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Seed Sample Data (12 products & promo coupons)
```bash
npm run seed
```

### 4. Run Development Servers
In two terminals:
```bash
npm run dev:server   # Express API on http://localhost:5000
npm run dev:client   # React Vite app on http://localhost:5173
```

### Promo Codes
- `WELCOME10` — 10% off orders over ₹30
- `SAVE25` — ₹25 off orders over ₹150
