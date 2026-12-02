export interface Event {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date | string;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string; 
  organizer_id: number;
  created_at: Date | string;
  updated_at: Date | string;
}


export interface Organizer {
  id: number;
  name: string;
  email: string;
}


export interface EventWithOrganizer extends Event {
  organizer: Organizer;
}
