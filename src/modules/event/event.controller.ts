import type { NextFunction, Request, Response } from "express";
import { eventService } from "./event.service";
import { sendResponse } from "../../utils/sendResponse";
import { AppError } from "../../utils/AppError";

const createEvent = async (req: Request,res: Response, next: NextFunction): Promise<void> => {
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







const getAllEvents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { search } = res.locals.query;
    const events = await eventService.getAllEvents(search);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

const getSingleEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const eventId = Number(req.params.id)
    const event = await eventService.getEventById(eventId);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
   try {
    const eventId = Number(req.params.id);
    const organizerId = req.user?.id;

    const event = await eventService.updateEvent(eventId, organizerId, req.body);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const eventId = Number(req.params.id);
    const organizerId = req.user?.id;

    const result = await eventService.deleteEvent(eventId, organizerId);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error)
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
