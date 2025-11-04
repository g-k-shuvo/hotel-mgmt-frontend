"use client"

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useFolioStore } from '@/lib/stores/folio-store';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { 
  ChevronLeft,
  Plus,
  CreditCard,
  Receipt,
  Download,
  Printer,
  DollarSign,
  Calendar,
  User,
  FileText
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const chargeSchema = z.object({
  description: z.string().min(1, "Description is required"),
  amount: z.number().min(0.01, "Amount must be greater than 0"),
  category: z.string().min(1, "Category is required"),
});

const paymentSchema = z.object({
  amount: z.number().min(0.01, "Amount must be greater than 0"),
  method: z.string().min(1, "Payment method is required"),
  notes: z.string().optional(),
});

type ChargeFormData = z.infer<typeof chargeSchema>;
type PaymentFormData = z.infer<typeof paymentSchema>;

export default function FolioDetailPage() {
  const params = useParams();
  const router = useRouter();
  const folioId = params.id as string;
  
  const [chargeDialogOpen, setChargeDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const folios = useFolioStore(state => state.folios);
  const addCharge = useFolioStore(state => state.addCharge);
  const addPayment = useFolioStore(state => state.addPayment);
  const closeFolio = useFolioStore(state => state.closeFolio);
  
  const guests = useReservationStore(state => state.guests);
  const reservations = useReservationStore(state => state.reservations);
  const rooms = useReservationStore(state => state.rooms);
  
  const folio = folios.find(f => f.id === folioId);
  const guest = folio ? guests.find(g => g.id === folio.guestId) : null;
  const reservation = folio ? reservations.find(r => r.id === folio.reservationId) : null;
  const room = reservation ? rooms.find(r => r.id === reservation.roomId) : null;

  const {
    register: registerCharge,
    handleSubmit: handleSubmitCharge,
    formState: { errors: chargeErrors },
    reset: resetCharge,
  } = useForm<ChargeFormData>({
    resolver: zodResolver(chargeSchema),
  });

  const {
    register: registerPayment,
    handleSubmit: handleSubmitPayment,
    formState: { errors: paymentErrors },
    reset: resetPayment,
    setValue: setPaymentValue,
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
  });

  if (!folio || !guest || !reservation) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">Folio not found</h2>
          <Button onClick={() => router.push('/billing')}>
            Back to Billing
          </Button>
        </div>
      </div>
    );
  }

  const onSubmitCharge = async (data: ChargeFormData) => {
    setIsSubmitting(true);
    try {
      await addCharge(folioId, {
        description: data.description,
        amount: data.amount,
        category: data.category as any,
        date: new Date().toISOString(),
        postedBy: 'user-3', // Current user
      });
      toast.success('Charge added successfully');
      setChargeDialogOpen(false);
      resetCharge();
    } catch (error) {
      toast.error('Failed to add charge');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmitPayment = async (data: PaymentFormData) => {
    setIsSubmitting(true);
    try {
      await addPayment(folioId, {
        amount: data.amount,
        method: data.method as any,
        date: new Date().toISOString(),
        processedBy: 'user-3', // Current user
        notes: data.notes,
      });
      toast.success('Payment recorded successfully');
      setPaymentDialogOpen(false);
      resetPayment();
    } catch (error) {
      toast.error('Failed to record payment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseFolio = async () => {
    if (folio.balance > 0) {
      toast.error('Cannot close folio with outstanding balance');
      return;
    }
    try {
      await closeFolio(folioId);
      toast.success('Folio closed successfully');
    } catch (error) {
      toast.error('Failed to close folio');
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'room':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'food':
        return 'bg-orange-500/10 text-orange-700 dark:text-orange-400';
      case 'beverage':
        return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      case 'service':
        return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'tax':
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
      case 'other':
        return 'bg-amber-500/10 text-amber-700 dark:text-amber-400';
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
          onClick={() => router.push('/billing')}
          className="mb-4"
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Billing
        </Button>
        
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold tracking-tight">Folio Details</h1>
              <Badge 
                variant="secondary" 
                className={folio.status === 'open' 
                  ? 'bg-green-500/10 text-green-700 dark:text-green-400'
                  : 'bg-gray-500/10 text-gray-700 dark:text-gray-400'
                }
              >
                {folio.status.toUpperCase()}
              </Badge>
            </div>
            <p className="text-muted-foreground">Folio ID: {folio.id}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Printer className="mr-2 h-4 w-4" />
              Print
            </Button>
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Download
            </Button>
          </div>
        </div>
      </div>

      {/* Guest & Reservation Info */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold">Guest Information</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div>
                <p className="text-muted-foreground">Name</p>
                <p className="font-medium">{guest.firstName} {guest.lastName}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Email</p>
                <p className="font-medium">{guest.email}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Phone</p>
                <p className="font-medium">{guest.phone}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Calendar className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="font-semibold">Reservation Details</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div>
                <p className="text-muted-foreground">Confirmation</p>
                <p className="font-medium font-mono">{reservation.confirmationNumber}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Room</p>
                <p className="font-medium">Room {room?.roomNumber}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Dates</p>
                <p className="font-medium">
                  {format(new Date(reservation.checkInDate), 'MMM dd')} - {format(new Date(reservation.checkOutDate), 'MMM dd, yyyy')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-green-500/10">
                <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-semibold">Balance Summary</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Charges</span>
                <span className="font-medium">AED {folio.totalCharges.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Payments</span>
                <span className="font-medium text-green-600">
                  AED {folio.totalPayments.toLocaleString()}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="font-semibold">Balance Due</span>
                <span className={`font-bold text-lg ${folio.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  AED {folio.balance.toLocaleString()}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charges */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5" />
              Charges
            </CardTitle>
            {folio.status === 'open' && (
              <Button size="sm" onClick={() => setChargeDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Charge
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Posted By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {folio?.charges?.length > 0 ? (
                  folio.charges.map((charge, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        {format(new Date(charge.date), 'MMM dd, yyyy h:mm a')}
                      </TableCell>
                      <TableCell className="font-medium">{charge.description}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={getCategoryColor(charge.category)}>
                          {charge.category.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        AED {charge.amount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {charge.postedBy}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      No charges recorded.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Payments */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payments
            </CardTitle>
            {folio.status === 'open' && (
              <Button size="sm" onClick={() => setPaymentDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Payment
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Processed By</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {folio.payments?.length > 0 ? (
                  folio.payments.map((payment, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        {format(new Date(payment.date), 'MMM dd, yyyy h:mm a')}
                      </TableCell>
                      <TableCell className="capitalize">
                        {payment.method.replace('-', ' ')}
                      </TableCell>
                      <TableCell className="text-right font-medium text-green-600">
                        AED {payment.amount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {payment.processedBy}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {payment.notes || '-'}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      No payments recorded.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      {folio.status === 'open' && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold mb-1">Folio Actions</h3>
                <p className="text-sm text-muted-foreground">
                  Close this folio when all charges are settled
                </p>
              </div>
              <Button 
                onClick={handleCloseFolio}
                disabled={folio.balance > 0}
              >
                <FileText className="mr-2 h-4 w-4" />
                Close Folio
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Charge Dialog */}
      <Dialog open={chargeDialogOpen} onOpenChange={setChargeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Charge</DialogTitle>
            <DialogDescription>
              Add a new charge to this folio
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitCharge(onSubmitCharge)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Input
                id="description"
                placeholder="e.g., Room Service, Minibar"
                {...registerCharge('description')}
              />
              {chargeErrors.description && (
                <p className="text-sm text-red-500">{chargeErrors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (AED) *</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  {...registerCharge('amount', { valueAsNumber: true })}
                />
                {chargeErrors.amount && (
                  <p className="text-sm text-red-500">{chargeErrors.amount.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select onValueChange={(value) => registerCharge('category').onChange({ target: { value } })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="room">Room</SelectItem>
                    <SelectItem value="food">Food</SelectItem>
                    <SelectItem value="beverage">Beverage</SelectItem>
                    <SelectItem value="service">Service</SelectItem>
                    <SelectItem value="tax">Tax</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {chargeErrors.category && (
                  <p className="text-sm text-red-500">{chargeErrors.category.message}</p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setChargeDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Adding...' : 'Add Charge'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Payment Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              Record a payment for this folio
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitPayment(onSubmitPayment)} className="space-y-4">
            <div className="p-4 rounded-lg bg-muted">
              <div className="flex justify-between mb-2">
                <span className="text-sm text-muted-foreground">Balance Due:</span>
                <span className="font-bold text-lg">AED {folio.balance.toLocaleString()}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment-amount">Amount (AED) *</Label>
              <div className="flex gap-2">
                <Input
                  id="payment-amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  {...registerPayment('amount', { valueAsNumber: true })}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPaymentValue('amount', folio.balance)}
                >
                  Full Amount
                </Button>
              </div>
              {paymentErrors.amount && (
                <p className="text-sm text-red-500">{paymentErrors.amount.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="method">Payment Method *</Label>
              <Select onValueChange={(value) => registerPayment('method').onChange({ target: { value } })}>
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
              {paymentErrors.method && (
                <p className="text-sm text-red-500">{paymentErrors.method.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Add any notes about this payment..."
                rows={3}
                {...registerPayment('notes')}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setPaymentDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Recording...' : 'Record Payment'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
