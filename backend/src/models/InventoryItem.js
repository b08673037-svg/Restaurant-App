import mongoose from "mongoose";

const inventoryItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Meat & Poultry", "Seafood", "Vegetables", "Fruits", 
        "Dairy", "Spices", "Grains", "Bakery", "Oil", 
        "Beverages", "Packaging", "Cleaning", "Other"
      ],
      default: "Other",
    },
    unit: {
      type: String,
      required: true,
      enum: ["kg", "grams", "liters", "ml", "pieces", "packets", "boxes"],
      default: "kg",
    },
    currentStock: {
      type: Number,
      required: true,
      default: 0,
      min: [0, "Stock cannot be negative"],
    },
    minStockLevel: {
      type: Number,
      required: true,
      default: 5,
      min: [0, "Minimum stock cannot be negative"],
    },
    costPerUnit: {
      type: Number,
      required: true,
      default: 0,
      min: [0, "Cost cannot be negative"],
    },
    supplier: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

const InventoryItem = mongoose.model("InventoryItem", inventoryItemSchema);
export default InventoryItem;