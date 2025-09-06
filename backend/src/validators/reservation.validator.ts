import { ValidationError } from '../errors/custom-errors';
import { CreateReservationData } from '../types';

export class ReservationValidator {
  // Validate reservation creation data
  static validateCreateData(data: CreateReservationData): void {
    if (!data.guestId || typeof data.guestId !== 'string') {
      throw new ValidationError('Guest ID is required and must be a string', 'guestId');
    }

    if (!data.roomId || typeof data.roomId !== 'string') {
      throw new ValidationError('Room ID is required and must be a string', 'roomId');
    }

    if (!data.checkInDate) {
      throw new ValidationError('Check-in date is required', 'checkInDate');
    }

    if (!data.checkOutDate) {
      throw new ValidationError('Check-out date is required', 'checkOutDate');
    }

    // Validate date format and logic
    const checkIn = new Date(data.checkInDate);
    const checkOut = new Date(data.checkOutDate);

    if (isNaN(checkIn.getTime())) {
      throw new ValidationError('Invalid check-in date format', 'checkInDate');
    }

    if (isNaN(checkOut.getTime())) {
      throw new ValidationError('Invalid check-out date format', 'checkOutDate');
    }

    if (checkOut <= checkIn) {
      throw new ValidationError('Check-out date must be after check-in date', 'checkOutDate');
    }

    // Validate adults count
    if (data.adults !== undefined) {
      if (typeof data.adults !== 'number' || data.adults < 1) {
        throw new ValidationError('Adults count must be a positive number', 'adults');
      }
    }

    // Validate children count
    if (data.children !== undefined) {
      if (typeof data.children !== 'number' || data.children < 0) {
        throw new ValidationError('Children count must be a non-negative number', 'children');
      }
    }

    // Validate total amount
    if (data.totalAmount !== undefined) {
      if (typeof data.totalAmount !== 'number' || data.totalAmount < 0) {
        throw new ValidationError('Total amount must be a non-negative number', 'totalAmount');
      }
    }

    // Validate status if provided
    if (data.status) {
      const validStatuses = ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED', 'NO_SHOW'];
      if (!validStatuses.includes(data.status)) {
        throw new ValidationError(`Status must be one of: ${validStatuses.join(', ')}`, 'status');
      }
    }

    // Validate special requests length
    if (data.specialRequests && data.specialRequests.length > 500) {
      throw new ValidationError('Special requests cannot exceed 500 characters', 'specialRequests');
    }
  }

  // Validate reservation update data
  static validateUpdateData(data: Partial<CreateReservationData>): void {
    // Check if at least one field is provided for update
    const updateableFields = ['checkInDate', 'checkOutDate', 'adults', 'children', 'totalAmount', 'status', 'specialRequests'];
    const hasValidField = updateableFields.some(field => data[field as keyof CreateReservationData] !== undefined);
    
    if (!hasValidField) {
      throw new ValidationError('At least one field must be provided for update', 'general');
    }

    // Validate individual fields if provided
    if (data.checkInDate !== undefined || data.checkOutDate !== undefined) {
      // If updating dates, validate them
      if (data.checkInDate && data.checkOutDate) {
        const checkIn = new Date(data.checkInDate);
        const checkOut = new Date(data.checkOutDate);

        if (isNaN(checkIn.getTime())) {
          throw new ValidationError('Invalid check-in date format', 'checkInDate');
        }

        if (isNaN(checkOut.getTime())) {
          throw new ValidationError('Invalid check-out date format', 'checkOutDate');
        }

        if (checkOut <= checkIn) {
          throw new ValidationError('Check-out date must be after check-in date', 'checkOutDate');
        }
      }
    }

    if (data.adults !== undefined) {
      if (typeof data.adults !== 'number' || data.adults < 1) {
        throw new ValidationError('Adults count must be a positive number', 'adults');
      }
    }

    if (data.children !== undefined) {
      if (typeof data.children !== 'number' || data.children < 0) {
        throw new ValidationError('Children count must be a non-negative number', 'children');
      }
    }

    if (data.totalAmount !== undefined) {
      if (typeof data.totalAmount !== 'number' || data.totalAmount < 0) {
        throw new ValidationError('Total amount must be a non-negative number', 'totalAmount');
      }
    }

    if (data.status !== undefined) {
      const validStatuses = ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED', 'NO_SHOW'];
      if (!validStatuses.includes(data.status)) {
        throw new ValidationError(`Status must be one of: ${validStatuses.join(', ')}`, 'status');
      }
    }

    if (data.specialRequests !== undefined && data.specialRequests.length > 500) {
      throw new ValidationError('Special requests cannot exceed 500 characters', 'specialRequests');
    }
  }

  // Validate reservation search parameters
  static validateSearchParams(params: {
    status?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
  }): void {
    if (params.status) {
      const validStatuses = ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED', 'NO_SHOW'];
      if (!validStatuses.includes(params.status)) {
        throw new ValidationError(`Status must be one of: ${validStatuses.join(', ')}`, 'status');
      }
    }

    if (params.startDate) {
      const startDate = new Date(params.startDate);
      if (isNaN(startDate.getTime())) {
        throw new ValidationError('Invalid start date format', 'startDate');
      }
    }

    if (params.endDate) {
      const endDate = new Date(params.endDate);
      if (isNaN(endDate.getTime())) {
        throw new ValidationError('Invalid end date format', 'endDate');
      }
    }

    if (params.startDate && params.endDate) {
      const startDate = new Date(params.startDate);
      const endDate = new Date(params.endDate);
      
      if (endDate <= startDate) {
        throw new ValidationError('End date must be after start date', 'endDate');
      }
    }

    if (params.limit !== undefined) {
      if (typeof params.limit !== 'number' || params.limit < 1 || params.limit > 100) {
        throw new ValidationError('Limit must be a number between 1 and 100', 'limit');
      }
    }

    if (params.offset !== undefined) {
      if (typeof params.offset !== 'number' || params.offset < 0) {
        throw new ValidationError('Offset must be a non-negative number', 'offset');
      }
    }
  }

  // Validate reservation ID
  static validateId(id: string): void {
    if (!id || typeof id !== 'string' || id.trim().length === 0) {
      throw new ValidationError('Reservation ID is required and must be a non-empty string', 'id');
    }
  }

  // Validate date range for calendar
  static validateDateRange(startDate: Date, endDate: Date): void {
    if (!(startDate instanceof Date) || isNaN(startDate.getTime())) {
      throw new ValidationError('Invalid start date', 'startDate');
    }

    if (!(endDate instanceof Date) || isNaN(endDate.getTime())) {
      throw new ValidationError('Invalid end date', 'endDate');
    }

    if (endDate <= startDate) {
      throw new ValidationError('End date must be after start date', 'endDate');
    }

    // Validate range is not too large (max 1 year)
    const oneYear = 365 * 24 * 60 * 60 * 1000;
    if (endDate.getTime() - startDate.getTime() > oneYear) {
      throw new ValidationError('Date range cannot exceed one year', 'dateRange');
    }
  }
}