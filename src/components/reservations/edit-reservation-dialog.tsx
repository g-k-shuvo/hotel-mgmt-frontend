"use client"

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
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
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Loader2 } from 'lucide-react';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { Reservation, ReservationStatus, PaymentMethod, PaymentStatus } from '@/types';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface EditReservationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reservation: Reservation | null;
  onSuccess?: () => void;
}

const reservationSchema = z.object({
  checkInDate: z.date({
    required_error: 'Check-in date is required',
  }),
  checkOutDate: z.date({
    required_error: 'Check-out date is required',
  }),
  adults: z.number().min(1, 'At least 1 adult required').max(10),
  children: z.number().min(0).max(10),
  status: z.enum(['confirmed', 'checked-in', 'checked-out', 'cancelled', 'no-show', 'pending']),
  ratePerNight: z.number().min(0, 'Rate must be positive'),
  totalAmount: z.number().min(0, 'Total amount must be positive'),
  paidAmount: z.number().min(0),
  paymentStatus: z.enum(['pending', 'partial', 'paid', 'refunded']),
  paymentMethod: z.enum(['cash', 'credit-card', 'debit-card', 'bank-transfer', 'corporate']).optional(),
  specialRequests: z.string().optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
}).refine((data) => data.checkOutDate > data.checkInDate, {
  message: 'Check-out date must be after check-in date',
  path: ['checkOutDate'],
}).refine((data) => data.paidAmount <= data.totalAmount, {
  message: 'Paid amount cannot exceed total amount',
  path: ['paidAmount'],
});

type ReservationFormData = z.infer<typeof reservationSchema>;

export function EditReservationDialog({
  open,
  onOpenChange,
  reservation,
  onSuccess,
}: EditReservationDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const updateReservation = useReservationStore(state => state.updateReservation);
  const rooms = useReservationStore(state => state.rooms);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<ReservationFormData>({
    resolver: zodResolver(reservationSchema),
  });

  const checkInDate = watch('checkInDate');
  const checkOutDate = watch('checkOutDate');
  const ratePerNight = watch('ratePerNight');
  const checkInDateValue = watch('checkInDate');
  const checkOutDateValue = watch('checkOutDate');

  // Calculate total amount when dates or rate change
  useEffect(() => {
    if (checkInDate && checkOutDate && ratePerNight) {
      const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
      if (nights > 0) {
        setValue('totalAmount', nights * ratePerNight);
      }
    }
  }, [checkInDate, checkOutDate, ratePerNight, setValue]);

  // Populate form when reservation changes
  useEffect(() => {
    if (reservation) {
      reset({
        checkInDate: new Date(reservation.checkInDate),
        checkOutDate: new Date(reservation.checkOutDate),
        adults: reservation.adults,
        children: reservation.children,
        status: reservation.status,
        ratePerNight: reservation.ratePerNight,
        totalAmount: reservation.totalAmount,
        paidAmount: reservation.paidAmount,
        paymentStatus: reservation.paymentStatus,
        paymentMethod: reservation.paymentMethod,
        specialRequests: reservation.specialRequests,
        source: reservation.source,
        notes: reservation.notes,
      });
    }
  }, [reservation, reset]);

  const onSubmit = async (data: ReservationFormData) => {
    if (!reservation) return;

    setIsSubmitting(true);
    try {
      await updateReservation(reservation.id, {
        checkInDate: data.checkInDate,
        checkOutDate: data.checkOutDate,
        adults: data.adults,
        children: data.children,
        status: data.status,
        ratePerNight: data.ratePerNight,
        totalAmount: data.totalAmount,
        paidAmount: data.paidAmount,
        paymentStatus: data.paymentStatus,
        paymentMethod: data.paymentMethod,
        specialRequests: data.specialRequests,
        source: data.source,
        notes: data.notes,
      });

      toast.success('Reservation updated successfully');
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toast.error('Failed to update reservation');
      console.error('Error updating reservation:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!reservation) return null;

  const nights = checkInDate && checkOutDate
    ? Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Reservation</DialogTitle>
          <DialogDescription>
            Update reservation details for {reservation.confirmationNumber}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Dates */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Dates & Guests</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="checkInDate">Check-In Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !checkInDateValue && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {checkInDateValue ? format(checkInDateValue, 'PPP') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={checkInDateValue}
                      onSelect={(date) => setValue('checkInDate', date!)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {errors.checkInDate && (
                  <p className="text-sm text-destructive">{errors.checkInDate.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="checkOutDate">Check-Out Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !checkOutDateValue && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {checkOutDateValue ? format(checkOutDateValue, 'PPP') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={checkOutDateValue}
                      onSelect={(date) => setValue('checkOutDate', date!)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {errors.checkOutDate && (
                  <p className="text-sm text-destructive">{errors.checkOutDate.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="adults">Adults *</Label>
                <Input
                  id="adults"
                  type="number"
                  min="1"
                  max="10"
                  {...register('adults', { valueAsNumber: true })}
                />
                {errors.adults && (
                  <p className="text-sm text-destructive">{errors.adults.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="children">Children</Label>
                <Input
                  id="children"
                  type="number"
                  min="0"
                  max="10"
                  {...register('children', { valueAsNumber: true })}
                />
                {errors.children && (
                  <p className="text-sm text-destructive">{errors.children.message}</p>
                )}
              </div>

              {nights > 0 && (
                <div className="md:col-span-2 p-3 bg-muted rounded-md">
                  <p className="text-sm text-muted-foreground">
                    Duration: <span className="font-medium">{nights} night{nights !== 1 ? 's' : ''}</span>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Status</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="status">Reservation Status *</Label>
                <Select
                  value={watch('status')}
                  onValueChange={(value) => setValue('status', value as ReservationStatus)}
                >
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="checked-in">Checked In</SelectItem>
                    <SelectItem value="checked-out">Checked Out</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="no-show">No Show</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
                {errors.status && (
                  <p className="text-sm text-destructive">{errors.status.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="source">Source</Label>
                <Input
                  id="source"
                  {...register('source')}
                  placeholder="Direct, Booking.com, etc."
                />
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Pricing & Payment</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ratePerNight">Rate per Night (AED) *</Label>
                <Input
                  id="ratePerNight"
                  type="number"
                  min="0"
                  step="0.01"
                  {...register('ratePerNight', { valueAsNumber: true })}
                />
                {errors.ratePerNight && (
                  <p className="text-sm text-destructive">{errors.ratePerNight.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="totalAmount">Total Amount (AED) *</Label>
                <Input
                  id="totalAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  {...register('totalAmount', { valueAsNumber: true })}
                  readOnly
                  className="bg-muted"
                />
                {errors.totalAmount && (
                  <p className="text-sm text-destructive">{errors.totalAmount.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="paidAmount">Paid Amount (AED) *</Label>
                <Input
                  id="paidAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  {...register('paidAmount', { valueAsNumber: true })}
                />
                {errors.paidAmount && (
                  <p className="text-sm text-destructive">{errors.paidAmount.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentStatus">Payment Status *</Label>
                <Select
                  value={watch('paymentStatus')}
                  onValueChange={(value) => setValue('paymentStatus', value as PaymentStatus)}
                >
                  <SelectTrigger id="paymentStatus">
                    <SelectValue placeholder="Select payment status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                  </SelectContent>
                </Select>
                {errors.paymentStatus && (
                  <p className="text-sm text-destructive">{errors.paymentStatus.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Payment Method</Label>
                <Select
                  value={watch('paymentMethod') || ''}
                  onValueChange={(value) => setValue('paymentMethod', value as PaymentMethod)}
                >
                  <SelectTrigger id="paymentMethod">
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="credit-card">Credit Card</SelectItem>
                    <SelectItem value="debit-card">Debit Card</SelectItem>
                    <SelectItem value="bank-transfer">Bank Transfer</SelectItem>
                    <SelectItem value="corporate">Corporate</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {watch('totalAmount') > 0 && watch('paidAmount') >= 0 && (
                <div className="md:col-span-2 p-3 bg-muted rounded-md">
                  <p className="text-sm text-muted-foreground">
                    Balance Due: <span className="font-medium">AED {(watch('totalAmount') - watch('paidAmount')).toLocaleString()}</span>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Notes & Requests</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="specialRequests">Special Requests</Label>
                <Textarea
                  id="specialRequests"
                  {...register('specialRequests')}
                  placeholder="Any special requests or preferences..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Internal Notes</Label>
                <Textarea
                  id="notes"
                  {...register('notes')}
                  placeholder="Internal notes about this reservation..."
                  rows={3}
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

