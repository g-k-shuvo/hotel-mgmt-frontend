"use client"

import { useParams, useRouter } from 'next/navigation';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  ChevronLeft,
  Edit,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  Star,
  Building,
  FileText,
  User,
  Clock,
  DollarSign,
  Bed
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { useState } from 'react';
import { EditGuestDialog } from '@/components/guests/edit-guest-dialog';
import { UploadDocumentDialog } from '@/components/guests/upload-document-dialog';

export default function GuestProfilePage() {
  const params = useParams();
  const router = useRouter();
  const guestId = params.id as string;
  
  const [isEditGuestOpen, setIsEditGuestOpen] = useState(false);
  const [isUploadDocumentOpen, setIsUploadDocumentOpen] = useState(false);
  
  const guests = useReservationStore(state => state.guests);
  const reservations = useReservationStore(state => state.reservations);
  const rooms = useReservationStore(state => state.rooms);
  
  const guest = guests.find(g => g.id === guestId);
  
  if (!guest) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">Guest not found</h2>
          <Button onClick={() => router.push('/guests')}>
            Back to Guests
          </Button>
        </div>
      </div>
    );
  }

  // Get guest's reservations
  const guestReservations = reservations
    .filter(r => r.guestId === guestId)
    .sort((a, b) => new Date(b.checkInDate).getTime() - new Date(a.checkInDate).getTime());

  // Calculate stats
  const totalStays = guestReservations.filter(r => r.status === 'checked-out').length;
  const totalSpent = guestReservations
    .filter(r => r.status === 'checked-out')
    .reduce((sum, r) => sum + r.totalAmount, 0);
  const totalNights = guestReservations
    .filter(r => r.status === 'checked-out')
    .reduce((sum, r) => {
      return sum + differenceInDays(new Date(r.checkOutDate), new Date(r.checkInDate));
    }, 0);
  const upcomingReservations = guestReservations.filter(r => 
    r.status === 'confirmed' && new Date(r.checkInDate) > new Date()
  );
  const currentReservation = guestReservations.find(r => r.status === 'checked-in');

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'checked-in':
        return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'checked-out':
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
      case 'cancelled':
        return 'bg-red-500/10 text-red-700 dark:text-red-400';
      default:
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push('/guests')}
          className="mb-4"
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Guests
        </Button>
        
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                {getInitials(guest.firstName, guest.lastName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold tracking-tight">
                  {guest.firstName} {guest.lastName}
                </h1>
                {guest.vipStatus && (
                  <Star className="h-6 w-6 text-amber-500 fill-amber-500" />
                )}
              </div>
              <p className="text-muted-foreground">
                Guest ID: {guest.id}
              </p>
            </div>
          </div>
          <Button onClick={() => setIsEditGuestOpen(true)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Profile
          </Button>
        </div>
      </div>

      {/* Edit Guest Dialog */}
      <EditGuestDialog
        open={isEditGuestOpen}
        onOpenChange={setIsEditGuestOpen}
        guest={guest || null}
      />

      {/* Upload Document Dialog */}
      <UploadDocumentDialog
        open={isUploadDocumentOpen}
        onOpenChange={setIsUploadDocumentOpen}
        guestId={guestId}
      />

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-500/10">
                <Bed className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Stays</p>
                <p className="text-2xl font-bold">{totalStays}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-green-500/10">
                <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Spent</p>
                <p className="text-2xl font-bold">AED {totalSpent.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-500/10">
                <Clock className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Nights</p>
                <p className="text-2xl font-bold">{totalNights}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-amber-500/10">
                <Calendar className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Upcoming</p>
                <p className="text-2xl font-bold">{upcomingReservations.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="history">Stay History</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    Email
                  </div>
                  <p className="font-medium">{guest.email}</p>
                </div>
                <Separator />
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    Phone
                  </div>
                  <p className="font-medium">{guest.phone}</p>
                </div>
                <Separator />
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    Address
                  </div>
                  <p className="font-medium">
                    {guest.address || 'N/A'}
                    {guest.city && `, ${guest.city}`}
                    {guest.postalCode && ` ${guest.postalCode}`}
                  </p>
                  <p className="text-sm text-muted-foreground">{guest.country}</p>
                </div>
              </CardContent>
            </Card>

            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Date of Birth</p>
                  <p className="font-medium">
                    {guest.dateOfBirth ? format(new Date(guest.dateOfBirth), 'MMM dd, yyyy') : 'N/A'}
                  </p>
                </div>
                <Separator />
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Nationality</p>
                  <p className="font-medium">{guest.nationality || 'N/A'}</p>
                </div>
                <Separator />
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">ID Type</p>
                  <p className="font-medium capitalize">
                    {guest.idType?.replace('-', ' ') || 'N/A'}
                  </p>
                </div>
                <Separator />
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">ID Number</p>
                  <p className="font-medium">{guest.idNumber || 'N/A'}</p>
                </div>
              </CardContent>
            </Card>

            {/* Company Information */}
            {guest.company && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    Company Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium">{guest.company}</p>
                </CardContent>
              </Card>
            )}

            {/* Current/Upcoming Reservations */}
            {(currentReservation || upcomingReservations.length > 0) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Current & Upcoming
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {currentReservation && (
                    <div className="p-3 rounded-lg bg-green-500/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Currently Staying</span>
                        <Badge variant="secondary" className="bg-green-500/10 text-green-700 dark:text-green-400">
                          CHECKED IN
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Room {rooms.find(r => r.id === currentReservation.roomId)?.roomNumber}
                      </p>
                      <p className="text-sm">
                        Until {format(new Date(currentReservation.checkOutDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  )}
                  {upcomingReservations.slice(0, 2).map((res) => {
                    const room = rooms.find(r => r.id === res.roomId);
                    return (
                      <div key={res.id} className="p-3 rounded-lg border space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{res.confirmationNumber}</span>
                          <Badge variant="secondary" className="bg-blue-500/10 text-blue-700 dark:text-blue-400">
                            CONFIRMED
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Room {room?.roomNumber}
                        </p>
                        <p className="text-sm">
                          {format(new Date(res.checkInDate), 'MMM dd')} - {format(new Date(res.checkOutDate), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Stay History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Reservation History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Confirmation</TableHead>
                    <TableHead>Room</TableHead>
                    <TableHead>Check-In</TableHead>
                    <TableHead>Check-Out</TableHead>
                    <TableHead>Nights</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {guestReservations.length > 0 ? (
                    guestReservations.map((res) => {
                      const room = rooms.find(r => r.id === res.roomId);
                      const nights = differenceInDays(new Date(res.checkOutDate), new Date(res.checkInDate));
                      
                      return (
                        <TableRow 
                          key={res.id}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => router.push(`/reservations/${res.id}`)}
                        >
                          <TableCell className="font-mono">{res.confirmationNumber}</TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">Room {room?.roomNumber}</div>
                              <div className="text-sm text-muted-foreground capitalize">
                                {room?.type.replace('-', ' ')}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{format(new Date(res.checkInDate), 'MMM dd, yyyy')}</TableCell>
                          <TableCell>{format(new Date(res.checkOutDate), 'MMM dd, yyyy')}</TableCell>
                          <TableCell>{nights}</TableCell>
                          <TableCell className="font-medium">
                            AED {res.totalAmount.toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={getStatusColor(res.status)}>
                              {res.status.replace('-', ' ').toUpperCase()}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        No reservation history found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preferences Tab */}
        <TabsContent value="preferences">
          <Card>
            <CardHeader>
              <CardTitle>Guest Preferences</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {guest.notes ? (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Special Requests</p>
                    <p className="p-4 rounded-lg bg-muted">{guest.notes}</p>
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No preferences recorded</p>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-4"
                      onClick={() => setIsEditGuestOpen(true)}
                    >
                      Add Preferences
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Guest Documents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No documents uploaded</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-4"
                  onClick={() => setIsUploadDocumentOpen(true)}
                >
                  Upload Document
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notes Tab */}
        <TabsContent value="notes">
          <Card>
            <CardHeader>
              <CardTitle>Internal Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {guest.notes ? (
                  <div className="p-4 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground mb-2">
                      Added on {format(new Date(guest.createdAt), 'MMM dd, yyyy')}
                    </p>
                    <p>{guest.notes}</p>
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No notes added</p>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-4"
                      onClick={() => setIsEditGuestOpen(true)}
                    >
                      Add Note
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
