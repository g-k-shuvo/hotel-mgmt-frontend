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
import { useUserStore } from '@/lib/stores/user-store';
import { User } from '@/types';
import { toast } from 'sonner';

interface DeleteUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  onDeleted?: () => void;
}

export const DeleteUserDialog = ({ open, onOpenChange, user, onDeleted }: DeleteUserDialogProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteUser = useUserStore(state => state.deleteUser);

  if (!user) return null;

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteUser(user.id);
      toast.success('User deleted successfully');
      onOpenChange(false);
      if (onDeleted) onDeleted();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete user');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete User {user.username}?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete user account for{' '}
            <strong>{user.firstName} {user.lastName}</strong> ({user.email}) from the system.
            {user.role === 'admin' && (
              <span className="block mt-2 text-destructive">
                Warning: This is an admin user. Make sure there are other active admin users.
              </span>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isDeleting}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isDeleting ? 'Deleting...' : 'Delete User'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
