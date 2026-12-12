import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Customer from "../models/Customer.js";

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

// @route   GET /api/crm/customers
// @desc    Get all customers
router.get("/customers", protectOwner, async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    
    const highValueCount = customers.filter(c => c.segment === "High-Value").length;
    const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);

    res.status(200).json({
      status: "success",
      data: {
        customers,
        stats: {
          totalCustomers: customers.length,
          highValueCount,
          totalRevenue,
        }
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

// @route   POST /api/crm/customers
// @desc    Create a new customer
router.post("/customers", protectOwner, async (req, res) => {
  try {
    const { name, phone, email } = req.body;

    // Check if phone already exists
    const existing = await Customer.findOne({ phone });
    if (existing) {
      return res.status(400).json({ message: "A customer with this phone number already exists." });
    }

    const newCustomer = await Customer.create({ name, phone, email });

    res.status(201).json({ status: "success", data: newCustomer });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: Object.values(error.errors)[0].message });
    }
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;