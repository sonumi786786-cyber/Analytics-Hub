const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'carparts_secret_2024';

function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'No token' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { res.status(401).json({ success: false, message: 'Invalid token' }); }
}

// Dashboard stats
router.get('/dashboard', authenticate, async (req, res) => {
  try {
    const today = new Date();
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);

    const [
      totalOrders, totalCustomers, totalProducts,
      thisMonthOrders, lastMonthOrders,
      revenueData, pendingOrders, lowStockProducts
    ] = await Promise.all([
      Order.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments({ isActive: true }),
      Order.aggregate([
        { $match: { createdAt: { $gte: thisMonth } } },
        { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } }
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: lastMonth, $lte: lastMonthEnd } } },
        { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } }
      ]),
      Order.aggregate([
        { $group: { _id: null, totalRevenue: { $sum: '$total' } } }
      ]),
      Order.countDocuments({ status: 'pending' }),
      Product.countDocuments({ $expr: { $lte: ['$stock', '$minStock'] }, isActive: true })
    ]);

    const thisMonthRevenue = thisMonthOrders[0]?.total || 0;
    const lastMonthRevenue = lastMonthOrders[0]?.total || 0;
    const revenueGrowth = lastMonthRevenue > 0 
      ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1)
      : 0;

    res.json({
      success: true,
      stats: {
        totalOrders,
        totalCustomers,
        totalProducts,
        totalRevenue: revenueData[0]?.totalRevenue || 0,
        thisMonthRevenue,
        lastMonthRevenue,
        revenueGrowth,
        pendingOrders,
        lowStockProducts
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Monthly sales chart data
router.get('/monthly-sales', authenticate, async (req, res) => {
  try {
    const months = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      months.push({
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        label: date.toLocaleString('default', { month: 'short', year: '2-digit' })
      });
    }

    const salesData = await Promise.all(months.map(async ({ year, month, label }) => {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0);
      const data = await Order.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        { $group: { _id: null, revenue: { $sum: '$total' }, orders: { $sum: 1 } } }
      ]);
      return { label, revenue: data[0]?.revenue || 0, orders: data[0]?.orders || 0 };
    }));

    res.json({ success: true, salesData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Category sales
router.get('/category-sales', authenticate, async (req, res) => {
  try {
    const data = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', totalSold: { $sum: '$totalSold' }, revenue: { $sum: '$revenue' } } },
      { $sort: { revenue: -1 } }
    ]);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Top products
router.get('/top-products', authenticate, async (req, res) => {
  try {
    const products = await Product.find({ isActive: true })
      .sort({ totalSold: -1 }).limit(10)
      .select('name sku category totalSold revenue price stock');
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Order status breakdown
router.get('/order-status', authenticate, async (req, res) => {
  try {
    const data = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Weekly sales (last 7 days)
router.get('/weekly-sales', authenticate, async (req, res) => {
  try {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      days.push(date);
    }
    const data = await Promise.all(days.map(async (date) => {
      const start = new Date(date.setHours(0,0,0,0));
      const end = new Date(date.setHours(23,59,59,999));
      const result = await Order.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        { $group: { _id: null, revenue: { $sum: '$total' }, count: { $sum: 1 } } }
      ]);
      return {
        label: new Date(start).toLocaleDateString('en', { weekday: 'short' }),
        revenue: result[0]?.revenue || 0,
        orders: result[0]?.count || 0
      };
    }));
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
