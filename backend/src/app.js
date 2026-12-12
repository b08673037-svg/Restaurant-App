import express from "express";
app.set("trust proxy", 1);
const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL,
].filter(Boolean);
import cors from "cors";
import cookieParser from "cookie-parser";
import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js"; 
import financeRoutes from "./routes/finance.routes.js";
import inventoryRoutes from "./routes/inventory.routes.js";
import supplierRoutes from "./routes/supplier.routes.js";
import employeeRoutes from "./routes/employee.routes.js";
import crmRoutes from "./routes/crm.routes.js";
import marketingRoutes from "./routes/marketing.routes.js";
import reportRoutes from "./routes/reports.routes.js";
import settingsRoutes from "./routes/settings.routes.js";
import menuRoutes from "./routes/menu.routes.js";
import posRoutes from "./routes/pos.routes.js";
import kitchenRoutes from "./routes/kitchen.routes.js";
import insightsRoutes from "./routes/insights.routes.js";
import waiterRoutes from "./routes/waiter.routes.js";
import managerRoutes from "./routes/manager.routes.js";
import customerRoutes from "./routes/customer.routes.js";
import customerAuthRoutes from "./routes/customerAuth.routes.js";
import recipeRoutes from "./routes/recipe.routes.js";

import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

// Dynamic CORS for local and production
const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl)
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.error(`[CORS] Blocked request from: ${origin}`);
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true, // Crucial: Allows HttpOnly cookies to be sent
  })
);

app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/finance", financeRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/crm", crmRoutes);
app.use("/api/marketing", marketingRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/pos", posRoutes);
app.use("/api/kitchen", kitchenRoutes);
app.use("/api/insights", insightsRoutes);
app.use("/api/waiter", waiterRoutes);
app.use("/api/manager", managerRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/customer/auth", customerAuthRoutes);
app.use("/api/menu", recipeRoutes);

// 404 Handler
app.use(notFound);

// Global Error Handler
app.use(errorHandler);

export default app;