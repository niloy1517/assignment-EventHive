import express from "express";
import { eventController } from "./event.controller";
import { validateRequest } from "../../middleware/validate.middleware";
import { createEventSchema, getEventsQuerySchema, getSingleEventSchema } from "./event.validation";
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

eventRoute.get("/", validateRequest(getEventsQuerySchema, "query"), eventController.getAllEvents);

eventRoute.get("/:id", validateRequest(getSingleEventSchema, "params"), eventController.getSingleEvent)

export default eventRoute;



