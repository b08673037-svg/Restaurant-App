import { useState, useEffect } from "react";
import api from "../../api/axios.js";
import { useNavigate } from "react-router-dom";
import { Search, Bell, Plus, ChevronDown, X, MapPin, Utensils, ConciergeBell } from "lucide-react";
import "../../components/Customer/Customer.css";

const promoSlides = [
  {
    kicker: "FIRST ORDER SPECIAL",
    title: "A Little Something",
    accent: "Delicious.",
    description: "Enjoy 25% OFF your first OLLENZO order.",
    button: "Order Now",
    image: "https://images.unsplash.com/photo-1544025162-811114215b2e?q=85&w=1200&auto=format&fit=crop",
    alt: "Restaurant-style grilled food platter",
  },
  {
    kicker: "CUSTOMER FAVOURITES",
    title: "Big Cravings.",
    accent: "Bigger Flavour.",
    description: "Discover the dishes our customers love most.",
    button: "Explore Menu",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=85&w=1200&auto=format&fit=crop",
    alt: "Gourmet cheeseburger with fresh toppings",
  },
  {
    kicker: "MADE FOR FOOD LOVERS",
    title: "Make Every Meal",
    accent: "Memorable.",
    description: "Fresh flavours and satisfying moments await.",
    button: "Discover More",
    image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?q=85&w=1200&auto=format&fit=crop",
    alt: "Freshly prepared gourmet pasta",
  },
];

export default function CustomerHome() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activePromo, setActivePromo] = useState(0);
  const navigate = useNavigate();

  // Location Modal State
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState("OLLENZO Dining");
  const [availableTables, setAvailableTables] = useState([]);
  const [loadingTables, setLoadingTables] = useState(false);

  // Waiter Caller States
  const [isWaiterModalOpen, setIsWaiterModalOpen] = useState(false);
  const [requestType, setRequestType] = useState("Call Waiter");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await api.get("/customer/menu");
        setData(res.data.data);
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  // Rotate promotional banners automatically. The interval is cleaned up on unmount.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setActivePromo((current) => (current + 1) % promoSlides.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  const handleOpenLocationModal = async () => {
    setIsLocationModalOpen(true);
    if (availableTables.length === 0) {
      setLoadingTables(true);
      try {
        const res = await api.get("/customer/available-tables");
        setAvailableTables(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingTables(false);
      }
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/order/menu?search=${searchQuery}`);
    }
  };

  const handleCallWaiter = async () => {
    setIsSubmitting(true);
    try {
      const tableNumber = prompt("Please enter your Table Number (e.g., T1):", "T1");
      if (!tableNumber) {
        setIsSubmitting(false);
        return;
      }

      await api.post("/customer/service-request", {
        tableNumber,
        requestType,
        notes: "Customer requested assistance from the app.",
      });

      alert("Waiter has been notified! Please wait a moment.");
      setIsWaiterModalOpen(false);
    } catch (err) {
      alert("Failed to send request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // High-quality category images
  const getCategoryImage = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes("starter")) return "https://images.unsplash.com/photo-1541529086526-db283c563270?q=80&w=200&auto=format&fit=crop";
    if (lower.includes("soup")) return "https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=200&auto=format&fit=crop";
    if (lower.includes("main") || lower.includes("course")) return "https://images.unsplash.com/photo-1544025162-811114215b2e?q=80&w=200&auto=format&fit=crop";
    if (lower.includes("fast") || lower.includes("burger")) return "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=200&auto=format&fit=crop";
    if (lower.includes("bbq") || lower.includes("grill")) return "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=200&auto=format&fit=crop";
    if (lower.includes("drink") || lower.includes("beverage")) return "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=200&auto=format&fit=crop";
    if (lower.includes("dessert") || lower.includes("sweet")) return "https://images.unsplash.com/photo-1551024506-0bccd828d307?q=80&w=200&auto=format&fit=crop";
    return "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=200&auto=format&fit=crop";
  };

  if (loading) return <div style={{ padding: 100, textAlign: "center" }}>Loading...</div>;

  if (error || !data) {
    return (
      <div style={{ padding: 100, textAlign: "center" }}>
        <p style={{ color: "var(--text-muted)", marginBottom: "16px" }}>Could not load the menu. Please try again.</p>
        <button 
          onClick={() => window.location.reload()}
          style={{ background: "var(--brand-primary)", color: "white", border: "none", padding: "12px 24px", borderRadius: "30px", fontWeight: 600, cursor: "pointer" }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="home-container" style={{ position: "relative" }}>
      
      {/* --- LOCATION MODAL --- */}
      {isLocationModalOpen && (
        <>
          <div className="waiter-modal-overlay" onClick={() => setIsLocationModalOpen(false)}></div>
          <div className="waiter-modal">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "Poppins", fontSize: "20px", fontWeight: 700 }}>Where are you dining?</h3>
              <button onClick={() => setIsLocationModalOpen(false)} style={{ background: "none", border: "none" }}><X size={24} /></button>
            </div>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "24px" }}>
              <div 
                onClick={() => { setSelectedLocation("Takeaway"); setIsLocationModalOpen(false); }}
                style={{ padding: "16px", borderRadius: "12px", border: "1px solid var(--border-light)", cursor: "pointer", display: "flex", alignItems: "center", gap: "12px", background: selectedLocation === "Takeaway" ? "var(--bg-light)" : "white", borderColor: selectedLocation === "Takeaway" ? "var(--brand-primary)" : "var(--border-light)" }}
              >
                <div style={{ background: "var(--bg-light)", padding: "8px", borderRadius: "50%" }}><MapPin size={20} /></div>
                <div>
                  <h4 style={{ fontWeight: 600 }}>Takeaway</h4>
                  <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>Pick up from restaurant</p>
                </div>
              </div>

              <div style={{ padding: "16px", borderRadius: "12px", border: "1px solid var(--border-light)", background: "white" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                  <div style={{ background: "var(--bg-light)", padding: "8px", borderRadius: "50%" }}><Utensils size={20} /></div>
                  <h4 style={{ fontWeight: 600 }}>Dine-in</h4>
                </div>
                {loadingTables ? (
                  <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>Loading tables...</p>
                ) : (
                  <select 
                    onChange={(e) => { setSelectedLocation(`Table ${e.target.value}`); setIsLocationModalOpen(false); }}
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border-light)" }}
                  >
                    <option value="">Select Table</option>
                    {availableTables.map(t => (
                      <option key={t._id} value={t.tableNumber}>Table {t.tableNumber}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* --- WAITER MODAL --- */}
      {isWaiterModalOpen && (
        <>
          <div className="waiter-modal-overlay" onClick={() => setIsWaiterModalOpen(false)}></div>
          <div className="waiter-modal">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
              <h3 style={{ fontFamily: "Poppins", fontSize: "20px", fontWeight: 700 }}>How can we help?</h3>
              <button onClick={() => setIsWaiterModalOpen(false)} style={{ background: "none", border: "none" }}><X size={24} /></button>
            </div>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "24px" }}>
              {["Call Waiter", "Request Water", "Request Cutlery", "Request Bill"].map((type) => (
                <div 
                  key={type}
                  onClick={() => setRequestType(type)}
                  style={{
                    padding: "16px", borderRadius: "12px", textAlign: "center", cursor: "pointer",
                    background: requestType === type ? "var(--brand-primary)" : "var(--bg-light)",
                    color: requestType === type ? "white" : "var(--text-dark)",
                    border: `1px solid ${requestType === type ? "var(--brand-primary)" : "var(--border-light)"}`,
                    fontWeight: 600, fontSize: "14px"
                  }}
                >
                  {type}
                </div>
              ))}
            </div>

            <button 
              onClick={handleCallWaiter}
              disabled={isSubmitting}
              style={{ 
                width: "100%", padding: "16px", borderRadius: "30px", border: "none",
                background: "var(--brand-primary)", color: "white", fontWeight: 700, fontSize: "16px",
                cursor: isSubmitting ? "not-allowed" : "pointer", opacity: isSubmitting ? 0.7 : 1
              }}
            >
              {isSubmitting ? "Sending..." : `Send ${requestType} Request`}
            </button>
          </div>
        </>
      )}

      {/* Header */}
      <div className="home-location-bar">
        <div onClick={handleOpenLocationModal} style={{ cursor: "pointer" }}>
          <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>Delivering to</p>
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <h2 className="home-location-text">{selectedLocation}</h2>
            <ChevronDown size={16} />
          </div>
        </div>
        
        <div style={{ display: "flex", gap: "12px" }}>
          <button onClick={() => setIsWaiterModalOpen(true)} style={{ background: "white", border: "1px solid var(--border-light)", borderRadius: "50%", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--shadow-sm)" }}>
            <ConciergeBell size={20} color="var(--brand-primary)" />
          </button>
          <button style={{ background: "white", border: "1px solid var(--border-light)", borderRadius: "50%", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--shadow-sm)" }}>
            <Bell size={20} color="var(--text-dark)" />
          </button>
        </div>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="home-search-bar">
        <Search size={20} color="var(--text-muted)" />
        <input 
          type="text" 
          placeholder="Search for dishes..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </form>

      
{/* Image-led promotional carousel */}
      <section className="promo-carousel" aria-label="Restaurant promotions">
        <div
          className="promo-track"
          style={{ transform: `translateX(-${activePromo * 100}%)` }}
        >
          {promoSlides.map((slide, index) => (
            <article className="promo-slide" key={slide.kicker} aria-hidden={activePromo !== index}>
              <img
                className="promo-slide-image"
                src={slide.image}
                alt={slide.alt}
                loading={index === 0 ? "eager" : "lazy"}
              />
              <div className="promo-slide-overlay" />

              <div className="promo-copy">
                <span className="promo-kicker">{slide.kicker}</span>
                <h2 className="promo-title">
                  {slide.title}<br />
                  <em>{slide.accent}</em>
                </h2>
                <p className="promo-description">{slide.description}</p>
                <button
                  type="button"
                  className="promo-cta"
                  onClick={() => navigate("/order/menu")}
                >
                  {slide.button}<span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="promo-controls" aria-label="Choose promotion">
          {promoSlides.map((slide, index) => (
            <button
              key={slide.kicker}
              type="button"
              className={`promo-dot ${activePromo === index ? "active" : ""}`}
              onClick={() => setActivePromo(index)}
              aria-label={`Show promotion ${index + 1}`}
              aria-current={activePromo === index ? "true" : undefined}
            />
          ))}
        </div>
      </section>

      {/* Modern Category Pills */}
<div className="home-categories">
  <div className="category-scroll">
    {data.categories.map((c, index) => (
      <button
        key={c._id}
        type="button"
        className={`category-chip ${index === 0 ? "active" : ""}`}
        onClick={() => navigate(`/order/menu?category=${c._id}`)}
      >
        <img
          src={getCategoryImage(c.name)}
          alt={c.name}
        />
        <span>{c.name}</span>
      </button>
    ))}
  </div>
</div>


      {/* Popular Section */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "24px", marginBottom: "16px" }}>
        <h2 style={{ fontFamily: "Poppins", fontSize: "18px", fontWeight: 700 }}>Popular near you</h2>
        <button style={{ background: "none", border: "none", color: "var(--brand-primary)", fontWeight: 600 }} onClick={() => navigate("/order/menu")}>See all</button>
      </div>

      {/* Horizontal Product Scroll */}
      <div className="horizontal-product-scroll">
        {data.products.slice(0, 5).map(p => (
          <div key={p._id} className="horizontal-card" onClick={() => navigate(`/order/product/${p._id}`)}>
            {p.image ? (
              <img src={p.image} alt={p.name} className="horizontal-card-img" />
            ) : (
              <div className="horizontal-card-img" style={{ background: "var(--brand-accent)" }} />
            )}
            <div className="horizontal-card-info">
              <h3 style={{ fontFamily: "Poppins", fontSize: "14px", fontWeight: 600, marginBottom: "4px" }}>{p.name}</h3>
              <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "8px" }}>{p.categoryId?.name}</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 700, color: "var(--text-dark)" }}>Rs. {p.price}</span>
                <button className="vertical-add-btn" style={{ width: 28, height: 28 }}><Plus size={14} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}