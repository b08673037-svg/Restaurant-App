import mongoose from "mongoose";

const supplierSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Supplier name is required"],
      trim: true,
      unique: true,
    },
    contactPerson: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Meat & Poultry", "Seafood", "Vegetables & Fruits", 
        "Dairy", "Spices & Seasonings", "Grains", 
        "Bakery", "Beverages", "Packaging", "Cleaning", "Other"
      ],
      default: "Other",
    },
    address: {
      type: String,
      trim: true,
    },
    paymentTerms: {
      type: String,
      enum: ["Cash on Delivery", "Net 7", "Net 15", "Net 30", "Advance"],
      default: "Cash on Delivery",
    },
    notes: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Supplier = mongoose.model("Supplier", supplierSchema);
export default Supplier;