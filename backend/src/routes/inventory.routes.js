import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import InventoryItem from "../models/InventoryItem.js";

const router = Router();

// Owner-only middleware
const protectOwner = async (req, res, next) => {
  try {
    let token = req.cookies.token;
    if (!token) return res.status(401).json({ message: "Not authorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || user.role !== "owner") {
      return res.status(403).json({ message: "Access denied. Owner privileges required." });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Not authorized" });
  }
};

// @route   GET /api/inventory/items
// @desc    Get all inventory items
router.get("/items", protectOwner, async (req, res) => {
  try {
    const items = await InventoryItem.find().sort({ name: 1 });
    
    // Calculate total value
    const totalValue = items.reduce((sum, item) => sum + (item.currentStock * item.costPerUnit), 0);
    const lowStockCount = items.filter(item => item.currentStock <= item.minStockLevel).length;

    res.status(200).json({
      status: "success",
      data: {
        items,
        stats: {
          totalItems: items.length,
          totalValue,
          lowStockCount,
        }
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

// @route   POST /api/inventory/items
// @desc    Create a new inventory item
router.post("/items", protectOwner, async (req, res) => {
  try {
    const { name, category, unit, currentStock, minStockLevel, costPerUnit, supplier } = req.body;

    const newItem = await InventoryItem.create({
      name, category, unit, currentStock, minStockLevel, costPerUnit, supplier
    });

    res.status(201).json({ status: "success", data: newItem });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: Object.values(error.errors)[0].message });
    }
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;