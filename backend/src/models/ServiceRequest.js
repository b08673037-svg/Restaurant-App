import mongoose from "mongoose";

const serviceRequestSchema = new mongoose.Schema(
  {
    tableNumber: { type: String, required: true },
    requestType: {
      type: String,
      enum: ["Call Waiter", "Request Water", "Request Cutlery", "Request Bill", "Other"],
      required: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Acknowledged", "Completed"],
      default: "Pending",
    },
    waiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    notes: { type: String },
  },
  { timestamps: true }
);

const ServiceRequest = mongoose.model("ServiceRequest", serviceRequestSchema);
export default ServiceRequest;