
'use client';

import { useCart, type CartItem } from '@/context/CartContext';
import SectionTitle from '@/components/SectionTitle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { Minus, Plus, ShoppingCart, Trash2, XCircle, Loader2, CheckCircle, ShoppingBag, FileText } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { db } from '@/lib/firebase/config';
import { saveOrder, type OrderToSave, getUserProfile, type UserProfile } from '@/lib/firebase/firestore';
import { useRouter } from 'next/navigation';


export default function CartPage() {
  const { 
    cartItems, 
    removeItemFromCart, 
    updateItemQuantity, 
    clearCart, 
    getCartTotal,
    getCartItemCount 
  } = useCart();
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    if (newQuantity >= 0) { 
      updateItemQuantity(productId, newQuantity);
    }
  };

  const handleProceedToCheckout = async () => {
    if (!currentUser) {
      toast({
        title: 'Authentication Required',
        description: 'Please log in to proceed with your order.',
        variant: 'destructive',
      });
      router.push('/login?redirect=/cart');
      return;
    }

    if (cartItems.length === 0) {
      toast({
        title: 'Empty Cart',
        description: 'Your cart is empty. Add some items before proceeding to checkout.',
        variant: 'destructive',
      });
      return;
    }

    setIsProcessingCheckout(true);

    try {
      // Fetch user profile to check for completeness
      let userProfile: UserProfile | null = null;
      try {
        userProfile = await getUserProfile(db, currentUser.uid);
      } catch (profileError: any) {
        console.error('Error fetching profile for checkout:', profileError);
        toast({
          title: 'Profile Check Failed',
          description: profileError.message || 'Could not verify your profile information. Please try again.',
          variant: 'destructive',
        });
        setIsProcessingCheckout(false);
        return;
      }

      // Check if phone number and address are present and not empty
      const isProfileComplete = 
        userProfile && 
        userProfile.phoneNumber && userProfile.phoneNumber.trim() !== '' &&
        userProfile.address && userProfile.address.trim() !== '';

      if (!isProfileComplete) {
        toast({
          title: 'Profile Incomplete',
          description: 'Please update your phone number and address in your profile before proceeding to checkout.',
          duration: 6000, // Give user more time to read this
        });
        router.push('/profile?redirect=/cart&reason=incomplete_profile');
        setIsProcessingCheckout(false);
        return;
      }

      // If profile is complete, proceed to save order
      const orderItems = cartItems.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        imageUrl: item.imageUrl,
        imageHint: item.imageHint,
      }));

      const orderDataPayload: OrderToSave = {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        items: orderItems,
        totalAmount: getCartTotal(),
        status: 'completed', // Assuming 'completed' status means payment successful, order placed
        isCompleted: false, // Fulfillment status, false by default on creation
      };

      const orderId = await saveOrder(db, orderDataPayload);
      toast({
        title: 'Order Placed Successfully!',
        description: `Your order ID is ${orderId}. Thank you for your purchase.`,
      });
      clearCart();
      setConfirmedOrderId(orderId); 
    } catch (error: any) {
      console.error('Checkout error during saveOrder:', error);
      toast({
        title: 'Checkout Failed',
        description: error.message || 'There was an issue placing your order. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessingCheckout(false);
    }
  };

  if (confirmedOrderId) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-6" />
        <SectionTitle>Order Placed Successfully!</SectionTitle>
        <p className="text-muted-foreground mb-2">Thank you for your purchase.</p>
        <p className="text-muted-foreground mb-8">Your Order ID is: <span className="font-semibold text-primary">{confirmedOrderId}</span></p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
            <Link href="/products">
              <ShoppingBag className="mr-2 h-5 w-5" /> Browse More Products
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href={`/order-confirmation/${confirmedOrderId}`}>
              <FileText className="mr-2 h-5 w-5" /> View Your Order
            </Link>
          </Button>
        </div>
      </div>
    );
  }


  if (getCartItemCount() === 0 && !isProcessingCheckout) {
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
                    disabled={item.quantity <= 1 || isProcessingCheckout}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value, 10))}
                    className="w-16 h-8 text-center"
                    min="1"
                    disabled={isProcessingCheckout}
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                    disabled={isProcessingCheckout}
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
                  disabled={isProcessingCheckout}
                >
                  <Trash2 className="h-5 w-5" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div className="lg:col-span-1">
          <Card className="sticky top-24 shadow-lg">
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
              <Button 
                size="lg" 
                className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                onClick={handleProceedToCheckout}
                disabled={isProcessingCheckout || getCartItemCount() === 0}
              >
                {isProcessingCheckout ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Proceed to Checkout'
                )}
              </Button>
              <Button 
                variant="outline" 
                className="w-full" 
                onClick={clearCart}
                disabled={isProcessingCheckout || getCartItemCount() === 0}
              >
                Clear Cart
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}

    