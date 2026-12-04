import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import type { Event, EventWithOrganizer } from "./event.interface";
import type { CreateEventInput, UpdateEventInput } from "./event.validation";

const createEvent = async (
  organizerId: number,
  payload: CreateEventInput,
): Promise<Event> => {
  const { title, description, category, date, location, total_seats, price } =
    payload;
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
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizerId,
    ],
  );

  return result.rows[0];
};

const getAllEvents = async (search?: string): Promise<Event[]> => {
  if (search) {
    const query = `SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC`;
    const value = [`%${search}%`];

    const result = await pool.query(query, value);
    return result.rows;
  }

  const result = await pool.query(
    `SELECT * FROM events ORDER BY created_at DESC`,
  );

  return result.rows;
};

const getEventById = async (eventId: number): Promise<EventWithOrganizer> => {
  const result = await pool.query(
    `
      SELECT events.*, users.id AS org_id, users.name AS org_name, users.email AS org_email FROM events INNER JOIN users ON events.organizer_id = users.id WHERE events.id = $1
    `,
    [eventId],
  );

  if (result.rowCount === 0) {
    throw new AppError({ statusCode: 404, message: "Event not found" });
  }

  const { org_id, org_name, org_email, created_at, updated_at, ...eventData } =
    result.rows[0];

  return {
    ...eventData,
    organizer: {
      id: org_id,
      name: org_name,
      email: org_email,
    },
    created_at,
    updated_at,
  };
};

const updateEvent = async (
  eventId: number,
  organizerId: number,
  payload: UpdateEventInput,
): Promise<Event> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `SELECT organizer_id, total_seats, available_seats FROM events WHERE id = $1 FOR UPDATE`,
      [eventId],
    );

    if (result.rowCount === 0) {
      throw new AppError({
        statusCode: 404,
        message: "Event not found",
      });
    }

    if (result.rows[0].organizer_id !== organizerId) {
      throw new AppError({
        statusCode: 403,
        message: "You are not authorized to update this event",
      });
    }

    const updates: UpdateEventInput & { available_seats?: number } = {
      ...payload,
    };

    if (updates.total_seats !== undefined) {
      const soldResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold FROM bookings WHERE event_id = $1 AND status = $2`,
        [eventId, "confirmed"],
      );

      const sold = Number(soldResult.rows[0].sold);

      const newAvailableSeats = updates.total_seats - sold;

      if (newAvailableSeats < 0) {
        throw new AppError({
          statusCode: 400,
          message: "The new total is lower than the tickets already sold",
        });
      }

      updates.available_seats = newAvailableSeats;
    }

    const setClause = Object.keys(updates)
      .map((key, index) => `${key} = $${index + 1}`)
      .join(", ");

    const values = Object.values(updates);

    const updateResult = await client.query(
      `UPDATE events SET ${setClause}, updated_at = NOW() WHERE id = $${values.length + 1} RETURNING *`,
      [...values, eventId],
    );

    await client.query("COMMIT");

    return updateResult.rows[0];
  } catch (error) {
     await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release()
  }
};

const deleteEvent = async (eventId: number, organizerId: number): Promise<null> => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const result = await client.query(`SELECT organizer_id FROM events WHERE id = $1 FOR UPDATE`, [eventId]);

  if(result.rowCount === 0) {
    throw new AppError({
      statusCode: 404,
      message: "Event not found"
    })
  }

  const {organizer_id} = result.rows[0];

  if(organizerId !== organizer_id) {
    throw new AppError({
      statusCode: 403,
      message: "Not the owner"
    })
  }

  const confirmed_bookings = await client.query(`SELECT 1 FROM bookings WHERE event_id = $1 AND status = $2`, [eventId, 'confirmed']);

  if(confirmed_bookings.rowCount !== 0) {
    throw new AppError({
      statusCode: 400,
      message: "Event has confirmed bookings"
    })
  }

  await client.query(`DELETE FROM events WHERE id = $1`, [eventId]);

  await client.query('COMMIT');
  
  return null;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
