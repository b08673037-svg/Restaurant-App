import { useState, useEffect } from "react";
import api from "../api/axios.js";
import "../components/Menu/Menu.css";
import { Plus, X, Utensils, LayoutGrid, Layers, Trash2, ChefHat } from "lucide-react";

export default function Menu() {
  const [activeTab, setActiveTab] = useState("products");
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isRecipeModalOpen, setIsRecipeModalOpen] = useState(false);

  // Product Form States
  const [categoryName, setCategoryName] = useState("");
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [variants, setVariants] = useState([]);
  const [addOns, setAddOns] = useState([]);
  const [spiceOptions, setSpiceOptions] = useState("Mild, Medium, Hot");
  const [error, setError] = useState("");

  // Recipe States
  const [selectedProductForRecipe, setSelectedProductForRecipe] = useState(null);
  const [recipeIngredients, setRecipeIngredients] = useState([]);

  const fetchData = async () => {
    try {
      const [catRes, prodRes, invRes] = await Promise.all([
        api.get("/menu/categories"),
        api.get("/menu/products"),
        api.get("/inventory/items")
      ]);
      setCategories(catRes.data.data);
      setProducts(prodRes.data.data);
      setInventoryItems(invRes.data.data.items || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/menu/categories", { name: categoryName });
      setIsCategoryModalOpen(false);
      setCategoryName("");
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add category");
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setError("");
    if (!productCategory) return setError("Please select a category");

    try {
      await api.post("/menu/products", {
        name: productName,
        price: Number(productPrice),
        categoryId: productCategory,
        description: productDescription,
        variants: variants.filter(v => v.name && v.price),
        addOns: addOns.filter(a => a.name && a.price),
        spiceOptions: spiceOptions.split(",").map(s => s.trim()).filter(Boolean),
      });
      
      setIsProductModalOpen(false);
      setProductName(""); setProductPrice(""); setProductDescription("");
      setVariants([]); setAddOns([]); setSpiceOptions("Mild, Medium, Hot");
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add product");
    }
  };

  const handleSaveRecipe = async () => {
    try {
      await api.put(`/menu/products/${selectedProductForRecipe._id}/recipe`, { recipe: recipeIngredients });
      alert("Recipe saved successfully!");
      setIsRecipeModalOpen(false);
      fetchData();
    } catch (err) {
      alert("Failed to save recipe: " + err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      await api.delete(`/menu/products/${id}`);
      fetchData();
    }
  };

  if (loading) return <div className="menu-container"><div className="skeleton" style={{ height: "300px" }}></div></div>;

  return (
    <div className="menu-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="welcome-title">Menu Management</h1>
          <p className="welcome-desc">Manage your categories, food items, and recipes.</p>
        </div>
        <button className="btn-primary" onClick={() => activeTab === "products" ? setIsProductModalOpen(true) : setIsCategoryModalOpen(true)}>
          <Plus size={16} /> Add {activeTab === "products" ? "Product" : "Category"}
        </button>
      </div>

      <div className="menu-tabs">
        <button className={`menu-tab ${activeTab === "products" ? "active" : ""}`} onClick={() => setActiveTab("products")}>
          <LayoutGrid size={18} /> Products ({products.length})
        </button>
        <button className={`menu-tab ${activeTab === "categories" ? "active" : ""}`} onClick={() => setActiveTab("categories")}>
          <Layers size={18} /> Categories ({categories.length})
        </button>
      </div>

      {/* Products Grid */}
      {activeTab === "products" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "20px" }}>
          {products.map((p) => (
            <div key={p._id} style={{ background: "white", borderRadius: "12px", overflow: "hidden", boxShadow: "var(--shadow-sm)", border: "1px solid var(--color-border)" }}>
              <div style={{ position: "relative" }}>
                <img src={p.image || ""} alt={p.name} style={{ width: "100%", height: "160px", objectFit: "cover", background: "var(--color-bg-secondary)" }} />
                <button onClick={() => handleDeleteProduct(p._id)} style={{ position: "absolute", top: 8, right: 8, background: "white", border: "none", borderRadius: "50%", padding: "6px", color: "var(--color-danger)", cursor: "pointer", boxShadow: "var(--shadow-sm)" }}>
                  <Trash2 size={16} />
                </button>
              </div>
              <div style={{ padding: "16px" }}>
                <h3 style={{ fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: "16px", marginBottom: "4px" }}>{p.name}</h3>
                <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginBottom: "8px" }}>{p.categoryId?.name}</p>
                <p style={{ fontWeight: 700, color: "var(--color-primary)", fontSize: "18px", marginBottom: "12px" }}>Rs. {p.price}</p>
                
                {/* RECIPE BUTTON */}
                <button 
                  onClick={() => {
                    setSelectedProductForRecipe(p);
                    setRecipeIngredients(p.recipe || []);
                    setIsRecipeModalOpen(true);
                  }}
                  style={{ background: "none", border: "1px solid var(--color-primary)", color: "var(--color-primary)", padding: "6px 12px", borderRadius: "6px", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", width: "100%", justifyContent: "center" }}
                >
                  <ChefHat size={14} /> Manage Recipe
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Categories List */}
      {activeTab === "categories" && (
        <div className="category-list">
          {categories.map((c) => (
            <div key={c._id} className="category-item" style={{ padding: "20px", background: "white", borderRadius: 8, border: "1px solid var(--color-border)" }}>
              <h3 style={{ fontWeight: 600, fontSize: "18px" }}>{c.name}</h3>
            </div>
          ))}
        </div>
      )}

      {/* ADD PRODUCT MODAL */}
      {isProductModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "650px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px" }}>
              <h2 className="panel-title" style={{ fontSize: "22px" }}>Add New Product</h2>
              <button onClick={() => setIsProductModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={20} /></button>
            </div>
            
            {error && <div className="login-error" style={{ marginBottom: "16px" }}>{error}</div>}

            <form onSubmit={handleAddProduct}>
              <div className="input-group">
                <label>Product Name</label>
                <input type="text" value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="e.g. Chicken Biryani" required />
              </div>

              <div style={{ display: "flex", gap: "16px" }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Base Price (PKR)</label>
                  <input type="number" value={productPrice} onChange={(e) => setProductPrice(e.target.value)} placeholder="e.g. 550" required min="0" />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Category</label>
                  <select value={productCategory} onChange={(e) => setProductCategory(e.target.value)} required>
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label>Description (Optional)</label>
                <textarea value={productDescription} onChange={(e) => setProductDescription(e.target.value)} rows="2" placeholder="Describe the dish..." />
              </div>

              {/* Variants */}
              <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: "20px", marginTop: "8px" }}>
                <label style={{ fontWeight: 600, fontSize: "15px", marginBottom: "12px", display: "block" }}>Variants (Optional)</label>
                {variants.map((v, i) => (
                  <div key={i} className="custom-builder-row">
                    <input type="text" placeholder="e.g. Large" value={v.name} onChange={(e) => { const newV = [...variants]; newV[i].name = e.target.value; setVariants(newV); }} />
                    <input type="number" placeholder="Price" value={v.price} onChange={(e) => { const newV = [...variants]; newV[i].price = Number(e.target.value); setVariants(newV); }} />
                    <button type="button" onClick={() => setVariants(variants.filter((_, idx) => idx !== i))} className="btn-remove-row"><X size={14} /></button>
                  </div>
                ))}
                <button type="button" onClick={() => setVariants([...variants, { name: "", price: 0 }])} className="btn-add-row">+ Add Variant</button>
              </div>

              {/* Add-ons */}
              <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: "20px", marginTop: "8px" }}>
                <label style={{ fontWeight: 600, fontSize: "15px", marginBottom: "12px", display: "block" }}>Add-ons (Optional)</label>
                {addOns.map((a, i) => (
                  <div key={i} className="custom-builder-row">
                    <input type="text" placeholder="e.g. Extra Cheese" value={a.name} onChange={(e) => { const newA = [...addOns]; newA[i].name = e.target.value; setAddOns(newA); }} />
                    <input type="number" placeholder="Price" value={a.price} onChange={(e) => { const newA = [...addOns]; newA[i].price = Number(e.target.value); setAddOns(newA); }} />
                    <button type="button" onClick={() => setAddOns(addOns.filter((_, idx) => idx !== i))} className="btn-remove-row"><X size={14} /></button>
                  </div>
                ))}
                <button type="button" onClick={() => setAddOns([...addOns, { name: "", price: 0 }])} className="btn-add-row">+ Add Add-on</button>
              </div>

              {/* Spice */}
              <div className="input-group" style={{ borderTop: "1px solid var(--color-border)", paddingTop: "20px", marginTop: "8px" }}>
                <label>Spice Options (Comma separated)</label>
                <input type="text" value={spiceOptions} onChange={(e) => setSpiceOptions(e.target.value)} placeholder="e.g. Mild, Medium, Hot" />
              </div>

              <button type="submit" className="btn-primary" style={{ justifyContent: "center", marginTop: "24px", padding: "14px", width: "100%" }}>
                Save Product
              </button>
            </form>
          </div>
        </div>
      )}

      {/* RECIPE MODAL */}
      {isRecipeModalOpen && selectedProductForRecipe && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "500px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px" }}>
              <h2 className="panel-title">Recipe: {selectedProductForRecipe.name}</h2>
              <button onClick={() => setIsRecipeModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={20} /></button>
            </div>

            <p style={{ fontSize: "13px", color: "var(--color-text-muted)", marginBottom: "16px" }}>
              Select ingredients and quantities used to make one serving. Stock will be deducted automatically.
            </p>

            {recipeIngredients.map((ing, index) => (
              <div key={index} style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                <select 
                  value={ing.inventoryItemId?._id || ing.inventoryItemId || ""} 
                  onChange={(e) => {
                    const newRecipe = [...recipeIngredients];
                    newRecipe[index].inventoryItemId = e.target.value;
                    setRecipeIngredients(newRecipe);
                  }}
                  style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "1px solid var(--color-border)" }}
                >
                  <option value="">Select Ingredient</option>
                  {inventoryItems.map(item => (
                    <option key={item._id} value={item._id}>{item.name} ({item.unit})</option>
                  ))}
                </select>
                <input 
                  type="number" 
                  placeholder="Qty" 
                  value={ing.quantity} 
                  onChange={(e) => {
                    const newRecipe = [...recipeIngredients];
                    newRecipe[index].quantity = Number(e.target.value);
                    setRecipeIngredients(newRecipe);
                  }}
                  style={{ width: "80px", padding: "8px", borderRadius: "6px", border: "1px solid var(--color-border)" }}
                  min="0.01" step="0.01"
                />
                <button 
                  onClick={() => setRecipeIngredients(recipeIngredients.filter((_, i) => i !== index))}
                  style={{ background: "#FEE2E2", color: "#991B1B", border: "none", borderRadius: "6px", padding: "8px", cursor: "pointer" }}
                >
                  <X size={16} />
                </button>
              </div>
            ))}

            <button 
              onClick={() => setRecipeIngredients([...recipeIngredients, { inventoryItemId: "", quantity: 0 }])}
              style={{ background: "var(--color-soft-olive)", color: "var(--color-primary)", border: "none", padding: "8px 16px", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: 600, marginTop: "8px" }}
            >
              + Add Ingredient
            </button>

            <button 
              onClick={handleSaveRecipe}
              className="btn-primary"
              style={{ width: "100%", justifyContent: "center", marginTop: "24px", padding: "14px" }}
            >
              Save Recipe
            </button>
          </div>
        </div>
      )}

      {/* ADD CATEGORY MODAL */}
      {isCategoryModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "400px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px" }}>
              <h2 className="panel-title">Add New Category</h2>
              <button onClick={() => setIsCategoryModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={20} /></button>
            </div>
            {error && <div className="login-error">{error}</div>}
            <form onSubmit={handleAddCategory}>
              <div className="input-group">
                <label>Category Name</label>
                <input type="text" value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="e.g. Fast Food" required />
              </div>
              <button type="submit" className="btn-primary" style={{ width: "100%", justifyContent: "center", marginTop: "16px" }}>Save Category</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}