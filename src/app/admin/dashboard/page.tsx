
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ShieldCheck } from 'lucide-react';

export default function AdminDashboardPage() {
  const { currentUser, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading) {
      if (!currentUser || !isAdmin) {
        router.replace('/admin/login');
      }
    }
  }, [currentUser, isAdmin, authLoading, router]);

  if (authLoading || !currentUser || !isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Verifying admin access...</p>
      </div>
    );
  }

  return (
    <div>
      <SectionTitle>Admin Dashboard</SectionTitle>
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-primary flex items-center">
            <ShieldCheck className="mr-3 h-7 w-7 text-accent" />
            Welcome, Admin!
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This is the admin dashboard. From here, you will be able to manage users, orders, and products.
          </p>
          <p className="text-muted-foreground mt-2">
            Current User: {currentUser.email}
          </p>
          {/* Add links to other admin sections here later */}
        </CardContent>
      </Card>
    </div>
  );
}
