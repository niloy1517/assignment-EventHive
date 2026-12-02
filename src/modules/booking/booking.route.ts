import express from "express";
import { bookingController } from "./booking.controller";
import { validateRequest } from "../../middleware/validate.middleware";
import { cancelBookingSchema, createBookingSchema } from "./booking.validation";
import { auth } from "../../middleware/auth.middleware";

const bookingRoute = express.Router();

const USER_ROLE = {
  attendee: "attendee",
  organizer: "organizer",
};

bookingRoute.post(
  "/",
  auth(USER_ROLE.organizer, USER_ROLE.attendee),
  validateRequest(createBookingSchema),
  bookingController.createBooking,
);

bookingRoute.get("/", auth(USER_ROLE.organizer, USER_ROLE.attendee), bookingController.getBookings);

bookingRoute.patch("/:id/cancel", auth(USER_ROLE.organizer, USER_ROLE.attendee), validateRequest(cancelBookingSchema, "params"), bookingController.cancelBooking)

export default bookingRoute;
