import { connectDB } from "shared/config/db";
import { REDIS_URL } from "shared/config/env";
import User from "shared/models/user.model";
import { extractTokenFromRequest, verifyAccessToken } from "shared/utils/jwt";
import { logger } from "shared/utils/logger";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import httpProxy from "http-proxy";
import { Redis } from "ioredis";

const PORT = process.env.PORT || 5000;
const app = express();

// Set up Redis
const redis = new Redis(REDIS_URL);
redis.on("connect", () => logger.info("Gateway connected to Redis"));
redis.on("error", (err) => logger.error("Gateway Redis error", err));

// Set up Mongoose connection
connectDB().catch((err) => {
  logger.error("Gateway failed to connect to MongoDB", err);
  process.exit(1);
});

// Basic Middlewares
app.use(
  cors({
    origin: (process.env.ALLOWED_ORIGINS || "http://localhost:5173,http://localhost:4173").split(","),
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "X-Cursor", "X-Limit"],
  })
);
app.use(cookieParser());

// Gateway-level JWT Authentication Middleware
app.use(async (req, res, next) => {
  try {
    const token = extractTokenFromRequest(req);
    if (token) {
      // Check Redis blacklist
      const isBlacklisted = await redis.exists(`blacklist:${token}`);
      if (isBlacklisted === 1) {
        // Token is blacklisted
        logger.warn("Gateway: Token is blacklisted");
        return next();
      }

      // Verify token
      const decoded = verifyAccessToken(token) as { id: string };
      if (decoded && decoded.id) {
        // Fetch user from DB
        const user = await User.findById(decoded.id);
        if (user) {
          // Inject user headers
          req.headers["x-user-id"] = user.id;
          req.headers["x-user-email"] = user.email;
          req.headers["x-user-plan"] = user.plan;
          req.headers["x-user-is-email-verified"] = user.isEmailVerified ? "true" : "false";
          logger.debug(`Gateway: Authenticated user ${user.email}`);
        }
      }
    }
  } catch (err) {
    logger.warn("Gateway: Auth verification failed", err);
  }
  next();
});

// API Proxy Routes
app.use(
  createProxyMiddleware({
    target: "http://localhost:5001",
    changeOrigin: true,
    pathFilter: "/api/auth",
  })
);

app.use(
  createProxyMiddleware({
    target: "http://localhost:5002",
    changeOrigin: true,
    pathFilter: ["/api/user", "/api/public"],
  })
);

const chatProxy = createProxyMiddleware({
  target: "http://localhost:5003",
  changeOrigin: true,
  pathFilter: ["/api/chat", "/socket.io"],
  ws: false,
  on: {
    error: (err, req, res) => {
      logger.error("Gateway: Proxy error in chatProxy", err);
    },
    open: (proxySocket) => {
      logger.debug("Gateway: WebSocket connection proxy channel opened");
    },
    close: (res, socket, head) => {
      logger.debug("Gateway: WebSocket connection proxy channel closed");
    }
  }
});

app.use(chatProxy);

app.use(
  createProxyMiddleware({
    target: "http://localhost:5004",
    changeOrigin: true,
    pathFilter: "/api/notifications",
  })
);

const wsProxy = httpProxy.createProxyServer({
  target: "http://127.0.0.1:5003",
  changeOrigin: true,
});

wsProxy.on("proxyReqWs", (proxyReq, req, socket, options, head) => {
  logger.debug("Gateway: wsProxy proxyReqWs event fired");
});

wsProxy.on("open", (proxySocket) => {
  logger.debug("Gateway: wsProxy open event fired");
});

wsProxy.on("close", (socket) => {
  logger.debug("Gateway: wsProxy close event fired");
});

wsProxy.on("error", (err, req, socket) => {
  logger.error("Gateway: WebSocket proxy error:", err);
});

const server = app.listen(PORT, () => {
  logger.info(`API Gateway running on port ${PORT}`);
});

server.on("upgrade", (req, socket, head) => {
  logger.debug(`Gateway: server upgrade event received for URL: ${req.url}`);
  if (req.url && req.url.startsWith("/socket.io")) {
    logger.debug("Gateway: Proxying socket.io upgrade request to Chat Service");
    wsProxy.ws(req, socket, head);
  } else {
    logger.warn(`Gateway: Upgrade request ignored for URL: ${req.url}`);
  }
});
