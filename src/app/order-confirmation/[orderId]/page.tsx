
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { db } from '@/lib/firebase/config';
import { getOrderById, type StoredOrderData, type OrderItem } from '@/lib/firebase/firestore';
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertCircle, ArrowLeft, ShoppingBag } from 'lucide-react';
import { format } from 'date-fns';

type FetchedOrder = StoredOrderData & { id: string };

export default function OrderConfirmationPage() {
  const params = useParams();
  const orderId = params.orderId as string;
  const router = useRouter();

  const [order, setOrder] = useState<FetchedOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (orderId) {
      const fetchOrder = async () => {
        setLoading(true);
        setError(null);
        try {
          const fetchedOrderData = await getOrderById(db, orderId);
          if (fetchedOrderData) {
            setOrder(fetchedOrderData);
          } else {
            setError('Order not found. It might have been removed or the ID is incorrect.');
          }
        } catch (err) {
          console.error('Error fetching order details:', err);
          setError('Failed to load order details. Please try again later.');
        } finally {
          setLoading(false);
        }
      };
      fetchOrder();
    } else {
      setError('Order ID is missing.');
      setLoading(false);
    }
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading your order details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Alert variant="destructive" className="max-w-lg text-center">
          <AlertCircle className="h-5 w-5" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={() => router.push('/')} variant="outline" className="mt-6">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
        </Button>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="mx-auto h-16 w-16 text-muted-foreground mb-6" />
        <SectionTitle>Order Not Found</SectionTitle>
        <p className="text-muted-foreground mb-8">We couldn&apos;t find details for this order.</p>
        <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href="/products">
            <ShoppingBag className="mr-2 h-5 w-5" /> Continue Shopping
          </Link>
        </Button>
      </div>
    );
  }
  
  const orderDate = order.createdAt ? format(order.createdAt.toDate(), 'PPP p') : 'Date not available';

  return (
    <div className="max-w-4xl mx-auto">
      <Button onClick={() => router.back()} variant="outline" className="mb-6 hidden sm:inline-flex">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back
      </Button>
      <SectionTitle>Order Confirmation</SectionTitle>
      <Card className="mb-8 shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-primary">Thank You For Your Order!</CardTitle>
          <p className="text-muted-foreground">Order ID: <span className="font-semibold text-foreground">{order.id}</span></p>
          <p className="text-muted-foreground">Date Placed: <span className="font-semibold text-foreground">{orderDate}</span></p>
          {order.userEmail && (
            <p className="text-muted-foreground">Email: <span className="font-semibold text-foreground">{order.userEmail}</span></p>
          )}
        </CardHeader>
        <CardContent>
          <h3 className="text-xl font-semibold text-primary mb-4">Order Summary</h3>
          <div className="space-y-4">
            {order.items.map((item: OrderItem) => (
              <div key={item.id} className="flex flex-col sm:flex-row items-center gap-4 p-4 border rounded-lg bg-card/50">
                {item.imageUrl && (
                  <div className="relative w-24 h-24 shrink-0 rounded-md overflow-hidden">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                      data-ai-hint={item.imageHint || 'coffee product'}
                    />
                  </div>
                )}
                <div className="flex-grow">
                  <h4 className="font-semibold text-lg text-foreground">{item.name}</h4>
                  <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                  <p className="text-sm text-muted-foreground">Price per item: ${item.price.toFixed(2)}</p>
                </div>
                <p className="font-semibold text-lg text-primary sm:ml-auto">
                  Total: ${(item.price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
          <Separator className="my-6" />
          <div className="flex justify-end items-center">
            <p className="text-2xl font-bold text-primary">
              Order Total: ${order.totalAmount.toFixed(2)}
            </p>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row justify-center sm:justify-end gap-3">
           <Button asChild size="lg" className="w-full sm:w-auto bg-accent text-accent-foreground hover:bg-accent/90">
             <Link href="/products">
                <ShoppingBag className="mr-2 h-5 w-5" /> Continue Shopping
             </Link>
           </Button>
           <Button asChild size="lg" variant="outline" className="w-full sm:w-auto" onClick={() => router.push('/')}>
             <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
             </Link>
           </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
