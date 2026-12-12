import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Supplier from "../models/Supplier.js";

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

// @route   GET /api/suppliers
// @desc    Get all suppliers
router.get("/", protectOwner, async (req, res) => {
  try {
    const suppliers = await Supplier.find().sort({ name: 1 });
    
    const activeCount = suppliers.filter(s => s.isActive).length;

    res.status(200).json({
      status: "success",
      data: {
        suppliers,
        stats: {
          totalSuppliers: suppliers.length,
          activeSuppliers: activeCount,
          inactiveSuppliers: suppliers.length - activeCount,
        }
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

// @route   POST /api/suppliers
// @desc    Create a new supplier
router.post("/", protectOwner, async (req, res) => {
  try {
    const { name, contactPerson, phone, email, category, address, paymentTerms, notes } = req.body;

    const newSupplier = await Supplier.create({
      name, contactPerson, phone, email, category, address, paymentTerms, notes
    });

    res.status(201).json({ status: "success", data: newSupplier });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "A supplier with this name already exists." });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: Object.values(error.errors)[0].message });
    }
    res.status(500).json({ message: "Server Error" });
  }
});

// @route   PATCH /api/suppliers/:id/status
// @desc    Toggle supplier active/inactive
router.patch("/:id/status", protectOwner, async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return res.status(404).json({ message: "Supplier not found" });

    supplier.isActive = !supplier.isActive;
    await supplier.save();

    res.status(200).json({ status: "success", data: supplier });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;