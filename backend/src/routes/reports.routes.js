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

const protectOwner = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }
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

router.get("/overview", protectOwner, async (req, res) => {
  try {
    const expenses = await Expense.find();
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const inventoryItems = await InventoryItem.find();
    const totalInventoryValue = inventoryItems.reduce((sum, item) => sum + (item.currentStock * item.costPerUnit), 0);
    const totalCustomers = await Customer.countDocuments();
    const totalEmployees = await Employee.countDocuments({ status: "Active" });
    const totalSuppliers = await Supplier.countDocuments({ isActive: true });
    const totalCoupons = await Coupon.countDocuments({ isActive: true });

    const totalIncome = 0;
    const netProfit = totalIncome - totalExpenses;

    res.status(200).json({
      status: "success",
      data: {
        financials: { totalIncome, totalExpenses, netProfit },
        operations: { totalInventoryValue, lowStockItems: inventoryItems.filter(i => i.currentStock <= i.minStockLevel).length },
        entities: { totalCustomers, totalEmployees, totalSuppliers, totalCoupons },
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;