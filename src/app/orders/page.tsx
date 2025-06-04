
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase/config';
import { getAllOrdersByUser, type StoredOrderWithId } from '@/lib/firebase/firestore';
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, AlertCircle, ShoppingBag, ArrowRight, ListOrdered, UserCircle, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function OrdersPage() {
  const { currentUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<StoredOrderWithId[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) {
      return; // Wait for auth state to resolve
    }

    if (!currentUser) {
      setIsLoading(false);
      // Optional: Redirect to login or show login prompt
      // router.push('/login?redirect=/orders');
      return;
    }

    const fetchOrders = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const userOrders = await getAllOrdersByUser(db, currentUser.uid);
        setOrders(userOrders);
      } catch (err) {
        console.error("Error fetching orders:", err);
        setError("Failed to load your orders. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, [currentUser, authLoading, router]);

  if (authLoading || isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading your orders...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <UserCircle className="mx-auto h-16 w-16 text-muted-foreground mb-6" />
        <SectionTitle>Access Denied</SectionTitle>
        <p className="text-muted-foreground mb-8">Please log in to view your order history.</p>
        <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href="/login?redirect=/orders">Log In</Link>
        </Button>
      </div>
    );
  }

  if (error) {
    return (
       <div className="max-w-2xl mx-auto text-center py-12">
        <Alert variant="destructive" className="max-w-lg">
          <AlertCircle className="h-5 w-5" />
          <AlertTitle>Error Loading Orders</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
         <Button onClick={() => router.push('/')} variant="outline" className="mt-6">
            <ArrowRight className="mr-2 h-4 w-4" /> Back to Home
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <SectionTitle>Your Order History</SectionTitle>
      {orders.length === 0 ? (
        <Card className="shadow-md">
          <CardContent className="p-8 text-center">
            <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground mb-6" />
            <h3 className="text-2xl font-semibold text-primary mb-2">No Orders Yet!</h3>
            <p className="text-muted-foreground mb-6">
              You haven&apos;t placed any orders with us. Start exploring our products!
            </p>
            <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Link href="/products">
                <ShoppingBag className="mr-2 h-5 w-5" /> Start Shopping
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <Card key={order.id} className="shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="bg-card/50">
                <CardTitle className="font-headline text-xl text-primary flex flex-col sm:flex-row justify-between items-start sm:items-center">
                  <span>Order ID: {order.id}</span>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 mt-2 sm:mt-0">
                    <Badge 
                        variant={
                            order.status === 'completed' ? 'default' 
                            : order.status === 'pending' ? 'secondary' 
                            : 'destructive'
                        }
                        className="capitalize text-xs"
                    >
                        Payment: {order.status}
                    </Badge>
                    <Badge
                        variant={order.isCompleted ? 'default' : 'secondary'}
                        className={`text-xs ${order.isCompleted ? 'bg-green-500 hover:bg-green-600' : 'bg-yellow-500 hover:bg-yellow-600'}`}
                    >
                        {order.isCompleted ? <CheckCircle className="mr-1 h-3 w-3"/> : <XCircle className="mr-1 h-3 w-3"/>}
                        {order.isCompleted ? 'Fulfilled' : 'Processing'}
                    </Badge>
                  </div>
                </CardTitle>
                <CardDescription>
                  Placed on: {order.createdAt ? format(order.createdAt.toDate(), 'PPP p') : 'Date not available'}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground mb-1">Items: {order.items.length}</p>
                <p className="text-sm text-muted-foreground mb-3">
                  Total: <span className="font-semibold text-primary">${order.totalAmount.toFixed(2)}</span>
                </p>
                 <ul className="space-y-1 text-xs text-muted-foreground list-disc list-inside mb-3 max-h-20 overflow-y-auto">
                    {order.items.slice(0,3).map(item => (
                        <li key={item.id} className="truncate">{item.name} (x{item.quantity})</li>
                    ))}
                    {order.items.length > 3 && <li>...and {order.items.length - 3} more.</li>}
                </ul>
              </CardContent>
              <CardFooter className="bg-muted/30 p-4 flex justify-end">
                <Button asChild variant="outline" size="sm">
                  <Link href={`/order-confirmation/${order.id}`}>
                    View Details <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
// Temporary Badge component until it's potentially moved to ui
const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

import { cva } from 'class-variance-authority'; // Already imported above if this were one file.
import { cn } from '@/lib/utils'; // Assuming this path is correct for your project.

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>,
    React.ComponentProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
