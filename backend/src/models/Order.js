import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  notes: { type: String },
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    orderType: { type: String, enum: ["Dine-in", "Takeaway", "Delivery"], required: true },
    tableNumber: { type: String },
    customerName: { type: String, default: "Guest" },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
    items: [orderItemSchema],
    subtotal: { type: Number, required: true },
    total: { type: Number, required: true },
    status: { type: String, enum: ["Pending", "Preparing", "Ready", "Completed", "Cancelled"], default: "Pending" },
    
    // Payment Fields
    paymentStatus: { type: String, enum: ["Unpaid", "Paid", "Refunded"], default: "Unpaid" },
    paymentMethod: { type: String, enum: ["Cash", "Card", "Bank"], default: "Cash" },
    
    cashierId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    
    preparationStartedAt: { type: Date },
    readyAt: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);
export default Order;