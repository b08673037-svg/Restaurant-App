import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Order from "../models/Order.js";
import Table from "../models/Table.js";
import ServiceRequest from "../models/ServiceRequest.js";
import Complaint from "../models/Complaint.js";
import Incident from "../models/Incident.js";
import Employee from "../models/Employee.js";

const router = Router();

// Manager-specific middleware (allows Owner, Manager)
const protectManager = async (req, res, next) => {
  try {
    let token = req.cookies.token;
    if (!token) return res.status(401).json({ message: "Not authorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || !["owner", "manager"].includes(user.role)) {
      return res.status(403).json({ message: "Access denied. Manager privileges required." });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Not authorized" });
  }
};

// @route   GET /api/manager/overview
// @desc    Get manager dashboard overview
router.get("/overview", protectManager, async (req, res) => {
  try {
    const activeOrders = await Order.find({
      status: { $in: ["Pending", "Preparing", "Ready"] }
    }).sort({ createdAt: 1 });

    const tables = await Table.find();
    const pendingRequests = await ServiceRequest.find({ status: "Pending" });
    const openComplaints = await Complaint.find({ status: { $ne: "Closed" } });
    const openIncidents = await Incident.find({ status: { $ne: "Resolved" } });
    const activeStaff = await Employee.find({ status: "Active" });

    const tableStats = {
      total: tables.length,
      occupied: tables.filter(t => t.status === "Occupied").length,
      available: tables.filter(t => t.status === "Available").length,
    };

    res.status(200).json({
      status: "success",
      data: {
        kpis: {
          activeOrders: activeOrders.length,
          occupiedTables: tableStats.occupied,
          pendingRequests: pendingRequests.length,
          openComplaints: openComplaints.length,
        },
        tables,
        tableStats,
        activeOrders,
        pendingRequests,
        openComplaints,
        openIncidents,
        activeStaff,
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/manager/complaints
// @desc    Create a new complaint
router.post("/complaints", protectManager, async (req, res) => {
  try {
    const { tableNumber, category, description } = req.body;
    const complaint = await Complaint.create({
      tableNumber,
      category,
      description,
      reportedBy: req.user._id,
    });
    res.status(201).json({ status: "success", data: complaint });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PATCH /api/manager/complaints/:id
// @desc    Update complaint status
router.patch("/complaints/:id", protectManager, async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });
    res.status(200).json({ status: "success", data: complaint });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/manager/incidents
// @desc    Create a new incident
router.post("/incidents", protectManager, async (req, res) => {
  try {
    const { title, category, description } = req.body;
    const incident = await Incident.create({
      title,
      category,
      description,
      reportedBy: req.user._id,
    });
    res.status(201).json({ status: "success", data: incident });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;