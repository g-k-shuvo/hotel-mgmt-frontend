"use client"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
  Plus, 
  Search, 
  Filter, 
  Download, 
  MoreHorizontal,
  Eye,
  Edit,
  Star,
  Mail,
  Phone,
  MapPin,
  Calendar
} from 'lucide-react';
import { Guest } from '@/types';
import { format } from 'date-fns';
import { exportData, ExportColumn } from '@/lib/export-utils';
import { toast } from 'sonner';
import { AddGuestDialog } from '@/components/guests/add-guest-dialog';
import { EditGuestDialog } from '@/components/guests/edit-guest-dialog';

export default function GuestsPage() {
  const router = useRouter();
  const guests = useReservationStore(state => state.guests);
  const reservations = useReservationStore(state => state.reservations);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterVIP, setFilterVIP] = useState(false);
  const [isAddGuestOpen, setIsAddGuestOpen] = useState(false);
  const [isEditGuestOpen, setIsEditGuestOpen] = useState(false);
  const [selectedGuestForEdit, setSelectedGuestForEdit] = useState<Guest | null>(null);

  // Filter guests
  const filteredGuests = guests.filter(guest => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery || 
      guest.firstName.toLowerCase().includes(searchLower) ||
      guest.lastName.toLowerCase().includes(searchLower) ||
      guest.email.toLowerCase().includes(searchLower) ||
      guest.phone.includes(searchQuery) ||
      guest.country.toLowerCase().includes(searchLower);

    const matchesVIP = !filterVIP || guest.vipStatus;

    return matchesSearch && matchesVIP;
  });

  // Calculate guest stats
  const getGuestStats = (guestId: string) => {
    const guestReservations = reservations.filter(r => r.guestId === guestId);
    const totalStays = guestReservations.filter(r => r.status === 'checked-out').length;
    const totalSpent = guestReservations
      .filter(r => r.status === 'checked-out')
      .reduce((sum, r) => sum + r.totalAmount, 0);
    const upcomingStays = guestReservations.filter(r => 
      r.status === 'confirmed' && new Date(r.checkInDate) > new Date()
    ).length;

    return { totalStays, totalSpent, upcomingStays };
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const handleExport = (exportFormat: 'csv' | 'excel' | 'pdf') => {
    try {
      const dataToExport = filteredGuests.map(guest => {
        const stats = getGuestStats(guest.id);
        return {
          name: `${guest.firstName} ${guest.lastName}`,
          email: guest.email,
          phone: guest.phone,
          country: guest.country,
          city: guest.city || '',
          company: guest.company || '',
          vipStatus: guest.vipStatus ? 'Yes' : 'No',
          totalStays: stats.totalStays,
          totalSpent: stats.totalSpent,
          upcomingStays: stats.upcomingStays,
          lastStay: guest.lastStay ? format(new Date(guest.lastStay), 'MMM dd, yyyy') : 'Never',
          createdAt: format(new Date(guest.createdAt), 'MMM dd, yyyy'),
        };
      });

      const columns: ExportColumn[] = [
        { header: 'Name', key: 'name', width: 25 },
        { header: 'Email', key: 'email', width: 30 },
        { header: 'Phone', key: 'phone', width: 20 },
        { header: 'Country', key: 'country', width: 20 },
        { header: 'City', key: 'city', width: 20 },
        { header: 'Company', key: 'company', width: 25 },
        { header: 'VIP Status', key: 'vipStatus', width: 15 },
        { header: 'Total Stays', key: 'totalStays', width: 15 },
        { header: 'Total Spent (AED)', key: 'totalSpent', width: 20, formatter: (val) => val.toLocaleString() },
        { header: 'Upcoming Stays', key: 'upcomingStays', width: 18 },
        { header: 'Last Visit', key: 'lastStay', width: 20 },
        { header: 'Created At', key: 'createdAt', width: 20 },
      ];

      exportData(
        dataToExport,
        columns,
        `guests-export-${format(new Date(), 'yyyy-MM-dd')}`,
        exportFormat as 'csv' | 'excel' | 'pdf',
        'Guest Directory'
      );

      toast.success(`Guests exported to ${exportFormat.toUpperCase()} successfully`);
    } catch (error) {
      toast.error('Failed to export guests');
      console.error('Export error:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Guest Directory</h1>
          <p className="text-muted-foreground">
            Manage guest profiles and contact information
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleExport('csv')}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('excel')}>
                Export as Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('pdf')}>
                Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button onClick={() => setIsAddGuestOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Guest
          </Button>
        </div>
      </div>

      {/* Add Guest Dialog */}
      <AddGuestDialog
        open={isAddGuestOpen}
        onOpenChange={setIsAddGuestOpen}
      />

      {/* Edit Guest Dialog */}
      <EditGuestDialog
        open={isEditGuestOpen}
        onOpenChange={(open) => {
          setIsEditGuestOpen(open);
          if (!open) setSelectedGuestForEdit(null);
        }}
        guest={selectedGuestForEdit}
      />

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Total Guests</p>
              <p className="text-2xl font-bold">{guests.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">VIP Guests</p>
              <p className="text-2xl font-bold">
                {guests.filter(g => g.vipStatus).length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">New This Month</p>
              <p className="text-2xl font-bold">
                {guests.filter(g => {
                  const monthAgo = new Date();
                  monthAgo.setMonth(monthAgo.getMonth() - 1);
                  return new Date(g.createdAt) > monthAgo;
                }).length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Countries</p>
              <p className="text-2xl font-bold">
                {new Set(guests.map(g => g.country)).size}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, phone, or country..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={filterVIP ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterVIP(!filterVIP)}
            >
              <Star className="mr-2 h-4 w-4" />
              VIP Only
            </Button>
          </div>
        </div>
      </Card>

      {/* Guest Table */}
      <Card>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Guest</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Stays</TableHead>
                <TableHead>Total Spent</TableHead>
                <TableHead>Last Visit</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredGuests.length > 0 ? (
                filteredGuests.map((guest) => {
                  const stats = getGuestStats(guest.id);
                  return (
                    <TableRow
                      key={guest.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => router.push(`/guests/${guest.id}`)}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {getInitials(guest.firstName, guest.lastName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">
                                {guest.firstName} {guest.lastName}
                              </span>
                              {guest.vipStatus && (
                                <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                              )}
                            </div>
                            {guest.company && (
                              <p className="text-sm text-muted-foreground">
                                {guest.company}
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            {guest.email}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Phone className="h-3 w-3" />
                            {guest.phone}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{guest.country}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{stats.totalStays}</div>
                          {stats.upcomingStays > 0 && (
                            <Badge variant="secondary" className="mt-1">
                              +{stats.upcomingStays} upcoming
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">
                          AED {stats.totalSpent.toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell>
                        {guest.lastStay ? (
                          <div className="flex items-center gap-2 text-sm">
                            <Calendar className="h-3 w-3 text-muted-foreground" />
                            {format(new Date(guest.lastStay), 'MMM dd, yyyy')}
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">Never</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={(e) => {
                              e.stopPropagation();
                              navigator.clipboard.writeText(guest.email);
                            }}>
                              Copy email address
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/guests/${guest.id}`);
                            }}>
                              <Eye className="mr-2 h-4 w-4" />
                              View profile
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedGuestForEdit(guest);
                                setIsEditGuestOpen(true);
                              }}
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Edit guest
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No guests found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
