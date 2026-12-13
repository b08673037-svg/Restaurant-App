import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import InventoryItem from "../models/InventoryItem.js";

const router = Router();

const protectKitchen = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) return res.status(401).json({ message: "Not authorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || !["owner", "manager", "kitchen"].includes(user.role)) {
      return res.status(403).json({ message: "Access denied." });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Not authorized" });
  }
};

router.get("/orders", protectKitchen, async (req, res) => {
  try {
    const orders = await Order.find({
      status: { $in: ["Pending", "Preparing", "Ready"] }
    }).sort({ createdAt: 1 });
    res.status(200).json({ status: "success", data: orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch("/orders/:id/start", protectKitchen, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.status !== "Pending") return res.status(400).json({ message: "Invalid status transition" });

    order.status = "Preparing";
    order.preparationStartedAt = new Date();
    await order.save();

    for (const item of order.items) {
      const product = await Product.findById(item.productId);
      if (product && product.recipe && product.recipe.length > 0) {
        for (const ingredient of product.recipe) {
          const deductQty = ingredient.quantity * item.quantity;
          await InventoryItem.findByIdAndUpdate(
            ingredient.inventoryItemId,
            { $inc: { currentStock: -deductQty } }
          );
        }
      }
    }

    const io = req.app.get("io");
    if (io) io.emit("order:updated", order);

    res.status(200).json({ status: "success", data: order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch("/orders/:id/ready", protectKitchen, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.status !== "Preparing") return res.status(400).json({ message: "Invalid status transition" });

    order.status = "Ready";
    order.readyAt = new Date();
    await order.save();

    const io = req.app.get("io");
    if (io) io.emit("order:updated", order);

    res.status(200).json({ status: "success", data: order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch("/orders/:id/complete", protectKitchen, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = "Completed";
    order.completedAt = new Date();
    await order.save();

    const io = req.app.get("io");
    if (io) io.emit("order:updated", order);

    res.status(200).json({ status: "success", data: order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;