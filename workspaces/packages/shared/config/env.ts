export const NODE_ENV = process.env.NODE_ENV || "development";
export const PORT = Number(process.env.PORT) || 5000;
export const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

export const JWT_SECRET_KEY = process.env.JWT_SECRET_KEY || "default_jwt_secret_key_123456";
export const JWT_EXPIRATION = process.env.JWT_EXPIRATION || "15m";
export const JWT_REFRESH_SECRET_KEY = process.env.JWT_REFRESH_SECRET_KEY || "default_jwt_refresh_secret_key_123456";
export const JWT_REFRESH_EXPIRATION = process.env.JWT_REFRESH_EXPIRATION || "7d";

export const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/talkbox";
export const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

export const DB_RETRY_ATTEMPTS = Number(process.env.DB_RETRY_ATTEMPTS) || 5;
export const DB_RETRY_DELAY_MS = Number(process.env.DB_RETRY_DELAY_MS) || 1000;
