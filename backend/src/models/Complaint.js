import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    tableNumber: { type: String, required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
    category: {
      type: String,
      enum: ["Food Quality", "Incorrect Order", "Delayed Service", "Staff Behavior", "Billing", "Cleanliness", "Other"],
      required: true,
    },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ["New", "Acknowledged", "Investigating", "Resolved", "Closed"],
      default: "New",
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    resolutionNotes: { type: String },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const Complaint = mongoose.model("Complaint", complaintSchema);
export default Complaint;