const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/carparts_db';

const products = [
  { name: 'High Performance Brake Pads', sku: 'BRK-001', category: 'Brakes', brand: 'Brembo', price: 2499, costPrice: 1500, stock: 45, minStock: 10, compatibility: ['Honda City', 'Hyundai i20', 'Maruti Swift'], totalSold: 120, revenue: 299880, image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&q=60' },
  { name: 'Engine Oil Filter OEM', sku: 'FLT-001', category: 'Filters', brand: 'Bosch', price: 349, costPrice: 180, stock: 200, minStock: 30, compatibility: ['All Models'], totalSold: 450, revenue: 157050, image: 'https://images.pexels.com/photos/11157437/pexels-photo-11157437.jpeg' },
  { name: 'Front Shock Absorber Pair', sku: 'SUS-001', category: 'Suspension', brand: 'KYB', price: 8999, costPrice: 5500, stock: 20, minStock: 5, compatibility: ['Mahindra Scorpio', 'Toyota Innova'], totalSold: 35, revenue: 314965, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g3"><stop offset="0%25" style="stop-color:%23f4a261"/><stop offset="100%25" style="stop-color:%23ff8c00"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g3)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">⬆️</text></svg>' },
  { name: 'Alternator 90A', sku: 'ELC-001', category: 'Electrical', brand: 'Denso', price: 5499, costPrice: 3200, stock: 15, minStock: 5, compatibility: ['Maruti Suzuki', 'Hyundai'], totalSold: 28, revenue: 153972, image: 'https://images.unsplash.com/photo-1513828583688-c52646db42da?w=500&q=60' },
  { name: 'Timing Belt Kit', sku: 'ENG-001', category: 'Engine', brand: 'Gates', price: 3299, costPrice: 1800, stock: 8, minStock: 10, compatibility: ['Honda CR-V', 'Ford EcoSport'], totalSold: 65, revenue: 214435, image: 'https://images.unsplash.com/photo-1599934511c48-13575dd4c13d?w=500&q=60' },
  { name: 'Clutch Plate Assembly', sku: 'TRN-001', category: 'Transmission', brand: 'Valeo', price: 6799, costPrice: 4000, stock: 12, minStock: 5, compatibility: ['Maruti Swift', 'Wagon R', 'Alto'], totalSold: 42, revenue: 285558, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g6"><stop offset="0%25" style="stop-color:%2300b4d8"/><stop offset="100%25" style="stop-color:%23007eca"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g6)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">⚙️</text></svg>' },
  { name: 'Radiator Core Complete', sku: 'COL-001', category: 'Cooling', brand: 'Denso', price: 7499, costPrice: 4500, stock: 0, minStock: 3, compatibility: ['Toyota Fortuner', 'Innova'], totalSold: 18, revenue: 134982, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g7"><stop offset="0%25" style="stop-color:%237355ff"/><stop offset="100%25" style="stop-color:%2355039d"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g7)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">❄️</text></svg>' },
  { name: 'Exhaust Muffler Assembly', sku: 'EXH-001', category: 'Exhaust', brand: 'Bosal', price: 4299, costPrice: 2500, stock: 22, minStock: 5, compatibility: ['Hyundai Creta', 'i20'], totalSold: 30, revenue: 128970, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g8"><stop offset="0%25" style="stop-color:%23ff01a0"/><stop offset="100%25" style="stop-color:%23d00044"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g8)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">💨</text></svg>' },
  { name: 'Power Steering Pump', sku: 'STR-001', category: 'Steering', brand: 'ZF', price: 9999, costPrice: 6000, stock: 7, minStock: 3, compatibility: ['Mahindra XUV500', 'Scorpio'], totalSold: 15, revenue: 149985, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g9"><stop offset="0%25" style="stop-color:%2300d1ff"/><stop offset="100%25" style="stop-color:%230080ff"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g9)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">🎯</text></svg>' },
  { name: 'Bumper Front Original', sku: 'BDY-001', category: 'Body', brand: 'OEM', price: 3999, costPrice: 2200, stock: 25, minStock: 5, compatibility: ['Maruti Baleno', 'Ciaz'], totalSold: 40, revenue: 159960, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g10"><stop offset="0%25" style="stop-color:%23ff1900"/><stop offset="100%25" style="stop-color:%23ca0000"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g10)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">🚗</text></svg>' },
  { name: 'Air Filter Performance', sku: 'FLT-002', category: 'Filters', brand: 'K&N', price: 1299, costPrice: 700, stock: 80, minStock: 20, compatibility: ['Universal'], totalSold: 200, revenue: 259800, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g11"><stop offset="0%25" style="stop-color:%23fb8500"/><stop offset="100%25" style="stop-color:%23ff4300"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g11)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">🌬️</text></svg>' },
  { name: 'Disc Brake Rotor Front', sku: 'BRK-002', category: 'Brakes', brand: 'Brembo', price: 3499, costPrice: 2000, stock: 3, minStock: 8, compatibility: ['Honda Civic', 'City'], totalSold: 55, revenue: 192445, image: 'data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g12"><stop offset="0%25" style="stop-color:%23e63946"/><stop offset="100%25" style="stop-color:%23eb3050"/></linearGradient></defs><rect width="200" height="200" fill="url(%23g12)"/><text x="100" y="100" font-size="40" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">🔴</text></svg>' },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    const User = require('./models/User');
    const Product = require('./models/Product');
    const Order = require('./models/Order');

    // Clear existing
    await User.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});

    // Create admin
    const adminPass = await bcrypt.hash('admin123', 12);
    const admin = await User.create({
      name: 'Raj Kumar (Admin)',
      email: 'admin@carparts.com',
      password: adminPass,
      role: 'admin',
      phone: '9876543210',
      city: 'Delhi'
    });

    // Create customers
    const custPass = await bcrypt.hash('customer123', 12);
    const customers = await User.create([
      { name: 'Amit Sharma', email: 'amit@gmail.com', password: custPass, role: 'customer', phone: '9812345678', city: 'Mumbai', totalOrders: 3, totalSpent: 25000 },
      { name: 'Priya Singh', email: 'priya@gmail.com', password: custPass, role: 'customer', phone: '9823456789', city: 'Bangalore', totalOrders: 2, totalSpent: 15000 },
      { name: 'Rahul Verma', email: 'rahul@gmail.com', password: custPass, role: 'customer', phone: '9834567890', city: 'Chennai', totalOrders: 5, totalSpent: 45000 },
      { name: 'Sneha Patel', email: 'sneha@gmail.com', password: custPass, role: 'customer', phone: '9845678901', city: 'Pune', totalOrders: 1, totalSpent: 8999 },
    ]);

    // Create products
    const createdProducts = await Product.create(products);
    console.log(`Created ${createdProducts.length} products`);

    // Create sample orders
    const statuses = ['delivered', 'delivered', 'delivered', 'shipped', 'processing', 'pending', 'cancelled'];
    const orderData = [];
    
    for (let i = 0; i < 30; i++) {
      const customer = customers[Math.floor(Math.random() * customers.length)];
      const product = createdProducts[Math.floor(Math.random() * createdProducts.length)];
      const qty = Math.ceil(Math.random() * 3);
      const subtotal = product.price * qty;
      const tax = Math.round(subtotal * 0.18);
      const shipping = subtotal > 2000 ? 0 : 100;
      const daysAgo = Math.floor(Math.random() * 180);
      const orderDate = new Date();
      orderDate.setDate(orderDate.getDate() - daysAgo);
      
      orderData.push({
        orderNumber: `ORD-${String(i + 1).padStart(6, '0')}`,
        customer: customer._id,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        shippingAddress: { street: `${i+1} Main Road`, city: customer.city, state: 'UP', pincode: '201301' },
        items: [{ product: product._id, productName: product.name, productSku: product.sku, quantity: qty, price: product.price, total: subtotal }],
        subtotal, tax, shipping,
        total: subtotal + tax + shipping,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        paymentMethod: ['cash', 'upi', 'card'][Math.floor(Math.random() * 3)],
        paymentStatus: 'paid',
        createdAt: orderDate
      });
    }

    await Order.create(orderData);
    console.log('Created 30 sample orders');
    console.log('\n=== LOGIN CREDENTIALS ===');
    console.log('ADMIN: admin@carparts.com / admin123');
    console.log('CUSTOMER: amit@gmail.com / customer123');
    console.log('========================\n');

    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seed();
