export interface Hotel {
  id: number;
  name: string;
  address: string;
  city: string;
  country: string;
  stars: number;
  phone: string;
  email: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RoomType {
  id: number;
  hotelId: number;
  hotelName: string;
  name: string;
  description: string;
  maxOccupancy: number;
  basePricePerNight: number;
  createdAt: string;
  updatedAt: string;
}

export interface Availability {
  id: number;
  roomTypeId: number;
  roomTypeName: string;
  hotelName: string;
  date: string;
  availableRooms: number;
  pricePerNight: number;
}

export type ReservationStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "CHECKED_IN" | "CHECKED_OUT";

export interface Reservation {
  id: number;
  hotelId: number;
  hotelName: string;
  roomTypeId: number;
  roomTypeName: string;
  guestName: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
  numberOfRooms: number;
  totalPrice: number;
  status: ReservationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardData {
  totalHotels: number;
  totalRoomTypes: number;
  totalReservations: number;
  reservationsByStatus: Record<ReservationStatus, number>;
  recentReservations: Reservation[];
  occupancyRate: number;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}
