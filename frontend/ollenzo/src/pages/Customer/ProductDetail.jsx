import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/axios.js";
import { ArrowLeft, Plus, Minus } from "lucide-react";
import { useCart } from "../../context/CartContext.jsx";
import "../../components/Customer/Customer.css";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  // Customization State
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [spiceLevel, setSpiceLevel] = useState("");
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/customer/products/${id}`);
        setProduct(res.data.data);
        
        // Auto-select first variant and spice level if available
        if (res.data.data.variants?.length > 0) {
          setSelectedVariant(res.data.data.variants[0].name);
        }
        if (res.data.data.spiceOptions?.length > 0) {
          setSpiceLevel(res.data.data.spiceOptions[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddOnToggle = (addon) => {
    if (selectedAddOns.find(a => a.name === addon.name)) {
      setSelectedAddOns(selectedAddOns.filter(a => a.name !== addon.name));
    } else {
      setSelectedAddOns([...selectedAddOns, addon]);
    }
  };

  let basePrice = product?.price || 0;
  if (product?.variants?.length > 0 && selectedVariant) {
    const variant = product.variants.find(v => v.name === selectedVariant);
    if (variant) basePrice = variant.price;
  }
  const addOnsTotal = selectedAddOns.reduce((sum, a) => sum + a.price, 0);
  const totalPrice = (basePrice + addOnsTotal) * quantity;

  const handleAddToCart = () => {
    const cartItem = {
      productId: product._id,
      name: product.name,
      image: product.image,
      price: basePrice + addOnsTotal,
      quantity,
      variant: selectedVariant,
      spiceLevel,
      addOns: selectedAddOns,
      notes
    };
    addToCart(cartItem);
    navigate("/order/menu");
  };

  if (loading) return <div style={{ padding: 100, textAlign: "center" }}>Loading...</div>;
  if (!product) return <div style={{ padding: 100, textAlign: "center" }}>Product not found.</div>;

  return (
    <div className="product-detail-container">
      <button onClick={() => navigate(-1)} style={{ position: "absolute", top: 100, left: 24, background: "white", border: "none", borderRadius: "50%", width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", cursor: "pointer", zIndex: 10 }}>
        <ArrowLeft size={20} color="var(--color-text)" />
      </button>

      {product.image ? (
        <img src={product.image} alt={product.name} className="product-detail-image" />
      ) : (
        <div className="product-detail-image" style={{ background: "var(--color-soft-olive)" }} />
      )}

      <div className="product-detail-content">
        <div className="product-detail-header">
          <h1 className="product-detail-title">{product.name}</h1>
          <p className="product-detail-price">Rs. {basePrice}</p>
        </div>
        
        <p className="product-detail-desc">{product.description}</p>

        {/* Show Variants if they exist */}
        {product.variants?.length > 0 && (
          <div className="custom-section">
            <h3 className="custom-section-title">Select Size</h3>
            {product.variants.map((v, i) => (
              <div key={i} className={`radio-option ${selectedVariant === v.name ? "selected" : ""}`} onClick={() => setSelectedVariant(v.name)}>
                <div className="option-label">
                  <div style={{ width: 20, height: 20, borderRadius: "50%", border: selectedVariant === v.name ? "6px solid var(--color-primary)" : "2px solid var(--color-border)" }}></div>
                  {v.name}
                </div>
                <span className="option-price">Rs. {v.price}</span>
              </div>
            ))}
          </div>
        )}

        {/* Show Spice Options only if the owner added them */}
        {product.spiceOptions?.length > 0 && (
          <div className="custom-section">
            <h3 className="custom-section-title">Spice Level</h3>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              {product.spiceOptions.map(level => (
                <div key={level} className={`radio-option ${spiceLevel === level ? "selected" : ""}`} style={{ flex: 1, justifyContent: "center", padding: "12px" }} onClick={() => setSpiceLevel(level)}>
                  {level}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Show Add-ons if they exist */}
        {product.addOns?.length > 0 && (
          <div className="custom-section">
            <h3 className="custom-section-title">Add-ons</h3>
            {product.addOns.map((a, i) => {
              const isSelected = selectedAddOns.find(so => so.name === a.name);
              return (
                <div key={i} className={`checkbox-option ${isSelected ? "selected" : ""}`} onClick={() => handleAddOnToggle(a)}>
                  <div className="option-label">
                    <div style={{ width: 20, height: 20, borderRadius: 4, border: isSelected ? "6px solid var(--color-primary)" : "2px solid var(--color-border)" }}></div>
                    {a.name}
                  </div>
                  <span className="option-price">+ Rs. {a.price}</span>
                </div>
              );
            })}
          </div>
        )}

        <div className="custom-section">
          <h3 className="custom-section-title">Special Instructions</h3>
          <textarea className="product-notes-input" rows="3" placeholder="e.g. Please make it less spicy, sauce on the side..." value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      </div>

      <div className="product-sticky-footer">
        <div className="quantity-selector">
          <button className="qty-btn" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={16} /></button>
          <span className="qty-value">{quantity}</span>
          <button className="qty-btn" onClick={() => setQuantity(quantity + 1)}><Plus size={16} /></button>
        </div>
        <button className="add-to-cart-btn" onClick={handleAddToCart}>
          <span>Add to Cart</span>
          <span>Rs. {totalPrice.toLocaleString()}</span>
        </button>
      </div>
    </div>
  );
}