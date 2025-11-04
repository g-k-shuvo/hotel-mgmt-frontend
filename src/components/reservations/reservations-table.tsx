"use client"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable,
  SortingState,
  ColumnDef,
} from '@tanstack/react-table';
import { format } from 'date-fns';
import { Reservation, Guest, Room } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  MoreHorizontal, 
  Eye, 
  Edit, 
  Trash, 
  CheckCircle, 
  XCircle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  LogIn,
  LogOut
} from 'lucide-react';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { toast } from 'sonner';
import { EditReservationDialog } from './edit-reservation-dialog';

type ReservationWithDetails = Reservation & {
  guest?: Guest;
  room?: Room;
};

interface ReservationsTableProps {
  reservations: ReservationWithDetails[];
}

const getStatusColor = (status: Reservation['status']) => {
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
    case 'pending':
      return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400';
    default:
      return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
  }
};

const getPaymentStatusColor = (status: Reservation['paymentStatus']) => {
  switch (status) {
    case 'paid':
      return 'bg-green-500/10 text-green-700 dark:text-green-400';
    case 'partial':
      return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400';
    case 'pending':
      return 'bg-orange-500/10 text-orange-700 dark:text-orange-400';
    case 'refunded':
      return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
    default:
      return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
  }
};

export const ReservationsTable = ({ reservations }: ReservationsTableProps) => {
  const router = useRouter();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [isEditReservationOpen, setIsEditReservationOpen] = useState(false);
  const [selectedReservationForEdit, setSelectedReservationForEdit] = useState<Reservation | null>(null);
  const checkIn = useReservationStore(state => state.checkIn);
  const checkOut = useReservationStore(state => state.checkOut);
  const cancelReservation = useReservationStore(state => state.cancelReservation);

  const handleCheckIn = async (id: string) => {
    try {
      await checkIn(id);
      toast.success('Guest checked in successfully');
    } catch (error) {
      toast.error('Failed to check in guest');
    }
  };

  const handleCheckOut = async (id: string) => {
    try {
      await checkOut(id);
      toast.success('Guest checked out successfully');
    } catch (error) {
      toast.error('Failed to check out guest');
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await cancelReservation(id);
      toast.success('Reservation cancelled successfully');
    } catch (error) {
      toast.error('Failed to cancel reservation');
    }
  };

  const columns: ColumnDef<ReservationWithDetails>[] = [
    {
      accessorKey: 'confirmationNumber',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="-ml-4"
          >
            Confirmation
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => (
        <div className="font-mono font-medium">{row.getValue('confirmationNumber')}</div>
      ),
    },
    {
      accessorKey: 'guest',
      header: 'Guest',
      cell: ({ row }) => {
        const guest = row.original.guest;
        return (
          <div>
            <div className="font-medium">
              {guest?.firstName} {guest?.lastName}
            </div>
            <div className="text-sm text-muted-foreground">{guest?.email}</div>
          </div>
        );
      },
    },
    {
      accessorKey: 'room',
      header: 'Room',
      cell: ({ row }) => {
        const room = row.original.room;
        return (
          <div>
            <div className="font-medium">Room {room?.roomNumber}</div>
            <div className="text-sm text-muted-foreground capitalize">
              {room?.type.replace('-', ' ')}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'checkInDate',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="-ml-4"
          >
            Check-In
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => format(new Date(row.getValue('checkInDate')), 'MMM dd, yyyy'),
    },
    {
      accessorKey: 'checkOutDate',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="-ml-4"
          >
            Check-Out
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => format(new Date(row.getValue('checkOutDate')), 'MMM dd, yyyy'),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.getValue('status') as Reservation['status'];
        return (
          <Badge variant="secondary" className={getStatusColor(status)}>
            {status.replace('-', ' ').toUpperCase()}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'paymentStatus',
      header: 'Payment',
      cell: ({ row }) => {
        const paymentStatus = row.getValue('paymentStatus') as Reservation['paymentStatus'];
        return (
          <Badge variant="secondary" className={getPaymentStatusColor(paymentStatus)}>
            {paymentStatus.toUpperCase()}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'totalAmount',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="-ml-4"
          >
            Amount
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue('totalAmount'));
        const formatted = new Intl.NumberFormat('en-AE', {
          style: 'currency',
          currency: 'AED',
        }).format(amount);
        return <div className="font-medium">{formatted}</div>;
      },
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const reservation = row.original;
        const canCheckIn = reservation.status === 'confirmed';
        const canCheckOut = reservation.status === 'checked-in';
        const canCancel = reservation.status === 'confirmed' || reservation.status === 'pending';

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => navigator.clipboard.writeText(reservation.confirmationNumber)}>
                Copy confirmation number
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push(`/reservations/${reservation.id}`)}>
                <Eye className="mr-2 h-4 w-4" />
                View details
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedReservationForEdit(reservation);
                  setIsEditReservationOpen(true);
                }}
              >
                <Edit className="mr-2 h-4 w-4" />
                Edit reservation
              </DropdownMenuItem>
              {canCheckIn && (
                <DropdownMenuItem onClick={() => handleCheckIn(reservation.id)}>
                  <LogIn className="mr-2 h-4 w-4" />
                  Check in
                </DropdownMenuItem>
              )}
              {canCheckOut && (
                <DropdownMenuItem onClick={() => handleCheckOut(reservation.id)}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Check out
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              {canCancel && (
                <DropdownMenuItem 
                  onClick={() => handleCancel(reservation.id)}
                  className="text-red-600 dark:text-red-400"
                >
                  <XCircle className="mr-2 h-4 w-4" />
                  Cancel reservation
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data: reservations,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    state: {
      sorting,
    },
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => router.push(`/reservations/${row.original.id}`)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No reservations found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-2">
        <div className="text-sm text-muted-foreground">
          Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} to{' '}
          {Math.min(
            (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
            reservations.length
          )}{' '}
          of {reservations.length} reservations
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Edit Reservation Dialog */}
      <EditReservationDialog
        open={isEditReservationOpen}
        onOpenChange={(open) => {
          setIsEditReservationOpen(open);
          if (!open) setSelectedReservationForEdit(null);
        }}
        reservation={selectedReservationForEdit}
      />
    </div>
  );
};
