import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Trash2, ShoppingBag, CreditCard, Banknote } from "lucide-react";
import { useCart } from "../../context/CartContext.jsx";
import { useCustomerAuth } from "../../context/CustomerAuthContext.jsx";
import api from "../../api/axios.js";
import "../../components/Customer/Customer.css";

export default function CustomerCart() {
  const navigate = useNavigate();
  const { cart, removeFromCart, cartTotal, clearCart } = useCart();
  const { customer } = useCustomerAuth();
  
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [availableTables, setAvailableTables] = useState([]);
  const [loadingTables, setLoadingTables] = useState(true);
  
  const [formData, setFormData] = useState({
    orderType: "Dine-in",
    tableNumber: "",
    customerName: customer?.name || "",
    phone: customer?.phone || "",
    paymentMethod: "Cash", // <-- Default payment
  });

  useEffect(() => {
    const fetchTables = async () => {
      try {
        const res = await api.get("/customer/available-tables");
        setAvailableTables(res.data.data);
        
        if (res.data.data.length > 0) {
          setFormData(prev => ({ ...prev, tableNumber: res.data.data[0].tableNumber }));
        } else {
          setFormData(prev => ({ ...prev, orderType: "Takeaway" }));
        }
      } catch (err) {
        console.error("Failed to load tables", err);
      } finally {
        setLoadingTables(false);
      }
    };
    fetchTables();
  }, []);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    if (formData.orderType === "Dine-in" && !formData.tableNumber) {
      return alert("Please select a table.");
    }

    try {
      const orderItems = cart.map(item => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        notes: item.notes,
      }));

      const res = await api.post("/customer/orders", {
        orderType: formData.orderType,
        tableNumber: formData.orderType === "Dine-in" ? formData.tableNumber : null,
        customerName: formData.customerName,
        customerPhone: formData.phone,
        items: orderItems,
        subtotal: cartTotal,
        total: cartTotal,
        paymentMethod: formData.paymentMethod, // <-- Send payment method
      });

      if (!customer) {
        const guestOrders = JSON.parse(localStorage.getItem("guestOrders") || "[]");
        guestOrders.push(res.data.data._id);
        localStorage.setItem("guestOrders", JSON.stringify(guestOrders));
      }

      clearCart();
      navigate(`/order/track/${res.data.data._id}`);
      
    } catch (err) {
      alert("Failed to place order: " + err.message);
    }
  };

  if (cart.length === 0) {
    return (
      <div style={{ padding: "100px 24px", textAlign: "center" }}>
        <ShoppingBag size={64} color="var(--brand-accent)" style={{ margin: "0 auto 16px" }} />
        <h2 style={{ fontFamily: "Poppins", fontSize: "24px", fontWeight: 700, marginBottom: "8px", color: "var(--text-dark)" }}>
          Your Cart is Empty
        </h2>
        <p style={{ color: "var(--text-muted)", marginBottom: "32px" }}>
          Discover something delicious from our menu.
        </p>
        <button 
          onClick={() => navigate("/order/menu")}
          style={{ background: "var(--brand-primary)", color: "white", border: "none", padding: "16px 32px", borderRadius: "30px", fontWeight: 600, fontSize: "16px", cursor: "pointer", boxShadow: "var(--shadow-sm)" }}
        >
          Explore Menu
        </button>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
        <button onClick={() => navigate(-1)} style={{ background: "none", border: "none", cursor: "pointer" }}>
          <ArrowLeft size={24} color="var(--text-dark)" />
        </button>
        <h1 style={{ fontFamily: "Poppins", fontSize: "24px", fontWeight: 700, color: "var(--text-dark)" }}>
          Your Cart
        </h1>
      </div>

      <div>
        {cart.map((item, index) => (
          <div key={index} className="cart-item">
            {item.image ? (
              <img src={item.image} alt={item.name} className="cart-item-img" />
            ) : (
              <div className="cart-item-img" style={{ background: "var(--brand-accent)" }} />
            )}
            <div style={{ flex: 1 }}>
              <h3 style={{ fontFamily: "Poppins", fontSize: "16px", fontWeight: 600, marginBottom: "4px", color: "var(--text-dark)" }}>
                {item.name}
              </h3>
              <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "8px", lineHeight: 1.4 }}>
                {item.variant && `${item.variant} • `}
                {item.spiceLevel && `${item.spiceLevel} Spice`}
                {item.addOns?.length > 0 && ` • Add-ons: ${item.addOns.map(a => a.name).join(", ")}`}
              </p>
              <p style={{ fontWeight: 700, color: "var(--brand-primary)", fontSize: "16px" }}>
                Rs. {(item.price * item.quantity).toLocaleString()}
              </p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "space-between", gap: "16px" }}>
              <button onClick={() => removeFromCart(index)} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                <Trash2 size={18} />
              </button>
              <span style={{ fontWeight: 600, fontSize: "13px", background: "var(--bg-light)", padding: "4px 10px", borderRadius: "12px", color: "var(--text-dark)" }}>
                x{item.quantity}
              </span>
            </div>
          </div>
        ))}
      </div>

      {isCheckingOut && (
        <div style={{ background: "white", padding: "24px", borderRadius: "16px", marginTop: "24px", border: "1px solid var(--border-light)", boxShadow: "var(--shadow-sm)" }}>
          <h3 style={{ fontFamily: "Poppins", fontSize: "18px", fontWeight: 600, marginBottom: "16px", color: "var(--text-dark)" }}>
            Order Details
          </h3>
          
          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "var(--text-muted)", marginBottom: "6px" }}>Order Type</label>
            <select 
              value={formData.orderType} 
              onChange={(e) => setFormData({...formData, orderType: e.target.value})}
              style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--border-light)", fontFamily: "Inter", fontSize: "14px", background: "var(--bg-light)" }}
            >
              <option value="Dine-in" disabled={availableTables.length === 0}>Dine-in {availableTables.length === 0 ? "(No tables available)" : ""}</option>
              <option value="Takeaway">Takeaway</option>
            </select>
          </div>

          {formData.orderType === "Dine-in" && (
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "var(--text-muted)", marginBottom: "6px" }}>Select Table</label>
              {loadingTables ? (
                <p style={{ fontSize: "14px", color: "var(--text-muted)" }}>Loading tables...</p>
              ) : availableTables.length > 0 ? (
                <select 
                  value={formData.tableNumber} 
                  onChange={(e) => setFormData({...formData, tableNumber: e.target.value})}
                  style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--border-light)", fontFamily: "Inter", fontSize: "14px", background: "var(--bg-light)" }}
                >
                  {availableTables.map(t => (
                    <option key={t._id} value={t.tableNumber}>Table {t.tableNumber} ({t.capacity} Seats)</option>
                  ))}
                </select>
              ) : (
                <p style={{ color: "var(--brand-primary)", fontSize: "14px" }}>No tables available. Please select Takeaway.</p>
              )}
            </div>
          )}

          {/* PAYMENT METHOD SELECTION */}
          <div style={{ marginBottom: "24px" }}>
            <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "var(--text-muted)", marginBottom: "6px" }}>Payment Method</label>
            <div style={{ display: "flex", gap: "12px" }}>
              <div 
                onClick={() => setFormData({...formData, paymentMethod: "Cash"})}
                style={{ flex: 1, padding: "16px", borderRadius: "12px", border: `2px solid ${formData.paymentMethod === "Cash" ? "var(--brand-primary)" : "var(--border-light)"}`, background: formData.paymentMethod === "Cash" ? "var(--bg-light)" : "white", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}
              >
                <Banknote size={24} color={formData.paymentMethod === "Cash" ? "var(--brand-primary)" : "var(--text-muted)"} />
                <span style={{ fontWeight: 600, fontSize: "14px", color: formData.paymentMethod === "Cash" ? "var(--brand-primary)" : "var(--text-dark)" }}>Cash</span>
              </div>
              
              <div 
                onClick={() => setFormData({...formData, paymentMethod: "Card"})}
                style={{ flex: 1, padding: "16px", borderRadius: "12px", border: `2px solid ${formData.paymentMethod === "Card" ? "var(--brand-primary)" : "var(--border-light)"}`, background: formData.paymentMethod === "Card" ? "var(--bg-light)" : "white", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}
              >
                <CreditCard size={24} color={formData.paymentMethod === "Card" ? "var(--brand-primary)" : "var(--text-muted)"} />
                <span style={{ fontWeight: 600, fontSize: "14px", color: formData.paymentMethod === "Card" ? "var(--brand-primary)" : "var(--text-dark)" }}>Card</span>
              </div>
            </div>
          </div>

          <button 
            onClick={handleCheckout}
            disabled={formData.orderType === "Dine-in" && availableTables.length === 0}
            style={{ 
              width: "100%", background: "var(--brand-primary)", color: "white", 
              border: "none", padding: "16px", borderRadius: "12px", 
              fontWeight: 600, fontSize: "16px", cursor: "pointer",
              opacity: formData.orderType === "Dine-in" && availableTables.length === 0 ? 0.5 : 1
            }}
          >
            Confirm Order
          </button>
        </div>
      )}

      <div className="cart-sticky-footer">
        <div>
          <p style={{ fontSize: "12px", opacity: 0.8, marginBottom: "4px" }}>Total</p>
          <p style={{ fontSize: "20px", fontWeight: 700 }}>Rs. {cartTotal.toLocaleString()}</p>
        </div>
        {!isCheckingOut ? (
          <button className="checkout-btn" onClick={() => setIsCheckingOut(true)}>
            Checkout
          </button>
        ) : (
          <button className="checkout-btn" style={{ background: "transparent", border: "1px solid white" }} onClick={() => setIsCheckingOut(false)}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}