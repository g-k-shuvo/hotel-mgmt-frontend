"use client"

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings, ArrowRight } from 'lucide-react';

export default function DashboardSettingsPage() {
  const router = useRouter();

  // Redirect to main settings page
  useEffect(() => {
    router.replace('/settings');
  }, [router]);

  return (
    <div className="flex items-center justify-center h-[50vh]">
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Redirecting to Settings
          </CardTitle>
          <CardDescription>
            You are being redirected to the main settings page.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => router.push('/settings')} className="w-full">
            Go to Settings
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

