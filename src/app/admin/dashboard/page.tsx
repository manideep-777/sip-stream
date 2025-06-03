
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, ShieldCheck, Package, Settings, BarChart3 } from 'lucide-react';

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
      <Card className="shadow-lg mb-8">
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-primary flex items-center">
            <ShieldCheck className="mr-3 h-7 w-7 text-accent" />
            Welcome, Admin!
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This is the central hub for managing your SipStream store. Use the sidebar navigation to manage products, orders, users, and view analytics.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center text-primary">
              <Package className="mr-3 h-6 w-6 text-accent" /> Quick Stats
            </CardTitle>
            <CardDescription>Overview of your store's performance.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">Total Products: {/* TODO: Fetch count */}XX</p>
            <p className="text-muted-foreground text-sm mt-1">Pending Orders: {/* TODO: Fetch count */}YY</p>
            <p className="text-muted-foreground text-sm mt-1">Total Users: {/* TODO: Fetch count */}ZZ</p>
          </CardContent>
        </Card>

        <Card className="shadow-md hover:shadow-lg transition-shadow opacity-70 cursor-not-allowed">
          <CardHeader>
            <CardTitle className="flex items-center text-primary">
              <BarChart3 className="mr-3 h-6 w-6 text-accent" /> Sales Analytics
            </CardTitle>
            <CardDescription>View detailed sales reports. (Coming Soon)</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">Feature under development.</p>
          </CardContent>
        </Card>
        
        <Card className="shadow-md hover:shadow-lg transition-shadow opacity-70 cursor-not-allowed">
          <CardHeader>
            <CardTitle className="flex items-center text-primary">
              <Settings className="mr-3 h-6 w-6 text-accent" /> Store Settings
            </CardTitle>
            <CardDescription>Configure store settings. (Coming Soon)</CardDescription>
          </CardHeader>
          <CardContent>
             <p className="text-muted-foreground text-sm">Feature under development.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
