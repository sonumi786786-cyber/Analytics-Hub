// ==================== SHARED UTILITIES ====================

const API = 'http://localhost:5000/api';

// Auth helpers
function getToken() { return localStorage.getItem('token'); }
function getUser() { return JSON.parse(localStorage.getItem('user') || 'null'); }
function isDemoMode() { return localStorage.getItem('demoMode') === 'true'; }

function authHeaders() {
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` };
}

function requireAuth(role) {
  const user = getUser();
  const token = getToken();
  if (!token || !user) { window.location.href = '/index.html'; return false; }
  if (role && user.role !== role) {
    window.location.href = user.role === 'admin' ? '/pages/admin.html' : '/pages/dashboard.html';
    return false;
  }
  return true;
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('demoMode');
  window.location.href = '/index.html';
}

// Theme
function initTheme() {
  const saved = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  const toggle = document.getElementById('themeToggle');
  if (toggle) toggle.classList.toggle('active', saved === 'light');
}

function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  const newTheme = isDark ? 'light' : 'dark';
  html.setAttribute('data-theme', newTheme);
  const toggle = document.getElementById('themeToggle');
  if (toggle) toggle.classList.toggle('active', newTheme === 'light');
  localStorage.setItem('theme', newTheme);
}

// Toast
function toast(msg, type = 'info') {
  const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info', warning: 'fa-triangle-exclamation' };
  const colors = { success: 'var(--green)', error: 'var(--accent)', info: 'var(--blue)', warning: 'var(--orange)' };
  let tc = document.getElementById('toastContainer');
  if (!tc) { tc = document.createElement('div'); tc.id = 'toastContainer'; tc.className = 'toast-container'; document.body.appendChild(tc); }
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<i class="fas ${icons[type]}" style="color:${colors[type]};font-size:1.1rem"></i><span>${msg}</span><button onclick="this.parentElement.remove()" style="margin-left:auto;background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:0.9rem"><i class="fas fa-times"></i></button>`;
  tc.appendChild(t);
  setTimeout(() => t.classList.add('show'), 10);
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 4000);
}

// Format helpers
function formatCurrency(n) {
  if (n >= 100000) return '₹' + (n / 100000).toFixed(1) + 'L';
  if (n >= 1000) return '₹' + (n / 1000).toFixed(1) + 'K';
  return '₹' + (n || 0).toLocaleString('en-IN');
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDatetime(d) {
  return new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function timeAgo(d) {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60) return 'Just now';
  if (s < 3600) return `${Math.floor(s/60)}m ago`;
  if (s < 86400) return `${Math.floor(s/3600)}h ago`;
  return `${Math.floor(s/86400)}d ago`;
}

function getInitials(name) {
  return name ? name.split(' ').slice(0,2).map(w => w[0]).join('').toUpperCase() : '?';
}

// Status badge
function statusBadge(status) {
  const map = {
    pending: ['badge-orange','fa-clock'],
    confirmed: ['badge-blue','fa-circle-check'],
    processing: ['badge-blue','fa-gear'],
    shipped: ['badge-gold','fa-truck'],
    delivered: ['badge-green','fa-box'],
    cancelled: ['badge-red','fa-ban'],
    paid: ['badge-green','fa-circle-check'],
    failed: ['badge-red','fa-xmark'],
    refunded: ['badge-gray','fa-rotate-left']
  };
  const [cls, icon] = map[status] || ['badge-gray','fa-circle'];
  return `<span class="badge ${cls}"><i class="fas ${icon}"></i>${status}</span>`;
}

// Animate counter
function animateCounter(el, target, prefix = '', suffix = '') {
  const duration = 1200;
  const start = Date.now();
  const startVal = 0;
  function update() {
    const elapsed = Date.now() - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(startVal + (target - startVal) * eased);
    el.textContent = prefix + current.toLocaleString('en-IN') + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// API fetch wrapper
async function apiFetch(url, options = {}) {
  try {
    const res = await fetch(API + url, {
      ...options,
      headers: { ...authHeaders(), ...(options.headers || {}) }
    });
    const data = await res.json();
    return data;
  } catch (err) {
    console.error('API Error:', err);
    return null;
  }
}

// Sidebar toggle for mobile
function toggleSidebar() {
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');
  sidebar.classList.toggle('open');
  overlay.classList.toggle('show');
}

// ==================== DEMO DATA ====================
const DEMO_DATA = {
  stats: {
    totalOrders: 247,
    totalCustomers: 84,
    totalProducts: 156,
    totalRevenue: 1842650,
    thisMonthRevenue: 284300,
    lastMonthRevenue: 241800,
    revenueGrowth: 17.6,
    pendingOrders: 12,
    lowStockProducts: 8
  },
  monthlySales: [
    { label: 'May 24', revenue: 142000, orders: 38 },
    { label: 'Jun 24', revenue: 168500, orders: 45 },
    { label: 'Jul 24', revenue: 155000, orders: 41 },
    { label: 'Aug 24', revenue: 195000, orders: 52 },
    { label: 'Sep 24', revenue: 178000, orders: 48 },
    { label: 'Oct 24', revenue: 221000, orders: 59 },
    { label: 'Nov 24', revenue: 198000, orders: 53 },
    { label: 'Dec 24', revenue: 267000, orders: 71 },
    { label: 'Jan 25', revenue: 232000, orders: 62 },
    { label: 'Feb 25', revenue: 241800, orders: 64 },
    { label: 'Mar 25', revenue: 258000, orders: 69 },
    { label: 'Apr 25', revenue: 284300, orders: 76 },
  ],
  weeklySales: [
    { label: 'Mon', revenue: 42000, orders: 11 },
    { label: 'Tue', revenue: 38500, orders: 10 },
    { label: 'Wed', revenue: 51000, orders: 14 },
    { label: 'Thu', revenue: 46000, orders: 12 },
    { label: 'Fri', revenue: 62000, orders: 17 },
    { label: 'Sat', revenue: 78000, orders: 21 },
    { label: 'Sun', revenue: 35000, orders: 9 },
  ],
  categorySales: [
    { _id: 'Brakes', totalSold: 175, revenue: 437175 },
    { _id: 'Filters', totalSold: 650, revenue: 416850 },
    { _id: 'Engine', totalSold: 93, revenue: 306807 },
    { _id: 'Suspension', totalSold: 53, revenue: 476947 },
    { _id: 'Electrical', totalSold: 43, revenue: 236457 },
    { _id: 'Transmission', totalSold: 58, revenue: 394342 },
    { _id: 'Body', totalSold: 62, revenue: 247938 },
    { _id: 'Cooling', totalSold: 22, revenue: 164978 },
  ],
  orderStatus: [
    { _id: 'delivered', count: 142 },
    { _id: 'pending', count: 12 },
    { _id: 'shipped', count: 35 },
    { _id: 'processing', count: 28 },
    { _id: 'cancelled', count: 18 },
    { _id: 'confirmed', count: 12 },
  ],
  topProducts: [
    { name: 'Air Filter Performance', sku: 'FLT-002', category: 'Filters', totalSold: 200, revenue: 259800, price: 1299, stock: 80 },
    { name: 'Engine Oil Filter OEM', sku: 'FLT-001', category: 'Filters', totalSold: 450, revenue: 157050, price: 349, stock: 200 },
    { name: 'High Performance Brake Pads', sku: 'BRK-001', category: 'Brakes', totalSold: 120, revenue: 299880, price: 2499, stock: 45 },
    { name: 'Disc Brake Rotor Front', sku: 'BRK-002', category: 'Brakes', totalSold: 55, revenue: 192445, price: 3499, stock: 3 },
    { name: 'Timing Belt Kit', sku: 'ENG-001', category: 'Engine', totalSold: 65, revenue: 214435, price: 3299, stock: 8 },
    { name: 'Clutch Plate Assembly', sku: 'TRN-001', category: 'Transmission', totalSold: 42, revenue: 285558, price: 6799, stock: 12 },
  ],
  orders: [
    { _id: '1', orderNumber: 'ORD-000001', customerName: 'Amit Sharma', customerEmail: 'amit@gmail.com', customerPhone: '9812345678', total: 7645, status: 'delivered', paymentMethod: 'upi', paymentStatus: 'paid', createdAt: new Date(Date.now()-2*86400000), items: [{productName:'Brake Pads',quantity:1,price:2499,total:2499},{productName:'Air Filter',quantity:2,price:1299,total:2598}], subtotal: 5097, tax: 917, shipping: 0 },
    { _id: '2', orderNumber: 'ORD-000002', customerName: 'Priya Singh', customerEmail: 'priya@gmail.com', customerPhone: '9823456789', total: 10598, status: 'shipped', paymentMethod: 'card', paymentStatus: 'paid', createdAt: new Date(Date.now()-1*86400000), items: [{productName:'Shock Absorber',quantity:1,price:8999,total:8999}], subtotal: 8999, tax: 1620, shipping: 0 },
    { _id: '3', orderNumber: 'ORD-000003', customerName: 'Rahul Verma', customerEmail: 'rahul@gmail.com', customerPhone: '9834567890', total: 3108, status: 'pending', paymentMethod: 'cash', paymentStatus: 'pending', createdAt: new Date(Date.now()-3600000), items: [{productName:'Oil Filter',quantity:5,price:349,total:1745},{productName:'Air Filter',quantity:1,price:1299,total:1299}], subtotal: 3044, tax: 548, shipping: 100 },
    { _id: '4', orderNumber: 'ORD-000004', customerName: 'Sneha Patel', customerEmail: 'sneha@gmail.com', customerPhone: '9845678901', total: 10598, status: 'processing', paymentMethod: 'upi', paymentStatus: 'paid', createdAt: new Date(Date.now()-4*86400000), items: [{productName:'Front Shock Absorber',quantity:1,price:8999,total:8999}], subtotal: 8999, tax: 1620, shipping: 0 },
    { _id: '5', orderNumber: 'ORD-000005', customerName: 'Vikram Rao', customerEmail: 'vikram@gmail.com', customerPhone: '9856789012', total: 8017, status: 'confirmed', paymentMethod: 'netbanking', paymentStatus: 'paid', createdAt: new Date(Date.now()-5*86400000), items: [{productName:'Timing Belt Kit',quantity:1,price:3299,total:3299},{productName:'Engine Oil Filter',quantity:5,price:349,total:1745}], subtotal: 5044, tax: 908, shipping: 0 },
    { _id: '6', orderNumber: 'ORD-000006', customerName: 'Deepak Joshi', customerEmail: 'deepak@gmail.com', customerPhone: '9867890123', total: 5916, status: 'cancelled', paymentMethod: 'card', paymentStatus: 'refunded', createdAt: new Date(Date.now()-7*86400000), items: [{productName:'Clutch Plate Assembly',quantity:1,price:5000,total:5000}], subtotal: 5000, tax: 900, shipping: 0 },
  ],
  products: [
    { _id: 'p1', name: 'High Performance Brake Pads', sku: 'BRK-001', category: 'Brakes', brand: 'Brembo', price: 2499, costPrice: 1500, stock: 45, minStock: 10, totalSold: 120, isActive: true, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g1"><stop offset="0%25" style="stop-color:%23e63946"/><stop offset="100%25" style="stop-color:%23c1121f"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g1)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">🛑</text></svg>' },
    { _id: 'p2', name: 'Engine Oil Filter OEM', sku: 'FLT-001', category: 'Filters', brand: 'Bosch', price: 349, costPrice: 180, stock: 200, minStock: 30, totalSold: 450, isActive: true, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g2"><stop offset="0%25" style="stop-color:%234361ee"/><stop offset="100%25" style="stop-color:%23006fff"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g2)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">🔧</text></svg>' },
    { _id: 'p3', name: 'Front Shock Absorber Pair', sku: 'SUS-001', category: 'Suspension', brand: 'KYB', price: 8999, costPrice: 5500, stock: 20, minStock: 5, totalSold: 35, isActive: true, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g3"><stop offset="0%25" style="stop-color:%23f4a261"/><stop offset="100%25" style="stop-color:%23ff8c00"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g3)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">⬆️</text></svg>' },
    { _id: 'p4', name: 'Alternator 90A', sku: 'ELC-001', category: 'Electrical', brand: 'Denso', price: 5499, costPrice: 3200, stock: 15, minStock: 5, totalSold: 28, isActive: true, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g4"><stop offset="0%25" style="stop-color:%2306d6a0"/><stop offset="100%25" style="stop-color:%2300b864"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g4)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">⚡</text></svg>' },
    { _id: 'p5', name: 'Timing Belt Kit', sku: 'ENG-001', category: 'Engine', brand: 'Gates', price: 3299, costPrice: 1800, stock: 8, minStock: 10, totalSold: 65, isActive: true, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g5"><stop offset="0%25" style="stop-color:%239b5de5"/><stop offset="100%25" style="stop-color:%237104ca"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g5)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">⏱️</text></svg>' },
    { _id: 'p6', name: 'Clutch Plate Assembly', sku: 'TRN-001', category: 'Transmission', brand: 'Valeo', price: 6799, costPrice: 4000, stock: 12, minStock: 5, totalSold: 42, isActive: true, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g6"><stop offset="0%25" style="stop-color:%2300b4d8"/><stop offset="100%25" style="stop-color:%23007eca"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g6)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">⚙️</text></svg>' },
    { _id: 'p7', name: 'Radiator Core Complete', sku: 'COL-001', category: 'Cooling', brand: 'Denso', price: 7499, costPrice: 4500, stock: 0, minStock: 3, totalSold: 18, isActive: true, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g7"><stop offset="0%25" style="stop-color:%237355ff"/><stop offset="100%25" style="stop-color:%2355039d"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g7)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">❄️</text></svg>' },
    { _id: 'p8', name: 'Exhaust Muffler Assembly', sku: 'EXH-001', category: 'Exhaust', brand: 'Bosal', price: 4299, costPrice: 2500, stock: 22, minStock: 5, totalSold: 30, isActive: true, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g8"><stop offset="0%25" style="stop-color:%23ff01a0"/><stop offset="100%25" style="stop-color:%23d00044"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g8)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">💨</text></svg>' },
    { _id: 'p9', name: 'Power Steering Pump', sku: 'STR-001', category: 'Steering', brand: 'ZF', price: 9999, costPrice: 6000, stock: 7, minStock: 3, totalSold: 15, isActive: true, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g9"><stop offset="0%25" style="stop-color:%2300d1ff"/><stop offset="100%25" style="stop-color:%230080ff"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g9)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">🎯</text></svg>' },
    { _id: 'p10', name: 'Bumper Front Original', sku: 'BDY-001', category: 'Body', brand: 'OEM', price: 3999, costPrice: 2200, stock: 25, minStock: 5, totalSold: 40, isActive: true, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g10"><stop offset="0%25" style="stop-color:%23ff1900"/><stop offset="100%25" style="stop-color:%23ca0000"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g10)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">🚗</text></svg>' },
    { _id: 'p11', name: 'Air Filter Performance', sku: 'FLT-002', category: 'Filters', brand: 'K&N', price: 1299, costPrice: 700, stock: 80, minStock: 20, totalSold: 200, isActive: true, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g11"><stop offset="0%25" style="stop-color:%23fb8500"/><stop offset="100%25" style="stop-color:%23ff4300"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g11)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">🌬️</text></svg>' },
    { _id: 'p12', name: 'Disc Brake Rotor Front', sku: 'BRK-002', category: 'Brakes', brand: 'Brembo', price: 3499, costPrice: 2000, stock: 3, minStock: 8, totalSold: 55, isActive: true, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g12"><stop offset="0%25" style="stop-color:%23e63946"/><stop offset="100%25" style="stop-color:%23eb3050"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g12)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">🔴</text></svg>' },
  ],
  customers: [
    { _id: 'c1', name: 'Amit Sharma', email: 'amit@gmail.com', phone: '9812345678', city: 'Mumbai', totalOrders: 3, totalSpent: 25000, createdAt: new Date(Date.now()-90*86400000) },
    { _id: 'c2', name: 'Priya Singh', email: 'priya@gmail.com', phone: '9823456789', city: 'Bangalore', totalOrders: 2, totalSpent: 15000, createdAt: new Date(Date.now()-60*86400000) },
    { _id: 'c3', name: 'Rahul Verma', email: 'rahul@gmail.com', phone: '9834567890', city: 'Chennai', totalOrders: 5, totalSpent: 45000, createdAt: new Date(Date.now()-120*86400000) },
    { _id: 'c4', name: 'Sneha Patel', email: 'sneha@gmail.com', phone: '9845678901', city: 'Pune', totalOrders: 1, totalSpent: 8999, createdAt: new Date(Date.now()-30*86400000) },
    { _id: 'c5', name: 'Vikram Rao', email: 'vikram@gmail.com', phone: '9856789012', city: 'Hyderabad', totalOrders: 4, totalSpent: 32000, createdAt: new Date(Date.now()-45*86400000) },
    { _id: 'c6', name: 'Deepak Joshi', email: 'deepak@gmail.com', phone: '9867890123', city: 'Delhi', totalOrders: 2, totalSpent: 11000, createdAt: new Date(Date.now()-15*86400000) },
  ]
};
