"use client"

import { useState } from 'react';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ReservationsTable } from '@/components/reservations/reservations-table';
import { NewReservationDialog } from '@/components/reservations/new-reservation-dialog';
import { Plus, Search, Filter, Download, Calendar } from 'lucide-react';
import { ReservationStatus } from '@/types';
import { exportData, ExportColumn } from '@/lib/export-utils';
import { toast } from 'sonner';
import { format } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function ReservationsPage() {
  const reservations = useReservationStore(state => state.reservations);
  const guests = useReservationStore(state => state.guests);
  const rooms = useReservationStore(state => state.rooms);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | 'all'>('all');
  const [isNewReservationOpen, setIsNewReservationOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  // Enrich reservations with guest and room data
  const enrichedReservations = reservations.map(res => {
    const guest = guests.find(g => g.id === res.guestId);
    const room = rooms.find(r => r.id === res.roomId);
    return { ...res, guest, room };
  });

  // Filter reservations
  const filteredReservations = enrichedReservations.filter(res => {
    // Search filter
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery || 
      res.confirmationNumber.toLowerCase().includes(searchLower) ||
      res.guest?.firstName.toLowerCase().includes(searchLower) ||
      res.guest?.lastName.toLowerCase().includes(searchLower) ||
      res.guest?.email.toLowerCase().includes(searchLower) ||
      res.room?.roomNumber.includes(searchQuery);

    // Status filter
    const matchesStatus = statusFilter === 'all' || res.status === statusFilter;

    // Tab filter
    let matchesTab = true;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    switch (activeTab) {
      case 'arrivals':
        const checkIn = new Date(res.checkInDate);
        checkIn.setHours(0, 0, 0, 0);
        matchesTab = checkIn.getTime() === today.getTime() && res.status === 'confirmed';
        break;
      case 'departures':
        const checkOut = new Date(res.checkOutDate);
        checkOut.setHours(0, 0, 0, 0);
        matchesTab = checkOut.getTime() === today.getTime() && res.status === 'checked-in';
        break;
      case 'in-house':
        matchesTab = res.status === 'checked-in';
        break;
      case 'upcoming':
        matchesTab = res.status === 'confirmed' && new Date(res.checkInDate) > today;
        break;
      default:
        matchesTab = true;
    }

    return matchesSearch && matchesStatus && matchesTab;
  });

  const handleExport = (exportFormat: 'csv' | 'excel' | 'pdf') => {
    try {
      const dataToExport = filteredReservations.map(res => ({
        confirmationNumber: res.confirmationNumber,
        guestName: res.guest ? `${res.guest.firstName} ${res.guest.lastName}` : 'N/A',
        guestEmail: res.guest?.email || 'N/A',
        roomNumber: res.room?.roomNumber || 'N/A',
        roomType: res.room?.type.replace('-', ' ') || 'N/A',
        checkInDate: format(new Date(res.checkInDate), 'MMM dd, yyyy'),
        checkOutDate: format(new Date(res.checkOutDate), 'MMM dd, yyyy'),
        adults: res.adults,
        children: res.children,
        status: res.status.replace('-', ' ').toUpperCase(),
        ratePerNight: res.ratePerNight,
        totalAmount: res.totalAmount,
        paidAmount: res.paidAmount,
        paymentStatus: res.paymentStatus.toUpperCase(),
        paymentMethod: res.paymentMethod || 'N/A',
        source: res.source || 'N/A',
        createdAt: format(new Date(res.createdAt), 'MMM dd, yyyy'),
      }));

      const columns: ExportColumn[] = [
        { header: 'Confirmation #', key: 'confirmationNumber', width: 20 },
        { header: 'Guest Name', key: 'guestName', width: 25 },
        { header: 'Guest Email', key: 'guestEmail', width: 30 },
        { header: 'Room Number', key: 'roomNumber', width: 15 },
        { header: 'Room Type', key: 'roomType', width: 20 },
        { header: 'Check-In', key: 'checkInDate', width: 20 },
        { header: 'Check-Out', key: 'checkOutDate', width: 20 },
        { header: 'Adults', key: 'adults', width: 10 },
        { header: 'Children', key: 'children', width: 10 },
        { header: 'Status', key: 'status', width: 15 },
        { header: 'Rate/Night (AED)', key: 'ratePerNight', width: 18, formatter: (val) => val.toLocaleString() },
        { header: 'Total Amount (AED)', key: 'totalAmount', width: 20, formatter: (val) => val.toLocaleString() },
        { header: 'Paid Amount (AED)', key: 'paidAmount', width: 20, formatter: (val) => val.toLocaleString() },
        { header: 'Payment Status', key: 'paymentStatus', width: 18 },
        { header: 'Payment Method', key: 'paymentMethod', width: 18 },
        { header: 'Source', key: 'source', width: 15 },
        { header: 'Created At', key: 'createdAt', width: 20 },
      ];

      exportData(
        dataToExport,
        columns,
        `reservations-export-${format(new Date(), 'yyyy-MM-dd')}`,
        exportFormat as 'csv' | 'excel' | 'pdf',
        'Reservations Report'
      );

      toast.success(`Reservations exported to ${exportFormat.toUpperCase()} successfully`);
    } catch (error) {
      toast.error('Failed to export reservations');
      console.error('Export error:', error);
    }
  };

  // Calculate stats for tabs
  const stats = {
    all: reservations.length,
    arrivals: enrichedReservations.filter(res => {
      const checkIn = new Date(res.checkInDate);
      checkIn.setHours(0, 0, 0, 0);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return checkIn.getTime() === today.getTime() && res.status === 'confirmed';
    }).length,
    departures: enrichedReservations.filter(res => {
      const checkOut = new Date(res.checkOutDate);
      checkOut.setHours(0, 0, 0, 0);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return checkOut.getTime() === today.getTime() && res.status === 'checked-in';
    }).length,
    inHouse: enrichedReservations.filter(res => res.status === 'checked-in').length,
    upcoming: enrichedReservations.filter(res => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return res.status === 'confirmed' && new Date(res.checkInDate) > today;
    }).length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reservations</h1>
          <p className="text-muted-foreground">
            Manage hotel reservations and bookings
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleExport('csv')}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('excel')}>
                Export as Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('pdf')}>
                Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button onClick={() => setIsNewReservationOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Reservation
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by confirmation number, guest name, email, or room..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as ReservationStatus | 'all')}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="checked-in">Checked In</SelectItem>
              <SelectItem value="checked-out">Checked Out</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="no-show">No Show</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all" className="relative">
            All
            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
              {stats.all}
            </span>
          </TabsTrigger>
          <TabsTrigger value="arrivals" className="relative">
            Arrivals
            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
              {stats.arrivals}
            </span>
          </TabsTrigger>
          <TabsTrigger value="departures" className="relative">
            Departures
            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
              {stats.departures}
            </span>
          </TabsTrigger>
          <TabsTrigger value="in-house" className="relative">
            In-House
            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
              {stats.inHouse}
            </span>
          </TabsTrigger>
          <TabsTrigger value="upcoming" className="relative">
            Upcoming
            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
              {stats.upcoming}
            </span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          <ReservationsTable reservations={filteredReservations} />
        </TabsContent>
      </Tabs>

      {/* New Reservation Dialog */}
      <NewReservationDialog 
        open={isNewReservationOpen} 
        onOpenChange={setIsNewReservationOpen}
      />
    </div>
  );
}
