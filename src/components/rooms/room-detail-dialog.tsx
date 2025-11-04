"use client"

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BedDouble,
  Users,
  DollarSign,
  Sparkles,
  Calendar,
  CheckCircle,
  Wrench,
  Info,
  Clock
} from 'lucide-react';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { useUserStore } from '@/lib/stores/user-store';
import { Room, RoomStatus, HousekeepingStatus } from '@/types';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Edit } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface RoomDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room: Room;
  onEdit?: () => void;
}

const statusUpdateSchema = z.object({
  status: z.string(),
  housekeepingStatus: z.string(),
  assignedTo: z.string().optional().nullable(),
  notes: z.string().optional(),
});

type StatusUpdateFormData = z.infer<typeof statusUpdateSchema>;

export const RoomDetailDialog = ({ open, onOpenChange, room, onEdit }: RoomDetailDialogProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const updateRoomStatus = useReservationStore(state => state.updateRoomStatus);
  const assignHousekeeper = useReservationStore(state => state.assignHousekeeper);
  const reservations = useReservationStore(state => state.reservations);
  const guests = useReservationStore(state => state.guests);
  const allUsers = useUserStore(state => state.users);
  
  // Get housekeeping staff - memoized to avoid infinite loops
  const housekeepingStaff = allUsers.filter(u => u.role === 'housekeeping' && u.isActive);

  const {
    handleSubmit,
    setValue,
    watch,
  } = useForm<StatusUpdateFormData>({
    resolver: zodResolver(statusUpdateSchema),
    defaultValues: {
      status: room.status,
      housekeepingStatus: room.housekeepingStatus,
      assignedTo: room.assignedTo || null,
    },
  });

  const selectedStatus = watch('status');
  const selectedHousekeepingStatus = watch('housekeepingStatus');
  const selectedHousekeeper = watch('assignedTo');
  
  const assignedHousekeeper = room.assignedTo 
    ? useUserStore.getState().getUserById(room.assignedTo)
    : null;
  
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  // Find current/upcoming reservations for this room
  const roomReservations = reservations
    .filter(r => r.roomId === room.id && (r.status === 'checked-in' || r.status === 'confirmed'))
    .sort((a, b) => new Date(a.checkInDate).getTime() - new Date(b.checkInDate).getTime());

  const currentReservation = roomReservations.find(r => r.status === 'checked-in');
  const nextReservation = roomReservations.find(r => r.status === 'confirmed');

  const currentGuest = currentReservation 
    ? guests.find(g => g.id === currentReservation.guestId)
    : null;

  const onSubmit = async (data: StatusUpdateFormData) => {
    setIsSubmitting(true);
    try {
      await updateRoomStatus(
        room.id,
        data.status as RoomStatus,
        data.housekeepingStatus as HousekeepingStatus
      );
      
      // Update housekeeper assignment if changed
      if (data.assignedTo !== room.assignedTo) {
        await assignHousekeeper(room.id, data.assignedTo || null);
      }
      
      toast.success('Room status updated successfully');
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to update room status');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status: RoomStatus) => {
    switch (status) {
      case 'available':
        return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'occupied':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'reserved':
        return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      case 'maintenance':
        return 'bg-red-500/10 text-red-700 dark:text-red-400';
      case 'dirty':
        return 'bg-orange-500/10 text-orange-700 dark:text-orange-400';
      case 'cleaning':
        return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400';
      default:
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="flex items-center gap-2">
                <BedDouble className="h-5 w-5" />
                Room {room.roomNumber}
              </DialogTitle>
              <DialogDescription>
                View and manage room details and status
              </DialogDescription>
            </div>
            {onEdit && (
              <Button variant="outline" size="sm" onClick={onEdit}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Room
              </Button>
            )}
          </div>
        </DialogHeader>

        <Tabs defaultValue="details" className="space-y-4">
          <TabsList>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="status">Update Status</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          {/* Details Tab */}
          <TabsContent value="details" className="space-y-4">
            {/* Current Status */}
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">Current Status</h4>
                  <Badge variant="secondary" className={getStatusColor(room.status)}>
                    {room.status.toUpperCase()}
                  </Badge>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground mb-1">Room Status</p>
                    <p className="font-medium capitalize">{room.status}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Housekeeping Status</p>
                    <p className="font-medium capitalize">
                      {room.housekeepingStatus.replace('-', ' ')}
                    </p>
                  </div>
                  {room.lastCleaned && (
                    <div>
                      <p className="text-muted-foreground mb-1">Last Cleaned</p>
                      <p className="font-medium">
                        {format(new Date(room.lastCleaned), 'MMM dd, yyyy h:mm a')}
                      </p>
                    </div>
                  )}
                  {assignedHousekeeper && (
                    <div>
                      <p className="text-muted-foreground mb-1">Assigned Housekeeper</p>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={assignedHousekeeper.avatar} />
                          <AvatarFallback className="text-xs">
                            {getInitials(assignedHousekeeper.firstName, assignedHousekeeper.lastName)}
                          </AvatarFallback>
                        </Avatar>
                        <p className="font-medium">
                          {assignedHousekeeper.firstName} {assignedHousekeeper.lastName}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Room Information */}
            <Card>
              <CardContent className="p-4 space-y-3">
                <h4 className="font-semibold flex items-center gap-2">
                  <Info className="h-4 w-4" />
                  Room Information
                </h4>
                <Separator />
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground mb-1">Room Number</p>
                    <p className="font-medium">{room.roomNumber}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Floor</p>
                    <p className="font-medium">{room.floor}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Room Type</p>
                    <p className="font-medium capitalize">{room.type.replace('-', ' ')}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Bed Type</p>
                    <p className="font-medium">{room.bedType}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Capacity</p>
                    <p className="font-medium">{room.capacity} guests</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Rate per Night</p>
                    <p className="font-medium">AED {room.ratePerNight.toLocaleString()}</p>
                  </div>
                </div>
                <Separator />
                <div>
                  <p className="text-muted-foreground mb-2">Amenities</p>
                  <div className="flex flex-wrap gap-2">
                    {room.amenities.map((amenity, index) => (
                      <Badge key={index} variant="outline">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Current Guest */}
            {currentReservation && currentGuest && (
              <Card>
                <CardContent className="p-4 space-y-3">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Current Guest
                  </h4>
                  <Separator />
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Guest Name:</span>
                      <span className="font-medium">
                        {currentGuest.firstName} {currentGuest.lastName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Confirmation:</span>
                      <span className="font-mono">{currentReservation.confirmationNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Check-In:</span>
                      <span>{format(new Date(currentReservation.checkInDate), 'MMM dd, yyyy')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Check-Out:</span>
                      <span>{format(new Date(currentReservation.checkOutDate), 'MMM dd, yyyy')}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Next Reservation */}
            {nextReservation && !currentReservation && (
              <Card>
                <CardContent className="p-4 space-y-3">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Next Reservation
                  </h4>
                  <Separator />
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Confirmation:</span>
                      <span className="font-mono">{nextReservation.confirmationNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Arrival:</span>
                      <span>{format(new Date(nextReservation.checkInDate), 'MMM dd, yyyy')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Departure:</span>
                      <span>{format(new Date(nextReservation.checkOutDate), 'MMM dd, yyyy')}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Status Update Tab */}
          <TabsContent value="status">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Card>
                <CardContent className="p-4 space-y-4">
                  <h4 className="font-semibold">Update Room Status</h4>
                  <Separator />
                  
                  {/* Room Status */}
                  <div className="space-y-2">
                    <Label>Room Status</Label>
                    <Select 
                      value={selectedStatus} 
                      onValueChange={(value) => setValue('status', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="available">Available</SelectItem>
                        <SelectItem value="occupied">Occupied</SelectItem>
                        <SelectItem value="reserved">Reserved</SelectItem>
                        <SelectItem value="dirty">Dirty</SelectItem>
                        <SelectItem value="cleaning">Cleaning</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Housekeeping Status */}
                  <div className="space-y-2">
                    <Label>Housekeeping Status</Label>
                    <Select 
                      value={selectedHousekeepingStatus} 
                      onValueChange={(value) => setValue('housekeepingStatus', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="clean">Clean</SelectItem>
                        <SelectItem value="dirty">Dirty</SelectItem>
                        <SelectItem value="inspected">Inspected</SelectItem>
                        <SelectItem value="pickup">Pickup</SelectItem>
                        <SelectItem value="out-of-order">Out of Order</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Assign Housekeeper */}
                  <div className="space-y-2">
                    <Label>Assign Housekeeper</Label>
                    <Select 
                      value={selectedHousekeeper || ''} 
                      onValueChange={(value) => setValue('assignedTo', value || null)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select housekeeper (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Unassigned</SelectItem>
                        {housekeepingStaff.length > 0 ? (
                          housekeepingStaff.map((staff) => (
                            <SelectItem key={staff.id} value={staff.id}>
                              {staff.firstName} {staff.lastName}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="" disabled>No housekeeping staff available</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Assign a housekeeper when room needs cleaning
                    </p>
                  </div>

                  {/* Quick Actions */}
                  <div className="space-y-2">
                    <Label>Quick Actions</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setValue('status', 'available');
                          setValue('housekeepingStatus', 'clean');
                        }}
                      >
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Mark Clean & Available
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setValue('status', 'cleaning');
                          setValue('housekeepingStatus', 'dirty');
                          // Prompt to assign housekeeper if not assigned
                          if (!selectedHousekeeper && housekeepingStaff.length > 0) {
                            toast.info('Assign a housekeeper for cleaning');
                          }
                        }}
                      >
                        <Sparkles className="mr-2 h-4 w-4" />
                        Start Cleaning
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setValue('status', 'maintenance');
                          setValue('housekeepingStatus', 'out-of-order');
                        }}
                      >
                        <Wrench className="mr-2 h-4 w-4" />
                        Maintenance Required
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setValue('status', 'available');
                          setValue('housekeepingStatus', 'inspected');
                        }}
                      >
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Inspection Complete
                      </Button>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes (Optional)</Label>
                    <Textarea
                      id="notes"
                      placeholder="Add any notes about this status change..."
                      rows={3}
                      onChange={(e) => setValue('notes', e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Updating...' : 'Update Status'}
                </Button>
              </div>
            </form>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            <Card>
              <CardContent className="p-4">
                <h4 className="font-semibold mb-4 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Recent Activity
                </h4>
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No activity history available</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
