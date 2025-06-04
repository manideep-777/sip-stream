
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ShieldCheck, Package, Settings, BarChart3, ListOrdered, Users, PlusCircle, Eye, AlertCircle } from 'lucide-react';
import { db } from '@/lib/firebase/config';
import { getAllProducts } from '@/lib/firebase/firestore';
import { getAllOrdersAdmin } from '@/lib/firebase/firestore'; // Assuming this exists for order count

export default function AdminDashboardPage() {
  const { currentUser, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();

  const [productCount, setProductCount] = useState<number | null>(null);
  const [orderCount, setOrderCount] = useState<number | null>(null);
  // const [userCount, setUserCount] = useState<number | null>(null); // For future user count

  const [loadingCounts, setLoadingCounts] = useState({ products: true, orders: true, users: true });
  const [errorCounts, setErrorCounts] = useState({ products: false, orders: false, users: false });


  useEffect(() => {
    if (!authLoading) {
      if (!currentUser || !isAdmin) {
        router.replace('/admin/login');
      } else {
        // Fetch product count
        const fetchProductCount = async () => {
          try {
            const products = await getAllProducts(db);
            setProductCount(products.length);
          } catch (error) {
            console.error("Error fetching product count:", error);
            setErrorCounts(prev => ({ ...prev, products: true }));
            setProductCount(0); // Or keep null to show error indicator
          } finally {
            setLoadingCounts(prev => ({ ...prev, products: false }));
          }
        };

        // Fetch order count
        const fetchOrderCount = async () => {
          try {
            const orders = await getAllOrdersAdmin(db);
            setOrderCount(orders.length);
          } catch (error) {
            console.error("Error fetching order count:", error);
            setErrorCounts(prev => ({ ...prev, orders: true }));
            setOrderCount(0);
          } finally {
            setLoadingCounts(prev => ({ ...prev, orders: false }));
          }
        };
        
        // TODO: Fetch user count when available
        // const fetchUserCount = async () => { ... setLoadingCounts(prev => ({ ...prev, users: false })); };

        fetchProductCount();
        fetchOrderCount();
        // fetchUserCount(); // Call when implemented
        setLoadingCounts(prev => ({ ...prev, users: false })); // Placeholder for users
      }
    }
  }, [currentUser, isAdmin, authLoading, router]);

  if (authLoading || (!currentUser && !authLoading) || (!isAdmin && !authLoading && !authLoading)) {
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
      <Card className="shadow-lg mb-8 border-primary/10">
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-primary flex items-center">
            <ShieldCheck className="mr-3 h-7 w-7 text-accent" />
            Welcome, Admin!
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This is the central hub for managing your SipStream store. Use the sections below to manage products, orders, and users.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Product Management Card */}
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center text-primary">
              <Package className="mr-3 h-6 w-6 text-accent" /> Product Management
            </CardTitle>
            <CardDescription>Manage your coffee products.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild className="w-full bg-primary/90 text-primary-foreground hover:bg-primary/80">
              <Link href="/admin/products/add">
                <PlusCircle className="mr-2 h-4 w-4" /> Add New Product
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/admin/products">
                <Eye className="mr-2 h-4 w-4" /> View All Products
              </Link>
            </Button>
             <p className="text-muted-foreground text-sm mt-2 pt-2 border-t border-border">
                Total Products: {' '}
                {loadingCounts.products ? <Loader2 className="inline h-4 w-4 animate-spin" /> : 
                 errorCounts.products ? <AlertCircle className="inline h-4 w-4 text-destructive" title="Error loading count"/> : 
                 (productCount ?? 'N/A')}
            </p>
          </CardContent>
        </Card>

        {/* Order Management Card */}
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center text-primary">
              <ListOrdered className="mr-3 h-6 w-6 text-accent" /> Order Management
            </CardTitle>
            <CardDescription>View and manage customer orders.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/admin/orders">
                <Eye className="mr-2 h-4 w-4" /> View Orders
              </Link>
            </Button>
            <p className="text-muted-foreground text-sm mt-2 pt-2 border-t border-border">
                Total Orders: {' '}
                {loadingCounts.orders ? <Loader2 className="inline h-4 w-4 animate-spin" /> : 
                 errorCounts.orders ? <AlertCircle className="inline h-4 w-4 text-destructive" title="Error loading count"/> : 
                 (orderCount ?? 'N/A')}
            </p>
          </CardContent>
        </Card>

        {/* User Management Card */}
         <Card className="shadow-md hover:shadow-lg transition-shadow opacity-70 cursor-not-allowed">
          <CardHeader>
            <CardTitle className="flex items-center text-primary">
              <Users className="mr-3 h-6 w-6 text-accent" /> User Management
            </CardTitle>
            <CardDescription>Manage registered users. (Coming Soon)</CardDescription>
          </CardHeader>
          <CardContent>
             <Button asChild variant="outline" className="w-full" disabled>
              <Link href="/admin/users">
                <Eye className="mr-2 h-4 w-4" /> View Users
              </Link>
            </Button>
             <p className="text-muted-foreground text-sm mt-2 pt-2 border-t border-border">Total Users: ZZ</p>
          </CardContent>
        </Card>

        {/* Sales Analytics Card (Placeholder) */}
        <Card className="shadow-md hover:shadow-lg transition-shadow opacity-50 cursor-not-allowed">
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
        
        {/* Store Settings Card (Placeholder) */}
        <Card className="shadow-md hover:shadow-lg transition-shadow opacity-50 cursor-not-allowed">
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
