"use client"

import { useEffect } from 'react';
import { useDashboardStore } from '@/lib/stores/dashboard-store';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  BedDouble, 
  Users, 
  TrendingUp, 
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  LogIn,
  LogOut
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend 
} from 'recharts';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Room, RoomStatus } from '@/types';

export default function DashboardPage() {
  const { stats, activityLogs, revenueData, occupancyData, loadDashboardData, isLoading } = useDashboardStore();
  const { rooms } = useReservationStore();

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const getRoomStatusColor = (status: RoomStatus) => {
    switch (status) {
      case 'available':
        return 'bg-green-500';
      case 'occupied':
        return 'bg-blue-500';
      case 'reserved':
        return 'bg-yellow-500';
      case 'maintenance':
        return 'bg-red-500';
      case 'dirty':
        return 'bg-orange-500';
      case 'cleaning':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getRoomStatusBadgeVariant = (status: RoomStatus) => {
    switch (status) {
      case 'available':
        return 'default';
      case 'occupied':
        return 'secondary';
      case 'reserved':
        return 'outline';
      case 'maintenance':
      case 'dirty':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's your hotel overview.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
            <BedDouble className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.occupancyRate}%</div>
            <p className="text-xs text-muted-foreground">
              {stats?.occupiedRooms} of {stats?.totalRooms} rooms occupied
            </p>
            <div className="flex items-center pt-1 text-xs text-green-600">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              +2.5% from yesterday
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue (Today)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">AED {stats?.totalRevenue?.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              ADR: AED {stats?.adr} | RevPAR: AED {stats?.revPAR}
            </p>
            <div className="flex items-center pt-1 text-xs text-green-600">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              +12.3% from last week
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Arrivals Today</CardTitle>
            <LogIn className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.arrivalsToday}</div>
            <p className="text-xs text-muted-foreground">
              Expected check-ins
            </p>
            <div className="flex items-center pt-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3 mr-1" />
              Next arrival at 2:00 PM
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Departures Today</CardTitle>
            <LogOut className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.departuresToday}</div>
            <p className="text-xs text-muted-foreground">
              Expected check-outs
            </p>
            <div className="flex items-center pt-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3 mr-1" />
              Checkout time: 12:00 PM
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-7">
        {/* Charts Section */}
        <div className="lg:col-span-4 space-y-6">
          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Revenue Overview</CardTitle>
              <CardDescription>Daily revenue for the last 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="date" 
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis 
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="revenue" fill="hsl(var(--primary))" name="Revenue (AED)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Occupancy Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Occupancy Trend</CardTitle>
              <CardDescription>30-day occupancy rate trend</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={occupancyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="date" 
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis 
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    domain={[0, 100]}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="occupancy" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    name="Occupancy (%)"
                    dot={{ fill: 'hsl(var(--primary))' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Activity Feed */}
        <div className="lg:col-span-3">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest hotel operations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activityLogs.slice(0, 8).map((log) => (
                  <div key={log.id} className="flex items-start gap-3 pb-3 border-b last:border-0">
                    <div className={cn(
                      "p-2 rounded-lg",
                      log.type === 'check-in' && "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400",
                      log.type === 'check-out' && "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400",
                      log.type === 'reservation' && "bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400",
                      log.type === 'payment' && "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400",
                      log.type === 'cancellation' && "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
                    )}>
                      {log.type === 'check-in' && <LogIn className="h-4 w-4" />}
                      {log.type === 'check-out' && <LogOut className="h-4 w-4" />}
                      {log.type === 'reservation' && <BedDouble className="h-4 w-4" />}
                      {log.type === 'payment' && <DollarSign className="h-4 w-4" />}
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">{log.description}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{log.userName}</span>
                        <span>•</span>
                        <span>{format(log.timestamp, 'MMM dd, h:mm a')}</span>
                      </div>
                      {log.guestName && (
                        <Badge variant="outline" className="text-xs">
                          {log.guestName}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Room Status Grid */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Room Status Overview</CardTitle>
              <CardDescription>Current status of all rooms</CardDescription>
            </div>
            <div className="flex gap-3 text-xs">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded bg-green-500" />
                <span>Available ({stats?.availableRooms})</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded bg-blue-500" />
                <span>Occupied ({stats?.occupiedRooms})</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded bg-yellow-500" />
                <span>Reserved ({stats?.reservedRooms})</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded bg-orange-500" />
                <span>Dirty ({stats?.dirtyRooms})</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full">
            <TabsList>
              <TabsTrigger value="all">All Floors</TabsTrigger>
              <TabsTrigger value="1">Floor 1</TabsTrigger>
              <TabsTrigger value="2">Floor 2</TabsTrigger>
              <TabsTrigger value="3">Floor 3</TabsTrigger>
              <TabsTrigger value="4">Floor 4</TabsTrigger>
              <TabsTrigger value="5">Floor 5</TabsTrigger>
              <TabsTrigger value="6">Floor 6</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
                {rooms.map((room) => (
                  <RoomCard key={room.id} room={room} />
                ))}
              </div>
            </TabsContent>
            
            {[1, 2, 3, 4, 5, 6].map((floor) => (
              <TabsContent key={floor} value={floor.toString()} className="mt-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
                  {rooms.filter(r => r.floor === floor).map((room) => (
                    <RoomCard key={room.id} room={room} />
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

function RoomCard({ room }: { room: Room }) {
  const getRoomStatusColor = (status: RoomStatus) => {
    switch (status) {
      case 'available':
        return 'border-green-500 bg-green-50 dark:bg-green-950';
      case 'occupied':
        return 'border-blue-500 bg-blue-50 dark:bg-blue-950';
      case 'reserved':
        return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950';
      case 'maintenance':
        return 'border-red-500 bg-red-50 dark:bg-red-950';
      case 'dirty':
        return 'border-orange-500 bg-orange-50 dark:bg-orange-950';
      case 'cleaning':
        return 'border-purple-500 bg-purple-50 dark:bg-purple-950';
      default:
        return 'border-gray-500 bg-gray-50 dark:bg-gray-950';
    }
  };

  return (
    <div
      className={cn(
        "p-3 rounded-lg border-2 transition-all cursor-pointer hover:shadow-md",
        getRoomStatusColor(room.status)
      )}
    >
      <div className="font-semibold text-sm">{room.roomNumber}</div>
      <div className="text-xs text-muted-foreground capitalize mt-1">
        {room.type.replace('-', ' ')}
      </div>
      <Badge 
        variant="secondary" 
        className="mt-2 text-xs capitalize"
      >
        {room.status}
      </Badge>
    </div>
  );
}
