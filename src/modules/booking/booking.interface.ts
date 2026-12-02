export type TBookingStatus = "confirmed" | "cancelled";

export interface Booking {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: TBookingStatus;
  created_at: Date | string;
  updated_at: Date | string;
}


export interface BookingWithEvent {
  id: number;
  event: {
    id: number;
    title: string;
    date: Date | string; 
    location: string;
  };
  tickets_booked: number;
  total_price: string;
  status: TBookingStatus;
  created_at: Date |string;
}


export interface CancelBookingResponse extends Booking {}
