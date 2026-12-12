import { Router } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Employee from "../models/Employee.js";

const router = Router();

const protectOwner = async (req, res, next) => {
  try {
    let token = req.cookies.token;
    if (!token) return res.status(401).json({ message: "Not authorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || !["owner", "manager"].includes(user.role)) {
      return res.status(403).json({ message: "Access denied." });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Not authorized" });
  }
};

// ==================== EMPLOYEE CRUD ====================

router.get("/", protectOwner, async (req, res) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    const activeCount = employees.filter(e => e.status === "Active").length;
    const totalSalary = employees.reduce((sum, e) => sum + (e.status === "Active" ? e.baseSalary : 0), 0);

    res.status(200).json({
      status: "success",
      data: { employees, stats: { totalEmployees: employees.length, activeEmployees: activeCount, totalSalary } },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/:id", protectOwner, async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.status(200).json({ status: "success", data: employee });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/", protectOwner, async (req, res) => {
  try {
    const newEmployee = await Employee.create(req.body);
    res.status(201).json({ status: "success", data: newEmployee });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/:id/attendance", protectOwner, async (req, res) => {
  try {
    const { date, status, checkIn, checkOut, notes } = req.body;
    const employee = await Employee.findById(req.params.id);
    
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    const dateObj = new Date(date);
    dateObj.setHours(0, 0, 0, 0);
    
    const existingIndex = employee.attendance.findIndex(a => {
      const aDate = new Date(a.date);
      aDate.setHours(0, 0, 0, 0);
      return aDate.getTime() === dateObj.getTime();
    });

    if (existingIndex > -1) {
      employee.attendance[existingIndex] = { date: dateObj, status, checkIn, checkOut, notes };
    } else {
      employee.attendance.push({ date: dateObj, status, checkIn, checkOut, notes });
    }

    await employee.save();
    res.status(200).json({ status: "success", data: employee });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/:id", protectOwner, async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ status: "success", data: employee });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== USER MANAGEMENT (LOGIN ACCOUNTS) ====================

// @route   GET /api/employees/users
// @desc    Get all staff login accounts
router.get("/users", protectOwner, async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json({ status: "success", data: users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/employees/create-login
// @desc    Create a login account for an employee
router.post("/create-login", protectOwner, async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already registered." });
    }

    const newUser = await User.create({
      name,
      email,
      password, // Model will hash it
      role,
    });

    res.status(201).json({
      status: "success",
      data: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;