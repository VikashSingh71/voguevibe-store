# 🛍️ VogueVibe Fashion Store

Premium fashion e-commerce website — customized from scratch with a luxury dark-gold aesthetic, Express.js backend, and MongoDB database.

---

## 📁 Project Structure

```
voguevibe/
├── frontend/
│   └── index.html          ← Main website (HTML + CSS + JS)
├── backend/
│   ├── server.js           ← Express.js API server
│   ├── package.json        ← Node.js dependencies
│   └── .env.example        ← Environment variables template
└── README.md
```

---

## 🚀 Quick Start

### Step 1 — Install Node.js dependencies
```bash
cd backend
npm install
```

### Step 2 — Setup MongoDB

**Option A: Local MongoDB**
- Install MongoDB from https://www.mongodb.com/try/download/community
- Start MongoDB: `mongod`

**Option B: MongoDB Atlas (Free Cloud)**
1. Go to https://www.mongodb.com/atlas
2. Create free account & cluster
3. Get connection string

### Step 3 — Configure environment
```bash
cd backend
cp .env.example .env
# Edit .env and set your MONGODB_URI
```

### Step 4 — Start the server
```bash
# Development mode (auto-restart)
npm run dev

# Production mode
npm start
```

### Step 5 — Open the website
Visit: **http://localhost:5000**

---

## 🌐 API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/products` | Get all products |
| GET | `/api/products?category=women` | Filter by category |
| GET | `/api/products?search=dress` | Search products |
| GET | `/api/products/:id` | Get single product |
| POST | `/api/products` | Add new product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |
| POST | `/api/cart` | Add item to cart |
| GET | `/api/cart/:sessionId` | Get cart |
| POST | `/api/orders` | Place order |
| GET | `/api/orders/:userId` | Get user orders |
| POST | `/api/users/register` | Register user |
| POST | `/api/users/login` | Login user |
| GET | `/api/health` | API health check |

---

## 📦 Add a Product via API

```bash
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Summer Floral Dress",
    "brand": "Forever New",
    "category": "women",
    "price": 1899,
    "originalPrice": 3499,
    "emoji": "👗",
    "badge": "New",
    "sizes": ["XS", "S", "M", "L", "XL"],
    "colors": ["Pink", "Blue"]
  }'
```

---

## 🎨 Customizations Made

| Feature | Details |
|---------|---------|
| **Name** | VogueVibe (instead of Nykaa Fashion) |
| **Color Scheme** | Luxury Black + Gold |
| **Font** | Playfair Display + DM Sans |
| **Design** | Editorial luxury aesthetic |
| **Cart** | Slide-in sidebar cart |
| **Search** | Live search with instant results |
| **Sale Timer** | Countdown timer |
| **Database** | MongoDB with full CRUD |
| **Auto-seed** | Sample products loaded automatically |

---

## 🔧 Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js + Express.js
- **Database**: MongoDB + Mongoose ODM
- **Fonts**: Google Fonts (Playfair Display, DM Sans)

---

## 📝 Next Steps

- [ ] Add user authentication with JWT
- [ ] Integrate payment gateway (Razorpay/Paytm)
- [ ] Add image upload with Cloudinary
- [ ] Build admin dashboard
- [ ] Add email notifications
- [ ] Deploy on Vercel/Railway + MongoDB Atlas

---

*Built with ❤️ — VogueVibe Fashion Store*
