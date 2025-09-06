/**
 * Repository interfaces following Dependency Inversion Principle
 * These interfaces define contracts for data access operations
 */

export interface IUserRepository {
  findByEmail(email: string): Promise<any>;
  findById(id: string): Promise<any>;
  updateLastLogin(id: string): Promise<void>;
  isActive(id: string): Promise<boolean>;
}

export interface IGuestRepository {
  findAll(hotelId: string, search?: string, limit?: number, offset?: number): Promise<any>;
  findById(id: string): Promise<any>;
  findByEmail(email: string): Promise<any>;
  findByCPF(cpf: string): Promise<any>;
  getGuestHistory(id: string): Promise<any>;
  create(data: any): Promise<any>;
  update(id: string, data: any): Promise<any>;
  delete(id: string): Promise<void>;
  count(whereClause: any): Promise<number>;
  searchGuests(query: string, limit?: number): Promise<any>;
}

export interface IReservationRepository {
  findAll(hotelId: string, filters: any, limit?: number, offset?: number): Promise<any>;
  findById(id: string, hotelId: string): Promise<any>;
  create(data: any, hotelId: string): Promise<any>;
  update(id: string, data: any): Promise<any>;
  delete(id: string): Promise<void>;
  checkAvailability(roomId: string, checkIn: Date, checkOut: Date): Promise<boolean>;
}

export interface IRoomRepository {
  findAll(hotelId: string, filters: any): Promise<any>;
  findById(id: string): Promise<any>;
  create(data: any): Promise<any>;
  update(id: string, data: any): Promise<any>;
  delete(id: string): Promise<void>;
  findAvailable(hotelId: string, checkIn: Date, checkOut: Date): Promise<any[]>;
}

export interface IFolioRepository {
  findByReservationId(reservationId: string): Promise<any>;
  create(data: any): Promise<any>;
  addCharge(folioId: string, charge: any): Promise<any>;
  addPayment(folioId: string, payment: any): Promise<any>;
  calculateBalance(folioId: string): Promise<number>;
}

export interface ICashSessionRepository {
  findActive(userId: string): Promise<any>;
  create(data: any): Promise<any>;
  close(sessionId: string, closingData: any): Promise<any>;
  findById(id: string): Promise<any>;
}