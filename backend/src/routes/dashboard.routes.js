import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Order from "../models/Order.js";
import Table from "../models/Table.js";
import InventoryItem from "../models/InventoryItem.js";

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

router.get("/overview", protectOwner, async (req, res) => {
  try {
    const { period = "today" } = req.query;

    // 1. Calculate Date Filters
    const now = new Date();
    let startDate = new Date();
    let groupFormat = "%H:00"; // Default: group by hour

    if (period === "today") {
      startDate.setHours(0, 0, 0, 0);
      groupFormat = "%H:00";
    } else if (period === "week") {
      startDate.setDate(now.getDate() - 7);
      groupFormat = "%m-%d";
    } else if (period === "month") {
      startDate.setMonth(now.getMonth() - 1);
      groupFormat = "%m-%d";
    }

    // 2. Fetch Data
    const orders = await Order.find({ 
      createdAt: { $gte: startDate },
      status: { $ne: "Cancelled" } 
    });
    const tables = await Table.find().sort({ tableNumber: 1 });
    const inventory = await InventoryItem.find();

    // 3. Calculate KPIs
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = orders.length;
    const customersServed = new Set(orders.map(o => o.customerName)).size;
    const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // 4. Revenue Chart Aggregation
    const revenueAggregation = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate }, status: { $ne: "Cancelled" } } },
      {
        $group: {
          _id: { $dateToString: { format: groupFormat, date: "$createdAt" } },
          revenue: { $sum: "$total" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const revenueData = revenueAggregation.map(item => ({
      time: item._id,
      revenue: item.revenue
    }));

    // 5. Order Distribution
    const dineInCount = orders.filter(o => o.orderType === "Dine-in").length;
    const takeawayCount = orders.filter(o => o.orderType === "Takeaway").length;
    const deliveryCount = orders.filter(o => o.orderType === "Delivery").length;

    // 6. Recent Orders
    const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5);

    // 7. Popular Dishes
    const popularDishesAgg = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate }, status: { $ne: "Cancelled" } } },
      { $unwind: "$items" },
      { 
        $group: { 
          _id: "$items.productId", 
          name: { $first: "$items.name" }, 
          qty: { $sum: "$items.quantity" }, 
          revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } } 
        } 
      },
      { $sort: { qty: -1 } },
      { $limit: 4 },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "productData"
        }
      },
      { $unwind: { path: "$productData", preserveNullAndEmptyArrays: true } }
    ]);

    // 8. Table Stats
    const tableStats = {
      total: tables.length,
      occupied: tables.filter(t => t.status === "Occupied").length,
      reserved: tables.filter(t => t.status === "Reserved").length,
      available: tables.filter(t => t.status === "Available").length,
    };

    const formattedTables = tables.map(t => ({
      id: t.tableNumber,
      status: t.status,
      guests: 0,
      time: "-"
    }));

    // 9. Inventory Alerts (Real Data)
    const inventoryAlerts = inventory
      .filter(item => item.currentStock <= item.minStockLevel)
      .map(item => ({
        id: item._id,
        item: item.name,
        current: `${item.currentStock} ${item.unit}`,
        min: `${item.minStockLevel} ${item.unit}`,
        type: item.currentStock === 0 ? "Out of Stock" : "Low Stock",
        severity: item.currentStock === 0 ? "critical" : "warning"
      }));

    // 10. Recent Activity (Notifications)
    const notifications = [];
    // Add recent orders to notifications
    recentOrders.slice(0, 3).forEach(order => {
      notifications.push({
        id: order._id,
        type: "order",
        text: `New order #${order.orderNumber} placed (Rs. ${order.total})`,
        time: new Date(order.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
      });
    });
    // Add inventory alerts to notifications
    inventoryAlerts.slice(0, 2).forEach(alert => {
      notifications.push({
        id: alert.id,
        type: "inventory",
        text: `${alert.item} is running low (${alert.current} left)`,
        time: "Just now"
      });
    });

    res.status(200).json({
      status: "success",
      data: {
        kpis: {
          revenue: { value: totalRevenue, change: "+0%" },
          orders: { value: totalOrders, change: "+0%" },
          customers: { value: customersServed, change: "+0%" },
          aov: { value: aov, change: "+0%" },
        },
        revenueData,
        orderDistribution: [
          { name: "Dine-in", value: dineInCount, color: "#596B45" },
          { name: "Takeaway", value: takeawayCount, color: "#D6C6A5" },
          { name: "Delivery", value: deliveryCount, color: "#9A9B91" },
        ],
        popularDishes: popularDishesAgg.map(d => ({
          id: d._id,
          name: d.name,
          category: "Menu Item", 
          qty: d.qty,
          revenue: d.revenue,
          image: d.productData?.image || ""
        })),
        recentOrders: recentOrders.map(o => ({
          id: o.orderNumber,
          customer: o.customerName,
          type: o.orderType,
          time: new Date(o.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
          amount: o.total,
          payment: o.paymentStatus,
          status: o.status
        })),
        tableStats,
        tables: formattedTables,
        inventoryAlerts,
        notifications
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;