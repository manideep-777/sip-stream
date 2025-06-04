
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase/config';
import { getAllOrdersAdmin, type StoredOrderWithId } from '@/lib/firebase/firestore';
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, ListOrdered, AlertCircle, Eye, ArrowLeft, Inbox, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

export default function AdminOrdersPage() {
  const { currentUser, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [orders, setOrders] = useState<StoredOrderWithId[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading) {
      if (!currentUser || !isAdmin) {
        router.replace('/admin/login');
        return;
      }
      fetchOrders();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, isAdmin, authLoading, router]);

  const fetchOrders = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const fetchedOrders = await getAllOrdersAdmin(db);
      setOrders(fetchedOrders);
    } catch (err: any) {
      console.error('Error fetching all orders for admin:', err);
      setError(err.message || 'Failed to load orders.');
      toast({
        title: 'Error Loading Orders',
        description: err.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || (!currentUser && !authLoading) || (!isAdmin && !authLoading)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Verifying admin access...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <Button variant="outline" asChild>
          <Link href="/admin/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
        <SectionTitle className="mb-0 text-center sm:text-left">Order Management</SectionTitle>
        {/* Placeholder for potential future actions like "Create Order" */}
        <div className="w-auto sm:w-[170px]"></div> 
      </div>
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-primary flex items-center">
            <ListOrdered className="mr-3 h-6 w-6 text-accent" />
            All Customer Orders
          </CardTitle>
          <CardDescription>View and manage all customer orders placed in the store.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-primary mr-3" />
              <p className="text-muted-foreground">Loading orders...</p>
            </div>
          )}

          {error && !isLoading && (
            <div className="bg-destructive/10 border border-destructive text-destructive p-4 rounded-md flex items-center gap-3 my-4">
              <AlertCircle className="h-6 w-6" />
              <div>
                <h4 className="font-semibold">Failed to load orders</h4>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          )}

          {!isLoading && !error && orders.length === 0 && (
            <div className="text-center py-12 text-muted-foreground bg-card/30 shadow-sm rounded-lg">
              <Inbox className="mx-auto h-16 w-16 mb-4 text-primary" />
              <h3 className="text-xl font-semibold mb-2">No Orders Found</h3>
              <p>There are currently no orders in the system.</p>
            </div>
          )}

          {!isLoading && !error && orders.length > 0 && (
            <div className="rounded-lg border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-center">Fulfilled</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium truncate max-w-[100px]">{order.id}</TableCell>
                      <TableCell>{order.userEmail || 'N/A'}</TableCell>
                      <TableCell>
                        {order.createdAt ? format(order.createdAt.toDate(), 'PPpp') : 'N/A'}
                      </TableCell>
                      <TableCell className="text-right">${order.totalAmount.toFixed(2)}</TableCell>
                      <TableCell className="text-center">
                        <Badge 
                          variant={
                            order.status === 'completed' ? 'default' 
                            : order.status === 'pending' ? 'secondary' 
                            : 'destructive'
                          }
                          className="capitalize"
                        >
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={order.isCompleted ? 'default' : 'secondary'}
                          className={order.isCompleted ? 'bg-green-500 hover:bg-green-600' : 'bg-yellow-500 hover:bg-yellow-600'}
                        >
                          {order.isCompleted ? <CheckCircle className="mr-1 h-3 w-3"/> : <XCircle className="mr-1 h-3 w-3"/>}
                          {order.isCompleted ? 'Yes' : 'No'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/order-confirmation/${order.id}`}>
                            <Eye className="mr-2 h-4 w-4" /> View
                          </Link>
                        </Button>
                        {/* TODO: Add more actions like "Update Status", "Mark as Fulfilled" */}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
        {orders.length > 0 && (
            <CardFooter className="text-sm text-muted-foreground pt-4 border-t">
                Displaying {orders.length} order(s).
            </CardFooter>
        )}
      </Card>
    </div>
  );
}

    