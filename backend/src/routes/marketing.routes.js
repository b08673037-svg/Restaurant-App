import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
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

// @route   GET /api/marketing/coupons
// @desc    Get all coupons
router.get("/coupons", protectOwner, async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    
    const activeCount = coupons.filter(c => c.isActive && new Date(c.expiryDate) > new Date()).length;
    const totalRedemptions = coupons.reduce((sum, c) => sum + c.usedCount, 0);

    res.status(200).json({
      status: "success",
      data: {
        coupons,
        stats: {
          totalCoupons: coupons.length,
          activeCoupons: activeCount,
          totalRedemptions,
        }
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

// @route   POST /api/marketing/coupons
// @desc    Create a new coupon
router.post("/coupons", protectOwner, async (req, res) => {
  try {
    const { code, name, discountType, discountValue, minOrderValue, usageLimit, expiryDate } = req.body;

    // Check if code already exists
    const existing = await Coupon.findOne({ code: code.toUpperCase() });
    if (existing) {
      return res.status(400).json({ message: "A coupon with this code already exists." });
    }

    const newCoupon = await Coupon.create({
      code: code.toUpperCase(),
      name,
      discountType,
      discountValue: Number(discountValue),
      minOrderValue: Number(minOrderValue),
      usageLimit: Number(usageLimit),
      expiryDate: new Date(expiryDate),
    });

    res.status(201).json({ status: "success", data: newCoupon });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: Object.values(error.errors)[0].message });
    }
    res.status(500).json({ message: "Server Error" });
  }
});

// @route   PATCH /api/marketing/coupons/:id/toggle
// @desc    Activate or deactivate a coupon
router.patch("/coupons/:id/toggle", protectOwner, async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) return res.status(404).json({ message: "Coupon not found" });

    coupon.isActive = !coupon.isActive;
    await coupon.save();

    res.status(200).json({ status: "success", data: coupon });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;