
'use client';

import type { StoredOrderWithId, OrderItem } from '@/lib/firebase/firestore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import Image from 'next/image';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, ScrollText } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';


interface OrderDetailsDialogProps {
  order: StoredOrderWithId | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function OrderDetailsDialog({ order, isOpen, onOpenChange }: OrderDetailsDialogProps) {
  if (!order) {
    return null;
  }

  const orderDate = order.createdAt ? format(order.createdAt.toDate(), 'PPP p') : 'N/A';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl text-primary flex items-center">
            <ScrollText className="mr-3 h-6 w-6 text-accent" />
            Order Details
          </DialogTitle>
          <DialogDescription>
            Viewing details for Order ID: <span className="font-semibold text-foreground">{order.id}</span>
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-grow min-h-0"> {/* min-h-0 is crucial for flex-grow in scrollable context */}
          {/* This div wraps all scrollable content. Removed h-full, added p-4 for spacing. */}
          <div className="p-4"> 
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Customer Email</p>
                <p className="font-medium text-foreground">{order.userEmail || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Date Placed</p>
                <p className="font-medium text-foreground">{orderDate}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Payment Status</p>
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
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Fulfillment Status</p>
                <Badge
                  variant={order.isCompleted ? 'default' : 'secondary'}
                  className={order.isCompleted ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-yellow-500 hover:bg-yellow-600 text-yellow-foreground'}
                >
                  {order.isCompleted ? <CheckCircle className="mr-1 h-3 w-3" /> : <XCircle className="mr-1 h-3 w-3" />}
                  {order.isCompleted ? 'Fulfilled' : 'Processing'}
                </Badge>
              </div>
            </div>

            <Separator className="my-4" />

            <h4 className="text-lg font-semibold text-primary mb-3">Items Ordered</h4>
            <div className="space-y-3">
              {order.items.map((item: OrderItem, index: number) => (
                <div key={item.id + '-' + index} className="flex items-center gap-3 p-3 border rounded-md bg-muted/30">
                  {item.imageUrl && (
                    <div className="relative w-16 h-16 shrink-0 rounded overflow-hidden border">
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                        data-ai-hint={item.imageHint || 'coffee product'}
                      />
                    </div>
                  )}
                  <div className="flex-grow">
                    <p className="font-semibold text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Qty: {item.quantity} &times; ${item.price.toFixed(2)}
                    </p>
                  </div>
                  <p className="font-semibold text-primary text-sm">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <Separator className="my-4" />

            <div className="text-right">
              <p className="text-sm text-muted-foreground">Subtotal: ${order.items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}</p>
              {/* Add other total calculations if needed, e.g. tax, shipping */}
              <p className="text-lg font-bold text-primary mt-1">
                Order Total: ${order.totalAmount.toFixed(2)}
              </p>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="pt-4 border-t mt-auto">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
