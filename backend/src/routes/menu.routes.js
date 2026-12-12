import { Router } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Table from "../models/Table.js";
import InventoryItem from "../models/InventoryItem.js"; // <-- Import

const router = Router();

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

// ==================== CATEGORIES ====================
router.get("/categories", protectOwner, async (req, res) => {
  try {
    const categories = await Category.find().sort({ displayOrder: 1 });
    res.status(200).json({ status: "success", data: categories });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/categories", protectOwner, async (req, res) => {
  try {
    const { name, description, image, displayOrder } = req.body;
    const category = await Category.create({ name, description, image, displayOrder });
    res.status(201).json({ status: "success", data: category });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: "Category name already exists." });
    res.status(500).json({ message: error.message });
  }
});

// ==================== PRODUCTS ====================
router.get("/products", protectOwner, async (req, res) => {
  try {
    const products = await Product.find()
      .populate("categoryId", "name")
      .populate("recipe.inventoryItemId", "name unit")
      .sort({ createdAt: -1 });
    res.status(200).json({ status: "success", data: products });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/products", protectOwner, async (req, res) => {
  try {
    const { 
      name, categoryId, price, description, image, isAvailable, isFeatured,
      variants, addOns, spiceOptions 
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({ message: "Invalid category ID format." });
    }

    const product = await Product.create({
      name, categoryId, price, description, image, isAvailable, isFeatured,
      variants: variants || [],
      addOns: addOns || [],
      spiceOptions: spiceOptions || ["Mild", "Medium", "Hot"],
    });

    res.status(201).json({ status: "success", data: product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/products/:id", protectOwner, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json({ status: "success", data: product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/products/:id", protectOwner, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json({ status: "success", message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== RECIPE ====================
// @route   PUT /api/menu/products/:id/recipe
// @desc    Update a product's recipe
router.put("/products/:id/recipe", protectOwner, async (req, res) => {
  try {
    const { recipe } = req.body; 
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { recipe },
      { new: true }
    ).populate("recipe.inventoryItemId", "name unit");

    res.status(200).json({ status: "success", data: product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== TABLES ====================
router.get("/tables", protectOwner, async (req, res) => {
  try {
    const tables = await Table.find().sort({ tableNumber: 1 });
    res.status(200).json({ status: "success", data: tables });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/tables", protectOwner, async (req, res) => {
  try {
    const { tableNumber, capacity, floor } = req.body;
    const table = await Table.create({ tableNumber, capacity, floor });
    res.status(201).json({ status: "success", data: table });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: "Table number already exists." });
    res.status(500).json({ message: error.message });
  }
});

router.put("/tables/:id", protectOwner, async (req, res) => {
  try {
    const table = await Table.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!table) return res.status(404).json({ message: "Table not found" });
    res.status(200).json({ status: "success", data: table });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/tables/:id", protectOwner, async (req, res) => {
  try {
    const table = await Table.findByIdAndDelete(req.params.id);
    if (!table) return res.status(404).json({ message: "Table not found" });
    res.status(200).json({ status: "success", message: "Table deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;