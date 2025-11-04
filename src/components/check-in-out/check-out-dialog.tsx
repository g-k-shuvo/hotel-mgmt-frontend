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
  CreditCard,
  FileText,
  CheckCircle,
  AlertCircle,
  DollarSign,
  Receipt,
  Home
} from 'lucide-react';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { useFolioStore } from '@/lib/stores/folio-store';
import { format, differenceInDays } from 'date-fns';
import { toast } from 'sonner';
import { PaymentMethod } from '@/types';

interface CheckOutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reservationId: string;
}

const checkOutSchema = z.object({
  roomInspected: z.boolean().refine(val => val === true, {
    message: "Room inspection is required",
  }),
  paymentMethod: z.string().min(1, "Payment method is required"),
  paymentAmount: z.number().min(0),
  minibarCharges: z.number().min(0).optional(),
  additionalCharges: z.number().min(0).optional(),
  damageCharges: z.number().min(0).optional(),
  notes: z.string().optional(),
});

type CheckOutFormData = z.infer<typeof checkOutSchema>;

export const CheckOutDialog = ({ open, onOpenChange, reservationId }: CheckOutDialogProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  
  const checkOut = useReservationStore(state => state.checkOut);
  const updateReservation = useReservationStore(state => state.updateReservation);
  const getReservationWithDetails = useReservationStore(state => state.getReservationWithDetails);
  const getFolioByReservation = useFolioStore(state => state.getFolioByReservation);
  
  const reservation = getReservationWithDetails(reservationId);
  const folio = getFolioByReservation(reservationId);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<CheckOutFormData>({
    resolver: zodResolver(checkOutSchema),
    defaultValues: {
      roomInspected: false,
      minibarCharges: 0,
      additionalCharges: 0,
      damageCharges: 0,
      paymentAmount: 0,
    },
  });

  const roomInspected = watch('roomInspected');
  const minibarCharges = watch('minibarCharges') || 0;
  const additionalCharges = watch('additionalCharges') || 0;
  const damageCharges = watch('damageCharges') || 0;

  if (!reservation) {
    return null;
  }

  const nights = differenceInDays(
    new Date(reservation.checkOutDate),
    new Date(reservation.checkInDate)
  );

  // Calculate charges
  const roomCharges = reservation.totalAmount;
  const folioCharges = folio?.balance || 0;
  const additionalTotal = minibarCharges + additionalCharges + damageCharges;
  const grandTotal = roomCharges + folioCharges + additionalTotal;
  const alreadyPaid = reservation.paidAmount;
  const balanceDue = grandTotal - alreadyPaid;

  const onSubmit = async (data: CheckOutFormData) => {
    setIsSubmitting(true);
    try {
      // Update reservation with final payment
      await updateReservation(reservationId, {
        paidAmount: reservation.paidAmount + data.paymentAmount,
        paymentStatus: data.paymentAmount >= balanceDue ? 'paid' : 'partial',
        paymentMethod: data.paymentMethod as PaymentMethod,
        notes: data.notes,
      });

      // Check out the guest
      await checkOut(reservationId);

      toast.success(`${reservation.guest.firstName} ${reservation.guest.lastName} checked out successfully!`);
      onOpenChange(false);
      setStep(1);
    } catch (error) {
      toast.error('Failed to check out guest');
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
          <DialogTitle>Check-Out Guest</DialogTitle>
          <DialogDescription>
            Complete the check-out process for {reservation.guest.firstName} {reservation.guest.lastName}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {step === 1 ? (
            <>
              {/* Reservation Summary */}
              <Card>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">Stay Summary</h4>
                    <Badge variant="secondary" className="bg-green-500/10 text-green-700 dark:text-green-400">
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
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Room</p>
                      <p className="font-medium">Room {reservation.room.roomNumber}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Check-In Date</p>
                      <p className="font-medium">
                        {format(new Date(reservation.checkInDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Check-Out Date</p>
                      <p className="font-medium">
                        {format(new Date(reservation.checkOutDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Total Nights</p>
                      <p className="font-medium">{nights} night{nights > 1 ? 's' : ''}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Rate per Night</p>
                      <p className="font-medium">AED {reservation.ratePerNight.toLocaleString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Folio Review */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center gap-2">
                    <Receipt className="h-5 w-5" />
                    <h4 className="font-semibold">Charges Summary</h4>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Room Charges ({nights} nights)</span>
                      <span className="font-medium">AED {roomCharges.toLocaleString()}</span>
                    </div>
                    {folio && folio.balance > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Additional Services</span>
                        <span className="font-medium">AED {folioCharges.toLocaleString()}</span>
                      </div>
                    )}
                    <Separator />
                    <div className="flex justify-between font-medium">
                      <span>Subtotal</span>
                      <span>AED {(roomCharges + folioCharges).toLocaleString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Additional Charges */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <h4 className="font-semibold">Additional Charges</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="minibarCharges">Minibar</Label>
                      <Input
                        id="minibarCharges"
                        type="number"
                        min="0"
                        placeholder="0"
                        {...register('minibarCharges', { valueAsNumber: true })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="additionalCharges">Other Services</Label>
                      <Input
                        id="additionalCharges"
                        type="number"
                        min="0"
                        placeholder="0"
                        {...register('additionalCharges', { valueAsNumber: true })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="damageCharges">Damages</Label>
                      <Input
                        id="damageCharges"
                        type="number"
                        min="0"
                        placeholder="0"
                        {...register('damageCharges', { valueAsNumber: true })}
                      />
                    </div>
                  </div>
                  {additionalTotal > 0 && (
                    <div className="p-3 rounded-lg bg-amber-500/10">
                      <div className="flex justify-between text-sm font-medium text-amber-900 dark:text-amber-100">
                        <span>Additional Charges Total:</span>
                        <span>AED {additionalTotal.toLocaleString()}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Room Inspection */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center gap-2">
                    <Home className="h-5 w-5" />
                    <h4 className="font-semibold">Room Inspection</h4>
                  </div>
                  <div className="flex items-start space-x-2 p-3 rounded-lg bg-muted">
                    <Checkbox
                      id="roomInspected"
                      checked={roomInspected}
                      onCheckedChange={(checked) => setValue('roomInspected', checked as boolean)}
                    />
                    <div className="grid gap-1.5 leading-none">
                      <label
                        htmlFor="roomInspected"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Room Inspected
                      </label>
                      <p className="text-sm text-muted-foreground">
                        I have inspected the room and verified its condition
                      </p>
                    </div>
                  </div>
                  {errors.roomInspected && (
                    <p className="text-sm text-red-500 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.roomInspected.message}
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">Checkout Notes</Label>
                <Textarea
                  id="notes"
                  {...register('notes')}
                  placeholder="Any notes about the checkout process..."
                  rows={3}
                />
              </div>

              <div className="flex justify-between gap-2">
                <Button type="button" variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
                <Button type="button" onClick={() => setStep(2)} disabled={!roomInspected}>
                  Continue to Payment
                </Button>
              </div>
            </>
          ) : (
            <>
              {/* Payment Step */}
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    <h4 className="text-lg font-semibold">Final Payment</h4>
                  </div>
                  <Separator />
                  
                  {/* Bill Summary */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Room Charges</span>
                      <span>AED {roomCharges.toLocaleString()}</span>
                    </div>
                    {folioCharges > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Additional Services</span>
                        <span>AED {folioCharges.toLocaleString()}</span>
                      </div>
                    )}
                    {additionalTotal > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Other Charges</span>
                        <span>AED {additionalTotal.toLocaleString()}</span>
                      </div>
                    )}
                    <Separator />
                    <div className="flex justify-between font-medium">
                      <span>Grand Total</span>
                      <span className="text-lg">AED {grandTotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Already Paid</span>
                      <span>AED {alreadyPaid.toLocaleString()}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Balance Due</span>
                      <span className={balanceDue > 0 ? 'text-red-600' : 'text-green-600'}>
                        AED {balanceDue.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Form */}
              {balanceDue > 0 && (
                <Card>
                  <CardContent className="p-4 space-y-4">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5" />
                      <h4 className="font-semibold">Payment Details</h4>
                    </div>
                    <div className="grid gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="paymentMethod">Payment Method *</Label>
                        <Select onValueChange={(value) => setValue('paymentMethod', value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select payment method" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="credit-card">Credit Card</SelectItem>
                            <SelectItem value="debit-card">Debit Card</SelectItem>
                            <SelectItem value="cash">Cash</SelectItem>
                            <SelectItem value="bank-transfer">Bank Transfer</SelectItem>
                            <SelectItem value="corporate">Corporate Account</SelectItem>
                          </SelectContent>
                        </Select>
                        {errors.paymentMethod && (
                          <p className="text-sm text-red-500">{errors.paymentMethod.message}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="paymentAmount">Payment Amount *</Label>
                        <Input
                          id="paymentAmount"
                          type="number"
                          min="0"
                          max={balanceDue}
                          placeholder={balanceDue.toString()}
                          {...register('paymentAmount', { valueAsNumber: true })}
                          onFocus={(e) => {
                            if (watch('paymentAmount') === 0) {
                              setValue('paymentAmount', balanceDue);
                            }
                          }}
                        />
                        {errors.paymentAmount && (
                          <p className="text-sm text-red-500">{errors.paymentAmount.message}</p>
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setValue('paymentAmount', balanceDue)}
                        >
                          Pay Full Amount
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {balanceDue <= 0 && (
                <div className="p-4 rounded-lg bg-green-500/10 text-center">
                  <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-600" />
                  <p className="font-semibold text-green-900 dark:text-green-100">
                    All charges have been settled
                  </p>
                  <p className="text-sm text-green-800 dark:text-green-200 mt-1">
                    Guest can be checked out
                  </p>
                </div>
              )}

              <div className="flex justify-between gap-2">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button type="submit" disabled={isSubmitting || (balanceDue > 0 && !watch('paymentMethod'))}>
                  {isSubmitting ? 'Processing...' : 'Complete Check-Out'}
                </Button>
              </div>
            </>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
};
