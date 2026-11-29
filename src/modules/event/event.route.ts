import express from "express";
import { eventController } from "./event.controller";
import { validateRequest } from "../../middleware/validate.middleware";
import { createEventSchema } from "./event.validation";
import { auth } from "../../middleware/auth.middleware";

const eventRoute = express.Router();

const USER_ROLE = {
  attendee: "attendee",
  organizer: "organizer",
};

eventRoute.post(
  "/",
  auth(USER_ROLE.organizer),
  validateRequest(createEventSchema),
  eventController.createEvent,
);

export default eventRoute;



