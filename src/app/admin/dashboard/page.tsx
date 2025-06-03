
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ShieldCheck, PlusCircle, List, Users, ShoppingBag } from 'lucide-react';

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
            This is the admin dashboard. From here, you can manage products, orders, and users.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center text-primary">
              <ShoppingBag className="mr-3 h-6 w-6 text-accent" /> Product Management
            </CardTitle>
            <CardDescription>Add, edit, or remove coffee products.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button asChild variant="outline">
              <Link href="/admin/products/add">
                <PlusCircle className="mr-2 h-4 w-4" /> Add New Product
              </Link>
            </Button>
            <Button asChild variant="ghost" className="text-muted-foreground hover:text-primary">
              {/* <Link href="/admin/products"> TODO: Link to view all products page */}
                <List className="mr-2 h-4 w-4" /> View All Products (Coming Soon)
              {/* </Link> */}
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-md hover:shadow-lg transition-shadow opacity-50 cursor-not-allowed">
          <CardHeader>
            <CardTitle className="flex items-center text-primary">
              <List className="mr-3 h-6 w-6 text-accent" /> Order Management
            </CardTitle>
            <CardDescription>View and manage customer orders. (Coming Soon)</CardDescription>
          </CardHeader>
          <CardContent>
            <Button disabled variant="outline">View Orders</Button>
          </CardContent>
        </Card>

        <Card className="shadow-md hover:shadow-lg transition-shadow opacity-50 cursor-not-allowed">
          <CardHeader>
            <CardTitle className="flex items-center text-primary">
              <Users className="mr-3 h-6 w-6 text-accent" /> User Management
            </CardTitle>
            <CardDescription>View and manage user accounts. (Coming Soon)</CardDescription>
          </CardHeader>
          <CardContent>
            <Button disabled variant="outline">View Users</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
