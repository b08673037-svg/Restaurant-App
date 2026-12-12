import { Router } from "express";
import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";

const router = Router();

// Helper to get customer from cookie
const getCustomerFromToken = async (req) => {
  const token = req.cookies.customerToken;
  if (!token) throw new Error("Not authorized");
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const customer = await Customer.findById(decoded.id);
  if (!customer) throw new Error("Customer not found");
  return customer;
};

const sendCustomerToken = (customer, statusCode, res) => {
  const token = jwt.sign({ id: customer._id, role: "customer" }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });

  const cookieOptions = {
  expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
};

  res.status(statusCode).cookie("customerToken", token, cookieOptions).json({
    status: "success",
    data: {
      _id: customer._id,
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
    },
  });
};

// @route POST /api/customer/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, phone, email, password } = req.body;
    const existing = await Customer.findOne({ phone });
    if (existing) return res.status(400).json({ message: "Phone number already registered." });

    const customer = await Customer.create({ name, phone, email, password });
    sendCustomerToken(customer, 201, res);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route POST /api/customer/auth/login
router.post("/login", async (req, res) => {
  try {
    const { phone, password } = req.body;
    const customer = await Customer.findOne({ phone }).select("+password");
    
    if (!customer || !(await customer.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid phone number or password" });
    }

    sendCustomerToken(customer, 200, res);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route GET /api/customer/auth/me
router.get("/me", async (req, res) => {
  try {
    const customer = await getCustomerFromToken(req);
    res.status(200).json({ status: "success", data: customer });
  } catch (error) {
    res.status(401).json({ message: "Not authorized" });
  }
});

// @route POST /api/customer/auth/logout
router.post("/logout", (req, res) => {
  res.cookie("customerToken", "none", { expires: new Date(Date.now() + 10 * 1000), httpOnly: true });
  res.status(200).json({ status: "success", message: "Logged out" });
});

// @route POST /api/customer/auth/addresses
router.post("/addresses", async (req, res) => {
  try {
    const customer = await getCustomerFromToken(req);
    customer.addresses.push(req.body);
    await customer.save();
    res.status(200).json({ status: "success", data: customer.addresses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route DELETE /api/customer/auth/addresses/:addressId
router.delete("/addresses/:addressId", async (req, res) => {
  try {
    const customer = await getCustomerFromToken(req);
    customer.addresses = customer.addresses.filter(
      (addr) => addr._id.toString() !== req.params.addressId
    );
    await customer.save();
    res.status(200).json({ status: "success", data: customer.addresses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;