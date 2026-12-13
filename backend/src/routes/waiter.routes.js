import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Table from "../models/Table.js";
import Order from "../models/Order.js";
import ServiceRequest from "../models/ServiceRequest.js";

const router = Router();

const protectWaiter = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (!token) return res.status(401).json({ message: "Not authorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || !["owner", "manager", "waiter"].includes(user.role)) {
      return res.status(403).json({ message: "Access denied." });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Not authorized" });
  }
};

router.get("/dashboard", protectWaiter, async (req, res) => {
  try {
    const tables = await Table.find().sort({ tableNumber: 1 });
    const activeOrders = await Order.find({ status: { $in: ["Pending", "Preparing", "Ready"] } }).sort({ createdAt: 1 });
    const requests = await ServiceRequest.find({ status: "Pending" }).sort({ createdAt: 1 });
    res.status(200).json({ status: "success", data: { tables, activeOrders, requests } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch("/requests/:id/complete", protectWaiter, async (req, res) => {
  try {
    const request = await ServiceRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });
    request.status = "Completed";
    await request.save();
    res.status(200).json({ status: "success", data: request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;