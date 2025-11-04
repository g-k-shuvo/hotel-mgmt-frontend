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
  DialogFooter,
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
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  User,
  CreditCard,
  FileText,
  CheckCircle,
  AlertCircle,
  Calendar,
  BedDouble,
  Users
} from 'lucide-react';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { format, differenceInDays } from 'date-fns';
import { toast } from 'sonner';
import { PaymentMethod } from '@/types';

interface CheckInDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reservationId: string;
}

const checkInSchema = z.object({
  idVerified: z.boolean().refine(val => val === true, {
    message: "ID verification is required",
  }),
  paymentMethod: z.string().optional(),
  depositAmount: z.number().min(0).optional(),
  specialRequests: z.string().optional(),
  signature: z.string().min(1, "Guest signature is required"),
});

type CheckInFormData = z.infer<typeof checkInSchema>;

export const CheckInDialog = ({ open, onOpenChange, reservationId }: CheckInDialogProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  
  const checkIn = useReservationStore(state => state.checkIn);
  const getReservationWithDetails = useReservationStore(state => state.getReservationWithDetails);
  const updateReservation = useReservationStore(state => state.updateReservation);
  
  const reservation = getReservationWithDetails(reservationId);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<CheckInFormData>({
    resolver: zodResolver(checkInSchema),
    defaultValues: {
      idVerified: false,
      depositAmount: 0,
    },
  });

  const idVerified = watch('idVerified');

  if (!reservation) {
    return null;
  }

  const nights = differenceInDays(
    new Date(reservation.checkOutDate),
    new Date(reservation.checkInDate)
  );

  const onSubmit = async (data: CheckInFormData) => {
    setIsSubmitting(true);
    try {
      // Update reservation with check-in details
      await updateReservation(reservationId, {
        paymentMethod: data.paymentMethod as PaymentMethod,
        specialRequests: data.specialRequests,
      });

      // Check in the guest
      await checkIn(reservationId);

      toast.success(`${reservation.guest.firstName} ${reservation.guest.lastName} checked in successfully!`);
      onOpenChange(false);
      setStep(1);
    } catch (error) {
      toast.error('Failed to check in guest');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setStep(1);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Check-In Guest</DialogTitle>
          <DialogDescription>
            Complete the check-in process for {reservation.guest.firstName} {reservation.guest.lastName}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {step === 1 ? (
            <>
              {/* Reservation Summary */}
              <Card>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">Reservation Details</h4>
                    <Badge variant="secondary" className="bg-blue-500/10 text-blue-700 dark:text-blue-400">
                      {reservation.confirmationNumber}
                    </Badge>
                  </div>
                  <Separator />
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground mb-1">Guest</p>
                      <p className="font-medium">
                        {reservation.guest.firstName} {reservation.guest.lastName}
                      </p>
                      <p className="text-muted-foreground">{reservation.guest.email}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Room</p>
                      <p className="font-medium">Room {reservation.room.roomNumber}</p>
                      <p className="text-muted-foreground capitalize">
                        {reservation.room.type.replace('-', ' ')}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Check-In</p>
                      <p className="font-medium">
                        {format(new Date(reservation.checkInDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Check-Out</p>
                      <p className="font-medium">
                        {format(new Date(reservation.checkOutDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Duration</p>
                      <p className="font-medium">{nights} night{nights > 1 ? 's' : ''}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Guests</p>
                      <p className="font-medium">
                        {reservation.adults} adult{reservation.adults > 1 ? 's' : ''}
                        {reservation.children > 0 && `, ${reservation.children} child${reservation.children > 1 ? 'ren' : ''}`}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Rate per Night</p>
                      <p className="font-medium">AED {reservation.ratePerNight.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Total Amount</p>
                      <p className="font-medium text-lg">AED {reservation.totalAmount.toLocaleString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* ID Verification */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    <h4 className="font-semibold">ID Verification</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>ID Type</Label>
                        <p className="font-medium capitalize mt-1">
                          {reservation.guest.idType?.replace('-', ' ') || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <Label>ID Number</Label>
                        <p className="font-medium mt-1">{reservation.guest.idNumber || 'N/A'}</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-2 p-3 rounded-lg bg-muted">
                      <Checkbox
                        id="idVerified"
                        checked={idVerified}
                        onCheckedChange={(checked) => setValue('idVerified', checked as boolean)}
                      />
                      <div className="grid gap-1.5 leading-none">
                        <label
                          htmlFor="idVerified"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          ID Document Verified
                        </label>
                        <p className="text-sm text-muted-foreground">
                          I have verified the guest's identification document
                        </p>
                      </div>
                    </div>
                    {errors.idVerified && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.idVerified.message}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Payment Information */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    <h4 className="font-semibold">Payment Information</h4>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Payment Method</Label>
                      <Select onValueChange={(value) => setValue('paymentMethod', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="credit-card">Credit Card</SelectItem>
                          <SelectItem value="debit-card">Debit Card</SelectItem>
                          <SelectItem value="cash">Cash</SelectItem>
                          <SelectItem value="bank-transfer">Bank Transfer</SelectItem>
                          <SelectItem value="corporate">Corporate Account</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="depositAmount">Security Deposit (Optional)</Label>
                      <Input
                        id="depositAmount"
                        type="number"
                        min="0"
                        placeholder="0"
                        {...register('depositAmount', { valueAsNumber: true })}
                      />
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-blue-500/10 text-sm">
                    <p className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                      Payment Summary
                    </p>
                    <div className="space-y-1 text-blue-800 dark:text-blue-200">
                      <div className="flex justify-between">
                        <span>Total Amount:</span>
                        <span>AED {reservation.totalAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Already Paid:</span>
                        <span>AED {reservation.paidAmount.toLocaleString()}</span>
                      </div>
                      <Separator className="my-2" />
                      <div className="flex justify-between font-semibold">
                        <span>Balance Due:</span>
                        <span>
                          AED {(reservation.totalAmount - reservation.paidAmount).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Special Requests */}
              <div className="space-y-2">
                <Label htmlFor="specialRequests">Special Requests / Notes</Label>
                <Textarea
                  id="specialRequests"
                  {...register('specialRequests')}
                  placeholder="Any additional notes or special requests..."
                  rows={3}
                />
              </div>

              <div className="flex justify-between gap-2">
                <Button type="button" variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
                <Button type="button" onClick={() => setStep(2)} disabled={!idVerified}>
                  Continue to Signature
                </Button>
              </div>
            </>
          ) : (
            <>
              {/* Signature Step */}
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="text-center space-y-2">
                    <CheckCircle className="h-12 w-12 mx-auto text-green-600" />
                    <h4 className="text-lg font-semibold">Guest Signature Required</h4>
                    <p className="text-sm text-muted-foreground">
                      Please have the guest sign below to confirm check-in
                    </p>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <Label htmlFor="signature">Guest Signature *</Label>
                    <Input
                      id="signature"
                      {...register('signature')}
                      placeholder="Guest full name as signature"
                    />
                    {errors.signature && (
                      <p className="text-sm text-red-500">{errors.signature.message}</p>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>By signing, the guest confirms:</p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>Acceptance of hotel terms and conditions</li>
                      <li>Accuracy of provided information</li>
                      <li>Agreement to room charges and rates</li>
                      <li>Responsibility for room and amenities</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-between gap-2">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Checking In...' : 'Complete Check-In'}
                </Button>
              </div>
            </>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
};
