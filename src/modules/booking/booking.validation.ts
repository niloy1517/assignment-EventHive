import z from "zod";

export const createBookingSchema = z.object({
  event_id: z.coerce
    .number({ error: "Please select an event id to book" })
    .int("Event ID must be an integer")
    .positive("Event ID must be a positive number"),

  tickets_booked: z
    .number({ error: "Please specify the number of tickets you want to book" })
    .int("Tickets booked must be an integer")
    .min(1, "You must book at least 1 ticket"),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const cancelBookingSchema = z.object({
    id: z.coerce
      .number({ error: "Booking ID must be a number" })
      .int("Booking ID must be an integer")
      .positive("Booking ID must be a positive number")
});


export type CancelBookingInput = z.infer<typeof cancelBookingSchema>;