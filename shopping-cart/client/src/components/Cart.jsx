function Cart({ cart, summary, updateQty, removeItem, clearCart }) {
  return (
    <section>
      <h2>Shopping Cart</h2>

      {cart.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          {cart.map((item) => (
            <div className="cart-item" key={item.id}>
              <img src={item.thumbnail} alt={item.title} />

              <div>
                <h3>{item.title}</h3>
                <p>${item.price} × {item.quantity}</p>
              </div>

              <div className="controls">
                <button
                  disabled={item.quantity === 1}
                  onClick={() => updateQty(item.id, item.quantity - 1)}
                >
                  −
                </button>

                <span>{item.quantity}</span>

                <button
                  onClick={() => updateQty(item.id, item.quantity + 1)}
                >
                  +
                </button>

                <button onClick={() => removeItem(item.id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}

          <h3>Total items: {summary.totalItems}</h3>
          <h3>Total price: ${summary.totalPrice.toFixed(2)}</h3>
          <button onClick={clearCart}>Clear Cart</button>
        </>
      )}
    </section>
  );
}

export default Cart;