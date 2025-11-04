"use client"

import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { Room } from '@/types';
import { toast } from 'sonner';

interface DeleteRoomDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room: Room | null;
  onDeleted?: () => void;
}

export const DeleteRoomDialog = ({ open, onOpenChange, room, onDeleted }: DeleteRoomDialogProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteRoom = useReservationStore(state => state.deleteRoom);
  const reservations = useReservationStore(state => state.reservations);

  if (!room) return null;

  const hasActiveReservations = reservations.some(
    res => res.roomId === room.id && 
    (res.status === 'confirmed' || res.status === 'checked-in')
  );

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteRoom(room.id);
      toast.success('Room deleted successfully');
      onOpenChange(false);
      if (onDeleted) onDeleted();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete room');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Room {room.roomNumber}?</AlertDialogTitle>
          <AlertDialogDescription>
            {hasActiveReservations ? (
              <>
                This room cannot be deleted because it has active reservations.
                Please check out or cancel all reservations first.
              </>
            ) : (
              <>
                This action cannot be undone. This will permanently delete room {room.roomNumber} 
                ({room.type.replace('-', ' ')}) from the system.
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          {!hasActiveReservations && (
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? 'Deleting...' : 'Delete Room'}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
