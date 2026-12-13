import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Restaurant from "../models/Restaurant.js";

const router = Router();

const protectOwner = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (!token) return res.status(401).json({ message: "Not authorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || user.role !== "owner") {
      return res.status(403).json({ message: "Access denied." });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Not authorized" });
  }
};

router.get("/restaurant", protectOwner, async (req, res) => {
  try {
    let restaurant = await Restaurant.findOne();
    if (!restaurant) restaurant = await Restaurant.create({ name: "OLLENZO" });
    res.status(200).json({ status: "success", data: restaurant });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/restaurant", protectOwner, async (req, res) => {
  try {
    let restaurant = await Restaurant.findOne();
    if (!restaurant) restaurant = new Restaurant();

    const fields = ["name", "phone", "email", "address", "logoUrl", "operatingHours", "taxRate", "serviceCharge", "deliveryFee",
      "receiptHeader", "receiptFooter", "showTaxOnReceipt", "showCashierOnReceipt",
      "notifyNewOrder", "notifyLowStock", "notifyDelayedOrder", "notificationSound",
      "requirePasswordForRefund", "autoLogoutMinutes"];

    fields.forEach(field => {
      if (req.body[field] !== undefined) restaurant[field] = req.body[field];
    });

    await restaurant.save();
    res.status(200).json({ status: "success", data: restaurant });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;