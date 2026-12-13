import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Expense from "../models/Expense.js";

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
    const totalIncome = 0; 
    const expenses = await Expense.find().sort({ date: -1 });
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const netProfit = totalIncome - totalExpenses;

    res.status(200).json({
      status: "success",
      data: {
        kpis: { totalIncome, totalExpenses, netProfit },
        recentExpenses: expenses.slice(0, 10),
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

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

    res.status(201).json({ status: "success", data: newExpense });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: Object.values(error.errors)[0].message });
    }
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;