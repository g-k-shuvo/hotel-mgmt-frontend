// Core Types for Grand Sultan Tea Resort and Golf PMS

export type RoomStatus = 'available' | 'occupied' | 'reserved' | 'maintenance' | 'dirty' | 'cleaning';
export type HousekeepingStatus = 'clean' | 'dirty' | 'inspected' | 'pickup' | 'out-of-order';
export type ReservationStatus = 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled' | 'no-show' | 'pending';
export type PaymentMethod = 'cash' | 'credit-card' | 'debit-card' | 'bank-transfer' | 'corporate';
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'refunded';
export type RoomType = 'standard' | 'deluxe' | 'suite' | 'presidential' | 'garden-view' | 'golf-view';
export type UserRole = 'admin' | 'manager' | 'receptionist' | 'housekeeping' | 'accountant';

export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  department?: string;
  isActive: boolean;
  createdAt: Date;
  lastLogin?: Date;
}

export interface Guest {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  address?: string;
  city?: string;
  postalCode?: string;
  idType?: 'passport' | 'id-card' | 'driving-license';
  idNumber?: string;
  dateOfBirth?: Date;
  nationality?: string;
  company?: string;
  vipStatus?: boolean;
  notes?: string;
  totalStays?: number;
  totalSpent?: number;
  createdAt: Date;
  lastStay?: Date;
}

export interface Room {
  id: string;
  roomNumber: string;
  floor: number;
  type: RoomType;
  status: RoomStatus;
  housekeepingStatus: HousekeepingStatus;
  capacity: number;
  bedType: string;
  ratePerNight: number;
  amenities: string[];
  description?: string;
  imageUrl?: string;
  lastCleaned?: Date;
  assignedTo?: string; // housekeeping staff id
}

export interface Reservation {
  id: string;
  confirmationNumber: string;
  guestId: string;
  guest?: Guest;
  roomId: string;
  room?: Room;
  checkInDate: Date;
  checkOutDate: Date;
  adults: number;
  children: number;
  status: ReservationStatus;
  ratePerNight: number;
  totalAmount: number;
  paidAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  specialRequests?: string;
  source?: string; // booking.com, direct, phone, etc.
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  notes?: string;
}

export interface FolioTransaction {
  id: string;
  folioId: string;
  reservationId: string;
  date: Date;
  description: string;
  category: 'room-charge' | 'food-beverage' | 'laundry' | 'spa' | 'golf' | 'minibar' | 'other' | 'payment';
  amount: number;
  isCredit: boolean; // true for payments, false for charges
  createdBy: string;
}

export interface Folio {
  id: string;
  reservationId: string;
  guestId: string;
  transactions: FolioTransaction[];
  totalCharges: number;
  totalPayments: number;
  balance: number;
  status: 'open' | 'closed';
  createdAt: Date;
  closedAt?: Date;
}

export interface DashboardStats {
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  reservedRooms: number;
  maintenanceRooms: number;
  dirtyRooms: number;
  occupancyRate: number;
  adr: number; // Average Daily Rate
  revPAR: number; // Revenue Per Available Room
  totalRevenue: number;
  arrivalsToday: number;
  departuresToday: number;
  inHouseGuests: number;
}

export interface RevenueData {
  date: string;
  revenue: number;
  rooms: number;
}

export interface OccupancyData {
  date: string;
  occupancy: number;
}

export interface ActivityLog {
  id: string;
  type: 'check-in' | 'check-out' | 'reservation' | 'cancellation' | 'payment' | 'room-change';
  description: string;
  userName: string;
  timestamp: Date;
  reservationId?: string;
  guestName?: string;
}
