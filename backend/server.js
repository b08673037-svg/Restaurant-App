import "dotenv/config";
import http from "http";
import { Server } from "socket.io";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();

  const server = http.createServer(app);
  
  // Dynamic CORS for Socket.IO
  const io = new Server(server, {
    cors: {
      origin: [
        "http://localhost:5173",
        process.env.CLIENT_URL
      ].filter(Boolean),
      credentials: true,
    },
  });

  // Attach io to app so routes can use it
  app.set("io", io);

  io.on("connection", (socket) => {
    console.log(`[socket] connected: ${socket.id}`);
    
    // Join rooms based on user role
    socket.on("join_room", (room) => {
      socket.join(room);
      console.log(`[socket] ${socket.id} joined room: ${room}`);
    });

    socket.on("disconnect", () => {
      console.log(`[socket] disconnected: ${socket.id}`);
    });
  });

  server.listen(PORT, () => {
    console.log(`[server] OLLENZO backend on :${PORT}`);
  });
};

start();