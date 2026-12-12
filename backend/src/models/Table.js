import mongoose from "mongoose";

const tableSchema = new mongoose.Schema(
  {
    tableNumber: {
      type: String,
      required: [true, "Table number is required"],
      unique: true,
      trim: true,
    },
    capacity: {
      type: Number,
      required: true,
      min: [1, "Capacity must be at least 1"],
    },
    floor: {
      type: String,
      default: "Main Hall",
      trim: true,
    },
    status: {
      type: String,
      enum: ["Available", "Occupied", "Reserved", "Cleaning"],
      default: "Available",
    },
  },
  { timestamps: true }
);

const Table = mongoose.model("Table", tableSchema);
export default Table;