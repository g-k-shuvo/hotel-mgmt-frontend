import { create } from 'zustand';
import { Folio, FolioTransaction } from '@/types';
import { mockFolios, mockFolioTransactions } from '@/lib/mock-data';

interface FolioState {
  folios: Folio[];
  transactions: FolioTransaction[];
  isLoading: boolean;
  
  getFolioByReservationId: (reservationId: string) => Folio | undefined;
  getFolioTransactions: (folioId: string) => FolioTransaction[];
  addTransaction: (transaction: Omit<FolioTransaction, 'id'>) => Promise<void>;
  closeFolio: (folioId: string) => Promise<void>;
  createFolio: (reservationId: string, guestId: string) => Promise<Folio>;
}

export const useFolioStore = create<FolioState>((set, get) => ({
  folios: mockFolios,
  transactions: mockFolioTransactions,
  isLoading: false,
  
  getFolioByReservationId: (reservationId: string) => {
    return get().folios.find(f => f.reservationId === reservationId);
  },
  
  getFolioTransactions: (folioId: string) => {
    return get().transactions.filter(t => t.folioId === folioId);
  },
  
  addTransaction: async (data) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const newTransaction: FolioTransaction = {
      ...data,
      id: `trans-${Date.now()}`
    };
    
    set(state => {
      const updatedTransactions = [...state.transactions, newTransaction];
      
      // Recalculate folio totals
      const folio = state.folios.find(f => f.id === data.folioId);
      if (!folio) return { transactions: updatedTransactions, isLoading: false };
      
      const folioTransactions = updatedTransactions.filter(t => t.folioId === data.folioId);
      const totalCharges = folioTransactions
        .filter(t => !t.isCredit)
        .reduce((sum, t) => sum + t.amount, 0);
      const totalPayments = folioTransactions
        .filter(t => t.isCredit)
        .reduce((sum, t) => sum + t.amount, 0);
      
      const updatedFolios = state.folios.map(f =>
        f.id === data.folioId
          ? {
              ...f,
              transactions: folioTransactions,
              totalCharges,
              totalPayments,
              balance: totalCharges - totalPayments
            }
          : f
      );
      
      return {
        transactions: updatedTransactions,
        folios: updatedFolios,
        isLoading: false
      };
    });
  },
  
  closeFolio: async (folioId: string) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 300));
    
    set(state => ({
      folios: state.folios.map(f =>
        f.id === folioId
          ? { ...f, status: 'closed' as const, closedAt: new Date() }
          : f
      ),
      isLoading: false
    }));
  },
  
  createFolio: async (reservationId: string, guestId: string) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const newFolio: Folio = {
      id: `folio-${Date.now()}`,
      reservationId,
      guestId,
      transactions: [],
      totalCharges: 0,
      totalPayments: 0,
      balance: 0,
      status: 'open',
      createdAt: new Date()
    };
    
    set(state => ({
      folios: [...state.folios, newFolio],
      isLoading: false
    }));
    
    return newFolio;
  }
}));
