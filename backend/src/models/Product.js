import mongoose from "mongoose";

const recipeIngredientSchema = new mongoose.Schema({
  inventoryItemId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "InventoryItem", 
    required: true 
  },
  quantity: { 
    type: Number, 
    required: true, 
    min: 0.01 
  },
});

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, trim: true },
    image: { type: String, default: "" },
    isAvailable: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    
    variants: [{ name: String, price: Number }],
    addOns: [{ name: String, price: Number }],
    spiceOptions: { type: [String], default: ["Mild", "Medium", "Hot"] },
    
    // NEW: Recipe mapping
    recipe: [recipeIngredientSchema],
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);
export default Product;