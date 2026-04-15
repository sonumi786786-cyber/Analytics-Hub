const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'carparts_secret_2024';

function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'No token' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { res.status(401).json({ success: false, message: 'Invalid token' }); }
}

// Get inventory overview
router.get('/', authenticate, async (req, res) => {
  try {
    const { category, status, search, page = 1, limit = 20 } = req.query;
    let query = { isActive: true };
    if (category) query.category = category;
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } }
    ];
    if (status === 'low') query.$expr = { $lte: ['$stock', '$minStock'] };
    if (status === 'out') query.stock = 0;
    if (status === 'good') query.$and = [
      { stock: { $gt: 0 } },
      { $expr: { $gt: ['$stock', '$minStock'] } }
    ];

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .skip((page - 1) * limit).limit(parseInt(limit))
      .sort({ stock: 1 });

    const [outOfStock, lowStock, totalValue] = await Promise.all([
      Product.countDocuments({ stock: 0, isActive: true }),
      Product.countDocuments({ $expr: { $lte: ['$stock', '$minStock'] }, stock: { $gt: 0 }, isActive: true }),
      Product.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: null, value: { $sum: { $multiply: ['$stock', '$costPrice'] } } } }
      ])
    ]);

    res.json({
      success: true, products, total,
      pages: Math.ceil(total / limit),
      summary: {
        outOfStock,
        lowStock,
        inventoryValue: totalValue[0]?.value || 0
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update stock
router.put('/:id/stock', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { stock: req.body.stock, updatedAt: Date.now() },
      { new: true }
    );
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
