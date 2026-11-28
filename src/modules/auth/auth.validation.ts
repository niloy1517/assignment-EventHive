import z, { date } from "zod";

const nameRule = z
  .string({ error: "Name is required" })
  .trim()
  .min(3, "Name must be at least 3 characters long")
  .max(50, "Name cannot exceed 50 characters");

const emailRule = z
  .string({ error: "Email is required" })
  .trim()
  .email("Please provide a valid email address")
  .toLowerCase();

const passwordRule = z
  .string({ error: "Password is required" })
  .min(8, "Password must be at least 8 characters long")
  .regex(/[A-Z]/, "Must contain at least one uppercase letter")
  .regex(/[0-9]/, "Must contain at least one number")
  .regex(/[^a-zA-Z0-9]/, "Must contain at least one special character");

const roleRule = z
  .enum(["attendee", "organizer"], {
    message: "Role must be either attendee or organizer",
  })
  .optional()
  .default("attendee");

export const signupSchema = z.object({
  name: nameRule,
  email: emailRule,
  password: passwordRule,
  role: roleRule,
});

export type SignupInput = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  email: emailRule,
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;
