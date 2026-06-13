import { registry } from "@bootstrap/registry/registry";
import { redisGuardService } from "@services/infra/redis.service";
import { extractTokenFromRequest, verifyAccessToken } from "@utils/jwt";
import { NextFunction, Request, Response } from "express";

export async function authenticateToken(req: Request, res: Response, next: NextFunction) {
  // Check gateway propagation headers first
  const gatewayUserId = req.headers["x-user-id"] as string;
  if (gatewayUserId) {
    req.user = {
      id: gatewayUserId,
      email: req.headers["x-user-email"] as string,
      plan: (req.headers["x-user-plan"] as "free" | "pro") || "free",
      isEmailVerified: req.headers["x-user-is-email-verified"] === "true",
    } as any;
    req.token = extractTokenFromRequest(req);
    return next();
  }

  const token = extractTokenFromRequest(req);

  if (!token) {
    return res.status(401).json({ message: "Authentication required. No token provided." });
  }

  try {
    // Check if token is blacklisted (user has logged out)
    const isBlacklisted = await redisGuardService.isTokenBlacklisted(token);
    if (isBlacklisted) {
      return res.status(401).json({ message: "Token has been revoked. Please log in again." });
    }

    const decoded = verifyAccessToken(token) as { id: string };
    const user = await registry.userCacheService.getUser(decoded.id);

    if (!user) {
      return res.status(403).json({ message: "User no longer exists." });
    }

    req.user = user;
    req.token = token;
    next();
  } catch {
    return res.status(403).json({ message: "Invalid or expired token." });
  }
}
