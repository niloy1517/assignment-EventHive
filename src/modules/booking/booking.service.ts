import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import type { Booking, BookingWithEvent, CancelBookingResponse } from "./booking.interface";
import type { CreateBookingInput } from "./booking.validation";

const createBookingIntoDB = async (
  paylaod: CreateBookingInput,
  userId: number,
): Promise<Booking> => {
  const { event_id, tickets_booked } = paylaod;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `SElECT id, organizer_id, date, available_seats, price FROM events WHERE id = $1 FOR UPDATE`,
      [event_id],
    );

    if (result.rowCount === 0) {
      throw new AppError({
        statusCode: 404,
        message: "Event not found",
      });
    }

    const { organizer_id, date, available_seats, price } = result.rows[0];

    if (organizer_id === userId) {
      throw new AppError({
        statusCode: 403,
        message: "Organizers cannot book their own events",
      });
    }

    if (new Date() > new Date(date)) {
      throw new AppError({
        statusCode: 400,
        message: "Event has already passed",
      });
    }

    if (available_seats === 0) {
      throw new AppError({
        statusCode: 400,
        message: "Sold out",
      });
    }

    if (available_seats < tickets_booked) {
      throw new AppError({
        statusCode: 400,
        message: "Insufficient seats",
      });
    }

    const totalPrice = (Number(price) * tickets_booked).toFixed(2);

    await client.query(`UPDATE events SET available_seats = $1 WHERE id = $2`, [
      available_seats - tickets_booked,
      event_id,
    ]);

    const bookingResult = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status) VALUES ($1 , $2, $3, $4, $5) RETURNING *`,
      [event_id, userId, tickets_booked, totalPrice, "confirmed"],
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getBookingsIntoDB = async (
  userId: number,
): Promise<BookingWithEvent[]> => {
  const result = await pool.query<BookingWithEvent>(
    `
    SELECT
     b.id,
     json_build_object(
      'id', e.id,
      'title', e.title,
      'date', e.date,
      'location', e.location
     ) as event,
      b.tickets_booked, b.total_price, b.status, b.created_at
       FROM bookings b INNER JOIN events e ON b.event_id = e.id WHERE attendee_id = $1
       ORDER BY b.created_at DESC
`,
    [userId],
  );

  return result.rows;
};


const cancelBookingIntoDB = async (userId: number, bookingId: number): Promise<CancelBookingResponse> => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const result = await client.query(
      `SELECT attendee_id, status, event_id, tickets_booked FROM bookings WHERE id = $1 FOR UPDATE`,
      [bookingId],
    );

    if (result.rowCount === 0) {
      throw new AppError({
        statusCode: 404,
        message: "Booking not found",
      });
    }

    const { attendee_id, status, event_id, tickets_booked } = result.rows[0];

    if (attendee_id !== userId) {
      throw new AppError({
        statusCode: 403,
        message: "You are not authorized to cancel this booking",
      });
    }

    if (status === "cancelled") {
      throw new AppError({
        statusCode: 409,
        message: "Booking is already cancelled",
      });
    }

    const event = await client.query(
      `SELECT date, available_seats FROM events WHERE id = $1`,
      [event_id],
    );

    if (event.rowCount === 0) {
      throw new AppError({
        statusCode: 404,
        message: "Event not found",
      });
    }

    const { date } = event.rows[0];

    if (new Date() > new Date(date)) {
      throw new AppError({
        statusCode: 400,
        message: "Booking cannot be cancelled after the event has started",
      });
    }

    await client.query(`UPDATE events SET available_seats = available_seats + $1 WHERE id = $2`, [
      tickets_booked,
      event_id,
    ]);

    const updateResult = await client.query(
      `UPDATE bookings SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      ["cancelled", bookingId],
    );

    await client.query("COMMIT");

    return updateResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBookingIntoDB,
  getBookingsIntoDB,
  cancelBookingIntoDB,
};
