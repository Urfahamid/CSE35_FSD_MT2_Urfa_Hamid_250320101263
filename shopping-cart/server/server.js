const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;
const API = "https://dummyjson.com/products";

app.use(cors());
app.use(express.json());

// Temporary cart storage
let cart = [];

// Get all products
app.get("/products", async (req, res) => {
  try {
    const response = await fetch(`${API}?limit=0`);
    const data = await response.json();
    res.json(data.products);
  } catch (error) {
    res.status(500).json({ message: "Error fetching products" });
  }
});

// Search products — keep this route before /products/:id
app.get("/products/search", async (req, res) => {
  try {
    const q = req.query.q || "";
    const response = await fetch(
      `${API}/search?q=${encodeURIComponent(q)}&limit=0`
    );
    const data = await response.json();
    res.json(data.products);
  } catch (error) {
    res.status(500).json({ message: "Error searching products" });
  }
});

// Get product by ID
app.get("/products/:id", async (req, res) => {
  try {
    const response = await fetch(`${API}/${req.params.id}`);

    if (!response.ok) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(await response.json());
  } catch (error) {
    res.status(500).json({ message: "Error fetching product" });
  }
});

// Add item to cart
app.post("/cart", async (req, res) => {
  try {
    const { id } = req.body;

    const response = await fetch(`${API}/${id}`);

    if (!response.ok) {
      return res.status(404).json({ message: "Product not found" });
    }

    const product = await response.json();
    const existingItem = cart.find((item) => item.id === product.id);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        title: product.title,
        price: product.price,
        thumbnail: product.thumbnail,
        quantity: 1
      });
    }

    res.status(201).json(cart);
  } catch (error) {
    res.status(500).json({ message: "Error adding item" });
  }
});

// Get cart
app.get("/cart", (req, res) => {
  res.json(cart);
});

// Update quantity
app.put("/cart/:id", (req, res) => {
  const item = cart.find((item) => item.id === Number(req.params.id));
  const { quantity } = req.body;

  if (!item) {
    return res.status(404).json({ message: "Item not found" });
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    return res.status(400).json({ message: "Invalid quantity" });
  }

  item.quantity = quantity;
  res.json(cart);
});

// Delete one item
app.delete("/cart/:id", (req, res) => {
  cart = cart.filter((item) => item.id !== Number(req.params.id));
  res.json(cart);
});

// Delete entire cart
app.delete("/cart", (req, res) => {
  cart = [];
  res.json(cart);
});

// Cart summary
app.get("/cart/summary", (req, res) => {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  res.json({
    totalItems,
    totalPrice: Number(totalPrice.toFixed(2))
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});