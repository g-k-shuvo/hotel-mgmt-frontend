"use client"

import { useState } from 'react';
import { useReservationStore } from '@/lib/stores/reservation-store';
import { useUserStore } from '@/lib/stores/user-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Search,
  Filter,
  BedDouble,
  CheckCircle,
  AlertCircle,
  Wrench,
  Sparkles,
  Users,
  Calendar,
  Home,
  User
} from 'lucide-react';
import { Room, RoomStatus, HousekeepingStatus } from '@/types';
import { cn } from '@/lib/utils';
import { RoomDetailDialog } from '@/components/rooms/room-detail-dialog';
import { AddRoomDialog } from '@/components/rooms/add-room-dialog';
import { EditRoomDialog } from '@/components/rooms/edit-room-dialog';
import { DeleteRoomDialog } from '@/components/rooms/delete-room-dialog';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, MoreVertical } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function RoomsPage() {
  const rooms = useReservationStore(state => state.rooms);
  const updateRoomStatus = useReservationStore(state => state.updateRoomStatus);
  const reservations = useReservationStore(state => state.reservations);
  const getUserById = useUserStore(state => state.getUserById);
  const allUsers = useUserStore(state => state.users);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<RoomStatus | 'all'>('all');
  const [filterFloor, setFilterFloor] = useState<number | 'all'>('all');
  const [filterHousekeeper, setFilterHousekeeper] = useState<string | 'all'>('all');
  
  // Get housekeeping staff - memoized to avoid infinite loops
  const housekeepingStaff = allUsers.filter(u => u.role === 'housekeeping' && u.isActive);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [isEditRoomOpen, setIsEditRoomOpen] = useState(false);
  const [isDeleteRoomOpen, setIsDeleteRoomOpen] = useState(false);
  const [selectedRoomForAction, setSelectedRoomForAction] = useState<Room | null>(null);

  // Get unique floors
  const floors = Array.from(new Set(rooms.map(r => r.floor))).sort((a, b) => a - b);

  // Filter rooms
  const filteredRooms = rooms.filter(room => {
    const matchesSearch = !searchQuery || 
      room.roomNumber.includes(searchQuery) ||
      room.type.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || room.status === filterStatus;
    const matchesFloor = filterFloor === 'all' || room.floor === filterFloor;
    const matchesHousekeeper = filterHousekeeper === 'all' 
      ? true 
      : filterHousekeeper === 'unassigned' 
        ? !room.assignedTo 
        : room.assignedTo === filterHousekeeper;

    return matchesSearch && matchesStatus && matchesFloor && matchesHousekeeper;
  });

  // Group rooms by floor
  const roomsByFloor = floors.reduce((acc, floor) => {
    acc[floor] = filteredRooms.filter(r => r.floor === floor);
    return acc;
  }, {} as Record<number, Room[]>);

  // Calculate stats
  const stats = {
    total: rooms.length,
    available: rooms.filter(r => r.status === 'available').length,
    occupied: rooms.filter(r => r.status === 'occupied').length,
    reserved: rooms.filter(r => r.status === 'reserved').length,
    dirty: rooms.filter(r => r.housekeepingStatus === 'dirty').length,
    maintenance: rooms.filter(r => r.status === 'maintenance').length,
  };

  const getRoomStatusColor = (status: RoomStatus) => {
    switch (status) {
      case 'available':
        return 'bg-green-500';
      case 'occupied':
        return 'bg-blue-500';
      case 'reserved':
        return 'bg-purple-500';
      case 'maintenance':
        return 'bg-red-500';
      case 'dirty':
        return 'bg-orange-500';
      case 'cleaning':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getRoomStatusIcon = (status: RoomStatus) => {
    switch (status) {
      case 'available':
        return <CheckCircle className="h-4 w-4" />;
      case 'occupied':
        return <Users className="h-4 w-4" />;
      case 'reserved':
        return <Calendar className="h-4 w-4" />;
      case 'maintenance':
        return <Wrench className="h-4 w-4" />;
      case 'dirty':
        return <AlertCircle className="h-4 w-4" />;
      case 'cleaning':
        return <Sparkles className="h-4 w-4" />;
      default:
        return <Home className="h-4 w-4" />;
    }
  };

  const getHousekeepingStatusColor = (status: HousekeepingStatus) => {
    switch (status) {
      case 'clean':
        return 'text-green-600 dark:text-green-400';
      case 'dirty':
        return 'text-red-600 dark:text-red-400';
      case 'inspected':
        return 'text-blue-600 dark:text-blue-400';
      case 'pickup':
        return 'text-orange-600 dark:text-orange-400';
      case 'out-of-order':
        return 'text-gray-600 dark:text-gray-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  const handleRoomClick = (room: Room) => {
    setSelectedRoom(room);
    setDetailDialogOpen(true);
  };

  const handleQuickStatusChange = async (roomId: string, status: RoomStatus, housekeepingStatus?: HousekeepingStatus) => {
    try {
      await updateRoomStatus(roomId, status, housekeepingStatus);
      toast.success('Room status updated');
    } catch (error) {
      toast.error('Failed to update room status');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Room Status Board</h1>
          <p className="text-muted-foreground">
            Manage room status and housekeeping assignments
          </p>
        </div>
        <Button onClick={() => setIsAddRoomOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Room
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gray-500/10">
                <BedDouble className="h-4 w-4 text-gray-600 dark:text-gray-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="text-xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Available</p>
                <p className="text-xl font-bold">{stats.available}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Occupied</p>
                <p className="text-xl font-bold">{stats.occupied}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Calendar className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Reserved</p>
                <p className="text-xl font-bold">{stats.reserved}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-500/10">
                <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Dirty</p>
                <p className="text-xl font-bold">{stats.dirty}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/10">
                <Wrench className="h-4 w-4 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Maintenance</p>
                <p className="text-xl font-bold">{stats.maintenance}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by room number or type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as RoomStatus | 'all')}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="occupied">Occupied</SelectItem>
              <SelectItem value="reserved">Reserved</SelectItem>
              <SelectItem value="dirty">Dirty</SelectItem>
              <SelectItem value="maintenance">Maintenance</SelectItem>
              <SelectItem value="cleaning">Cleaning</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterFloor.toString()} onValueChange={(value) => setFilterFloor(value === 'all' ? 'all' : Number(value))}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="All Floors" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Floors</SelectItem>
              {floors.map(floor => (
                <SelectItem key={floor} value={floor.toString()}>
                  Floor {floor}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterHousekeeper} onValueChange={(value) => setFilterHousekeeper(value)}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="All Housekeepers" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Housekeepers</SelectItem>
              <SelectItem value="unassigned">Unassigned</SelectItem>
              {housekeepingStaff.map(staff => (
                <SelectItem key={staff.id} value={staff.id}>
                  {staff.firstName} {staff.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Legend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Status Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-green-500"></div>
              <span className="text-sm">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-blue-500"></div>
              <span className="text-sm">Occupied</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-purple-500"></div>
              <span className="text-sm">Reserved</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-orange-500"></div>
              <span className="text-sm">Dirty</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
              <span className="text-sm">Cleaning</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-red-500"></div>
              <span className="text-sm">Maintenance</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Room Grid by Floor */}
      <div className="space-y-6">
        {floors.map(floor => {
          const floorRooms = roomsByFloor[floor];
          if (!floorRooms || floorRooms.length === 0) return null;

          return (
            <Card key={floor}>
              <CardHeader>
                <CardTitle>Floor {floor}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {floorRooms.map(room => {
                    // Find current guest
                    const currentReservation = reservations.find(
                      r => r.roomId === room.id && r.status === 'checked-in'
                    );

                    return (
                      <div
                        key={room.id}
                        className={cn(
                          "relative p-4 rounded-lg border-2 transition-all hover:shadow-md",
                          "border-l-8",
                          getRoomStatusColor(room.status).replace('bg-', 'border-l-')
                        )}
                      >
                        {/* Room Number and Actions */}
                        <div className="flex items-center justify-between mb-2">
                          <span 
                            className="text-2xl font-bold cursor-pointer"
                            onClick={() => handleRoomClick(room)}
                          >
                            {room.roomNumber}
                          </span>
                          <div className="flex items-center gap-1">
                            {getRoomStatusIcon(room.status)}
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedRoomForAction(room);
                                  }}
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedRoomForAction(room);
                                    setIsEditRoomOpen(true);
                                  }}
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit Room
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedRoomForAction(room);
                                    setIsDeleteRoomOpen(true);
                                  }}
                                  className="text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete Room
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>

                        {/* Room Type */}
                        <p className="text-xs text-muted-foreground capitalize mb-2">
                          {room.type.replace('-', ' ')}
                        </p>

                        {/* Status Badge */}
                        <Badge 
                          variant="secondary" 
                          className={cn(
                            "text-xs capitalize mb-2",
                            getRoomStatusColor(room.status).replace('bg-', 'bg-') + '/10'
                          )}
                        >
                          {room.status}
                        </Badge>

                        {/* Housekeeping Status */}
                        <div className={cn(
                          "text-xs font-medium capitalize",
                          getHousekeepingStatusColor(room.housekeepingStatus)
                        )}>
                          {room.housekeepingStatus.replace('-', ' ')}
                        </div>

                        {/* Assigned Housekeeper */}
                        {room.assignedTo && (() => {
                          const housekeeper = getUserById(room.assignedTo);
                          return housekeeper ? (
                            <div className="flex items-center gap-1 mt-1">
                              <User className="h-3 w-3 text-muted-foreground" />
                              <p className="text-xs text-muted-foreground truncate">
                                {housekeeper.firstName} {housekeeper.lastName}
                              </p>
                            </div>
                          ) : null;
                        })()}

                        {/* Guest Name if Occupied */}
                        {currentReservation && (
                          <p className="text-xs text-muted-foreground mt-2 truncate">
                            Guest in room
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredRooms.length === 0 && (
        <Card>
          <CardContent className="p-12">
            <div className="text-center text-muted-foreground">
              <BedDouble className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No rooms found matching your filters.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Room Detail Dialog */}
      {selectedRoom && (
        <RoomDetailDialog
          open={detailDialogOpen}
          onOpenChange={setDetailDialogOpen}
          room={selectedRoom}
          onEdit={() => {
            setDetailDialogOpen(false);
            setSelectedRoomForAction(selectedRoom);
            setIsEditRoomOpen(true);
          }}
        />
      )}

      {/* Add Room Dialog */}
      <AddRoomDialog
        open={isAddRoomOpen}
        onOpenChange={setIsAddRoomOpen}
      />

      {/* Edit Room Dialog */}
      <EditRoomDialog
        open={isEditRoomOpen}
        onOpenChange={(open) => {
          setIsEditRoomOpen(open);
          if (!open) setSelectedRoomForAction(null);
        }}
        room={selectedRoomForAction}
      />

      {/* Delete Room Dialog */}
      <DeleteRoomDialog
        open={isDeleteRoomOpen}
        onOpenChange={(open) => {
          setIsDeleteRoomOpen(open);
          if (!open) setSelectedRoomForAction(null);
        }}
        room={selectedRoomForAction}
        onDeleted={() => {
          setSelectedRoomForAction(null);
        }}
      />
    </div>
  );
}
