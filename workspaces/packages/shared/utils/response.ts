import { Response } from "express";

/**
 * Standardised response envelope for all API responses.
 *
 * Success: { success: true, data }
 * Error:   { success: false, error: { code, message, details? } }
 */

export const success = (data: any) => ({
  success: true,
  data,
});

export const error = (code: string, message: string, details?: any) => ({
  success: false,
  error: {
    code,
    message,
    ...(details !== undefined && { details }),
  },
});

export const sendSuccess = (res: Response, data: any, statusCode = 200) => {
  return res.status(statusCode).json(success(data));
};
