"use client"

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, differenceInDays } from 'date-fns';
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
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent } from '@/components/ui/card';
import { 
  CalendarIcon, 
  ChevronRight, 
  ChevronLeft, 
  Check,
  Users,
  BedDouble,
  DollarSign,
  User,
  Mail,
  Phone,
  MapPin,
  CreditCard
} from 'lucide-react';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { Room, Guest, RoomType, PaymentMethod } from '@/types';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface NewReservationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Step 1: Availability Search Schema
const step1Schema = z.object({
  checkInDate: z.date({
    required_error: "Check-in date is required",
  }),
  checkOutDate: z.date({
    required_error: "Check-out date is required",
  }),
  adults: z.number().min(1, "At least 1 adult required").max(10),
  children: z.number().min(0).max(10),
  roomType: z.string().optional(),
}).refine((data) => data.checkOutDate > data.checkInDate, {
  message: "Check-out date must be after check-in date",
  path: ["checkOutDate"],
});

// Step 2: Guest Information Schema
const step2Schema = z.object({
  guestId: z.string().optional(),
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(5, "Phone number is required"),
  country: z.string().min(2, "Country is required"),
});

// Step 3: Rate & Payment Schema
const step3Schema = z.object({
  roomId: z.string().min(1, "Please select a room"),
  ratePerNight: z.number().min(0),
  paymentMethod: z.string().optional(),
  specialRequests: z.string().optional(),
});

type Step1Data = z.infer<typeof step1Schema>;
type Step2Data = z.infer<typeof step2Schema>;
type Step3Data = z.infer<typeof step3Schema>;

export const NewReservationDialog = ({ open, onOpenChange }: NewReservationDialogProps) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<any>({});
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [useExistingGuest, setUseExistingGuest] = useState(true);

  const guests = useReservationStore(state => state.guests);
  const getAvailableRooms = useReservationStore(state => state.getAvailableRooms);
  const createReservation = useReservationStore(state => state.createReservation);
  const createGuest = useReservationStore(state => state.createGuest);
  const isLoading = useReservationStore(state => state.isLoading);

  const {
    register: registerStep1,
    handleSubmit: handleSubmitStep1,
    formState: { errors: errorsStep1 },
    watch: watchStep1,
    setValue: setValueStep1,
  } = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      adults: 2,
      children: 0,
    },
  });

  const {
    register: registerStep2,
    handleSubmit: handleSubmitStep2,
    formState: { errors: errorsStep2 },
    watch: watchStep2,
    setValue: setValueStep2,
  } = useForm<Step2Data>();

  const {
    register: registerStep3,
    handleSubmit: handleSubmitStep3,
    formState: { errors: errorsStep3 },
    watch: watchStep3,
    setValue: setValueStep3,
  } = useForm<Step3Data>();

  const checkInDate = watchStep1('checkInDate');
  const checkOutDate = watchStep1('checkOutDate');
  const selectedGuestId = watchStep2('guestId');
  const selectedRoomId = watchStep3('roomId');

  // Step 1: Search for available rooms
  const onStep1Submit = async (data: Step1Data) => {
    setIsSearching(true);
    try {
      const rooms = getAvailableRooms(data.checkInDate, data.checkOutDate);
      
      // Filter by room type if specified
      const filteredRooms = data.roomType 
        ? rooms.filter(r => r.type === data.roomType)
        : rooms;

      setAvailableRooms(filteredRooms);
      setFormData({ ...formData, ...data });
      
      if (filteredRooms.length === 0) {
        toast.error('No rooms available for selected dates');
        return;
      }
      
      setStep(2);
    } catch (error) {
      toast.error('Failed to search for available rooms');
    } finally {
      setIsSearching(false);
    }
  };

  // Step 2: Guest information
  const onStep2Submit = async (data: Step2Data) => {
    setFormData({ ...formData, ...data });
    setStep(3);
  };

  // Handle existing guest selection
  const handleGuestSelect = (guestId: string) => {
    const guest = guests.find(g => g.id === guestId);
    if (guest) {
      setValueStep2('guestId', guestId);
      setValueStep2('firstName', guest.firstName);
      setValueStep2('lastName', guest.lastName);
      setValueStep2('email', guest.email);
      setValueStep2('phone', guest.phone);
      setValueStep2('country', guest.country);
    }
  };

  // Handle room selection
  const handleRoomSelect = (room: Room) => {
    setSelectedRoom(room);
    setValueStep3('roomId', room.id);
    setValueStep3('ratePerNight', room.ratePerNight);
  };

  // Step 3: Final submission
  const onStep3Submit = async (data: Step3Data) => {
    try {
      // Create guest if new
      let guestId = formData.guestId;
      if (!useExistingGuest || !guestId) {
        const newGuest = await createGuest({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          country: formData.country,
        });
        guestId = newGuest.id;
      }

      // Calculate total
      const nights = differenceInDays(formData.checkOutDate, formData.checkInDate);
      const totalAmount = nights * data.ratePerNight;

      // Create reservation
      await createReservation({
        guestId,
        roomId: data.roomId,
        checkInDate: formData.checkInDate,
        checkOutDate: formData.checkOutDate,
        adults: formData.adults,
        children: formData.children,
        status: 'confirmed',
        ratePerNight: data.ratePerNight,
        totalAmount,
        paidAmount: 0,
        paymentStatus: 'pending',
        paymentMethod: data.paymentMethod as PaymentMethod,
        specialRequests: data.specialRequests,
        source: 'direct',
        createdBy: 'user-3', // Current user
      });

      toast.success('Reservation created successfully!');
      handleClose();
    } catch (error) {
      toast.error('Failed to create reservation');
    }
  };

  const handleClose = () => {
    setStep(1);
    setFormData({});
    setAvailableRooms([]);
    setSelectedRoom(null);
    onOpenChange(false);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <form onSubmit={handleSubmitStep1(onStep1Submit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              {/* Check-in Date */}
              <div className="space-y-2">
                <Label>Check-in Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !checkInDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {checkInDate ? format(checkInDate, 'PPP') : 'Select date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={checkInDate}
                      onSelect={(date) => date && setValueStep1('checkInDate', date)}
                      disabled={(date) => date < new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {errorsStep1.checkInDate && (
                  <p className="text-sm text-red-500">{errorsStep1.checkInDate.message}</p>
                )}
              </div>

              {/* Check-out Date */}
              <div className="space-y-2">
                <Label>Check-out Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !checkOutDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {checkOutDate ? format(checkOutDate, 'PPP') : 'Select date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={checkOutDate}
                      onSelect={(date) => date && setValueStep1('checkOutDate', date)}
                      disabled={(date) => !checkInDate || date <= checkInDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {errorsStep1.checkOutDate && (
                  <p className="text-sm text-red-500">{errorsStep1.checkOutDate.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Adults */}
              <div className="space-y-2">
                <Label htmlFor="adults">Adults *</Label>
                <Input
                  id="adults"
                  type="number"
                  min="1"
                  max="10"
                  {...registerStep1('adults', { valueAsNumber: true })}
                />
                {errorsStep1.adults && (
                  <p className="text-sm text-red-500">{errorsStep1.adults.message}</p>
                )}
              </div>

              {/* Children */}
              <div className="space-y-2">
                <Label htmlFor="children">Children</Label>
                <Input
                  id="children"
                  type="number"
                  min="0"
                  max="10"
                  {...registerStep1('children', { valueAsNumber: true })}
                />
                {errorsStep1.children && (
                  <p className="text-sm text-red-500">{errorsStep1.children.message}</p>
                )}
              </div>
            </div>

            {/* Room Type */}
            <div className="space-y-2">
              <Label>Room Type (Optional)</Label>
              <Select onValueChange={(value) => setValueStep1('roomType', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Any room type" />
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
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSearching}>
                {isSearching ? 'Searching...' : 'Search Availability'}
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </form>
        );

      case 2:
        return (
          <form onSubmit={handleSubmitStep2(onStep2Submit)} className="space-y-6">
            {/* Guest Selection Toggle */}
            <div className="flex items-center gap-4">
              <Button
                type="button"
                variant={useExistingGuest ? 'default' : 'outline'}
                onClick={() => setUseExistingGuest(true)}
                className="flex-1"
              >
                Existing Guest
              </Button>
              <Button
                type="button"
                variant={!useExistingGuest ? 'default' : 'outline'}
                onClick={() => setUseExistingGuest(false)}
                className="flex-1"
              >
                New Guest
              </Button>
            </div>

            {useExistingGuest && (
              <div className="space-y-2">
                <Label>Select Guest *</Label>
                <Select onValueChange={handleGuestSelect} value={selectedGuestId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a guest" />
                  </SelectTrigger>
                  <SelectContent>
                    {guests.map((guest) => (
                      <SelectItem key={guest.id} value={guest.id}>
                        {guest.firstName} {guest.lastName} - {guest.email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  {...registerStep2('firstName')}
                  disabled={useExistingGuest && !!selectedGuestId}
                />
                {errorsStep2.firstName && (
                  <p className="text-sm text-red-500">{errorsStep2.firstName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  {...registerStep2('lastName')}
                  disabled={useExistingGuest && !!selectedGuestId}
                />
                {errorsStep2.lastName && (
                  <p className="text-sm text-red-500">{errorsStep2.lastName.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                {...registerStep2('email')}
                disabled={useExistingGuest && !!selectedGuestId}
              />
              {errorsStep2.email && (
                <p className="text-sm text-red-500">{errorsStep2.email.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  {...registerStep2('phone')}
                  disabled={useExistingGuest && !!selectedGuestId}
                />
                {errorsStep2.phone && (
                  <p className="text-sm text-red-500">{errorsStep2.phone.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">Country *</Label>
                <Input
                  id="country"
                  {...registerStep2('country')}
                  disabled={useExistingGuest && !!selectedGuestId}
                />
                {errorsStep2.country && (
                  <p className="text-sm text-red-500">{errorsStep2.country.message}</p>
                )}
              </div>
            </div>

            <div className="flex justify-between gap-2">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                <ChevronLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button type="submit">
                Continue
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </form>
        );

      case 3:
        const nights = checkInDate && checkOutDate 
          ? differenceInDays(checkOutDate, checkInDate) 
          : 0;
        const totalAmount = selectedRoom ? nights * selectedRoom.ratePerNight : 0;

        return (
          <form onSubmit={handleSubmitStep3(onStep3Submit)} className="space-y-6">
            {/* Available Rooms */}
            <div className="space-y-4">
              <Label>Select Room *</Label>
              <div className="grid gap-4 max-h-[300px] overflow-y-auto">
                {availableRooms.map((room) => (
                  <Card
                    key={room.id}
                    className={cn(
                      "cursor-pointer transition-all hover:shadow-md",
                      selectedRoomId === room.id && "ring-2 ring-primary"
                    )}
                    onClick={() => handleRoomSelect(room)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">Room {room.roomNumber}</h4>
                            <Badge variant="secondary" className="capitalize">
                              {room.type.replace('-', ' ')}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {room.bedType} • Floor {room.floor} • Sleeps {room.capacity}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {room.amenities.slice(0, 3).join(', ')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold">AED {room.ratePerNight}</p>
                          <p className="text-sm text-muted-foreground">per night</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              {errorsStep3.roomId && (
                <p className="text-sm text-red-500">{errorsStep3.roomId.message}</p>
              )}
            </div>

            <Separator />

            {/* Payment Method */}
            <div className="space-y-2">
              <Label>Payment Method</Label>
              <Select onValueChange={(value) => setValueStep3('paymentMethod', value)}>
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
            </div>

            {/* Special Requests */}
            <div className="space-y-2">
              <Label htmlFor="specialRequests">Special Requests</Label>
              <Textarea
                id="specialRequests"
                {...registerStep3('specialRequests')}
                placeholder="Any special requests or preferences..."
                rows={3}
              />
            </div>

            <Separator />

            {/* Summary */}
            {selectedRoom && (
              <Card>
                <CardContent className="p-4 space-y-2">
                  <h4 className="font-semibold">Reservation Summary</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Room:</span>
                      <span className="font-medium">
                        {selectedRoom.roomNumber} - {selectedRoom.type.replace('-', ' ')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Check-in:</span>
                      <span className="font-medium">
                        {checkInDate && format(checkInDate, 'MMM dd, yyyy')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Check-out:</span>
                      <span className="font-medium">
                        {checkOutDate && format(checkOutDate, 'MMM dd, yyyy')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Nights:</span>
                      <span className="font-medium">{nights}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Guests:</span>
                      <span className="font-medium">
                        {formData.adults} Adult{formData.adults > 1 ? 's' : ''}
                        {formData.children > 0 && `, ${formData.children} Child${formData.children > 1 ? 'ren' : ''}`}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-base">
                      <span className="font-semibold">Total Amount:</span>
                      <span className="font-bold text-lg">
                        AED {totalAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex justify-between gap-2">
              <Button type="button" variant="outline" onClick={() => setStep(2)}>
                <ChevronLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Creating...' : 'Confirm Reservation'}
                <Check className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </form>
        );

      default:
        return null;
    }
  };

  const stepTitles = [
    { number: 1, title: 'Availability', icon: CalendarIcon },
    { number: 2, title: 'Guest Info', icon: User },
    { number: 3, title: 'Review & Confirm', icon: Check },
  ];

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Reservation</DialogTitle>
          <DialogDescription>
            Create a new reservation in {stepTitles.length} simple steps
          </DialogDescription>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-6">
          {stepTitles.map((stepInfo, index) => {
            const Icon = stepInfo.icon;
            const isActive = step === stepInfo.number;
            const isCompleted = step > stepInfo.number;

            return (
              <div key={stepInfo.number} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all",
                      isActive && "border-primary bg-primary text-primary-foreground",
                      isCompleted && "border-green-500 bg-green-500 text-white",
                      !isActive && !isCompleted && "border-muted bg-background"
                    )}
                  >
                    {isCompleted ? (
                      <Check className="h-5 w-5" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </div>
                  <span
                    className={cn(
                      "text-xs mt-2 font-medium",
                      isActive && "text-primary",
                      !isActive && "text-muted-foreground"
                    )}
                  >
                    {stepInfo.title}
                  </span>
                </div>
                {index < stepTitles.length - 1 && (
                  <div
                    className={cn(
                      "h-0.5 flex-1 mx-2 transition-all",
                      isCompleted ? "bg-green-500" : "bg-muted"
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>

        {renderStep()}
      </DialogContent>
    </Dialog>
  );
};
