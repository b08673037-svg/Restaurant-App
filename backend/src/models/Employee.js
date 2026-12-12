import mongoose from "mongoose";

// Sub-schema for daily attendance
const attendanceSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  status: { type: String, enum: ["Present", "Absent", "Late", "Half Day", "Leave"], default: "Present" },
  checkIn: { type: String },
  checkOut: { type: String },
  notes: { type: String },
});

const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    department: { 
      type: String, 
      enum: ["Management", "Kitchen", "Service", "Cashier", "Inventory", "Cleaning", "Other"], 
      default: "Other" 
    },
    jobTitle: { type: String, required: true, trim: true },
    employmentType: { type: String, enum: ["Full-time", "Part-time", "Contract"], default: "Full-time" },
    joiningDate: { type: Date, required: true, default: Date.now },
    baseSalary: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["Active", "On Leave", "Suspended", "Resigned"], default: "Active" },
    
    // NEW FIELDS
    attendance: [attendanceSchema],
    totalOrdersHandled: { type: Number, default: 0 },
    totalSalesGenerated: { type: Number, default: 0 },
    
  },
  { timestamps: true }
);

const Employee = mongoose.model("Employee", employeeSchema);
export default Employee;