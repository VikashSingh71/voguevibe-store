const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// ===== MIDDLEWARE =====
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// ===== MONGODB CONNECTION =====
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/voguevibe';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected Successfully!'))
  .catch(err => {
    console.error('❌ MongoDB Connection Failed:', err.message);
    console.log('💡 Tip: Make sure MongoDB is running or set MONGODB_URI env variable');
  });

// ===== SCHEMAS =====

// Product Schema
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  brand: { type: String, required: true },
  category: {
    type: String,
    enum: ['women', 'men', 'kids', 'accessories', 'footwear'],
    required: true
  },
  price: { type: Number, required: true },
  originalPrice: { type: Number, required: true },
  emoji: { type: String, default: '👗' },
  badge: { type: String, default: '' },
  badgeType: { type: String, default: '' },
  description: { type: String, default: '' },
  images: [String],
  inStock: { type: Boolean, default: true },
  rating: { type: Number, default: 4.0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  tags: [String],
  sizes: [String],
  colors: [String],
}, { timestamps: true });

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // Hash before saving in production!
  phone: String,
  addresses: [{
    label: String,
    street: String,
    city: String,
    state: String,
    pincode: String,
    isDefault: Boolean,
  }],
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
}, { timestamps: true });

// Order Schema
const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    brand: String,
    price: Number,
    qty: Number,
    emoji: String,
  }],
  totalAmount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String,
  },
  paymentMethod: { type: String, default: 'COD' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
}, { timestamps: true });

// Cart Schema (Session-based)
const cartSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    qty: Number,
  }],
}, { timestamps: true });

// ===== MODELS =====
const Product = mongoose.model('Product', productSchema);
const User = mongoose.model('User', userSchema);
const Order = mongoose.model('Order', orderSchema);
const Cart = mongoose.model('Cart', cartSchema);

// ===== SEED DATA =====
async function seedProducts() {
  const count = await Product.countDocuments();
  if (count > 0) return;

  const sampleProducts = [
    { name: "Floral Wrap Dress", brand: "Forever New", category: "women", price: 1899, originalPrice: 3499, emoji: "👗", badge: "Sale", sizes: ["XS","S","M","L","XL"], colors: ["Pink","Red","Blue"] },
    { name: "Oversized Linen Shirt", brand: "The Souled Store", category: "men", price: 999, originalPrice: 1799, emoji: "👕", badge: "50% Off", sizes: ["S","M","L","XL","XXL"] },
    { name: "Ethnic Co-ord Set", brand: "Libas", category: "women", price: 2199, originalPrice: 3999, emoji: "🥻", badge: "New", badgeType: "new", sizes: ["XS","S","M","L"] },
    { name: "Running Pro Sneakers", brand: "Puma", category: "footwear", price: 3499, originalPrice: 5999, emoji: "👟", badge: "40% Off", sizes: ["6","7","8","9","10"] },
    { name: "Gold Jhumka Set", brand: "Azai", category: "accessories", price: 699, originalPrice: 1299, emoji: "💍", badge: "New", badgeType: "new" },
    { name: "Kids Party Lehenga", brand: "PSpeaches", category: "kids", price: 1299, originalPrice: 2499, emoji: "🧕", badge: "Sale", sizes: ["2-3Y","4-5Y","6-7Y","8-9Y"] },
    { name: "Leather Crossbody Bag", brand: "Cider", category: "accessories", price: 2499, originalPrice: 4199, emoji: "👜", badge: "New", badgeType: "new", colors: ["Black","Brown","Tan"] },
    { name: "Block Heel Sandals", brand: "Skechers", category: "footwear", price: 1799, originalPrice: 3299, emoji: "👠", badge: "45% Off", sizes: ["5","6","7","8","9"] },
    { name: "Printed Kurta Set", brand: "Biba", category: "women", price: 1599, originalPrice: 2899, emoji: "👘", badge: "", sizes: ["XS","S","M","L","XL"] },
    { name: "Slim Fit Chinos", brand: "U.S. Polo", category: "men", price: 1299, originalPrice: 2299, emoji: "👖", badge: "Sale", sizes: ["28","30","32","34","36"] },
    { name: "Block Print Saree", brand: "W", category: "women", price: 2799, originalPrice: 4999, emoji: "🥻", badge: "New", badgeType: "new" },
    { name: "Sporty Hoodie", brand: "Adidas", category: "men", price: 2199, originalPrice: 3999, emoji: "🧥", badge: "30% Off", sizes: ["S","M","L","XL"] },
  ];

  await Product.insertMany(sampleProducts);
  console.log('🌱 Sample products seeded successfully!');
}

// ===== ROUTES =====

// GET all products
app.get('/api/products', async (req, res) => {
  try {
    const { category, search, sort, minPrice, maxPrice, limit = 50 } = req.query;
    let query = {};

    if (category && category !== 'all') query.category = category;
    if (search) query.$text = { $search: search };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    let sortObj = {};
    if (sort === 'price_asc') sortObj.price = 1;
    else if (sort === 'price_desc') sortObj.price = -1;
    else if (sort === 'newest') sortObj.createdAt = -1;
    else sortObj.createdAt = -1;

    const products = await Product.find(query).sort(sortObj).limit(Number(limit));
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single product
app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST new product (Admin)
app.post('/api/products', async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    res.status(201).json({ success: true, product });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update product
app.put('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ success: true, product });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE product
app.delete('/api/products/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST - Add to Cart
app.post('/api/cart', async (req, res) => {
  try {
    const { sessionId, productId, qty = 1 } = req.body;
    const sid = sessionId || 'guest';

    let cart = await Cart.findOne({ sessionId: sid });
    if (!cart) cart = new Cart({ sessionId: sid, items: [] });

    const existing = cart.items.find(i => i.productId?.toString() === productId);
    if (existing) existing.qty += qty;
    else cart.items.push({ productId, qty });

    await cart.save();
    res.json({ success: true, cart });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET Cart
app.get('/api/cart/:sessionId', async (req, res) => {
  try {
    const cart = await Cart.findOne({ sessionId: req.params.sessionId })
      .populate('items.productId');
    res.json(cart || { items: [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST - Create Order
app.post('/api/orders', async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();
    res.status(201).json({ success: true, order, orderId: order._id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET Orders by User
app.get('/api/orders/:userId', async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST - Register User
app.post('/api/users/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    // In production: hash password with bcrypt before saving!
    const user = new User({ name, email, password, phone });
    await user.save();
    res.status(201).json({ success: true, userId: user._id, name: user.name, email: user.email });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST - Login User
app.post('/api/users/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    res.json({ success: true, userId: user._id, name: user.name, email: user.email });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET - Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    server: 'VogueVibe API v1.0',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString()
  });
});

// ===== SERVE FRONTEND =====
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ===== START SERVER =====
app.listen(PORT, async () => {
  console.log(`
  ╔══════════════════════════════════════╗
  ║     VogueVibe Fashion Store API      ║
  ║   Server running on port ${PORT}        ║
  ╚══════════════════════════════════════╝
  
  📡 API Endpoints:
     GET  /api/products          - All products
     GET  /api/products/:id      - Single product
     POST /api/products          - Add product (Admin)
     PUT  /api/products/:id      - Update product
     DEL  /api/products/:id      - Delete product
     POST /api/cart              - Add to cart
     GET  /api/cart/:sessionId   - Get cart
     POST /api/orders            - Place order
     GET  /api/orders/:userId    - Get orders
     POST /api/users/register    - Register user
     POST /api/users/login       - Login user
     GET  /api/health            - Health check
  `);
  await seedProducts();
});

module.exports = app;
