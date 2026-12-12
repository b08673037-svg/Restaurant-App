import mongoose from "mongoose";

const operatingHoursSchema = new mongoose.Schema({
  day: { type: String, required: true },
  openTime: { type: String, default: "10:00" },
  closeTime: { type: String, default: "23:00" },
  isClosed: { type: Boolean, default: false },
});

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, default: "OLLENZO" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    logoUrl: { type: String, default: "" },
    currency: { type: String, default: "PKR" },
    timezone: { type: String, default: "Asia/Karachi" },
    
    // Operating Hours
    operatingHours: {
      type: [operatingHoursSchema],
      default: [
        { day: "Monday", openTime: "10:00", closeTime: "23:00" },
        { day: "Tuesday", openTime: "10:00", closeTime: "23:00" },
        { day: "Wednesday", openTime: "10:00", closeTime: "23:00" },
        { day: "Thursday", openTime: "10:00", closeTime: "23:00" },
        { day: "Friday", openTime: "10:00", closeTime: "23:00" },
        { day: "Saturday", openTime: "10:00", closeTime: "23:00" },
        { day: "Sunday", openTime: "10:00", closeTime: "23:00" },
      ]
    },

    // Taxes
    taxRate: { type: Number, default: 0 },
    serviceCharge: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },

    // Receipt Settings
    receiptHeader: { type: String, default: "Thank you for dining with us!" },
    receiptFooter: { type: String, default: "Please visit again." },
    showTaxOnReceipt: { type: Boolean, default: true },
    showCashierOnReceipt: { type: Boolean, default: true },

    // Notifications
    notifyNewOrder: { type: Boolean, default: true },
    notifyLowStock: { type: Boolean, default: true },
    notifyDelayedOrder: { type: Boolean, default: true },
    notificationSound: { type: Boolean, default: true },

    // Security
    requirePasswordForRefund: { type: Boolean, default: true },
    autoLogoutMinutes: { type: Number, default: 30 },
  },
  { timestamps: true }
);

const Restaurant = mongoose.model("Restaurant", restaurantSchema);
export default Restaurant;