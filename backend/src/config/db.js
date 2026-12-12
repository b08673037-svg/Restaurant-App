import mongoose from "mongoose";
import dns from "node:dns"; // Import dns module

// Force the use of Google DNS to resolve SRV records
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const connectDB = async () => {
  try {
    // Check if MONGO_URI is undefined
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env file");
    }
    
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`[mongo] connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`[mongo] connection failed: ${err.message}`);
    process.exit(1);
  }
};

export default connectDB;