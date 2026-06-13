import { connectDB } from "@config/db";
import { startJobs } from "@jobs/jobs";
import notificationRoutes from "@routes/notification.routes";
import { logger } from "@utils/logger";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { NextFunction, Request, Response } from "express";

const PORT = process.env.PORT || 5004;
const app = express();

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

  app.use("/api/notifications", notificationRoutes);

  // Global error handler
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    logger.error(err.message || "Unhandled error in Notification Service", { stack: err.stack });
    res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal Server Error",
    });
  });

  // Start Agenda background jobs
  await startJobs();

  app.listen(PORT, () => {
    logger.info(`Notification Service running on port ${PORT}`);
  });
}

start().catch((err) => {
  logger.error("Notification Service bootstrap failed", err);
  process.exit(1);
});
