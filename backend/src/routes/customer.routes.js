import { Router } from "express";
import jwt from "jsonwebtoken";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Restaurant from "../models/Restaurant.js";
import Table from "../models/Table.js";
import Order from "../models/Order.js";
import ServiceRequest from "../models/ServiceRequest.js";
import User from "../models/User.js";

const router = Router();

router.get("/menu", async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1 });
    const products = await Product.find({ isAvailable: true }).populate("categoryId", "name");
    const restaurant = await Restaurant.findOne();
    res.status(200).json({
      status: "success",
      data: {
        restaurant: { name: restaurant?.name || "OLLENZO", logoUrl: restaurant?.logoUrl || "", address: restaurant?.address || "" },
        categories,
        products,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("categoryId", "name");
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json({ status: "success", data: product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/available-tables", async (req, res) => {
  try {
    const tables = await Table.find({ status: "Available" }).sort({ tableNumber: 1 });
    res.status(200).json({ status: "success", data: tables });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/orders", async (req, res) => {
  try {
    const { orderType, tableNumber, customerName, customerPhone, items, subtotal, total, paymentMethod } = req.body;
    const orderNumber = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    
    let customerId = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer")) {
      try {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        customerId = decoded.id;
      } catch (err) {
        console.log("Invalid customer token during order");
      }
    }

    const owner = await User.findOne({ role: "owner" });
    if (!owner) return res.status(500).json({ message: "No owner found to assign order." });

    const newOrder = await Order.create({
      orderNumber,
      orderType,
      tableNumber: orderType === "Dine-in" ? tableNumber : null,
      customerName: customerName || "Guest",
      customerId,
      items,
      subtotal,
      total,
      paymentMethod: paymentMethod || "Cash",
      paymentStatus: "Unpaid",
      cashierId: owner._id,
      status: "Pending",
    });

    if (orderType === "Dine-in" && tableNumber) {
      await Table.findOneAndUpdate({ tableNumber }, { status: "Occupied" });
    }

    const io = req.app.get("io");
    if (io) {
      io.emit("order:new", newOrder);
    }

    res.status(201).json({ status: "success", data: newOrder });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
});

router.get("/orders/history", async (req, res) => {
  try {
    let customerId = null;
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith("Bearer")) {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      customerId = decoded.id;
    }

    if (!customerId) {
      return res.status(401).json({ message: "Please log in to view your orders." });
    }

    const orders = await Order.find({ customerId }).sort({ createdAt: -1 });
    res.status(200).json({ status: "success", data: orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/orders/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.status(200).json({ status: "success", data: order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/service-request", async (req, res) => {
  try {
    const { tableNumber, requestType, notes } = req.body;
    const newRequest = await ServiceRequest.create({
      tableNumber,
      requestType,
      notes,
      status: "Pending",
    });
    const io = req.app.get("io");
    if (io) {
      io.emit("service:new", newRequest);
    }
    res.status(201).json({ status: "success", data: newRequest });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;