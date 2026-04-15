# AutoParts Pro - Car Spare Parts Analytics Platform

## Full Stack Web Application
**Backend:** Node.js + Express.js + MongoDB (Mongoose)  
**Frontend:** HTML5 + CSS3 + Vanilla JavaScript  
**Auth:** JWT (JSON Web Tokens)  
**Charts:** Custom Canvas API chart engine

---

## Features
- **Admin Dashboard** — Sales analytics, animated charts, order management, inventory control
- **Customer Portal** — Browse parts, cart, checkout, order history
- **Role-Based Auth** — Admin & Customer login with JWT
- **Live Analytics** — Monthly/weekly sales charts, category breakdown, donut charts
- **Inventory Management** — Stock tracking, low-stock alerts, inline updates
- **Order Management** — Full lifecycle from placement to delivery
- **Dark/Light Mode** — Smooth theme toggle
- **Responsive Design** — Mobile, tablet, PC optimized
- **Demo Mode** — Works offline without MongoDB

---

## Project Structure
```
carparts/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── orders.js
│   │   ├── analytics.js
│   │   ├── inventory.js
│   │   └── customers.js
│   ├── server.js
│   ├── seed.js
│   └── .env
└── frontend/
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── utils.js
    │   └── charts.js
    ├── pages/
    │   ├── admin.html
    │   └── dashboard.html
    └── index.html
```

---

## Setup Instructions

### Step 1 — Install Node.js
Download from https://nodejs.org (v18+ recommended)

### Step 2 — Install MongoDB
Download from https://www.mongodb.com/try/download/community
Or use MongoDB Atlas (cloud) — update MONGO_URI in .env

### Step 3 — Install Dependencies
```bash
cd carparts/backend
npm install
```

### Step 4 — Configure Environment
Edit `backend/.env`:
```
MONGO_URI=mongodb://localhost:27017/carparts_db
JWT_SECRET=your_secret_key_here
PORT=5000
```

### Step 5 — Seed Database (optional)
```bash
cd backend
node seed.js
```
This creates demo admin, customers, products, and 30 sample orders.

### Step 6 — Start Server
```bash
npm start
# or for development with auto-restart:
npm run dev
```

### Step 7 — Open Application
Visit: http://localhost:5000

---

## Login Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@carparts.com | admin123 |
| Customer | amit@gmail.com | customer123 |
| Customer | priya@gmail.com | customer123 |
| Customer | rahul@gmail.com | customer123 |

---

## API Endpoints

### Auth
- `POST /api/auth/register` — Register user
- `POST /api/auth/login` — Login
- `GET /api/auth/profile` — Get profile (auth required)

### Products
- `GET /api/products` — Get all products
- `GET /api/products/:id` — Get single product
- `POST /api/products` — Add product (admin only)
- `PUT /api/products/:id` — Update product (admin only)
- `DELETE /api/products/:id` — Delete product (admin only)

### Orders
- `POST /api/orders` — Place order
- `GET /api/orders` — Get orders (admin: all, customer: own)
- `GET /api/orders/:id` — Get single order
- `PUT /api/orders/:id/status` — Update status (admin only)

### Analytics (Admin only)
- `GET /api/analytics/dashboard` — Summary stats
- `GET /api/analytics/monthly-sales` — 12-month sales data
- `GET /api/analytics/weekly-sales` — 7-day sales data
- `GET /api/analytics/category-sales` — Sales by category
- `GET /api/analytics/order-status` — Order status breakdown
- `GET /api/analytics/top-products` — Best selling products

### Inventory
- `GET /api/inventory` — Get inventory with status
- `PUT /api/inventory/:id/stock` — Update stock (admin only)

### Customers
- `GET /api/customers` — Get all customers (admin only)

---

## Demo Mode
The app works without MongoDB! If the backend is offline, it automatically uses built-in demo data. Simply fill credentials on the login page using the "Fill" buttons.

---

## Technologies Used
- **Node.js** — Server runtime
- **Express.js** — Web framework
- **MongoDB** — Database
- **Mongoose** — ODM
- **JWT** — Authentication
- **bcryptjs** — Password hashing
- **Canvas API** — Custom charts (no external chart library needed!)
- **Font Awesome** — Icons
- **Google Fonts** — Rajdhani + Inter typography
