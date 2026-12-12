import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

router.get("/", (req, res) => {
  // Mongoose connection states: 0=disconnected, 1=connected, 2=connecting, 3=disconnecting
  const dbStates = ["disconnected", "connected", "connecting", "disconnecting"];

  res.status(200).json({
    status: "success",
    service: "ollenzo-backend",
    timezone: process.env.TZ || "Asia/Karachi",
    database: dbStates[mongoose.connection.readyState] || "unknown",
    timestamp: new Date().toISOString(),
  });
});

export default router;