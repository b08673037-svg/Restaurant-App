import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../../api/axios.js";
import { Plus, Search, ArrowLeft, Heart } from "lucide-react";
import "../../components/Customer/Customer.css";

export default function CustomerMenu() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const categoryQuery = searchParams.get("category");
  const searchQueryParam = searchParams.get("search");

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await api.get("/customer/menu");
        setCategories(res.data.data.categories);
        setProducts(res.data.data.products);
        
        if (categoryQuery) setActiveCategory(categoryQuery);
        if (searchQueryParam) setSearchQuery(searchQueryParam);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [categoryQuery, searchQueryParam]);

  const filteredProducts = products.filter((p) => {
    const matchesCategory = activeCategory === "all" || p.categoryId?._id === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (loading) return <div style={{ padding: 40 }}>Loading...</div>;

  return (
    <div className="menu-container">
      {/* Banner Image only - No floating buttons here */}
      <div className="menu-header-banner" style={{ height: "180px" }}></div>

      {/* Main Content */}
      <div className="menu-header-content" style={{ marginTop: "-24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "8px" }}>
          <button onClick={() => navigate("/order/home")} style={{ background: "none", border: "none", cursor: "pointer" }}>
            <ArrowLeft size={24} color="var(--text-dark)" />
          </button>
          <h1 className="menu-restaurant-title" style={{ margin: 0 }}>OLLENZO</h1>
        </div>
        
        <div style={{ display: "flex", gap: "16px", fontSize: "13px", color: "var(--text-muted)", marginBottom: "16px", marginLeft: "40px" }}>
          <span>⭐ 4.8 (1.2k+)</span>
          <span>⏱ 20-30 min</span>
        </div>

        {/* Search Bar */}
        <div style={{ position: "relative", marginBottom: "16px" }}>
          <Search size={18} color="var(--text-muted)" style={{ position: "absolute", left: 16, top: 14 }} />
          <input 
            type="text" 
            placeholder="Search dishes..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: "100%", padding: "14px 16px 14px 44px", borderRadius: "12px", border: "1px solid var(--border-light)", background: "var(--bg-light)", fontFamily: "Inter", fontSize: "14px" }}
          />
        </div>

        {/* Category Slider */}
        <div className="menu-category-tabs">
          <div className={`menu-tab-pill ${activeCategory === "all" ? "active" : ""}`} onClick={() => setActiveCategory("all")}>
            All
          </div>
          {categories.map((c) => (
            <div key={c._id} className={`menu-tab-pill ${activeCategory === c._id ? "active" : ""}`} onClick={() => setActiveCategory(c._id)}>
              {c.name}
            </div>
          ))}
        </div>

        {/* Vertical List */}
        <div className="vertical-product-list">
          {filteredProducts.length === 0 ? (
            <p style={{ textAlign: "center", color: "var(--text-muted)", marginTop: "40px" }}>No dishes found.</p>
          ) : (
            filteredProducts.map((p) => (
              <div key={p._id} className="vertical-card" onClick={() => navigate(`/order/product/${p._id}`)}>
                {p.image ? (
                  <img src={p.image} alt={p.name} className="vertical-card-img" />
                ) : (
                  <div className="vertical-card-img" style={{ background: "var(--brand-accent)" }} />
                )}
                <div className="vertical-card-info">
                  <h3 className="vertical-card-title">{p.name}</h3>
                  <p className="vertical-card-desc">{p.description || "Deliciously prepared."}</p>
                  <p className="vertical-card-price">Rs. {p.price}</p>
                </div>
                <button className="vertical-add-btn"><Plus size={18} /></button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}