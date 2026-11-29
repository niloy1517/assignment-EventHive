import type { NextFunction, Request, Response } from "express";
import { eventService } from "./event.service";
import { sendResponse } from "../../utils/sendResponse";
import { AppError } from "../../utils/AppError";

const createEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      throw new AppError({ statusCode: 401, message: "Unauthorized access" });
    }

    const newEvent = await eventService.createEvent(userId, req.body);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: newEvent,
    });
  } catch (error) {
    next(error);
  }
};



export const eventController = {
  createEvent
};
