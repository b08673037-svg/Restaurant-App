import { Router } from "express";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";

const router = Router();

// Helper function to generate JWT and set it in a cookie
const sendTokenResponse = (user, statusCode, res) => {
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

  const cookieOptions = {
  expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  httpOnly: true,
  secure: process.env.NODE_ENV === "production", // true on Vercel
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax", // "none" for cross-domain
};

  res
    .status(statusCode)
    .cookie("token", token, cookieOptions)
    .json({
      status: "success",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
};

// @route   POST /api/auth/setup
// @desc    Create the initial owner account (runs only once)
router.post("/setup", async (req, res, next) => {
  try {
    const { name, email, password, setupSecret } = req.body;

    if (setupSecret !== process.env.SETUP_SECRET) {
      return res.status(403).json({ message: "Invalid setup secret" });
    }

    const ownerExists = await User.findOne({ role: "owner" });
    if (ownerExists) {
      return res.status(403).json({ message: "Owner account already exists. Setup is disabled." });
    }

    const owner = await User.create({ name, email, password, role: "owner" });
    sendTokenResponse(owner, 201, res);
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/auth/logout
// @desc    Log user out / clear cookie
router.get("/logout", (req, res) => {
  res.cookie("token", "none", {
    expires: new Date(Date.now() + 10 * 1000), // Expire in 10 seconds
    httpOnly: true,
  });
  res.status(200).json({ status: "success", message: "Logged out successfully" });
});

// @route   GET /api/auth/me
// @desc    Get current logged in user
router.get("/me", async (req, res, next) => {
  try {
    let token;
    if (req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({ message: "Not authorized to access this route" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    res.status(200).json({
      status: "success",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(401).json({ message: "Not authorized to access this route" });
  }
});

// @route   POST /api/auth/forgot-password
// @desc    Generate password reset token
router.post("/forgot-password", async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(200).json({ 
        status: "success", 
        message: "If that email exists, a reset link has been sent." 
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    user.passwordResetToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
      
    user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 mins

    await user.save({ validateBeforeSave: false });

    const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;

    // TEMPORARY DEV SHORTCUT: Print to console
    console.log("\n=============================================");
    console.log("PASSWORD RESET LINK:");
    console.log(resetUrl);
    console.log("=============================================\n");

    res.status(200).json({ 
      status: "success", 
      message: "If that email exists, a reset link has been sent." 
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/auth/reset-password/:token
// @desc    Reset password using token
router.put("/reset-password/:token", async (req, res, next) => {
  try {
    const { password } = req.body;

    const hashedToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired reset token" });
    }

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    await user.save(); 

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
});

export default router;