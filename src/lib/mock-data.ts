import { 
    User, 
    Guest, 
    Room, 
    Reservation, 
    Folio, 
    FolioTransaction,
    ActivityLog,
    RevenueData,
    OccupancyData
  } from '@/types';
  import { addDays, subDays, format } from 'date-fns';
  
  // Mock Users
  export const mockUsers: User[] = [
    {
      id: 'user-1',
      username: 'admin',
      email: 'admin@grandsultan.com',
      firstName: 'Ahmed',
      lastName: 'Al-Rashid',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
      phone: '+971-50-123-4567',
      department: 'Administration',
      isActive: true,
      createdAt: new Date('2023-01-15'),
      lastLogin: new Date()
    },
    {
      id: 'user-2',
      username: 'manager',
      email: 'manager@grandsultan.com',
      firstName: 'Fatima',
      lastName: 'Hassan',
      role: 'manager',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
      phone: '+971-50-234-5678',
      department: 'Operations',
      isActive: true,
      createdAt: new Date('2023-02-20'),
      lastLogin: subDays(new Date(), 1)
    },
    {
      id: 'user-3',
      username: 'receptionist',
      email: 'reception@grandsultan.com',
      firstName: 'Omar',
      lastName: 'Abdullah',
      role: 'receptionist',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
      phone: '+971-50-345-6789',
      department: 'Front Desk',
      isActive: true,
      createdAt: new Date('2023-03-10'),
      lastLogin: new Date()
    },
    {
      id: 'user-4',
      username: 'housekeeper1',
      email: 'housekeeping1@grandsultan.com',
      firstName: 'Aisha',
      lastName: 'Mohammed',
      role: 'housekeeping',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
      phone: '+971-50-456-7890',
      department: 'Housekeeping',
      isActive: true,
      createdAt: new Date('2023-04-15'),
      lastLogin: new Date()
    },
    {
      id: 'user-5',
      username: 'housekeeper2',
      email: 'housekeeping2@grandsultan.com',
      firstName: 'Khalid',
      lastName: 'Ibrahim',
      role: 'housekeeping',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
      phone: '+971-50-567-8901',
      department: 'Housekeeping',
      isActive: true,
      createdAt: new Date('2023-05-20'),
      lastLogin: subDays(new Date(), 1)
    }
  ];
  
  // Mock Guests
  export const mockGuests: Guest[] = [
    {
      id: 'guest-1',
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@email.com',
      phone: '+1-555-0101',
      country: 'United States',
      address: '123 Main Street',
      city: 'New York',
      postalCode: '10001',
      idType: 'passport',
      idNumber: 'US123456789',
      dateOfBirth: new Date('1985-05-15'),
      nationality: 'American',
      vipStatus: true,
      totalStays: 8,
      totalSpent: 15420,
      createdAt: new Date('2023-01-20'),
      lastStay: subDays(new Date(), 30)
    },
    {
      id: 'guest-2',
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah.j@email.com',
      phone: '+44-20-7123-4567',
      country: 'United Kingdom',
      address: '45 Oxford Street',
      city: 'London',
      postalCode: 'W1D 1BS',
      idType: 'passport',
      idNumber: 'GB987654321',
      dateOfBirth: new Date('1990-08-22'),
      nationality: 'British',
      vipStatus: false,
      totalStays: 3,
      totalSpent: 4200,
      createdAt: new Date('2023-06-10'),
      lastStay: subDays(new Date(), 60)
    },
    {
      id: 'guest-3',
      firstName: 'Mohammed',
      lastName: 'Ali',
      email: 'm.ali@email.com',
      phone: '+971-50-999-8888',
      country: 'United Arab Emirates',
      address: 'Sheikh Zayed Road',
      city: 'Dubai',
      postalCode: '12345',
      idType: 'id-card',
      idNumber: 'AE777888999',
      dateOfBirth: new Date('1982-12-10'),
      nationality: 'Emirati',
      company: 'Tech Solutions LLC',
      vipStatus: true,
      totalStays: 12,
      totalSpent: 28500,
      createdAt: new Date('2022-11-05'),
      lastStay: subDays(new Date(), 15)
    },
    {
      id: 'guest-4',
      firstName: 'Emma',
      lastName: 'Wilson',
      email: 'emma.wilson@email.com',
      phone: '+61-2-9876-5432',
      country: 'Australia',
      address: '789 Harbor Blvd',
      city: 'Sydney',
      postalCode: '2000',
      idType: 'passport',
      idNumber: 'AU456789123',
      dateOfBirth: new Date('1988-03-18'),
      nationality: 'Australian',
      vipStatus: false,
      totalStays: 1,
      totalSpent: 1200,
      createdAt: new Date('2024-01-15'),
      lastStay: subDays(new Date(), 5)
    },
    {
      id: 'guest-5',
      firstName: 'Klaus',
      lastName: 'Mueller',
      email: 'k.mueller@email.com',
      phone: '+49-30-1234-5678',
      country: 'Germany',
      address: 'Alexanderplatz 1',
      city: 'Berlin',
      postalCode: '10178',
      idType: 'id-card',
      idNumber: 'DE123456789',
      dateOfBirth: new Date('1975-11-30'),
      nationality: 'German',
      company: 'Engineering GmbH',
      vipStatus: true,
      totalStays: 6,
      totalSpent: 9800,
      createdAt: new Date('2023-05-20'),
      lastStay: subDays(new Date(), 90)
    }
  ];
  
  // Mock Rooms
  export const mockRooms: Room[] = [
    // Floor 1 - Standard Rooms
    { id: 'room-101', roomNumber: '101', floor: 1, type: 'standard', status: 'occupied', housekeepingStatus: 'clean', capacity: 2, bedType: 'Queen', ratePerNight: 150, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker'], imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400', lastCleaned: new Date() },
    { id: 'room-102', roomNumber: '102', floor: 1, type: 'standard', status: 'available', housekeepingStatus: 'clean', capacity: 2, bedType: 'Queen', ratePerNight: 150, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker'], imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400', lastCleaned: subDays(new Date(), 1) },
    { id: 'room-103', roomNumber: '103', floor: 1, type: 'standard', status: 'dirty', housekeepingStatus: 'dirty', capacity: 2, bedType: 'Queen', ratePerNight: 150, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker'], imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400', lastCleaned: subDays(new Date(), 2) },
    { id: 'room-104', roomNumber: '104', floor: 1, type: 'standard', status: 'available', housekeepingStatus: 'clean', capacity: 2, bedType: 'King', ratePerNight: 160, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker'], imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400', lastCleaned: new Date() },
    { id: 'room-105', roomNumber: '105', floor: 1, type: 'standard', status: 'reserved', housekeepingStatus: 'clean', capacity: 2, bedType: 'Queen', ratePerNight: 150, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker'], imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400', lastCleaned: new Date() },
    
    // Floor 2 - Deluxe Rooms
    { id: 'room-201', roomNumber: '201', floor: 2, type: 'deluxe', status: 'occupied', housekeepingStatus: 'clean', capacity: 3, bedType: 'King', ratePerNight: 220, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker', 'Balcony', 'Safe'], imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400', lastCleaned: new Date() },
    { id: 'room-202', roomNumber: '202', floor: 2, type: 'deluxe', status: 'available', housekeepingStatus: 'clean', capacity: 3, bedType: 'King', ratePerNight: 220, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker', 'Balcony', 'Safe'], imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400', lastCleaned: new Date() },
    { id: 'room-203', roomNumber: '203', floor: 2, type: 'deluxe', status: 'maintenance', housekeepingStatus: 'out-of-order', capacity: 3, bedType: 'King', ratePerNight: 220, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker', 'Balcony', 'Safe'], imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400', lastCleaned: subDays(new Date(), 5) },
    { id: 'room-204', roomNumber: '204', floor: 2, type: 'deluxe', status: 'occupied', housekeepingStatus: 'clean', capacity: 3, bedType: 'King', ratePerNight: 220, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker', 'Balcony', 'Safe'], imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400', lastCleaned: new Date() },
    
    // Floor 3 - Garden View Rooms
    { id: 'room-301', roomNumber: '301', floor: 3, type: 'garden-view', status: 'occupied', housekeepingStatus: 'clean', capacity: 2, bedType: 'King', ratePerNight: 280, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker', 'Garden View', 'Balcony', 'Safe', 'Bathrobe'], imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400', lastCleaned: new Date() },
    { id: 'room-302', roomNumber: '302', floor: 3, type: 'garden-view', status: 'available', housekeepingStatus: 'clean', capacity: 2, bedType: 'King', ratePerNight: 280, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker', 'Garden View', 'Balcony', 'Safe', 'Bathrobe'], imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400', lastCleaned: new Date() },
    { id: 'room-303', roomNumber: '303', floor: 3, type: 'garden-view', status: 'reserved', housekeepingStatus: 'clean', capacity: 2, bedType: 'King', ratePerNight: 280, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker', 'Garden View', 'Balcony', 'Safe', 'Bathrobe'], imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400', lastCleaned: new Date() },
    
    // Floor 4 - Golf View Rooms
    { id: 'room-401', roomNumber: '401', floor: 4, type: 'golf-view', status: 'occupied', housekeepingStatus: 'clean', capacity: 3, bedType: 'King', ratePerNight: 320, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker', 'Golf View', 'Balcony', 'Safe', 'Bathrobe', 'Nespresso'], imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400', lastCleaned: new Date() },
    { id: 'room-402', roomNumber: '402', floor: 4, type: 'golf-view', status: 'available', housekeepingStatus: 'clean', capacity: 3, bedType: 'King', ratePerNight: 320, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker', 'Golf View', 'Balcony', 'Safe', 'Bathrobe', 'Nespresso'], imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400', lastCleaned: new Date() },
    { id: 'room-403', roomNumber: '403', floor: 4, type: 'golf-view', status: 'cleaning', housekeepingStatus: 'dirty', capacity: 3, bedType: 'King', ratePerNight: 320, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker', 'Golf View', 'Balcony', 'Safe', 'Bathrobe', 'Nespresso'], imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400', lastCleaned: subDays(new Date(), 1), assignedTo: 'user-3' },
    
    // Floor 5 - Suites
    { id: 'room-501', roomNumber: '501', floor: 5, type: 'suite', status: 'occupied', housekeepingStatus: 'clean', capacity: 4, bedType: 'King + Sofa Bed', ratePerNight: 450, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker', 'Living Room', 'Kitchen', 'Balcony', 'Safe', 'Bathrobe', 'Nespresso', 'Jacuzzi'], imageUrl: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=400', lastCleaned: new Date() },
    { id: 'room-502', roomNumber: '502', floor: 5, type: 'suite', status: 'available', housekeepingStatus: 'clean', capacity: 4, bedType: 'King + Sofa Bed', ratePerNight: 450, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker', 'Living Room', 'Kitchen', 'Balcony', 'Safe', 'Bathrobe', 'Nespresso', 'Jacuzzi'], imageUrl: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=400', lastCleaned: new Date() },
    
    // Floor 6 - Presidential Suite
    { id: 'room-601', roomNumber: '601', floor: 6, type: 'presidential', status: 'available', housekeepingStatus: 'inspected', capacity: 6, bedType: '2 King Bedrooms', ratePerNight: 850, amenities: ['WiFi', 'TV', 'Mini Bar', 'Coffee Maker', 'Living Room', 'Dining Room', 'Kitchen', 'Private Pool', 'Balcony', 'Safe', 'Bathrobe', 'Nespresso', 'Jacuzzi', 'Butler Service'], imageUrl: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=400', lastCleaned: new Date() }
  ];
  
  // Mock Reservations
  export const mockReservations: Reservation[] = [
    {
      id: 'res-1',
      confirmationNumber: 'GS2024-001',
      guestId: 'guest-1',
      roomId: 'room-101',
      checkInDate: subDays(new Date(), 2),
      checkOutDate: addDays(new Date(), 3),
      adults: 2,
      children: 0,
      status: 'checked-in',
      ratePerNight: 150,
      totalAmount: 750,
      paidAmount: 750,
      paymentStatus: 'paid',
      paymentMethod: 'credit-card',
      specialRequests: 'Late check-out requested',
      source: 'direct',
      createdAt: subDays(new Date(), 15),
      updatedAt: subDays(new Date(), 2),
      createdBy: 'user-3'
    },
    {
      id: 'res-2',
      confirmationNumber: 'GS2024-002',
      guestId: 'guest-3',
      roomId: 'room-201',
      checkInDate: subDays(new Date(), 1),
      checkOutDate: addDays(new Date(), 4),
      adults: 2,
      children: 1,
      status: 'checked-in',
      ratePerNight: 220,
      totalAmount: 1100,
      paidAmount: 500,
      paymentStatus: 'partial',
      paymentMethod: 'corporate',
      specialRequests: 'Extra bed for child',
      source: 'corporate',
      createdAt: subDays(new Date(), 20),
      updatedAt: subDays(new Date(), 1),
      createdBy: 'user-3',
      notes: 'VIP guest - complimentary upgrade'
    },
    {
      id: 'res-3',
      confirmationNumber: 'GS2024-003',
      guestId: 'guest-5',
      roomId: 'room-105',
      checkInDate: addDays(new Date(), 2),
      checkOutDate: addDays(new Date(), 7),
      adults: 1,
      children: 0,
      status: 'confirmed',
      ratePerNight: 150,
      totalAmount: 750,
      paidAmount: 0,
      paymentStatus: 'pending',
      source: 'booking.com',
      createdAt: subDays(new Date(), 5),
      updatedAt: subDays(new Date(), 5),
      createdBy: 'user-3'
    },
    {
      id: 'res-4',
      confirmationNumber: 'GS2024-004',
      guestId: 'guest-2',
      roomId: 'room-303',
      checkInDate: addDays(new Date(), 1),
      checkOutDate: addDays(new Date(), 4),
      adults: 2,
      children: 0,
      status: 'confirmed',
      ratePerNight: 280,
      totalAmount: 840,
      paidAmount: 280,
      paymentStatus: 'partial',
      paymentMethod: 'credit-card',
      specialRequests: 'Honeymoon - room decoration requested',
      source: 'direct',
      createdAt: subDays(new Date(), 10),
      updatedAt: subDays(new Date(), 10),
      createdBy: 'user-2'
    },
    {
      id: 'res-5',
      confirmationNumber: 'GS2024-005',
      guestId: 'guest-4',
      roomId: 'room-204',
      checkInDate: new Date(),
      checkOutDate: addDays(new Date(), 5),
      adults: 2,
      children: 2,
      status: 'checked-in',
      ratePerNight: 220,
      totalAmount: 1100,
      paidAmount: 1100,
      paymentStatus: 'paid',
      paymentMethod: 'credit-card',
      source: 'expedia',
      createdAt: subDays(new Date(), 12),
      updatedAt: new Date(),
      createdBy: 'user-3'
    },
    {
      id: 'res-6',
      confirmationNumber: 'GS2024-006',
      guestId: 'guest-1',
      roomId: 'room-301',
      checkInDate: subDays(new Date(), 3),
      checkOutDate: addDays(new Date(), 2),
      adults: 2,
      children: 0,
      status: 'checked-in',
      ratePerNight: 280,
      totalAmount: 1400,
      paidAmount: 1400,
      paymentStatus: 'paid',
      paymentMethod: 'credit-card',
      source: 'direct',
      createdAt: subDays(new Date(), 25),
      updatedAt: subDays(new Date(), 3),
      createdBy: 'user-3',
      notes: 'VIP guest'
    },
    {
      id: 'res-7',
      confirmationNumber: 'GS2024-007',
      guestId: 'guest-3',
      roomId: 'room-401',
      checkInDate: subDays(new Date(), 1),
      checkOutDate: addDays(new Date(), 6),
      adults: 2,
      children: 0,
      status: 'checked-in',
      ratePerNight: 320,
      totalAmount: 2240,
      paidAmount: 1000,
      paymentStatus: 'partial',
      paymentMethod: 'corporate',
      specialRequests: 'Golf course access',
      source: 'corporate',
      createdAt: subDays(new Date(), 18),
      updatedAt: subDays(new Date(), 1),
      createdBy: 'user-3'
    },
    {
      id: 'res-8',
      confirmationNumber: 'GS2024-008',
      guestId: 'guest-5',
      roomId: 'room-501',
      checkInDate: subDays(new Date(), 4),
      checkOutDate: addDays(new Date(), 1),
      adults: 3,
      children: 1,
      status: 'checked-in',
      ratePerNight: 450,
      totalAmount: 2250,
      paidAmount: 2250,
      paymentStatus: 'paid',
      paymentMethod: 'credit-card',
      source: 'direct',
      createdAt: subDays(new Date(), 30),
      updatedAt: subDays(new Date(), 4),
      createdBy: 'user-2'
    }
  ];
  
  // Mock Folio Transactions
  export const mockFolioTransactions: FolioTransaction[] = [
    // Folio for res-1
    { id: 'trans-1', folioId: 'folio-1', reservationId: 'res-1', date: subDays(new Date(), 2), description: 'Room Charge - 5 nights', category: 'room-charge', amount: 750, isCredit: false, createdBy: 'user-3' },
    { id: 'trans-2', folioId: 'folio-1', reservationId: 'res-1', date: subDays(new Date(), 2), description: 'Payment - Credit Card', category: 'payment', amount: 750, isCredit: true, createdBy: 'user-3' },
    { id: 'trans-3', folioId: 'folio-1', reservationId: 'res-1', date: subDays(new Date(), 1), description: 'Restaurant - Dinner', category: 'food-beverage', amount: 85, isCredit: false, createdBy: 'user-3' },
    { id: 'trans-4', folioId: 'folio-1', reservationId: 'res-1', date: new Date(), description: 'Spa Service', category: 'spa', amount: 120, isCredit: false, createdBy: 'user-3' },
    
    // Folio for res-2
    { id: 'trans-5', folioId: 'folio-2', reservationId: 'res-2', date: subDays(new Date(), 1), description: 'Room Charge - 5 nights', category: 'room-charge', amount: 1100, isCredit: false, createdBy: 'user-3' },
    { id: 'trans-6', folioId: 'folio-2', reservationId: 'res-2', date: subDays(new Date(), 1), description: 'Advance Payment', category: 'payment', amount: 500, isCredit: true, createdBy: 'user-3' },
    { id: 'trans-7', folioId: 'folio-2', reservationId: 'res-2', date: new Date(), description: 'Mini Bar', category: 'minibar', amount: 45, isCredit: false, createdBy: 'user-3' },
    { id: 'trans-8', folioId: 'folio-2', reservationId: 'res-2', date: new Date(), description: 'Golf - 18 holes', category: 'golf', amount: 150, isCredit: false, createdBy: 'user-3' },
  ];
  
  // Mock Folios
  export const mockFolios: Folio[] = [
    {
      id: 'folio-1',
      reservationId: 'res-1',
      guestId: 'guest-1',
      transactions: mockFolioTransactions.filter(t => t.folioId === 'folio-1'),
      totalCharges: 955,
      totalPayments: 750,
      balance: 205,
      status: 'open',
      createdAt: subDays(new Date(), 2)
    },
    {
      id: 'folio-2',
      reservationId: 'res-2',
      guestId: 'guest-3',
      transactions: mockFolioTransactions.filter(t => t.folioId === 'folio-2'),
      totalCharges: 1295,
      totalPayments: 500,
      balance: 795,
      status: 'open',
      createdAt: subDays(new Date(), 1)
    }
  ];
  
  // Mock Activity Logs
  export const mockActivityLogs: ActivityLog[] = [
    { id: 'log-1', type: 'check-in', description: 'Guest checked in to room 204', userName: 'Omar Abdullah', timestamp: new Date(), reservationId: 'res-5', guestName: 'Emma Wilson' },
    { id: 'log-2', type: 'payment', description: 'Payment received - AED 1,100', userName: 'Omar Abdullah', timestamp: subDays(new Date(), 0, 1), reservationId: 'res-5', guestName: 'Emma Wilson' },
    { id: 'log-3', type: 'reservation', description: 'New reservation created', userName: 'Fatima Hassan', timestamp: subDays(new Date(), 0, 3), reservationId: 'res-4', guestName: 'Sarah Johnson' },
    { id: 'log-4', type: 'check-out', description: 'Guest checked out from room 102', userName: 'Omar Abdullah', timestamp: subDays(new Date(), 1), guestName: 'David Chen' },
    { id: 'log-5', type: 'check-in', description: 'Guest checked in to room 201', userName: 'Omar Abdullah', timestamp: subDays(new Date(), 1), reservationId: 'res-2', guestName: 'Mohammed Ali' },
    { id: 'log-6', type: 'reservation', description: 'New reservation created', userName: 'Omar Abdullah', timestamp: subDays(new Date(), 5), reservationId: 'res-3', guestName: 'Klaus Mueller' },
    { id: 'log-7', type: 'payment', description: 'Payment received - AED 750', userName: 'Omar Abdullah', timestamp: subDays(new Date(), 2), reservationId: 'res-1', guestName: 'John Smith' },
    { id: 'log-8', type: 'check-in', description: 'Guest checked in to room 101', userName: 'Omar Abdullah', timestamp: subDays(new Date(), 2), reservationId: 'res-1', guestName: 'John Smith' }
  ];
  
  // Mock Revenue Data (last 7 days)
  export const mockRevenueData: RevenueData[] = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    return {
      date: format(date, 'MMM dd'),
      revenue: Math.floor(Math.random() * 5000) + 8000,
      rooms: Math.floor(Math.random() * 10) + 12
    };
  });
  
  // Mock Occupancy Data (last 30 days)
  export const mockOccupancyData: OccupancyData[] = Array.from({ length: 30 }, (_, i) => {
    const date = subDays(new Date(), 29 - i);
    return {
      date: format(date, 'MMM dd'),
      occupancy: Math.floor(Math.random() * 30) + 60
    };
  });
  