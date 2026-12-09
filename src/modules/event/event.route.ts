import express from "express";
import { eventController } from "./event.controller";
import { validateRequest } from "../../middleware/validate.middleware";
import {
  createEventSchema,
  eventIdParamSchema,
  getEventsQuerySchema,
  updateEventSchema,
} from "./event.validation";
import { auth } from "../../middleware/auth.middleware";

const eventRoute = express.Router();

const USER_ROLE = {
  attendee: "attendee",
  organizer: "organizer",
};

eventRoute.post(
  "/",
  auth(USER_ROLE.organizer),
  validateRequest(createEventSchema, "body"),
  eventController.createEvent,
);

eventRoute.get(
  "/",
  validateRequest(getEventsQuerySchema, "query"),
  eventController.getAllEvents,
);

eventRoute.get(
  "/:id",
  validateRequest(eventIdParamSchema, "params"),
  eventController.getSingleEvent,
);

eventRoute.patch(
  "/:id",
  auth(USER_ROLE.organizer),
  validateRequest(eventIdParamSchema, "params"),
  validateRequest(updateEventSchema, "body"),
  eventController.updateEvent,
);

eventRoute.delete("/:id", auth(USER_ROLE.organizer), validateRequest(eventIdParamSchema, "params"), eventController.deleteEvent)

export default eventRoute;
 