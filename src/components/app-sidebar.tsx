"use client"

import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  BedDouble,
  DoorOpen,
  Receipt,
  BarChart3,
  Settings,
  Hotel,
  X,
  ShieldCheck
} from 'lucide-react';

interface AppSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    name: 'Reservations',
    href: '/reservations',
    icon: CalendarDays,
  },
  {
    name: 'Guests',
    href: '/guests',
    icon: Users,
  },
  {
    name: 'Room Status',
    href: '/rooms',
    icon: BedDouble,
  },
  {
    name: 'Check-In/Out',
    href: '/check-in-out',
    icon: DoorOpen,
  },
  {
    name: 'Billing & Folio',
    href: '/billing',
    icon: Receipt,
  },
  {
    name: 'Reports',
    href: '/reports',
    icon: BarChart3,
  },
  {
    name: 'Settings',
    href: '/settings',
    icon: Settings,
  },
  {
    name: 'Users',
    href: '/users',
    icon: ShieldCheck,
  },
];

export function AppSidebar({ isOpen = true, onClose }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleNavigation = (href: string) => {
    router.push(href);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 h-full w-64 border-r bg-card transition-transform duration-300 md:sticky md:block",
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo Section */}
          <div className="flex h-16 items-center justify-between border-b px-4">
            <div className="flex items-center gap-2">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <Hotel className="h-5 w-5" />
              </div>
              <span className="font-semibold text-sm">Grand Sultan</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 px-3 py-4">
            <nav className="space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
                return (
                  <Button
                    key={item.name}
                    variant={isActive ? 'secondary' : 'ghost'}
                    className={cn(
                      'w-full justify-start gap-3',
                      isActive && 'bg-secondary font-medium'
                    )}
                    onClick={() => handleNavigation(item.href)}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.name}
                  </Button>
                );
              })}
            </nav>
          </ScrollArea>

          {/* Footer */}
          <div className="border-t p-4">
            <div className="text-xs text-muted-foreground">
              <p className="font-medium">Version 1.0.0</p>
              <p className="mt-1">© 2024 Grand Sultan</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}