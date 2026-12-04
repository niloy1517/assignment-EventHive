import type { NextFunction, Request, Response } from "express";
import { bookingService } from "./booking.service";
import { sendResponse } from "../../utils/sendResponse";
import { AppError } from "../../utils/AppError";

const createBooking = async (req: Request,res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      throw new AppError({ statusCode: 401, message: "Unauthorized access" });
    }

    const result = await bookingService.createBookingIntoDB(req.body, userId);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      throw new AppError({ statusCode: 401, message: "Unauthorized access" });
    }

    const result = await bookingService.getBookingsIntoDB(userId);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const bookingId = Number(req.params?.id);

    if (!userId) {
      throw new AppError({ statusCode: 401, message: "Unauthorized access" });
    }

    const result = await bookingService.cancelBookingIntoDB(userId, bookingId);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  createBooking,
  getBookings,
  cancelBooking,
};
