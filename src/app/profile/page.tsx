
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase/config';
import { getRecentOrdersByUser, type StoredOrderWithId } from '@/lib/firebase/firestore';
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { UserCircle, Mail, ShoppingBag, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';

export default function ProfilePage() {
  const { currentUser, loading: authLoading } = useAuth();
  const [recentOrders, setRecentOrders] = useState<StoredOrderWithId[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      const fetchOrders = async () => {
        setOrdersLoading(true);
        setOrdersError(null);
        try {
          const orders = await getRecentOrdersByUser(db, currentUser.uid, 2);
          setRecentOrders(orders);
        } catch (err) {
          console.error("Error fetching recent orders:", err);
          setOrdersError("Failed to load recent orders. Please try again later.");
        } finally {
          setOrdersLoading(false);
        }
      };
      fetchOrders();
    } else if (!authLoading) {
      // If auth is done loading and there's no user, no need to fetch orders.
      setOrdersLoading(false);
    }
  }, [currentUser, authLoading]);

  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading profile...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <UserCircle className="mx-auto h-16 w-16 text-muted-foreground mb-6" />
        <SectionTitle>Profile Access Denied</SectionTitle>
        <p className="text-muted-foreground mb-8">Please log in to view your profile and order history.</p>
        <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href="/login?redirect=/profile">Log In</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div>
        <SectionTitle>Your Profile</SectionTitle>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-primary flex items-center">
              <UserCircle className="mr-3 h-7 w-7 text-accent" />
              Account Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center">
              <Mail className="mr-3 h-5 w-5 text-muted-foreground" />
              <span className="text-foreground"><strong>Email:</strong> {currentUser.email}</span>
            </div>
            {/* More profile details can be added here */}
          </CardContent>
        </Card>
      </div>

      <div>
        <h3 className="font-headline text-2xl md:text-3xl font-bold text-primary mb-6 text-center">
          Recent Orders
        </h3>
        {ordersLoading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary mr-2" />
            <p className="text-muted-foreground">Loading recent orders...</p>
          </div>
        )}
        {!ordersLoading && ordersError && (
          <Alert variant="destructive">
            <AlertCircle className="h-5 w-5" />
            <AlertTitle>Error Loading Orders</AlertTitle>
            <AlertDescription>{ordersError}</AlertDescription>
          </Alert>
        )}
        {!ordersLoading && !ordersError && recentOrders.length === 0 && (
          <Card className="shadow-md">
            <CardContent className="p-6 text-center">
              <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground text-lg">You have no recent orders.</p>
              <Button asChild variant="link" className="mt-2 text-accent">
                <Link href="/products">Start Shopping <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </CardContent>
          </Card>
        )}
        {!ordersLoading && !ordersError && recentOrders.length > 0 && (
          <div className="space-y-6">
            {recentOrders.map(order => (
              <Card key={order.id} className="shadow-md overflow-hidden">
                <CardHeader>
                  <CardTitle className="font-headline text-xl text-primary truncate">Order ID: {order.id}</CardTitle>
                  <CardDescription>
                    Placed on: {order.createdAt ? format(order.createdAt.toDate(), 'PPP p') : 'Date not available'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {order.items.slice(0, 2).map(item => ( // Show first 2 items as preview
                       <li key={item.id} className="flex justify-between">
                         <span>{item.name} (x{item.quantity})</span>
                         <span>${(item.price * item.quantity).toFixed(2)}</span>
                       </li>
                    ))}
                    {order.items.length > 2 && (
                      <li>And {order.items.length - 2} more item(s)...</li>
                    )}
                  </ul>
                  <div className="mt-3 pt-3 border-t flex justify-between items-center">
                    <span className="font-semibold text-lg text-foreground">Order Total:</span>
                    <span className="font-bold text-xl text-primary">${order.totalAmount.toFixed(2)}</span>
                  </div>
                </CardContent>
                <CardFooter className="bg-muted/50 p-4 flex justify-end">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/order-confirmation/${order.id}`}>
                      View Details <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
             {recentOrders.length > 0 && (
                <div className="text-center mt-4">
                    <Button asChild variant="default" className="bg-accent text-accent-foreground hover:bg-accent/90">
                        <Link href="/orders">View All Orders</Link>
                    </Button>
                </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
