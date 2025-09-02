import { Request } from 'express';
import { UserRole } from '@prisma/client';

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: UserRole;
    hotelId: string;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  hotelId: string;
}

export interface ApiResponse {
  success: boolean;
  message?: string;
  data?: any;
  error?: string;
  timestamp: string;
}

export interface CreateRoomData {
  hotelId: string;
  number: string;
  name?: string;
  category: string;
  maxOccupancy: number;
  description?: string;
  amenities?: string[];
}

export interface CreateGuestData {
  fullName: string;
  email?: string;
  cpf?: string;
  rg?: string;
  passport?: string;
  birthDate?: Date;
  gender?: string;
  phone?: string;
  address?: string;
  companyId?: string;
  preferences?: any;
  notes?: string;
}

export interface CreateReservationData {
  guestId: string;
  roomId: string;
  ratePlanId?: string;
  checkInDate: Date;
  checkOutDate: Date;
  adultsCount: number;
  childrenCount: number;
  totalAmount: number;
  salesChannel: string;
  vehiclePlate?: string;
  observations?: string;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export interface DashboardStats {
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  cleaningRooms: number;
  blockedRooms: number;
  todayArrivals: number;
  todayDepartures: number;
  occupancyRate: number;
  revenue: number;
}