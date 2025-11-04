"use client"

import { useState, useEffect } from 'react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { Room, RoomType, RoomStatus, HousekeepingStatus } from '@/types';
import { toast } from 'sonner';
import { Edit } from 'lucide-react';

interface EditRoomDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room: Room | null;
}

const roomSchema = z.object({
  roomNumber: z.string().min(1, 'Room number is required'),
  floor: z.number().min(1, 'Floor must be at least 1').max(100, 'Floor cannot exceed 100'),
  type: z.enum(['standard', 'deluxe', 'suite', 'presidential', 'garden-view', 'golf-view']),
  status: z.enum(['available', 'occupied', 'reserved', 'maintenance', 'dirty', 'cleaning']),
  housekeepingStatus: z.enum(['clean', 'dirty', 'inspected', 'pickup', 'out-of-order']),
  capacity: z.number().min(1, 'Capacity must be at least 1').max(10, 'Capacity cannot exceed 10'),
  bedType: z.string().min(1, 'Bed type is required'),
  ratePerNight: z.number().min(0, 'Rate must be positive'),
  amenities: z.array(z.string()).optional(),
  description: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
});

type RoomFormData = z.infer<typeof roomSchema>;

const commonAmenities = [
  'WiFi',
  'TV',
  'Mini Bar',
  'Coffee Maker',
  'Balcony',
  'Safe',
  'Bathrobe',
  'Nespresso',
  'Garden View',
  'Golf View',
  'Living Room',
  'Kitchen',
  'Dining Room',
  'Private Pool',
  'Jacuzzi',
  'Butler Service',
];

export const EditRoomDialog = ({ open, onOpenChange, room }: EditRoomDialogProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const updateRoom = useReservationStore(state => state.updateRoom);
  const rooms = useReservationStore(state => state.rooms);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<RoomFormData>({
    resolver: zodResolver(roomSchema),
    defaultValues: {
      roomNumber: '',
      floor: 1,
      type: 'standard',
      status: 'available',
      housekeepingStatus: 'clean',
      capacity: 2,
      bedType: 'Queen',
      ratePerNight: 150,
      amenities: [],
      description: '',
      imageUrl: '',
    },
  });

  useEffect(() => {
    if (room) {
      setValue('roomNumber', room.roomNumber);
      setValue('floor', room.floor);
      setValue('type', room.type);
      setValue('status', room.status);
      setValue('housekeepingStatus', room.housekeepingStatus);
      setValue('capacity', room.capacity);
      setValue('bedType', room.bedType);
      setValue('ratePerNight', room.ratePerNight);
      setValue('amenities', room.amenities || []);
      setValue('description', room.description || '');
      setValue('imageUrl', room.imageUrl || '');
    }
  }, [room, setValue]);

  const selectedAmenities = watch('amenities') || [];

  const toggleAmenity = (amenity: string) => {
    const current = selectedAmenities;
    if (current.includes(amenity)) {
      setValue('amenities', current.filter(a => a !== amenity));
    } else {
      setValue('amenities', [...current, amenity]);
    }
  };

  const onSubmit = async (data: RoomFormData) => {
    if (!room) return;

    // Check if room number already exists (excluding current room)
    const roomExists = rooms.some(r => r.roomNumber === data.roomNumber && r.id !== room.id);
    if (roomExists) {
      toast.error('Room number already exists');
      return;
    }

    setIsSubmitting(true);
    try {
      await updateRoom(room.id, {
        roomNumber: data.roomNumber,
        floor: data.floor,
        type: data.type,
        status: data.status,
        housekeepingStatus: data.housekeepingStatus,
        capacity: data.capacity,
        bedType: data.bedType,
        ratePerNight: data.ratePerNight,
        amenities: data.amenities || [],
        description: data.description || undefined,
        imageUrl: data.imageUrl || undefined,
      });
      
      toast.success('Room updated successfully');
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to update room');
      console.error('Update room error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!room) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="h-5 w-5" />
            Edit Room {room.roomNumber}
          </DialogTitle>
          <DialogDescription>
            Update room information and settings
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Basic Information */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="roomNumber">Room Number *</Label>
              <Input
                id="roomNumber"
                {...register('roomNumber')}
                placeholder="101"
              />
              {errors.roomNumber && (
                <p className="text-sm text-destructive">{errors.roomNumber.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="floor">Floor *</Label>
              <Input
                id="floor"
                type="number"
                {...register('floor', { valueAsNumber: true })}
                min={1}
                max={100}
              />
              {errors.floor && (
                <p className="text-sm text-destructive">{errors.floor.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Room Type *</Label>
              <Select
                value={watch('type')}
                onValueChange={(value) => setValue('type', value as RoomType)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select room type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="deluxe">Deluxe</SelectItem>
                  <SelectItem value="suite">Suite</SelectItem>
                  <SelectItem value="presidential">Presidential</SelectItem>
                  <SelectItem value="garden-view">Garden View</SelectItem>
                  <SelectItem value="golf-view">Golf View</SelectItem>
                </SelectContent>
              </Select>
              {errors.type && (
                <p className="text-sm text-destructive">{errors.type.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="bedType">Bed Type *</Label>
              <Input
                id="bedType"
                {...register('bedType')}
                placeholder="Queen, King, etc."
              />
              {errors.bedType && (
                <p className="text-sm text-destructive">{errors.bedType.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity (Guests) *</Label>
              <Input
                id="capacity"
                type="number"
                {...register('capacity', { valueAsNumber: true })}
                min={1}
                max={10}
              />
              {errors.capacity && (
                <p className="text-sm text-destructive">{errors.capacity.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="ratePerNight">Rate per Night (AED) *</Label>
              <Input
                id="ratePerNight"
                type="number"
                {...register('ratePerNight', { valueAsNumber: true })}
                min={0}
                step="0.01"
              />
              {errors.ratePerNight && (
                <p className="text-sm text-destructive">{errors.ratePerNight.message}</p>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Room Status *</Label>
              <Select
                value={watch('status')}
                onValueChange={(value) => setValue('status', value as RoomStatus)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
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
              {errors.status && (
                <p className="text-sm text-destructive">{errors.status.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="housekeepingStatus">Housekeeping Status *</Label>
              <Select
                value={watch('housekeepingStatus')}
                onValueChange={(value) => setValue('housekeepingStatus', value as HousekeepingStatus)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select housekeeping status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="clean">Clean</SelectItem>
                  <SelectItem value="dirty">Dirty</SelectItem>
                  <SelectItem value="inspected">Inspected</SelectItem>
                  <SelectItem value="pickup">Pickup</SelectItem>
                  <SelectItem value="out-of-order">Out of Order</SelectItem>
                </SelectContent>
              </Select>
              {errors.housekeepingStatus && (
                <p className="text-sm text-destructive">{errors.housekeepingStatus.message}</p>
              )}
            </div>
          </div>

          {/* Amenities */}
          <div className="space-y-2">
            <Label>Amenities</Label>
            <div className="grid grid-cols-3 gap-3 p-4 border rounded-md">
              {commonAmenities.map((amenity) => (
                <div key={amenity} className="flex items-center space-x-2">
                  <Checkbox
                    id={`amenity-${amenity}`}
                    checked={selectedAmenities.includes(amenity)}
                    onCheckedChange={() => toggleAmenity(amenity)}
                  />
                  <Label
                    htmlFor={`amenity-${amenity}`}
                    className="text-sm font-normal cursor-pointer"
                  >
                    {amenity}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Room description..."
              rows={3}
            />
          </div>

          {/* Image URL */}
          <div className="space-y-2">
            <Label htmlFor="imageUrl">Image URL</Label>
            <Input
              id="imageUrl"
              type="url"
              {...register('imageUrl')}
              placeholder="https://example.com/room-image.jpg"
            />
            {errors.imageUrl && (
              <p className="text-sm text-destructive">{errors.imageUrl.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Updating...' : 'Update Room'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
