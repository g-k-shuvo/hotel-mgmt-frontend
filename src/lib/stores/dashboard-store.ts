import { create } from 'zustand';
import { DashboardStats, ActivityLog, RevenueData, OccupancyData } from '@/types';
import { mockRooms, mockReservations, mockActivityLogs, mockRevenueData, mockOccupancyData } from '@/lib/mock-data';
import { isToday, isSameDay } from 'date-fns';

interface DashboardState {
  stats: DashboardStats | null;
  activityLogs: ActivityLog[];
  revenueData: RevenueData[];
  occupancyData: OccupancyData[];
  isLoading: boolean;
  
  loadDashboardData: () => Promise<void>;
  refreshStats: () => void;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  stats: null,
  activityLogs: mockActivityLogs,
  revenueData: mockRevenueData,
  occupancyData: mockOccupancyData,
  isLoading: false,
  
  loadDashboardData: async () => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 500));
    
    get().refreshStats();
    
    set({
      activityLogs: mockActivityLogs,
      revenueData: mockRevenueData,
      occupancyData: mockOccupancyData,
      isLoading: false
    });
  },
  
  refreshStats: () => {
    const rooms = mockRooms;
    const reservations = mockReservations;
    
    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
    const availableRooms = rooms.filter(r => r.status === 'available').length;
    const reservedRooms = rooms.filter(r => r.status === 'reserved').length;
    const maintenanceRooms = rooms.filter(r => r.status === 'maintenance').length;
    const dirtyRooms = rooms.filter(r => r.housekeepingStatus === 'dirty').length;
    
    const occupancyRate = Math.round((occupiedRooms / totalRooms) * 100);
    
    // Calculate today's arrivals and departures
    const today = new Date();
    const arrivalsToday = reservations.filter(r => 
      isSameDay(new Date(r.checkInDate), today) && r.status !== 'cancelled'
    ).length;
    const departuresToday = reservations.filter(r => 
      isSameDay(new Date(r.checkOutDate), today) && r.status === 'checked-in'
    ).length;
    
    // Calculate in-house guests
    const inHouseGuests = reservations.filter(r => r.status === 'checked-in')
      .reduce((sum, r) => sum + r.adults + r.children, 0);
    
    // Calculate revenue metrics
    const checkedInReservations = reservations.filter(r => r.status === 'checked-in');
    const totalRevenue = checkedInReservations.reduce((sum, r) => sum + r.paidAmount, 0);
    const adr = checkedInReservations.length > 0 
      ? totalRevenue / checkedInReservations.length 
      : 0;
    const revPAR = totalRevenue / totalRooms;
    
    const stats: DashboardStats = {
      totalRooms,
      occupiedRooms,
      availableRooms,
      reservedRooms,
      maintenanceRooms,
      dirtyRooms,
      occupancyRate,
      adr: Math.round(adr),
      revPAR: Math.round(revPAR),
      totalRevenue: Math.round(totalRevenue),
      arrivalsToday,
      departuresToday,
      inHouseGuests
    };
    
    set({ stats });
  }
}));
