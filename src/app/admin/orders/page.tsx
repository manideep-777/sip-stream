
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, ListOrdered } from 'lucide-react';

export default function AdminOrdersPage() {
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
      <SectionTitle>Manage Orders</SectionTitle>
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-primary flex items-center">
            <ListOrdered className="mr-3 h-6 w-6 text-accent" />
            Order Management
          </CardTitle>
          <CardDescription>View and manage customer orders. (Coming Soon)</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This section will allow you to view order details, update order statuses, and manage customer communications regarding their orders.
          </p>
          <div className="mt-6 p-8 border-2 border-dashed border-muted rounded-lg text-center">
            <p className="text-lg font-semibold text-primary">Feature Under Development</p>
            <p className="text-muted-foreground mt-2">Order management tools will be available here soon.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
