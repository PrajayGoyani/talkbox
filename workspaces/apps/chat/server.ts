import { connectDB } from "@config/db";
import { initSocketIO } from "@bootstrap/server/socket";
import { registry } from "@bootstrap/registry/registry";
import chatRoutes from "@routes/chat.routes";
import { logger } from "@utils/logger";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import http from "http";

const PORT = process.env.PORT || 5003;
const app = express();
const server = http.createServer(app);

async function start() {
  await connectDB();

  app.use(
    cors({
      origin: (process.env.ALLOWED_ORIGINS || "http://localhost:5173,http://localhost:4173").split(","),
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(cookieParser());

  // Extend response prototype
  (app.response as any).success = function (data: any, statusCode = 200) {
    return this.status(statusCode).json({
      success: true,
      data,
    });
  };

  app.use("/api/chat", chatRoutes);

  // Global error handler
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    logger.error(err.message || "Unhandled error in Chat Service", { stack: err.stack });
    res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal Server Error",
    });
  });

  // Configure WebSockets
  const io = initSocketIO(server);
  registry.socketController.configure(io);

  server.listen(PORT, () => {
    logger.info(`Chat Service running on port ${PORT}`);
  });
}

start().catch((err) => {
  logger.error("Chat Service bootstrap failed", err);
  process.exit(1);
});
