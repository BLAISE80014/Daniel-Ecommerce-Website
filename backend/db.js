const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 5000;

// ======================
// MIDDLEWARE
// ======================
app.use(cors());
app.use(express.json());

// ======================
// MONGODB
// ======================
mongoose
  .connect("mongodb://127.0.0.1:27017/shop_db")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

// ======================
// MODELS
// ======================

// USER
const userSchema = new mongoose.Schema({
  username: String,
  email: { type: String, unique: true },
  password: String,
});
const User = mongoose.model("User", userSchema);

// PRODUCT
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true },
    description: String,
    category: String,
    stock: Number,
  },
  { timestamps: true },
);
const Product = mongoose.model("Product", productSchema);

// CART
const cartSchema = new mongoose.Schema(
  {
    userId: mongoose.Schema.Types.ObjectId,
    items: [
      {
        productId: mongoose.Schema.Types.ObjectId,
        quantity: Number,
      },
    ],
  },
  { timestamps: true },
);
const Cart = mongoose.model("Cart", cartSchema);

// ======================
// JWT
// ======================
const SECRET = "secret123";

function generateToken(user) {
  return jwt.sign({ id: user._id, email: user.email }, SECRET, {
    expiresIn: "7d",
  });
}

// ======================
// AUTH MIDDLEWARE (FIXED)
// ======================
function auth(req, res, next) {
  const header = req.headers.authorization;

  if (!header) {
    return res.status(401).json({ message: "Missing token" });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

// ======================
// AUTH ROUTES
// ======================

// SIGNUP
app.post("/api/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const exist = await User.findOne({ email });
    if (exist) return res.status(400).json({ message: "User exists" });

    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      username,
      email,
      password: hash,
    });

    const token = generateToken(user);

    res.json({ user, token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// LOGIN
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Wrong password" });

    const token = generateToken(user);

    res.json({ user, token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ======================
// PRODUCTS
// ======================

// CREATE PRODUCT
app.post("/api/products", async (req, res) => {
  try {
    const { name, price, description, category, stock } = req.body;

    if (!name || !price) {
      return res.status(400).json({ message: "Name and price required" });
    }

    const product = await Product.create({
      name,
      price,
      description,
      category,
      stock,
    });

    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET PRODUCTS
app.get("/api/products", async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

// ======================
// CART (FIXED + TOKEN REQUIRED)
// ======================

// GET CART
app.get("/api/cart", auth, async (req, res) => {
  let cart = await Cart.findOne({ userId: req.user.id });

  if (!cart) {
    return res.json({ items: [] });
  }

  res.json(cart);
});

// ADD TO CART
app.post("/api/cart", auth, async (req, res) => {
  const { productId, quantity } = req.body;

  let cart = await Cart.findOne({ userId: req.user.id });

  if (!cart) {
    cart = await Cart.create({
      userId: req.user.id,
      items: [],
    });
  }

  const item = cart.items.find((i) => i.productId.toString() === productId);

  if (item) {
    item.quantity += quantity;
  } else {
    cart.items.push({ productId, quantity });
  }

  await cart.save();

  res.json(cart);
});

// DELETE ITEM
app.delete("/api/cart/:productId", auth, async (req, res) => {
  const cart = await Cart.findOne({ userId: req.user.id });

  if (!cart) return res.json({ message: "Cart empty" });

  cart.items = cart.items.filter(
    (i) => i.productId.toString() !== req.params.productId,
  );

  await cart.save();

  res.json(cart);
});

// ======================
// START SERVER
// ======================
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
