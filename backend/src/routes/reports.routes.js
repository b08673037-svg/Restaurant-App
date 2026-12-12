import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Expense from "../models/Expense.js";
import InventoryItem from "../models/InventoryItem.js";
import Customer from "../models/Customer.js";
import Employee from "../models/Employee.js";
import Supplier from "../models/Supplier.js";
import Coupon from "../models/Coupon.js";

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

// @route   GET /api/reports/overview
// @desc    Get business overview data
router.get("/overview", protectOwner, async (req, res) => {
  try {
    // 1. Financial Data
    const expenses = await Expense.find();
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    // 2. Inventory Data
    const inventoryItems = await InventoryItem.find();
    const totalInventoryValue = inventoryItems.reduce((sum, item) => sum + (item.currentStock * item.costPerUnit), 0);

    // 3. Customer Data
    const totalCustomers = await Customer.countDocuments();

    // 4. Employee Data
    const totalEmployees = await Employee.countDocuments({ status: "Active" });

    // 5. Supplier Data
    const totalSuppliers = await Supplier.countDocuments({ isActive: true });

    // 6. Marketing Data
    const totalCoupons = await Coupon.countDocuments({ isActive: true });

    // Note: Income, Revenue, and Profit will remain 0 until the POS is built.
    const totalIncome = 0;
    const netProfit = totalIncome - totalExpenses;

    res.status(200).json({
      status: "success",
      data: {
        financials: {
          totalIncome,
          totalExpenses,
          netProfit,
        },
        operations: {
          totalInventoryValue,
          lowStockItems: inventoryItems.filter(i => i.currentStock <= i.minStockLevel).length,
        },
        entities: {
          totalCustomers,
          totalEmployees,
          totalSuppliers,
          totalCoupons,
        }
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;