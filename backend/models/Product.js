const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sku: { type: String, required: true, unique: true },
  category: {
    type: String,
    enum: ['Engine', 'Brakes', 'Suspension', 'Electrical', 'Body', 'Transmission', 'Exhaust', 'Cooling', 'Steering', 'Filters'],
    required: true
  },
  brand: { type: String, required: true },
  price: { type: Number, required: true },
  costPrice: { type: Number, required: true },
  stock: { type: Number, required: true, default: 0 },
  minStock: { type: Number, default: 5 },
  description: { type: String },
  compatibility: [{ type: String }], // Car models
  image: { type: String, default: '' },
  rating: { type: Number, default: 0 },
  totalSold: { type: Number, default: 0 },
  revenue: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  tags: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);
