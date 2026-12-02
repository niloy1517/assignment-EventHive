import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { config } from "../config/env";
import { AppError } from "../utils/AppError";

export const auth = (...roles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      
      if (!authHeader) {
        throw new AppError({ 
          statusCode: 401,
          message: "Unauthorized access.",
        });
      }

      const token = authHeader.startsWith("Bearer ")
          ? authHeader.split(" ")[1]
          : authHeader?.trim();

      if (!token) {
        throw new AppError({
          statusCode: 401,
          message: "Unauthorized access.",
        });
      }
 
      const decoded = jwt.verify(token, config.jwt_secret) as JwtPayload;

      if(!decoded || !decoded.id || !decoded.role) {
        throw new AppError({
          statusCode: 401,
          message: "Unauthorized access.",
        });
      }
      
      if(roles.length > 0 && !roles.includes(decoded.role)) {
        throw new AppError({
          statusCode: 403,
          message: "Forbidden: You do not have permission",
        });
      }
      
      req.user = {
        id: decoded.id,
        role: decoded.role
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
