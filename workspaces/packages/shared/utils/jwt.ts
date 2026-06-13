import { JWT_SECRET_KEY, JWT_EXPIRATION, JWT_REFRESH_SECRET_KEY, JWT_REFRESH_EXPIRATION } from "../config/env.js";
import { Request } from "express";
import jwt from "jsonwebtoken";

export const generateAccessToken = (payload: object) =>
  jwt.sign(payload, JWT_SECRET_KEY, { expiresIn: JWT_EXPIRATION as any });
export const generateRefreshToken = (payload: object) =>
  jwt.sign(payload, JWT_REFRESH_SECRET_KEY, { expiresIn: JWT_REFRESH_EXPIRATION as any });

export function generateTokens(payload: object) {
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  return { accessToken, refreshToken };
}

export const verifyAccessToken = (token: string) => jwt.verify(token, JWT_SECRET_KEY);
export const verifyRefreshToken = (token: string) => jwt.verify(token, JWT_REFRESH_SECRET_KEY);

export function extractTokenFromRequest(req: Request): string | undefined {
  const authHeader = req.headers["authorization"];
  let token = authHeader && authHeader.split(" ")[1];

  if (!token && (req as any).cookies) {
    token = (req as any).cookies.access_token;
  }

  return token;
}
