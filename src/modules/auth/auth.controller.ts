import type { NextFunction, Request, Response } from "express";
import { authService } from "./auth.service";
import { sendResponse } from "../../utils/sendResponse";
import type { LoginResponse, User } from "./auth.interface";
import { config } from "../../config/env";

const signup = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const newUser: User = await authService.createUser(req.body);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
};
 
const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result: LoginResponse = await authService.loginUser(req.body);

    const { token } = result;

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: config.node_env === "production" ? "none" : "lax",
      secure: config.node_env === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/", 
    });

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const authController = {
  signup,
  login,
};
