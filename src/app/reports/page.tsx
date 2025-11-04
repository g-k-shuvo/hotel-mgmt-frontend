"use client"

import { useState } from 'react';
import { useDashboardStore } from '@/lib/stores/dashboard-store';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Download,
  Calendar,
  DollarSign,
  Users,
  BedDouble,
  TrendingUp,
  FileText,
  BarChart3,
} from 'lucide-react';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { exportData, ExportColumn } from '@/lib/export-utils';
import { toast } from 'sonner';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function ReportsPage() {
  const { stats, revenueData, occupancyData } = useDashboardStore();
  const { reservations, guests, rooms } = useReservationStore();
  
  const [dateRange, setDateRange] = useState<'7days' | '30days' | '90days' | 'month' | 'custom'>('30days');
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 30), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [reportType, setReportType] = useState<'revenue' | 'occupancy' | 'guests' | 'rooms'>('revenue');

  // Calculate revenue by room type
  const revenueByRoomType = rooms.map(room => {
    const roomReservations = reservations.filter(r => r.roomId === room.id);
    const revenue = roomReservations
      .filter(r => r.status === 'checked-out')
      .reduce((sum, r) => sum + r.totalAmount, 0);
    return {
      name: room.type.replace('-', ' '),
      revenue,
      reservations: roomReservations.length,
    };
  }).sort((a, b) => b.revenue - a.revenue);

  // Guest statistics
  const guestStats = {
    total: guests.length,
    vip: guests.filter(g => g.vipStatus).length,
    newThisMonth: guests.filter(g => {
      const monthAgo = subDays(new Date(), 30);
      return new Date(g.createdAt) > monthAgo;
    }).length,
    countries: new Set(guests.map(g => g.country)).size,
  };

  // Reservation status distribution
  const reservationStatusData = [
    { name: 'Confirmed', value: reservations.filter(r => r.status === 'confirmed').length },
    { name: 'Checked In', value: reservations.filter(r => r.status === 'checked-in').length },
    { name: 'Checked Out', value: reservations.filter(r => r.status === 'checked-out').length },
    { name: 'Cancelled', value: reservations.filter(r => r.status === 'cancelled').length },
  ];

  // Room status distribution
  const roomStatusData = [
    { name: 'Available', value: rooms.filter(r => r.status === 'available').length },
    { name: 'Occupied', value: rooms.filter(r => r.status === 'occupied').length },
    { name: 'Reserved', value: rooms.filter(r => r.status === 'reserved').length },
    { name: 'Maintenance', value: rooms.filter(r => r.status === 'maintenance').length },
    { name: 'Dirty', value: rooms.filter(r => r.housekeepingStatus === 'dirty').length },
  ];

  const handleExport = (exportFormat: 'pdf' | 'excel' | 'csv') => {
    try {
      let dataToExport: any[] = [];
      let columns: ExportColumn[] = [];
      let filename = '';
      let title = '';

      switch (reportType) {
        case 'revenue':
          dataToExport = revenueData.map(item => ({
            date: item.date,
            revenue: item.revenue,
            rooms: item.rooms || 0,
          }));
          columns = [
            { header: 'Date', key: 'date', width: 20 },
            { header: 'Revenue (AED)', key: 'revenue', width: 20, formatter: (val: number) => val.toLocaleString() },
            { header: 'Rooms', key: 'rooms', width: 15 },
          ];
          filename = `revenue-report-${format(new Date(), 'yyyy-MM-dd')}`;
          title = 'Revenue Report';
          break;

        case 'occupancy':
          dataToExport = occupancyData.map(item => ({
            date: item.date,
            occupancy: `${item.occupancy}%`,
          }));
          columns = [
            { header: 'Date', key: 'date', width: 20 },
            { header: 'Occupancy Rate', key: 'occupancy', width: 20 },
          ];
          filename = `occupancy-report-${format(new Date(), 'yyyy-MM-dd')}`;
          title = 'Occupancy Report';
          break;

        case 'guests':
          dataToExport = [
            { metric: 'Total Guests', value: guestStats.total },
            { metric: 'VIP Guests', value: guestStats.vip },
            { metric: 'New This Month', value: guestStats.newThisMonth },
            { metric: 'Countries', value: guestStats.countries },
          ];
          columns = [
            { header: 'Metric', key: 'metric', width: 25 },
            { header: 'Value', key: 'value', width: 15 },
          ];
          filename = `guests-report-${format(new Date(), 'yyyy-MM-dd')}`;
          title = 'Guests Report';
          break;

        case 'rooms':
          dataToExport = [
            { status: 'Total Rooms', count: stats?.totalRooms || 0 },
            { status: 'Available', count: stats?.availableRooms || 0 },
            { status: 'Occupied', count: stats?.occupiedRooms || 0 },
            { status: 'Reserved', count: stats?.reservedRooms || 0 },
            { status: 'Maintenance', count: stats?.maintenanceRooms || 0 },
          ];
          columns = [
            { header: 'Status', key: 'status', width: 20 },
            { header: 'Count', key: 'count', width: 15 },
          ];
          filename = `rooms-report-${format(new Date(), 'yyyy-MM-dd')}`;
          title = 'Rooms Report';
          break;
      }

      if (dataToExport.length === 0) {
        toast.error('No data to export');
        return;
      }

      exportData(dataToExport, columns, filename, exportFormat as 'csv' | 'excel' | 'pdf', title);
      toast.success(`${title} exported to ${exportFormat.toUpperCase()} successfully`);
    } catch (error) {
      toast.error('Failed to export report');
      console.error('Export error:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-muted-foreground">
            View detailed reports and analytics for your hotel operations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={dateRange} onValueChange={(value: any) => setDateRange(value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select date range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="90days">Last 90 days</SelectItem>
              <SelectItem value="month">This month</SelectItem>
              <SelectItem value="custom">Custom range</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => handleExport('pdf')}>
            <Download className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
          <Button variant="outline" onClick={() => handleExport('excel')}>
            <Download className="mr-2 h-4 w-4" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Custom Date Range */}
      {dateRange === 'custom' && (
        <Card>
          <CardContent className="p-4">
            <div className="flex gap-4">
              <div className="space-y-2">
                <Label htmlFor="start-date">Start Date</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-date">End Date</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Report Tabs */}
      <Tabs value={reportType} onValueChange={(value: any) => setReportType(value)} className="space-y-4">
        <TabsList>
          <TabsTrigger value="revenue">
            <DollarSign className="mr-2 h-4 w-4" />
            Revenue
          </TabsTrigger>
          <TabsTrigger value="occupancy">
            <BedDouble className="mr-2 h-4 w-4" />
            Occupancy
          </TabsTrigger>
          <TabsTrigger value="guests">
            <Users className="mr-2 h-4 w-4" />
            Guests
          </TabsTrigger>
          <TabsTrigger value="rooms">
            <BarChart3 className="mr-2 h-4 w-4" />
            Rooms
          </TabsTrigger>
        </TabsList>

        {/* Revenue Report */}
        <TabsContent value="revenue" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">AED {stats?.totalRevenue?.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  ADR: AED {stats?.adr}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">RevPAR</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">AED {stats?.revPAR}</div>
                <p className="text-xs text-muted-foreground">
                  Revenue per available room
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Stay</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">2.5 days</div>
                <p className="text-xs text-muted-foreground">
                  Average length of stay
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Revenue Trend</CardTitle>
              <CardDescription>Daily revenue for the selected period</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="revenue" fill="#0088FE" name="Revenue (AED)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Revenue by Room Type</CardTitle>
              <CardDescription>Total revenue generated by each room type</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={revenueByRoomType} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="revenue" fill="#00C49F" name="Revenue (AED)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Occupancy Report */}
        <TabsContent value="occupancy" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
                <BedDouble className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.occupancyRate}%</div>
                <p className="text-xs text-muted-foreground">
                  {stats?.occupiedRooms} of {stats?.totalRooms} rooms
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Available Rooms</CardTitle>
                <BedDouble className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.availableRooms}</div>
                <p className="text-xs text-muted-foreground">
                  Ready for check-in
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">In-House Guests</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.inHouseGuests}</div>
                <p className="text-xs text-muted-foreground">
                  Currently checked in
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Occupancy Trend</CardTitle>
              <CardDescription>30-day occupancy rate trend</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={occupancyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="occupancy" 
                    stroke="#0088FE" 
                    strokeWidth={2}
                    name="Occupancy (%)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Guests Report */}
        <TabsContent value="guests" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Guests</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{guestStats.total}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">VIP Guests</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{guestStats.vip}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">New This Month</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{guestStats.newThisMonth}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Countries</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{guestStats.countries}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Reservation Status Distribution</CardTitle>
              <CardDescription>Breakdown of reservations by status</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={reservationStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry: any) => `${entry.name} ${(entry.percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {reservationStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Rooms Report */}
        <TabsContent value="rooms" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-5">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Rooms</CardTitle>
                <BedDouble className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalRooms}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Available</CardTitle>
                <BedDouble className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.availableRooms}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Occupied</CardTitle>
                <BedDouble className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.occupiedRooms}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Reserved</CardTitle>
                <BedDouble className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.reservedRooms}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
                <BedDouble className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.maintenanceRooms}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Room Status Distribution</CardTitle>
              <CardDescription>Current status of all rooms</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={roomStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry: any) => `${entry.name} ${(entry.percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {roomStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

