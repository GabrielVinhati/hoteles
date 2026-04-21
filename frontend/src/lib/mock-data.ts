import type { DashboardData, Hotel, RoomType, Page, Availability } from "@/types";

export interface RoomTypeExtended extends RoomType {
  size?: string;
  capacityLabel?: string;
  amenities?: { icon: string; label: string }[];
  isPremium?: boolean;
}

export const mockHotel: Hotel = {
  id: 1,
  name: "Altairis Luxury Resort",
  address: "123 Azure Coast Blvd, Riviera Maya, Mexico 77710",
  city: "Riviera Maya",
  country: "Mexico",
  stars: 5,
  phone: "+52 984 123 4567",
  email: "reservations@altairis.com",
  active: true,
  createdAt: "2023-01-15T10:00:00",
  updatedAt: "2023-10-20T14:30:00",
};

export const mockRoomTypes: RoomTypeExtended[] = [
  {
    id: 1,
    hotelId: 1,
    hotelName: "Altairis Luxury Resort",
    name: "Doble Estándar",
    description: "Standard Double Room with Garden View",
    maxOccupancy: 3,
    basePricePerNight: 120,
    createdAt: "2023-01-15T10:00:00",
    updatedAt: "2023-10-20T14:30:00",
    size: "35 m²",
    capacityLabel: "2 Adults + 1 Child",
    amenities: [
      { icon: "wifi", label: "Free WiFi" },
      { icon: "ac_unit", label: "A/C" },
      { icon: "tv", label: "Flat TV" },
      { icon: "local_bar", label: "Minibar" },
    ],
  },
  {
    id: 2,
    hotelId: 1,
    hotelName: "Altairis Luxury Resort",
    name: "Suite Vista Mar",
    description: "Ocean View Suite with Balcony",
    maxOccupancy: 3,
    basePricePerNight: 280,
    createdAt: "2023-01-15T10:00:00",
    updatedAt: "2023-10-20T14:30:00",
    size: "55 m²",
    capacityLabel: "3 Adults",
    isPremium: true,
    amenities: [
      { icon: "balcony", label: "Balcony" },
      { icon: "hot_tub", label: "Jacuzzi" },
      { icon: "room_service", label: "24/7 Room Service" },
      { icon: "wifi", label: "High-Speed WiFi" },
    ],
  },
];

export const mockDashboardData: DashboardData = {
  totalHotels: 24,
  totalRoomTypes: 86,
  totalReservations: 142,
  reservationsByStatus: {
    PENDING: 45,
    CONFIRMED: 78,
    CANCELLED: 12,
    CHECKED_IN: 3,
    CHECKED_OUT: 4,
  },
  recentReservations: [
    {
      id: 49201,
      hotelId: 1,
      hotelName: "Grand Palace Hotel",
      roomTypeId: 1,
      roomTypeName: "Standard Double",
      guestName: "Sarah Miller",
      guestEmail: "sarah@example.com",
      checkIn: "2023-10-24T14:00:00",
      checkOut: "2023-10-27T11:00:00",
      numberOfRooms: 1,
      totalPrice: 450,
      status: "CONFIRMED",
      createdAt: "2023-10-24T14:00:00",
      updatedAt: "2023-10-24T14:00:00",
    },
    {
      id: 49202,
      hotelId: 2,
      hotelName: "Marina Bay Resort",
      roomTypeId: 3,
      roomTypeName: "Suite",
      guestName: "John Doe",
      guestEmail: "john@example.com",
      checkIn: "2023-10-24T15:30:00",
      checkOut: "2023-10-26T11:00:00",
      numberOfRooms: 1,
      totalPrice: 890,
      status: "PENDING",
      createdAt: "2023-10-24T15:30:00",
      updatedAt: "2023-10-24T15:30:00",
    },
    {
      id: 49199,
      hotelId: 1,
      hotelName: "Grand Palace Hotel",
      roomTypeId: 5,
      roomTypeName: "Penthouse",
      guestName: "Alex Patel",
      guestEmail: "alex@example.com",
      checkIn: "2023-10-24T16:00:00",
      checkOut: "2023-10-28T11:00:00",
      numberOfRooms: 1,
      totalPrice: 2400,
      status: "CONFIRMED",
      createdAt: "2023-10-24T16:00:00",
      updatedAt: "2023-10-24T16:00:00",
    },
    {
      id: 49205,
      hotelId: 3,
      hotelName: "City Center Inn",
      roomTypeId: 2,
      roomTypeName: "Twin",
      guestName: "Lisa Wong",
      guestEmail: "lisa@example.com",
      checkIn: "2023-10-24T18:15:00",
      checkOut: "2023-10-25T11:00:00",
      numberOfRooms: 1,
      totalPrice: 180,
      status: "PENDING",
      createdAt: "2023-10-24T18:15:00",
      updatedAt: "2023-10-24T18:15:00",
    },
  ],
  occupancyRate: 84,
};

export interface HotelListItem extends Hotel {
  totalRooms?: number;
  availableToday?: number;
  contractStatus?: "active" | "draft" | "expired";
  propertyType?: string;
  zone?: string;
  imageUrl?: string;
}

const mockHotelsList: HotelListItem[] = [
  {
    id: 1,
    name: "Grand Resort Riviera",
    address: "Zona Hotelera, Cancún",
    city: "Cancún",
    country: "MX",
    stars: 5,
    phone: "+52 998 123 4567",
    email: "info@grandresort.com",
    active: true,
    createdAt: "2023-01-10T10:00:00",
    updatedAt: "2023-10-20T14:30:00",
    totalRooms: 450,
    availableToday: 120,
    contractStatus: "active",
    propertyType: "Resort Luxury",
    zone: "Zona Hotelera",
    imageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=80&h=80&fit=crop",
  },
  {
    id: 2,
    name: "Urban Chic Suites",
    address: "Centro, Madrid",
    city: "Madrid",
    country: "ES",
    stars: 4,
    phone: "+34 91 234 5678",
    email: "info@urbanchic.com",
    active: true,
    createdAt: "2023-02-15T10:00:00",
    updatedAt: "2023-10-18T12:00:00",
    totalRooms: 85,
    availableToday: 12,
    contractStatus: "draft",
    propertyType: "Boutique",
    zone: "Centro",
    imageUrl: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=80&h=80&fit=crop",
  },
  {
    id: 3,
    name: "Alpine Retreat Lodge",
    address: "Mont Blanc Valley, Chamonix",
    city: "Chamonix",
    country: "FR",
    stars: 3,
    phone: "+33 4 50 12 34 56",
    email: "info@alpineretreat.com",
    active: false,
    createdAt: "2023-03-20T10:00:00",
    updatedAt: "2023-09-01T09:00:00",
    totalRooms: 42,
    availableToday: 0,
    contractStatus: "expired",
    propertyType: "Lodge",
    zone: "Mont Blanc Valley",
  },
];

export const mockHotelsPage: Page<HotelListItem> = {
  content: mockHotelsList,
  totalElements: 124,
  totalPages: 42,
  size: 3,
  number: 0,
  first: true,
  last: false,
};

// --- Inventory / Availability mock data ---
function generateAvailability(): Availability[] {
  const rows: Availability[] = [];
  const rooms = [
    { id: 1, name: "Standard Double", hotel: "Grand Plaza Hotel", cap: 45 },
    { id: 2, name: "Ocean View Suite", hotel: "Grand Plaza Hotel", cap: 10 },
  ];
  const stdValues = [42, 40, 35, 12, 8, 2, 0, 15, 22, -1];
  const suiteValues = [8, 5, 2, 0, 0, 0, 0, 1, 4, 6];

  for (let day = 1; day <= 10; day++) {
    const date = `2023-10-${String(day).padStart(2, "0")}`;
    const stdVal = stdValues[day - 1];
    const suiteVal = suiteValues[day - 1];

    if (stdVal >= 0) {
      rows.push({
        id: day * 100 + 1,
        roomTypeId: 1,
        roomTypeName: "Standard Double",
        hotelName: "Grand Plaza Hotel",
        date,
        availableRooms: stdVal,
        pricePerNight: 120,
      });
    }

    rows.push({
      id: day * 100 + 2,
      roomTypeId: 2,
      roomTypeName: "Ocean View Suite",
      hotelName: "Grand Plaza Hotel",
      date,
      availableRooms: suiteVal,
      pricePerNight: 280,
    });
  }
  return rows;
}

export const mockAvailability: Availability[] = generateAvailability();

// --- Reservations mock data ---
export interface ReservationListItem {
  id: number;
  resCode: string;
  source: string;
  guestName: string;
  guestEmail: string;
  hotelName: string;
  roomTypeName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  status: "CONFIRMED" | "PENDING" | "CANCELLED";
  totalPrice: number;
  currency: string;
  paymentStatus: "paid" | "awaiting" | "refunded";
}

export const mockReservationsList: ReservationListItem[] = [
  {
    id: 8842,
    resCode: "#RES-8842",
    source: "Direct Booking",
    guestName: "Maria Garcia",
    guestEmail: "maria.g@example.com",
    hotelName: "Grand Hotel Plaza",
    roomTypeName: "Deluxe Ocean View",
    checkIn: "2023-10-15",
    checkOut: "2023-10-20",
    nights: 5,
    status: "CONFIRMED",
    totalPrice: 1250.0,
    currency: "€",
    paymentStatus: "paid",
  },
  {
    id: 8843,
    resCode: "#RES-8843",
    source: "Booking.com",
    guestName: "John Smith",
    guestEmail: "j.smith@corporate.co",
    hotelName: "Urban Heights Resort",
    roomTypeName: "Standard Twin",
    checkIn: "2023-10-18",
    checkOut: "2023-10-21",
    nights: 3,
    status: "PENDING",
    totalPrice: 450.0,
    currency: "€",
    paymentStatus: "awaiting",
  },
  {
    id: 8844,
    resCode: "#RES-8844",
    source: "Expedia",
    guestName: "Laura Dubois",
    guestEmail: "laura.d@email.fr",
    hotelName: "Grand Hotel Plaza",
    roomTypeName: "Executive Suite",
    checkIn: "2023-10-22",
    checkOut: "2023-10-29",
    nights: 7,
    status: "CANCELLED",
    totalPrice: 2100.0,
    currency: "€",
    paymentStatus: "refunded",
  },
  {
    id: 8845,
    resCode: "#RES-8845",
    source: "Direct Booking",
    guestName: "Ken Watanabe",
    guestEmail: "ken.w@tech.jp",
    hotelName: "Urban Heights Resort",
    roomTypeName: "Premium King",
    checkIn: "2023-10-24",
    checkOut: "2023-10-26",
    nights: 2,
    status: "CONFIRMED",
    totalPrice: 680.0,
    currency: "€",
    paymentStatus: "paid",
  },
];
