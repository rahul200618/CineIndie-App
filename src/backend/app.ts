import express from "express";
import paymentRoutes from "./routes/paymentRoutes.js";
import emailRoutes from "./routes/emailRoutes.js";

export function createApiApp() {
  const app = express();

  app.use(express.json());

  app.use("/api/payments", paymentRoutes);
  app.use("/api/emails", emailRoutes);

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", message: "CineIndie API is live" });
  });

  return app;
}

export default createApiApp();
