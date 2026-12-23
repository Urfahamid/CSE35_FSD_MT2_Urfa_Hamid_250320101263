import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import ProductCard from "./components/ProductCard";
import Cart from "./components/Cart";
import "./App.css";

const API = "http://localhost:5000";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [summary, setSummary] = useState({
    totalItems: 0,
    totalPrice: 0
  });
  const [search, setSearch] = useState("");
  const [showCart, setShowCart] = useState(false);
  const [error, setError] = useState("");

  // Common function for backend requests
  async function request(path, method = "GET", body) {
    const response = await fetch(API + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined
    });

    if (!response.ok) {
      throw new Error("Request failed. Check the server and try again.");
    }

    return response.json();
  }

  async function loadProducts(query = "") {
    try {
      setError("");
      const path = query.trim()
        ? `/products/search?q=${encodeURIComponent(query.trim())}`
        : "/products";

      setProducts(await request(path));
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadCart() {
    try {
      const items = await request("/cart");
      const totals = await request("/cart/summary");
      setCart(items);
      setSummary(totals);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadProducts();
    loadCart();
  }, []);

  async function changeCart(path, method, body) {
    try {
      setError("");
      await request(path, method, body);
      await loadCart();
    } catch (err) {
      setError(err.message);
    }
  }

  function addToCart(id) {
    changeCart("/cart", "POST", { id });
  }

  function updateQty(id, quantity) {
    changeCart(`/cart/${id}`, "PUT", { quantity });
  }

  function removeItem(id) {
    changeCart(`/cart/${id}`, "DELETE");
  }

  function clearCart() {
    changeCart("/cart", "DELETE");
  }

  function handleSearch(event) {
    event.preventDefault();
    loadProducts(search);
  }

  return (
    <>
      <Navbar
        count={summary.totalItems}
        showCart={showCart}
        setShowCart={setShowCart}
      />

      <main>
        {error && <p className="error">{error}</p>}

        {showCart ? (
          <Cart
            cart={cart}
            summary={summary}
            updateQty={updateQty}
            removeItem={removeItem}
            clearCart={clearCart}
          />
        ) : (
          <>
            <form className="search" onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit">Search</button>
            </form>

            <div className="product-grid">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  addToCart={addToCart}
                />
              ))}
            </div>

            {products.length === 0 && !error && (
              <p>No products to display.</p>
            )}
          </>
        )}
      </main>
    </>
  );
}

export default App;