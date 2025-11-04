import { create } from 'zustand';
import { User, UserRole } from '@/types';
import { mockUsers } from '@/lib/mock-data';

interface UserState {
  users: User[];
  isLoading: boolean;
  
  // User operations
  getUsers: () => User[];
  getUserById: (id: string) => User | undefined;
  getHousekeepingStaff: () => User[];
  searchUsers: (query: string) => User[];
  createUser: (user: Omit<User, 'id' | 'createdAt' | 'lastLogin'>) => Promise<User>;
  updateUser: (id: string, updates: Partial<User>) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  toggleUserStatus: (id: string) => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
  users: mockUsers,
  isLoading: false,
  
  getUsers: () => get().users,
  
  getUserById: (id: string) => {
    return get().users.find(u => u.id === id);
  },
  
  getHousekeepingStaff: () => {
    return get().users.filter(u => u.role === 'housekeeping' && u.isActive);
  },
  
  searchUsers: (query: string) => {
    const lowerQuery = query.toLowerCase();
    return get().users.filter(u => 
      u.firstName.toLowerCase().includes(lowerQuery) ||
      u.lastName.toLowerCase().includes(lowerQuery) ||
      u.email.toLowerCase().includes(lowerQuery) ||
      u.username.toLowerCase().includes(lowerQuery) ||
      u.phone?.includes(query) ||
      u.department?.toLowerCase().includes(lowerQuery)
    );
  },
  
  createUser: async (data) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Check if username or email already exists
    const existingUser = get().users.find(
      u => u.username === data.username || u.email === data.email
    );
    
    if (existingUser) {
      set({ isLoading: false });
      throw new Error(existingUser.username === data.username 
        ? 'Username already exists' 
        : 'Email already exists');
    }
    
    const newUser: User = {
      ...data,
      id: `user-${Date.now()}`,
      createdAt: new Date(),
      isActive: data.isActive !== undefined ? data.isActive : true,
    };
    
    set(state => ({
      users: [...state.users, newUser],
      isLoading: false
    }));
    
    return newUser;
  },
  
  updateUser: async (id: string, updates: Partial<User>) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Check if username or email conflicts with other users
    if (updates.username || updates.email) {
      const existingUser = get().users.find(
        u => u.id !== id && (
          (updates.username && u.username === updates.username) ||
          (updates.email && u.email === updates.email)
        )
      );
      
      if (existingUser) {
        set({ isLoading: false });
        throw new Error(existingUser.username === updates.username 
          ? 'Username already exists' 
          : 'Email already exists');
      }
    }
    
    set(state => ({
      users: state.users.map(u =>
        u.id === id ? { ...u, ...updates } : u
      ),
      isLoading: false
    }));
  },
  
  deleteUser: async (id: string) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Prevent deleting the last admin user
    const user = get().users.find(u => u.id === id);
    if (user?.role === 'admin') {
      const adminCount = get().users.filter(u => u.role === 'admin' && u.isActive).length;
      if (adminCount <= 1) {
        set({ isLoading: false });
        throw new Error('Cannot delete the last active admin user');
      }
    }
    
    set(state => ({
      users: state.users.filter(u => u.id !== id),
      isLoading: false
    }));
  },
  
  toggleUserStatus: async (id: string) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const user = get().users.find(u => u.id === id);
    if (user?.role === 'admin') {
      const activeAdminCount = get().users.filter(
        u => u.role === 'admin' && u.isActive && u.id !== id
      ).length;
      if (activeAdminCount === 0 && user.isActive) {
        set({ isLoading: false });
        throw new Error('Cannot deactivate the last active admin user');
      }
    }
    
    set(state => ({
      users: state.users.map(u =>
        u.id === id ? { ...u, isActive: !u.isActive } : u
      ),
      isLoading: false
    }));
  }
}));
