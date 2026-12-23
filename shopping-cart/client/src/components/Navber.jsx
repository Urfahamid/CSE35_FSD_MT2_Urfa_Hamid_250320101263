function Navbar({ count, showCart, setShowCart }) {
  return (
    <nav className="navbar">
      <h2>ShopEasy</h2>

      <button onClick={() => setShowCart(!showCart)}>
        {showCart ? "Products" : `Cart (${count})`}
      </button>
    </nav>
  );
}

export default Navbar;