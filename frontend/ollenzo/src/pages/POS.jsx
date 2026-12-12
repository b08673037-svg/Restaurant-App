import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import "../components/POS/POS.css";
import { Search, Plus, Minus, Trash2, Image as ImageIcon, ArrowLeft, X } from "lucide-react";

export default function POS() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [tables, setTables] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Checkout Modal State
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [orderType, setOrderType] = useState("Takeaway");
  const [selectedTable, setSelectedTable] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [amountReceived, setAmountReceived] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const [menuRes, tableRes] = await Promise.all([
          api.get("/pos/menu"),
          api.get("/menu/tables") // Fetch real tables
        ]);
        setCategories(menuRes.data.data.categories);
        setProducts(menuRes.data.data.products);
        setTables(tableRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  const addToCart = (product) => {
    const existing = cart.find(item => item.productId === product._id);
    if (existing) {
      setCart(cart.map(item => 
        item.productId === product._id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { productId: product._id, name: product.name, price: product.price, quantity: 1 }]);
    }
  };

  const updateQty = (productId, change) => {
    setCart(cart.map(item => {
      if (item.productId === productId) {
        const newQty = item.quantity + change;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError("");

    if (orderType === "Dine-in" && !selectedTable) {
      return setError("Please select a table for Dine-in orders.");
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (paymentMethod === "Cash" && Number(amountReceived) < subtotal) {
      return setError("Amount received is less than the total.");
    }

    try {
      await api.post("/pos/orders", {
        orderType,
        tableNumber: orderType === "Dine-in" ? selectedTable : null,
        customerName: "Guest",
        items: cart,
        subtotal,
        total: subtotal,
        paymentMethod
      });
      
      alert("Order placed successfully!");
      setCart([]);
      setIsCheckoutOpen(false);
      setAmountReceived("");
      setSelectedTable("");
      
      // If dine-in, the table is now occupied, so refetch tables to update the dropdown
      if (orderType === "Dine-in") {
        const tableRes = await api.get("/menu/tables");
        setTables(tableRes.data.data);
      }

    } catch (err) {
      setError(err.response?.data?.message || "Checkout failed");
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === "all" || p.categoryId?._id === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (loading) return <div style={{ padding: 40 }}>Loading POS Menu...</div>;

  return (
    <div className="pos-container">
      {/* LEFT: Categories */}
      <div className="pos-categories">
        <button 
          className={`pos-cat-btn ${activeCategory === "all" ? "active" : ""}`}
          onClick={() => setActiveCategory("all")}
        >
          All Items
        </button>
        {categories.map(c => (
          <button 
            key={c._id} 
            className={`pos-cat-btn ${activeCategory === c._id ? "active" : ""}`}
            onClick={() => setActiveCategory(c._id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* MIDDLE: Products */}
      <div className="pos-products">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h2 style={{ fontFamily: "var(--font-heading)" }}>Select Items</h2>
          <button 
            onClick={() => navigate("/")} 
            className="btn-secondary" 
            style={{ padding: "8px 12px", display: "flex", alignItems: "center", gap: "8px" }}
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
        </div>
        
        <div style={{ position: "relative" }}>
          <Search size={18} style={{ position: "absolute", left: 16, top: 14, color: "var(--color-text-faint)" }} />
          <input 
            type="text" 
            placeholder="Search products..." 
            className="pos-search"
            style={{ paddingLeft: "44px" }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="pos-grid">
          {filteredProducts.length === 0 ? (
             <p style={{ color: "var(--color-text-muted)", gridColumn: "1 / -1", textAlign: "center", marginTop: "40px" }}>
               No products found.
             </p>
          ) : (
            filteredProducts.map(p => (
              <div key={p._id} className="pos-product-card" onClick={() => addToCart(p)}>
                {p.image ? (
                  <img src={p.image} alt={p.name} className="pos-product-image" />
                ) : (
                  <div className="pos-product-image" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <ImageIcon size={32} color="var(--color-text-faint)" />
                  </div>
                )}
                
                <div className="pos-product-info">
                  <div>
                    <div className="pos-product-name">{p.name}</div>
                    <div className="pos-product-desc">{p.description || "No description available."}</div>
                  </div>
                  <div className="pos-product-price">Rs. {p.price.toLocaleString()}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* RIGHT: Sticky Cart */}
      <div className="pos-cart">
        <div className="pos-cart-header">
          <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "20px" }}>Current Order</h2>
        </div>
        
        <div className="pos-cart-items">
          {cart.length === 0 ? (
            <p style={{ textAlign: "center", color: "var(--color-text-muted)", marginTop: "40px" }}>Cart is empty</p>
          ) : (
            cart.map(item => (
              <div key={item.productId} className="pos-cart-item">
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: "14px" }}>{item.name}</div>
                  <div style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>Rs. {item.price}</div>
                </div>
                <div className="pos-qty-controls">
                  <button className="pos-qty-btn" onClick={() => updateQty(item.productId, -1)}><Minus size={14} /></button>
                  <span style={{ fontSize: "14px", fontWeight: 600, width: "20px", textAlign: "center" }}>{item.quantity}</span>
                  <button className="pos-qty-btn" onClick={() => updateQty(item.productId, 1)}><Plus size={14} /></button>
                  <button className="pos-qty-btn" onClick={() => updateQty(item.productId, -item.quantity)} style={{ color: "var(--color-danger)" }}><Trash2 size={14} /></button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pos-cart-footer">
          <div className="pos-total-row">
            <span>Subtotal</span>
            <span>Rs. {subtotal.toLocaleString()}</span>
          </div>
          <div className="pos-total-row pos-grand-total">
            <span>Total</span>
            <span>Rs. {subtotal.toLocaleString()}</span>
          </div>
          <button 
            className="pos-checkout-btn" 
            disabled={cart.length === 0} 
            onClick={() => setIsCheckoutOpen(true)}
          >
            Checkout
          </button>
        </div>
      </div>

      {/* CHECKOUT MODAL */}
      {isCheckoutOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="modal-content" style={{ maxWidth: "500px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px" }}>
              <h2 className="panel-title">Complete Checkout</h2>
              <button onClick={() => setIsCheckoutOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            {error && <div className="login-error" style={{ marginBottom: "16px" }}>{error}</div>}

            <form onSubmit={handleCheckout} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              
              {/* Order Type */}
              <div className="input-group">
                <label>Order Type</label>
                <div style={{ display: "flex", gap: "12px" }}>
                  {["Dine-in", "Takeaway", "Delivery"].map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => { setOrderType(type); setSelectedTable(""); }}
                      style={{
                        flex: 1, padding: "12px", borderRadius: "8px", border: "1px solid var(--color-border)",
                        background: orderType === type ? "var(--color-primary)" : "var(--color-surface)",
                        color: orderType === type ? "white" : "var(--color-text)",
                        fontWeight: 600, cursor: "pointer"
                      }}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Table Selection (Only for Dine-in) */}
              {orderType === "Dine-in" && (
                <div className="input-group">
                  <label>Select Table</label>
                  <select 
                    value={selectedTable} 
                    onChange={(e) => setSelectedTable(e.target.value)}
                    required
                  >
                    <option value="">-- Choose an Available Table --</option>
                    {tables.filter(t => t.status === "Available").map(t => (
                      <option key={t._id} value={t.tableNumber}>
                        {t.tableNumber} ({t.capacity} Seats - {t.floor})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Payment Method */}
              <div className="input-group">
                <label>Payment Method</label>
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="Bank">Bank Transfer</option>
                </select>
              </div>

              {/* Cash Received */}
              {paymentMethod === "Cash" && (
                <div className="input-group">
                  <label>Amount Received (PKR)</label>
                  <input 
                    type="number" 
                    value={amountReceived} 
                    onChange={(e) => setAmountReceived(e.target.value)}
                    placeholder={`Total: Rs. ${subtotal}`}
                    min={subtotal}
                    required
                  />
                  {Number(amountReceived) >= subtotal && (
                    <p style={{ fontSize: "13px", color: "var(--color-success)", marginTop: "6px", fontWeight: 600 }}>
                      Change to return: Rs. {(amountReceived - subtotal).toLocaleString()}
                    </p>
                  )}
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "16px", paddingTop: "16px", borderTop: "1px solid var(--color-border)" }}>
                <div>
                  <p style={{ fontSize: "14px", color: "var(--color-text-muted)" }}>Grand Total</p>
                  <p style={{ fontSize: "24px", fontWeight: 700, color: "var(--color-primary)" }}>Rs. {subtotal.toLocaleString()}</p>
                </div>
                <button type="submit" className="btn-primary" style={{ padding: "12px 32px" }}>
                  Confirm & Print
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}