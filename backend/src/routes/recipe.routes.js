import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Product from "../models/Product.js";
import InventoryItem from "../models/InventoryItem.js";

const router = Router();

const protectOwner = async (req, res, next) => {
  try {
    let token = req.cookies.token;
    if (!token) return res.status(401).json({ message: "Not authorized" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || !["owner", "manager"].includes(user.role)) {
      return res.status(403).json({ message: "Access denied." });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Not authorized" });
  }
};

// @route   PUT /api/menu/products/:id/recipe
// @desc    Update a product's recipe
router.put("/products/:id/recipe", protectOwner, async (req, res) => {
  try {
    const { recipe } = req.body; // Array of { inventoryItemId, quantity }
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

export default router;