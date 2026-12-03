import z from "zod";

export const createEventSchema = z.object({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(3, "Title must be at least 3 characters long")
    .max(200, "Title cannot exceed 200 characters"),

  description: z
    .string({ error: "Description is required" })
    .trim()
    .min(10, "Description must be at least 10 characters long"),

  category: z
    .string({ error: "Category is required" })
    .trim()
    .min(2, "Category must be at least 2 characters long")
    .max(50, "Category cannot exceed 50 characters"),

  date: z.iso.datetime({
    error:
      "Valid ISO date and time is required (e.g., 2026-12-10T10:00:00.000Z)",
  }),

  location: z
    .string({ error: "Location is required" })
    .trim()
    .min(3, "Location must be at least 3 characters long")
    .max(255, "Location cannot exceed 255 characters"),

  total_seats: z
    .int({ error: "Total seats must be a valid integer" })
    .min(1, "Total seats must be at least 1"),

  price: z
    .number({ error: "Price is required" })
    .min(0, "Price cannot be negative")
});

export const updateEventSchema = createEventSchema.partial().refine((data) => Object.values(data).some(dt => dt !== undefined), {
  error: "At least one field required"
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export const getEventsQuerySchema = z.object({
  search: z
    .string()
    .toLowerCase()
    .trim()
    .max(150, { message: "Search query cannot exceed 150 characters" })
    .optional()
});

export type GetEventsQueryInput = z.infer<typeof getEventsQuerySchema>;

export const eventIdParamSchema = z.object({
  id: z.coerce
    .number({ error: "Invalid id" })
    .int("Invalid id")
    .positive("Invalid id")
    .max(2147483647, "Invalid id")
});

export type EventIdParamInput = z.infer<typeof eventIdParamSchema>;
