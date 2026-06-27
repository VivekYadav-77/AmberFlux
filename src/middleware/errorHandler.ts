import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/appError";

export function notFound(req: Request, _res: Response, next: NextFunction) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(error: unknown, req: Request, res: Response, _next: NextFunction) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      error: {
        message: error.message,
        details: error.details,
        request_id: req.id
      }
    });
  }

  req.log.error(error);
  return res.status(500).json({
    error: {
      message: "Internal server error",
      request_id: req.id
    }
  });
}
