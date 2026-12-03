import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";
import jwt from "jsonwebtoken";

export const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let statusCode = 500;
  let message = "Internal server error";
  let errors: Record<string, string[]> | undefined = undefined;

  if (err instanceof SyntaxError && "body" in err) {
    statusCode = 404;
    message = "Invalid JSON format in request body";
  }

  if (err instanceof ZodError) {
    statusCode = 400;
    message = "Validation Error";
    errors = {};

    err.issues.forEach((issue) => {
      let fieldName = issue.path.join(",") || "field";

      if (!errors![fieldName]) {
        errors![fieldName] = [];
      }

      errors![fieldName].push(issue.message);
    });
  } else if (err instanceof jwt.JsonWebTokenError) {
    statusCode = 401;
    message = "Unauthorized access";
  }

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  }

  res.status(statusCode).json({
    success: false,
    message: message,
    ...(errors && { errors }),
  });
};
