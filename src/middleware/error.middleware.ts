import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";

export const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let statusCode = 500;
  let message = "Internal server error";
  let errors: Record<string, string[]> | undefined = undefined;

  if (err instanceof ZodError) {
    statusCode = 400;
    message = "Validation failure";
    errors = {};

    err.issues.forEach((issue) => {
      let fieldName = issue.path.join(",") || "field";

      if (!errors![fieldName]) {
        errors![fieldName] = [];
      }

      errors![fieldName].push(issue.message);
    });
  }


  if(err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  }

  res.status(statusCode).json({
    success: false,
    message: message,
    ...(errors && { errors }),
  });
};
