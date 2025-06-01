
'use client';

import { useCart, type CartItem } from '@/context/CartContext';
import SectionTitle from '@/components/SectionTitle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { Minus, Plus, ShoppingCart, Trash2, XCircle } from 'lucide-react';
import Link from 'next/link';

export default function CartPage() {
  const { 
    cartItems, 
    removeItemFromCart, 
    updateItemQuantity, 
    clearCart, 
    getCartTotal,
    getCartItemCount 
  } = useCart();

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    if (newQuantity >= 0) { // Allow setting to 0 to trigger removal in context
      updateItemQuantity(productId, newQuantity);
    }
  };

  if (getCartItemCount() === 0) {
    return (
      <div className="text-center py-12">
        <XCircle className="mx-auto h-16 w-16 text-muted-foreground mb-6" />
        <SectionTitle>Your Cart is Empty</SectionTitle>
        <p className="text-muted-foreground mb-8">Looks like you haven&apos;t added any coffee to your cart yet.</p>
        <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href="/products">
            <ShoppingCart className="mr-2 h-5 w-5" /> Start Shopping
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <SectionTitle>Your Shopping Cart</SectionTitle>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {cartItems.map((item) => (
            <Card key={item.id} className="flex flex-col sm:flex-row items-center shadow-md overflow-hidden">
              <div className="relative w-full sm:w-32 h-32 sm:h-full shrink-0">
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 128px"
                  className="object-cover"
                  data-ai-hint={item.imageHint}
                />
              </div>
              <CardHeader className="flex-grow p-4 w-full">
                <CardTitle className="text-lg font-headline">{item.name}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  ${item.price.toFixed(2)} each
                </p>
              </CardHeader>
              <CardContent className="p-4 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value, 10))}
                    className="w-16 h-8 text-center"
                    min="1"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <p className="font-semibold text-primary text-lg w-24 text-center sm:text-right">
                  ${(item.price * item.quantity).toFixed(2)}
                </p>
              </CardContent>
              <CardFooter className="p-2 sm:p-4">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive/80"
                  onClick={() => removeItemFromCart(item.id)}
                  aria-label="Remove item"
                >
                  <Trash2 className="h-5 w-5" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div className="lg:col-span-1">
          <Card className="sticky top-24 shadow-lg"> {/* top-24 to account for navbar height + some padding */}
            <CardHeader>
              <CardTitle className="font-headline text-2xl text-primary">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-muted-foreground">
                <span>Total Items:</span>
                <span className="font-semibold text-foreground">{getCartItemCount()}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal:</span>
                <span className="font-semibold text-foreground">${getCartTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground text-sm">
                <span>Shipping:</span>
                <span className="font-semibold text-foreground">Calculated at checkout</span>
              </div>
              <hr className="my-2 border-border"/>
              <div className="flex justify-between text-xl font-bold text-primary">
                <span>Total:</span>
                <span>${getCartTotal().toFixed(2)}</span>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                Proceed to Checkout
              </Button>
              <Button variant="outline" className="w-full" onClick={clearCart}>
                Clear Cart
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}

