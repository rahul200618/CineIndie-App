import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { Server as SocketIOServer } from "socket.io";
import http from "http";
import paymentRoutes from "./src/backend/routes/paymentRoutes.ts";
import emailRoutes from "./src/backend/routes/emailRoutes.ts";

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new SocketIOServer(server, {
    cors: { origin: "*" }
  });
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // API Routes (Remaining non-MongoDB routes)
  app.use("/api/payments", paymentRoutes);
  app.use("/api/emails", emailRoutes);
  
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "CineIndie API is live" });
  });

  // Socket.IO Logic for Synchronized Watch Parties
  io.on('connection', (socket) => {
    socket.on('join_room', (roomId: string) => {
       socket.join(roomId);
    });

    socket.on('leave_room', (roomId: string) => {
       socket.leave(roomId);
    });

    socket.on('video_action', (data: { roomId: string, action: string, time: number, senderId: string }) => {
       // Broadcast play/pause/seek to others in the room
       socket.to(data.roomId).emit('video_action', data);
    });
  });

  // Vite integration for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`CineIndie Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
