import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Table from "../models/Table.js";
import Order from "../models/Order.js";

const router = Router();

const protectStaff = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (!token) return res.status(401).json({ message: "Not authorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || !["owner", "manager", "cashier"].includes(user.role)) {
      return res.status(403).json({ message: "Access denied. POS privileges required." });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Not authorized" });
  }
};

router.get("/menu", protectStaff, async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1 });
    const products = await Product.find({ isAvailable: true }).populate("categoryId", "name");
    res.status(200).json({ status: "success", data: { categories, products } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/orders", protectStaff, async (req, res) => {
  try {
    const { orderType, tableNumber, customerName, customerPhone, items, subtotal, total, paymentMethod } = req.body;
    const orderNumber = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder = await Order.create({
      orderNumber, orderType,
      tableNumber: orderType === "Dine-in" ? tableNumber : null,
      customerName: customerName || "Guest",
      items, subtotal, total,
      paymentMethod: paymentMethod || "Cash",
      paymentStatus: "Unpaid",
      cashierId: req.user._id,
      status: "Pending",
    });

    if (orderType === "Dine-in" && tableNumber) {
      await Table.findOneAndUpdate({ tableNumber }, { status: "Occupied" });
    }

    const io = req.app.get("io");
    if (io) io.emit("order:new", newOrder);

    res.status(201).json({ status: "success", data: newOrder });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch("/orders/:id/pay", protectStaff, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    order.paymentStatus = "Paid";
    await order.save();
    const io = req.app.get("io");
    if (io) io.emit("order:updated", order);
    res.status(200).json({ status: "success", data: order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/unpaid-orders", protectStaff, async (req, res) => {
  try {
    const orders = await Order.find({ paymentStatus: "Unpaid" }).sort({ createdAt: -1 });
    res.status(200).json({ status: "success", data: orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;