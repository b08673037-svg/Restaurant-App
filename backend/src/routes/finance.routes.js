import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Expense from "../models/Expense.js";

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

// @route   GET /api/finance/overview
// @desc    Get financial KPIs and recent expenses
router.get("/overview", protectOwner, async (req, res) => {
  try {
    // In the future, we will calculate Income from the Order model.
    // For now, Income is 0 because POS is not built.
    const totalIncome = 0; 

    // Calculate total expenses (all time for now)
    const expenses = await Expense.find().sort({ date: -1 });
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Net Profit = Income - Expenses
    const netProfit = totalIncome - totalExpenses;

    res.status(200).json({
      status: "success",
      data: {
        kpis: {
          totalIncome,
          totalExpenses,
          netProfit,
        },
        recentExpenses: expenses.slice(0, 10), // Send latest 10 for the table
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

// @route   POST /api/finance/expenses
// @desc    Create a new expense
router.post("/expenses", protectOwner, async (req, res) => {
  try {
    const { title, amount, category, date, paymentMethod, notes } = req.body;

    const newExpense = await Expense.create({
      title,
      amount,
      category,
      date: date || Date.now(),
      paymentMethod,
      notes,
      recordedBy: req.user._id,
    });

    res.status(201).json({
      status: "success",
      data: newExpense,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: Object.values(error.errors)[0].message });
    }
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;