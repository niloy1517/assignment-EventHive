import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import type { Event, EventWithOrganizer } from "./event.interface";
import type { CreateEventInput } from "./event.validation";

const createEvent = async (organizerId: number, payload: CreateEventInput): Promise<Event> => {
    const { title, description, category, date, location, total_seats, price } = payload;
    const result = await pool.query(
      `
        INSERT INTO events (
          title,
          description,
          category,
          date,
          location,
          total_seats,
          available_seats,
          price,
          organizer_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *
      `,
      [title, description, category, date, location, total_seats, total_seats, price, organizerId]
    );

    return result.rows[0]
  
};

const getAllEvents = async (search?: string): Promise<Event[]> => {
  if(search) {
    const query = `SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC`;
    const value = [`%${search}%`]

    const result = await pool.query(query, value);
    return result.rows;
  }

  const result = await pool.query(`SELECT * FROM events ORDER BY created_at DESC`);

  return result.rows
};

const getEventById = async (eventId: number): Promise<EventWithOrganizer> => {
  const result = await pool.query(`
      SELECT events.*, users.id AS org_id, users.name AS org_name, users.email AS org_email FROM events INNER JOIN users ON events.organizer_id = users.id WHERE events.id = $1
    `, [eventId])

  if(result.rowCount === 0) {
    throw new AppError({statusCode: 404, message: "Event not found"})
  }

  const {org_id, org_name, org_email, created_at, updated_at, ...eventData} = result.rows[0];

  return {
    ...eventData,
    organizer: {
      id: org_id,
      name: org_name,
      email: org_email
    },
    created_at,
    updated_at
  }
};

const updateEvent = async (
  eventId: number,
  organizerId: number
) => {
  
};

const deleteEvent = async (eventId: number, organizerId: number) => {};

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
