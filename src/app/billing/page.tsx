"use client"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFolioStore } from '@/lib/stores/folio-store';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  Search,
  DollarSign,
  Receipt,
  FileText,
  MoreHorizontal,
  Eye,
  Download,
  CreditCard,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { exportData, ExportColumn } from '@/lib/export-utils';
import { toast } from 'sonner';


export default function BillingPage() {
  const router = useRouter();
  const folios = useFolioStore(state => state.folios);
  const guests = useReservationStore(state => state.guests);
  const reservations = useReservationStore(state => state.reservations);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'open' | 'closed'>('all');

  // Enrich folios with guest and reservation data
  const enrichedFolios = folios.map(folio => {
    const guest = guests.find(g => g.id === folio.guestId);
    const reservation = reservations.find(r => r.id === folio.reservationId);
    return { ...folio, guest, reservation };
  });

  // Filter folios
  const filteredFolios = enrichedFolios.filter(folio => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery || 
      folio.id.toLowerCase().includes(searchLower) ||
      folio.guest?.firstName.toLowerCase().includes(searchLower) ||
      folio.guest?.lastName.toLowerCase().includes(searchLower) ||
      folio.reservation?.confirmationNumber.toLowerCase().includes(searchLower);

    const matchesStatus = filterStatus === 'all' || folio.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Calculate stats
  const stats = {
    totalFolios: folios.length,
    openFolios: folios.filter(f => f.status === 'open').length,
    totalRevenue: folios.reduce((sum, f) => sum + f.totalPayments, 0),
    outstandingBalance: folios
      .filter(f => f.status === 'open')
      .reduce((sum, f) => sum + f.balance, 0),
  };

  const getStatusColor = (status: string) => {
    return status === 'open'
      ? 'bg-green-500/10 text-green-700 dark:text-green-400'
      : 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
  };

  const handleExport = (exportFormat: 'csv' | 'excel' | 'pdf') => {
    try {
      const dataToExport = filteredFolios.map(folio => ({
        folioId: folio.id,
        guestName: folio.guest ? `${folio.guest.firstName} ${folio.guest.lastName}` : 'N/A',
        guestEmail: folio.guest?.email || 'N/A',
        confirmationNumber: folio.reservation?.confirmationNumber || 'N/A',
        status: folio.status.toUpperCase(),
        totalCharges: folio.totalCharges,
        totalPayments: folio.totalPayments,
        balance: folio.balance,
        transactions: folio.transactions.length,
        createdAt: format(new Date(folio.createdAt), 'MMM dd, yyyy'),
        closedAt: folio.closedAt ? format(new Date(folio.closedAt), 'MMM dd, yyyy') : 'N/A',
      }));

      const columns: ExportColumn[] = [
        { header: 'Folio ID', key: 'folioId', width: 20 },
        { header: 'Guest Name', key: 'guestName', width: 25 },
        { header: 'Guest Email', key: 'guestEmail', width: 30 },
        { header: 'Confirmation #', key: 'confirmationNumber', width: 20 },
        { header: 'Status', key: 'status', width: 15 },
        { header: 'Total Charges (AED)', key: 'totalCharges', width: 20, formatter: (val) => val.toLocaleString() },
        { header: 'Total Payments (AED)', key: 'totalPayments', width: 20, formatter: (val) => val.toLocaleString() },
        { header: 'Balance (AED)', key: 'balance', width: 18, formatter: (val) => val.toLocaleString() },
        { header: 'Transactions', key: 'transactions', width: 15 },
        { header: 'Created At', key: 'createdAt', width: 20 },
        { header: 'Closed At', key: 'closedAt', width: 20 },
      ];

      exportData(
        dataToExport,
        columns,
        `folios-export-${format(new Date(), 'yyyy-MM-dd')}`,
        exportFormat as 'csv' | 'excel' | 'pdf',
        'Billing & Folios Report'
      );

      toast.success(`Folios exported to ${exportFormat.toUpperCase()} successfully`);
    } catch (error) {
      toast.error('Failed to export folios');
      console.error('Export error:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Billing & Folios</h1>
          <p className="text-muted-foreground">
            Manage guest billing and financial transactions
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
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-500/10">
                <Receipt className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Folios</p>
                <p className="text-2xl font-bold">{stats.totalFolios}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-green-500/10">
                <FileText className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Open Folios</p>
                <p className="text-2xl font-bold">{stats.openFolios}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-500/10">
                <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">
                  AED {stats.totalRevenue.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-orange-500/10">
                <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Outstanding</p>
                <p className="text-2xl font-bold">
                  AED {stats.outstandingBalance.toLocaleString()}
                </p>
              </div>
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
              placeholder="Search by folio ID, guest name, or confirmation number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={filterStatus === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterStatus('all')}
            >
              All
            </Button>
            <Button
              variant={filterStatus === 'open' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterStatus('open')}
            >
              Open
            </Button>
            <Button
              variant={filterStatus === 'closed' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterStatus('closed')}
            >
              Closed
            </Button>
          </div>
        </div>
      </Card>

      {/* Folios Table */}
      <Card>
        <CardHeader>
          <CardTitle>Folios</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Folio ID</TableHead>
                  <TableHead>Guest</TableHead>
                  <TableHead>Confirmation</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Charges</TableHead>
                  <TableHead className="text-right">Payments</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFolios.length > 0 ? (
                  filteredFolios.map((folio) => (
                    <TableRow
                      key={folio.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => router.push(`/billing/${folio.id}`)}
                    >
                      <TableCell className="font-mono text-sm">{folio.id}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {folio.guest?.firstName} {folio.guest?.lastName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {folio.guest?.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono">
                        {folio.reservation?.confirmationNumber}
                      </TableCell>
                      <TableCell>
                        {format(new Date(folio.createdAt), 'MMM dd, yyyy')}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        AED {folio.totalCharges.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-medium text-green-600">
                        AED {folio.totalPayments.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-bold">
                        <span className={folio.balance > 0 ? 'text-red-600' : 'text-green-600'}>
                          AED {folio.balance.toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={getStatusColor(folio.status)}>
                          {folio.status.toUpperCase()}
                        </Badge>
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
                              router.push(`/billing/${folio.id}`);
                            }}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Folio
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                              <CreditCard className="mr-2 h-4 w-4" />
                              Add Payment
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                              <Download className="mr-2 h-4 w-4" />
                              Generate Invoice
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center">
                      No folios found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
