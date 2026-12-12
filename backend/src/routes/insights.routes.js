import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Order from "../models/Order.js";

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

// @route   GET /api/insights/sales
// @desc    Get sales performance and comparison
router.get("/sales", protectOwner, async (req, res) => {
  try {
    const { period = "today" } = req.query;

    // Calculate date ranges based on period
    const now = new Date();
    let currentStart, currentEnd, prevStart, prevEnd;

    if (period === "today") {
      currentStart = new Date(now.setHours(0, 0, 0, 0));
      currentEnd = new Date(now.setHours(23, 59, 59, 999));
      prevStart = new Date(currentStart);
      prevStart.setDate(prevStart.getDate() - 1);
      prevEnd = new Date(currentEnd);
      prevEnd.setDate(prevEnd.getDate() - 1);
    } else if (period === "week") {
      // Basic week logic (last 7 days)
      currentEnd = new Date();
      currentStart = new Date(currentEnd);
      currentStart.setDate(currentStart.getDate() - 7);
      
      prevEnd = new Date(currentStart);
      prevStart = new Date(prevEnd);
      prevStart.setDate(prevStart.getDate() - 7);
    } else {
      // Default to today for now
      currentStart = new Date(now.setHours(0, 0, 0, 0));
      currentEnd = new Date(now.setHours(23, 59, 59, 999));
      prevStart = new Date(currentStart);
      prevStart.setDate(prevStart.getDate() - 1);
      prevEnd = new Date(currentEnd);
      prevEnd.setDate(prevEnd.getDate() - 1);
    }

    // Fetch current and previous orders (excluding cancelled)
    const currentOrders = await Order.find({
      createdAt: { $gte: currentStart, $lte: currentEnd },
      status: { $ne: "Cancelled" }
    });

    const prevOrders = await Order.find({
      createdAt: { $gte: prevStart, $lte: prevEnd },
      status: { $ne: "Cancelled" }
    });

    // Calculate Current Metrics
    const currentRevenue = currentOrders.reduce((sum, o) => sum + o.total, 0);
    const currentCount = currentOrders.length;
    const currentAOV = currentCount > 0 ? currentRevenue / currentCount : 0;

    // Calculate Previous Metrics
    const prevRevenue = prevOrders.reduce((sum, o) => sum + o.total, 0);
    const prevCount = prevOrders.length;
    const prevAOV = prevCount > 0 ? prevRevenue / prevCount : 0;

    // Calculate Growth Percentages
    const calcChange = (current, prev) => {
      if (prev === 0) return current > 0 ? "+100%" : "0%";
      const change = ((current - prev) / prev) * 100;
      return `${change > 0 ? "+" : ""}${change.toFixed(1)}%`;
    };

    res.status(200).json({
      status: "success",
      data: {
        revenue: {
          value: currentRevenue,
          previous: prevRevenue,
          change: calcChange(currentRevenue, prevRevenue)
        },
        orders: {
          value: currentCount,
          previous: prevCount,
          change: calcChange(currentCount, prevCount)
        },
        aov: {
          value: currentAOV,
          previous: prevAOV,
          change: calcChange(currentAOV, prevAOV)
        }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;