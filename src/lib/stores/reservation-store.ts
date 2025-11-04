import { create } from 'zustand';
import { Reservation, Guest, Room } from '@/types';
import { mockReservations, mockGuests, mockRooms } from '@/lib/mock-data';

interface ReservationState {
  reservations: Reservation[];
  guests: Guest[];
  rooms: Room[];
  isLoading: boolean;
  
  // Reservation operations
  getReservations: () => Reservation[];
  getReservationById: (id: string) => Reservation | undefined;
  getReservationWithDetails: (id: string) => (Reservation & { guest: Guest; room: Room }) | undefined;
  createReservation: (reservation: Omit<Reservation, 'id' | 'confirmationNumber' | 'createdAt' | 'updatedAt'>) => Promise<Reservation>;
  updateReservation: (id: string, updates: Partial<Reservation>) => Promise<void>;
  cancelReservation: (id: string) => Promise<void>;
  checkIn: (id: string) => Promise<void>;
  checkOut: (id: string) => Promise<void>;
  
  // Guest operations
  getGuests: () => Guest[];
  getGuestById: (id: string) => Guest | undefined;
  searchGuests: (query: string) => Guest[];
  createGuest: (guest: Omit<Guest, 'id' | 'createdAt' | 'totalStays' | 'totalSpent'>) => Promise<Guest>;
  updateGuest: (id: string, updates: Partial<Guest>) => Promise<void>;
  
  // Room operations
  getRooms: () => Room[];
  getRoomById: (id: string) => Room | undefined;
  getAvailableRooms: (checkIn: Date, checkOut: Date) => Room[];
  createRoom: (room: Omit<Room, 'id' | 'lastCleaned'>) => Promise<Room>;
  updateRoom: (id: string, updates: Partial<Room>) => Promise<void>;
  deleteRoom: (id: string) => Promise<void>;
  updateRoomStatus: (id: string, status: Room['status'], housekeepingStatus?: Room['housekeepingStatus']) => Promise<void>;
  assignHousekeeper: (roomId: string, housekeeperId: string | null) => Promise<void>;
}

export const useReservationStore = create<ReservationState>((set, get) => ({
  reservations: mockReservations,
  guests: mockGuests,
  rooms: mockRooms,
  isLoading: false,
  
  getReservations: () => get().reservations,
  
  getReservationById: (id: string) => {
    return get().reservations.find(r => r.id === id);
  },
  
  getReservationWithDetails: (id: string) => {
    const reservation = get().reservations.find(r => r.id === id);
    if (!reservation) return undefined;
    
    const guest = get().guests.find(g => g.id === reservation.guestId);
    const room = get().rooms.find(r => r.id === reservation.roomId);
    
    if (!guest || !room) return undefined;
    
    return { ...reservation, guest, room };
  },
  
  createReservation: async (data) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const newReservation: Reservation = {
      ...data,
      id: `res-${Date.now()}`,
      confirmationNumber: `GS${new Date().getFullYear()}-${String(get().reservations.length + 1).padStart(3, '0')}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    set(state => ({
      reservations: [...state.reservations, newReservation],
      isLoading: false
    }));
    
    return newReservation;
  },
  
  updateReservation: async (id: string, updates: Partial<Reservation>) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 300));
    
    set(state => ({
      reservations: state.reservations.map(r =>
        r.id === id ? { ...r, ...updates, updatedAt: new Date() } : r
      ),
      isLoading: false
    }));
  },
  
  cancelReservation: async (id: string) => {
    await get().updateReservation(id, { status: 'cancelled' });
    
    // Update room status
    const reservation = get().getReservationById(id);
    if (reservation) {
      await get().updateRoomStatus(reservation.roomId, 'available');
    }
  },
  
  checkIn: async (id: string) => {
    await get().updateReservation(id, { status: 'checked-in' });
    
    const reservation = get().getReservationById(id);
    if (reservation) {
      await get().updateRoomStatus(reservation.roomId, 'occupied');
    }
  },
  
  checkOut: async (id: string) => {
    await get().updateReservation(id, { status: 'checked-out' });
    
    const reservation = get().getReservationById(id);
    if (reservation) {
      await get().updateRoomStatus(reservation.roomId, 'dirty', 'dirty');
    }
  },
  
  getGuests: () => get().guests,
  
  getGuestById: (id: string) => {
    return get().guests.find(g => g.id === id);
  },
  
  searchGuests: (query: string) => {
    const lowerQuery = query.toLowerCase();
    return get().guests.filter(g => 
      g.firstName.toLowerCase().includes(lowerQuery) ||
      g.lastName.toLowerCase().includes(lowerQuery) ||
      g.email.toLowerCase().includes(lowerQuery) ||
      g.phone.includes(query)
    );
  },
  
  createGuest: async (data) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const newGuest: Guest = {
      ...data,
      id: `guest-${Date.now()}`,
      createdAt: new Date(),
      totalStays: 0,
      totalSpent: 0
    };
    
    set(state => ({
      guests: [...state.guests, newGuest],
      isLoading: false
    }));
    
    return newGuest;
  },
  
  updateGuest: async (id: string, updates: Partial<Guest>) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 300));
    
    set(state => ({
      guests: state.guests.map(g =>
        g.id === id ? { ...g, ...updates } : g
      ),
      isLoading: false
    }));
  },
  
  getRooms: () => get().rooms,
  
  getRoomById: (id: string) => {
    return get().rooms.find(r => r.id === id);
  },
  
  getAvailableRooms: (checkIn: Date, checkOut: Date) => {
    const { rooms, reservations } = get();
    
    // Filter out rooms that have overlapping reservations
    return rooms.filter(room => {
      const overlappingReservations = reservations.filter(res => {
        if (res.roomId !== room.id) return false;
        if (res.status === 'cancelled' || res.status === 'checked-out') return false;
        
        const resCheckIn = new Date(res.checkInDate);
        const resCheckOut = new Date(res.checkOutDate);
        
        return (
          (checkIn >= resCheckIn && checkIn < resCheckOut) ||
          (checkOut > resCheckIn && checkOut <= resCheckOut) ||
          (checkIn <= resCheckIn && checkOut >= resCheckOut)
        );
      });
      
      return overlappingReservations.length === 0 && 
             room.status !== 'maintenance' &&
             room.housekeepingStatus !== 'out-of-order';
    });
  },
  
  createRoom: async (data) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const newRoom: Room = {
      ...data,
      id: `room-${Date.now()}`,
      lastCleaned: data.status === 'available' && data.housekeepingStatus === 'clean' ? new Date() : undefined
    };
    
    set(state => ({
      rooms: [...state.rooms, newRoom],
      isLoading: false
    }));
    
    return newRoom;
  },
  
  updateRoom: async (id: string, updates: Partial<Room>) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 300));
    
    set(state => ({
      rooms: state.rooms.map(r =>
        r.id === id ? { 
          ...r, 
          ...updates,
          lastCleaned: updates.housekeepingStatus === 'clean' && !updates.lastCleaned ? new Date() : r.lastCleaned
        } : r
      ),
      isLoading: false
    }));
  },
  
  deleteRoom: async (id: string) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Check if room has active reservations
    const { reservations } = get();
    const hasActiveReservations = reservations.some(res => 
      res.roomId === id && 
      (res.status === 'confirmed' || res.status === 'checked-in')
    );
    
    if (hasActiveReservations) {
      set({ isLoading: false });
      throw new Error('Cannot delete room with active reservations');
    }
    
    set(state => ({
      rooms: state.rooms.filter(r => r.id !== id),
      isLoading: false
    }));
  },
  
  updateRoomStatus: async (id: string, status: Room['status'], housekeepingStatus?: Room['housekeepingStatus']) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 300));
    
    set(state => ({
      rooms: state.rooms.map(r =>
        r.id === id ? { 
          ...r, 
          status,
          ...(housekeepingStatus && { housekeepingStatus }),
          lastCleaned: housekeepingStatus === 'clean' ? new Date() : r.lastCleaned
        } : r
      ),
      isLoading: false
    }));
  },
  
  assignHousekeeper: async (roomId: string, housekeeperId: string | null) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 300));
    
    set(state => ({
      rooms: state.rooms.map(r =>
        r.id === roomId ? { 
          ...r, 
          assignedTo: housekeeperId || undefined
        } : r
      ),
      isLoading: false
    }));
  }
}));
