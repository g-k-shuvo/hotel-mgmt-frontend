"use client"

import { useParams, useRouter } from 'next/navigation';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { useFolioStore } from '@/lib/stores/folio-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  User,
  BedDouble,
  DollarSign,
  FileText,
  Clock,
  Building,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { useState } from 'react';
import { ReservationStatus } from '@/types';
import { EditReservationDialog } from '@/components/reservations/edit-reservation-dialog';

export default function ReservationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const reservationId = params.id as string;

  const [isEditReservationOpen, setIsEditReservationOpen] = useState(false);

  const reservations = useReservationStore(state => state.reservations);
  const guests = useReservationStore(state => state.guests);
  const rooms = useReservationStore(state => state.rooms);
  const folios = useFolioStore(state => state.folios);

  const reservation = reservations.find(r => r.id === reservationId);
  const guest = reservation ? guests.find(g => g.id === reservation.guestId) : null;
  const room = reservation ? rooms.find(r => r.id === reservation.roomId) : null;
  const folio = reservation ? folios.find(f => f.reservationId === reservationId) : null;

  if (!reservation || !guest || !room) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">Reservation not found</h2>
          <Button onClick={() => router.push('/reservations')}>
            Back to Reservations
          </Button>
        </div>
      </div>
    );
  }

  const nights = differenceInDays(new Date(reservation.checkOutDate), new Date(reservation.checkInDate));
  const balanceDue = reservation.totalAmount - reservation.paidAmount;

  const getStatusColor = (status: ReservationStatus) => {
    switch (status) {
      case 'confirmed':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'checked-in':
        return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'checked-out':
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
      case 'cancelled':
        return 'bg-red-500/10 text-red-700 dark:text-red-400';
      case 'no-show':
        return 'bg-orange-500/10 text-orange-700 dark:text-orange-400';
      default:
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push('/reservations')}
          className="mb-4"
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Reservations
        </Button>

        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold tracking-tight">
                {reservation.confirmationNumber}
              </h1>
              <Badge variant="secondary" className={getStatusColor(reservation.status)}>
                {reservation.status.replace('-', ' ').toUpperCase()}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              Reservation Details
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline">
              <FileText className="mr-2 h-4 w-4" />
              Print
            </Button>
            <Button onClick={() => setIsEditReservationOpen(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Reservation
            </Button>
          </div>
        </div>
      </div>

      {/* Edit Reservation Dialog */}
      <EditReservationDialog
        open={isEditReservationOpen}
        onOpenChange={setIsEditReservationOpen}
        reservation={reservation || null}
      />

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-500/10">
                <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Nights</p>
                <p className="text-2xl font-bold">{nights}</p>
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
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="text-2xl font-bold">AED {reservation.totalAmount.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-500/10">
                <CreditCard className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Paid Amount</p>
                <p className="text-2xl font-bold">AED {reservation.paidAmount.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-orange-500/10">
                <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Balance Due</p>
                <p className="text-2xl font-bold">AED {balanceDue.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="guest">Guest Information</TabsTrigger>
          <TabsTrigger value="room">Room Details</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Reservation Details */}
            <Card>
              <CardHeader>
                <CardTitle>Reservation Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Confirmation Number</span>
                    <span className="font-mono font-medium">{reservation.confirmationNumber}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Check-In Date</span>
                    <span className="font-medium">{format(new Date(reservation.checkInDate), 'MMM dd, yyyy')}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Check-Out Date</span>
                    <span className="font-medium">{format(new Date(reservation.checkOutDate), 'MMM dd, yyyy')}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Adults</span>
                    <span className="font-medium">{reservation.adults}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Children</span>
                    <span className="font-medium">{reservation.children}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Rate per Night</span>
                    <span className="font-medium">AED {reservation.ratePerNight.toLocaleString()}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Source</span>
                    <span className="font-medium capitalize">{reservation.source || 'Direct'}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Payment Status</span>
                    <Badge variant={reservation.paymentStatus === 'paid' ? 'default' : 'secondary'}>
                      {reservation.paymentStatus.toUpperCase()}
                    </Badge>
                  </div>
                  {reservation.paymentMethod && (
                    <>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Payment Method</span>
                        <span className="font-medium capitalize">{reservation.paymentMethod.replace('-', ' ')}</span>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Room Information */}
            <Card>
              <CardHeader>
                <CardTitle>Room Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Room Number</span>
                    <span className="font-medium text-lg">Room {room.roomNumber}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Room Type</span>
                    <span className="font-medium capitalize">{room.type.replace('-', ' ')}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Floor</span>
                    <span className="font-medium">Floor {room.floor}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Room Status</span>
                    <Badge variant="secondary">{room.status}</Badge>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Bed Type</span>
                    <span className="font-medium">{room.bedType}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Capacity</span>
                    <span className="font-medium">{room.capacity} guests</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Special Requests */}
          {reservation.specialRequests && (
            <Card>
              <CardHeader>
                <CardTitle>Special Requests</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{reservation.specialRequests}</p>
              </CardContent>
            </Card>
          )}

          {/* Notes */}
          {reservation.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Internal Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{reservation.notes}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Guest Information Tab */}
        <TabsContent value="guest" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Guest Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-primary/10 text-primary text-xl">
                    {getInitials(guest.firstName, guest.lastName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {guest.firstName} {guest.lastName}
                      {guest.vipStatus && (
                        <span className="ml-2 text-amber-500">★</span>
                      )}
                    </h3>
                    <p className="text-sm text-muted-foreground">Guest ID: {guest.id}</p>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        Email
                      </div>
                      <p className="font-medium">{guest.email}</p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        Phone
                      </div>
                      <p className="font-medium">{guest.phone}</p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        Country
                      </div>
                      <p className="font-medium">{guest.country}</p>
                    </div>

                    {guest.company && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Building className="h-4 w-4" />
                          Company
                        </div>
                        <p className="font-medium">{guest.company}</p>
                      </div>
                    )}
                  </div>

                  <div className="pt-4">
                    <Button variant="outline" onClick={() => router.push(`/guests/${guest.id}`)}>
                      View Guest Profile
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Room Details Tab */}
        <TabsContent value="room" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Room Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Room Number</p>
                  <p className="text-2xl font-bold">Room {room.roomNumber}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Room Type</p>
                  <p className="text-lg font-medium capitalize">{room.type.replace('-', ' ')}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Floor</p>
                  <p className="text-lg font-medium">Floor {room.floor}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge variant="secondary" className="capitalize">{room.status}</Badge>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Bed Type</p>
                  <p className="text-lg font-medium">{room.bedType}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Capacity</p>
                  <p className="text-lg font-medium">{room.capacity} guests</p>
                </div>
              </div>

              {room.amenities && room.amenities.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Amenities</p>
                    <div className="flex flex-wrap gap-2">
                      {room.amenities.map((amenity, index) => (
                        <Badge key={index} variant="outline">
                          {amenity}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {room.description && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Description</p>
                    <p className="text-sm">{room.description}</p>
                  </div>
                </>
              )}

              <div className="pt-4">
                <Button variant="outline" onClick={() => router.push('/rooms')}>
                  View All Rooms
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Billing Tab */}
        <TabsContent value="billing" className="space-y-4">
          {folio ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Folio: {folio.id}</CardTitle>
                  <Button onClick={() => router.push(`/billing/${folio.id}`)}>
                    View Full Folio
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Charges</p>
                      <p className="text-xl font-bold">AED {folio.totalCharges.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Payments</p>
                      <p className="text-xl font-bold">AED {folio.totalPayments.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Balance</p>
                      <p className="text-xl font-bold">AED {folio.balance.toLocaleString()}</p>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <p className="text-sm font-medium mb-2">Recent Transactions</p>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {folio.transactions.slice(-5).map((transaction) => (
                          <TableRow key={transaction.id}>
                            <TableCell>{format(new Date(transaction.date), 'MMM dd, yyyy')}</TableCell>
                            <TableCell>{transaction.description}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="capitalize">
                                {transaction.category.replace('-', ' ')}
                              </Badge>
                            </TableCell>
                            <TableCell className={`text-right font-medium ${transaction.isCredit ? 'text-green-600' : 'text-red-600'}`}>
                              {transaction.isCredit ? '+' : '-'}AED {transaction.amount.toLocaleString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50 text-muted-foreground" />
                <p className="text-muted-foreground mb-4">No folio found for this reservation</p>
                <Button variant="outline">Create Folio</Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

