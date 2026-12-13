import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protectOwner = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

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

// You can add protectStaff, protectKitchen, protectWaiter here following the same pattern