"use client"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Search,
  LogIn,
  LogOut,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  Calendar,
  User,
  CreditCard,
  FileText,
  Home
} from 'lucide-react';
import { format } from 'date-fns';
import { CheckInDialog } from '@/components/check-in-out/check-in-dialog';
import { CheckOutDialog } from '@/components/check-in-out/check-out-dialog';
import { toast } from 'sonner';

export default function CheckInOutPage() {
  const router = useRouter();
  const reservations = useReservationStore(state => state.reservations);
  const guests = useReservationStore(state => state.guests);
  const rooms = useReservationStore(state => state.rooms);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReservation, setSelectedReservation] = useState<string | null>(null);
  const [checkInDialogOpen, setCheckInDialogOpen] = useState(false);
  const [checkOutDialogOpen, setCheckOutDialogOpen] = useState(false);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get arrivals (confirmed reservations checking in today)
  const arrivals = reservations.filter(res => {
    const checkIn = new Date(res.checkInDate);
    checkIn.setHours(0, 0, 0, 0);
    return checkIn.getTime() === today.getTime() && res.status === 'confirmed';
  });

  // Get departures (checked-in guests checking out today)
  const departures = reservations.filter(res => {
    const checkOut = new Date(res.checkOutDate);
    checkOut.setHours(0, 0, 0, 0);
    return checkOut.getTime() === today.getTime() && res.status === 'checked-in';
  });

  // Get in-house guests
  const inHouse = reservations.filter(res => res.status === 'checked-in');

  // Enrich with guest and room data
  const enrichData = (resList: typeof reservations) => {
    return resList.map(res => ({
      ...res,
      guest: guests.find(g => g.id === res.guestId),
      room: rooms.find(r => r.id === res.roomId)
    }));
  };

  const enrichedArrivals = enrichData(arrivals);
  const enrichedDepartures = enrichData(departures);
  const enrichedInHouse = enrichData(inHouse);

  // Filter by search
  const filterBySearch = (data: typeof enrichedArrivals) => {
    if (!searchQuery) return data;
    const query = searchQuery.toLowerCase();
    return data.filter(res => 
      res.confirmationNumber.toLowerCase().includes(query) ||
      res.guest?.firstName.toLowerCase().includes(query) ||
      res.guest?.lastName.toLowerCase().includes(query) ||
      res.guest?.email.toLowerCase().includes(query) ||
      res.room?.roomNumber.includes(searchQuery)
    );
  };

  const filteredArrivals = filterBySearch(enrichedArrivals);
  const filteredDepartures = filterBySearch(enrichedDepartures);
  const filteredInHouse = filterBySearch(enrichedInHouse);

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName || !lastName) return 'G';
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const handleCheckIn = (reservationId: string) => {
    setSelectedReservation(reservationId);
    setCheckInDialogOpen(true);
  };

  const handleCheckOut = (reservationId: string) => {
    setSelectedReservation(reservationId);
    setCheckOutDialogOpen(true);
  };

  const renderReservationRow = (res: typeof enrichedArrivals[0], showAction: 'check-in' | 'check-out') => (
    <TableRow key={res.id} className="hover:bg-muted/50">
      <TableCell>
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback className="bg-primary/10 text-primary">
              {getInitials(res.guest?.firstName, res.guest?.lastName)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium">
              {res.guest?.firstName} {res.guest?.lastName}
            </div>
            <div className="text-sm text-muted-foreground">{res.guest?.email}</div>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <div className="font-mono">{res.confirmationNumber}</div>
      </TableCell>
      <TableCell>
        <div className="font-medium">Room {res.room?.roomNumber}</div>
        <div className="text-sm text-muted-foreground capitalize">
          {res.room?.type.replace('-', ' ')}
        </div>
      </TableCell>
      <TableCell>
        <div>{format(new Date(res.checkInDate), 'MMM dd, yyyy')}</div>
        <div className="text-sm text-muted-foreground">{format(new Date(res.checkInDate), 'h:mm a')}</div>
      </TableCell>
      <TableCell>
        <div>{format(new Date(res.checkOutDate), 'MMM dd, yyyy')}</div>
        <div className="text-sm text-muted-foreground">{format(new Date(res.checkOutDate), 'h:mm a')}</div>
      </TableCell>
      <TableCell>
        <div>{res.adults + res.children}</div>
        <div className="text-sm text-muted-foreground">
          {res.adults} adults{res.children > 0 && `, ${res.children} children`}
        </div>
      </TableCell>
      <TableCell className="text-right">
        {showAction === 'check-in' ? (
          <Button onClick={() => handleCheckIn(res.id)}>
            <LogIn className="mr-2 h-4 w-4" />
            Check In
          </Button>
        ) : (
          <Button onClick={() => handleCheckOut(res.id)}>
            <LogOut className="mr-2 h-4 w-4" />
            Check Out
          </Button>
        )}
      </TableCell>
    </TableRow>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Check-In / Check-Out</h1>
          <p className="text-muted-foreground">
            Manage guest arrivals and departures
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-500/10">
                <LogIn className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Expected Arrivals</p>
                <p className="text-2xl font-bold">{arrivals.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-orange-500/10">
                <LogOut className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Expected Departures</p>
                <p className="text-2xl font-bold">{departures.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-green-500/10">
                <Home className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">In-House Guests</p>
                <p className="text-2xl font-bold">{inHouse.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-500/10">
                <CheckCircle className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed Today</p>
                <p className="text-2xl font-bold">
                  {reservations.filter(r => {
                    const updated = new Date(r.updatedAt);
                    updated.setHours(0, 0, 0, 0);
                    return updated.getTime() === today.getTime() && 
                           (r.status === 'checked-in' || r.status === 'checked-out');
                  }).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by confirmation number, guest name, email, or room..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="arrivals" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="arrivals" className="relative">
            Arrivals Today
            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
              {filteredArrivals.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="departures" className="relative">
            Departures Today
            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
              {filteredDepartures.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="in-house" className="relative">
            In-House
            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
              {filteredInHouse.length}
            </span>
          </TabsTrigger>
        </TabsList>

        {/* Arrivals Tab */}
        <TabsContent value="arrivals">
          <Card>
            <CardHeader>
              <CardTitle>Expected Arrivals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Guest</TableHead>
                      <TableHead>Confirmation</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Check-In</TableHead>
                      <TableHead>Check-Out</TableHead>
                      <TableHead>Guests</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredArrivals.length > 0 ? (
                      filteredArrivals.map(res => renderReservationRow(res, 'check-in'))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                          {searchQuery ? 'No arrivals match your search.' : 'No arrivals expected today.'}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Departures Tab */}
        <TabsContent value="departures">
          <Card>
            <CardHeader>
              <CardTitle>Expected Departures</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Guest</TableHead>
                      <TableHead>Confirmation</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Check-In</TableHead>
                      <TableHead>Check-Out</TableHead>
                      <TableHead>Guests</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDepartures.length > 0 ? (
                      filteredDepartures.map(res => renderReservationRow(res, 'check-out'))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                          {searchQuery ? 'No departures match your search.' : 'No departures expected today.'}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* In-House Tab */}
        <TabsContent value="in-house">
          <Card>
            <CardHeader>
              <CardTitle>In-House Guests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Guest</TableHead>
                      <TableHead>Confirmation</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Checked In</TableHead>
                      <TableHead>Check-Out</TableHead>
                      <TableHead>Guests</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInHouse.length > 0 ? (
                      filteredInHouse.map(res => (
                        <TableRow 
                          key={res.id} 
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => router.push(`/reservations/${res.id}`)}
                        >
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar>
                                <AvatarFallback className="bg-primary/10 text-primary">
                                  {getInitials(res.guest?.firstName, res.guest?.lastName)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium">
                                  {res.guest?.firstName} {res.guest?.lastName}
                                </div>
                                <div className="text-sm text-muted-foreground">{res.guest?.email}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="font-mono">{res.confirmationNumber}</div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">Room {res.room?.roomNumber}</div>
                            <div className="text-sm text-muted-foreground capitalize">
                              {res.room?.type.replace('-', ' ')}
                            </div>
                          </TableCell>
                          <TableCell>
                            {format(new Date(res.checkInDate), 'MMM dd, yyyy')}
                          </TableCell>
                          <TableCell>
                            {format(new Date(res.checkOutDate), 'MMM dd, yyyy')}
                          </TableCell>
                          <TableCell>
                            {res.adults + res.children}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant="secondary" className="bg-green-500/10 text-green-700 dark:text-green-400">
                              IN-HOUSE
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                          {searchQuery ? 'No in-house guests match your search.' : 'No guests currently in-house.'}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Check-In Dialog */}
      {selectedReservation && (
        <CheckInDialog
          open={checkInDialogOpen}
          onOpenChange={setCheckInDialogOpen}
          reservationId={selectedReservation}
        />
      )}

      {/* Check-Out Dialog */}
      {selectedReservation && (
        <CheckOutDialog
          open={checkOutDialogOpen}
          onOpenChange={setCheckOutDialogOpen}
          reservationId={selectedReservation}
        />
      )}
    </div>
  );
}
