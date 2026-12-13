import { Router } from "express";
import { protectOwner as protectManager } from "../middleware/auth.middleware.js";
import Order from "../models/Order.js";
import Table from "../models/Table.js";
import ServiceRequest from "../models/ServiceRequest.js";
import Complaint from "../models/Complaint.js";
import Incident from "../models/Incident.js";
import Employee from "../models/Employee.js";

const router = Router();

router.get("/overview", protectManager, async (req, res) => {
  try {
    const activeOrders = await Order.find({
      status: { $in: ["Pending", "Preparing", "Ready"] },
    }).sort({ createdAt: 1 });

    const tables = await Table.find();
    const pendingRequests = await ServiceRequest.find({ status: "Pending" });
    const openComplaints = await Complaint.find({ status: { $ne: "Closed" } });
    const openIncidents = await Incident.find({ status: { $ne: "Resolved" } });
    const activeStaff = await Employee.find({ status: "Active" });

    const tableStats = {
      total: tables.length,
      occupied: tables.filter((t) => t.status === "Occupied").length,
      available: tables.filter((t) => t.status === "Available").length,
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
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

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

router.patch("/complaints/:id", protectManager, async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });
    res.status(200).json({ status: "success", data: complaint });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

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