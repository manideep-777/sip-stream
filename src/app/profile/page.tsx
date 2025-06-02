
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase/config';
import { getRecentOrdersByUser, type StoredOrderWithId, getUserProfile, saveUserProfile, type UserProfile } from '@/lib/firebase/firestore';
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { UserCircle, Mail, ShoppingBag, Loader2, AlertCircle, ArrowRight, Pencil, Phone, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import EditProfileForm, { type EditProfileFormData } from '@/components/EditProfileForm';
import { useToast } from '@/hooks/use-toast';

export default function ProfilePage() {
  const { currentUser, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [recentOrders, setRecentOrders] = useState<StoredOrderWithId[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  useEffect(() => {
    if (currentUser) {
      // Fetch recent orders
      const fetchOrders = async () => {
        setOrdersLoading(true);
        setOrdersError(null);
        try {
          const orders = await getRecentOrdersByUser(db, currentUser.uid, 2);
          setRecentOrders(orders);
        } catch (err) {
          console.error("Error fetching recent orders:", err);
          setOrdersError("Failed to load recent orders.");
        } finally {
          setOrdersLoading(false);
        }
      };
      fetchOrders();

      // Fetch user profile
      const fetchProfile = async () => {
        setProfileLoading(true);
        setProfileError(null);
        try {
          const profile = await getUserProfile(db, currentUser.uid);
          setUserProfile(profile);
        } catch (err: any) {
          console.error("Error fetching user profile:", err);
          setProfileError(err.message || "Failed to load profile information.");
        } finally {
          setProfileLoading(false);
        }
      };
      fetchProfile();

    } else if (!authLoading) {
      setOrdersLoading(false);
      setProfileLoading(false);
    }
  }, [currentUser, authLoading]);

  const handleOpenEditDialog = () => {
    setIsEditDialogOpen(true);
  };

  const handleSaveProfile = async (data: EditProfileFormData) => {
    if (!currentUser || !currentUser.email) {
      toast({ title: "Error", description: "You must be logged in and have an email to save your profile.", variant: "destructive" });
      return;
    }
    setIsSavingProfile(true);
    try {
      const profileDataToSave: UserProfile = {
        ...data, // phone number and address from form
        email: currentUser.email, // always include the current user's email
      };
      await saveUserProfile(db, currentUser.uid, profileDataToSave);
      setUserProfile(prev => ({ ...prev, ...profileDataToSave })); 
      toast({ title: "Profile Updated", description: "Your profile information has been saved." });
      setIsEditDialogOpen(false);
    } catch (error: any) {
      toast({ title: "Update Failed", description: error.message || "Could not save profile.", variant: "destructive" });
    } finally {
      setIsSavingProfile(false);
    }
  };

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
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
          <SectionTitle className="mb-0 text-center sm:text-left">Your Profile</SectionTitle>
          <Button variant="outline" onClick={handleOpenEditDialog} className="mt-4 sm:mt-0">
            <Pencil className="mr-2 h-4 w-4" /> Edit Profile
          </Button>
        </div>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-primary flex items-center">
              <UserCircle className="mr-3 h-7 w-7 text-accent" />
              Account Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center">
              <Mail className="mr-3 h-5 w-5 text-muted-foreground shrink-0" />
              <div>
                <span className="text-sm text-muted-foreground">Email</span>
                <p className="text-foreground font-medium">{currentUser.email}</p>
              </div>
            </div>
            {profileLoading && <p className="text-muted-foreground flex items-center"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Loading profile details...</p>}
            {profileError && <Alert variant="destructive"><AlertCircle className="h-4 w-4"/><AlertDescription>{profileError}</AlertDescription></Alert>}
            {!profileLoading && !profileError && (
              <>
                <div className="flex items-center">
                  <Phone className="mr-3 h-5 w-5 text-muted-foreground shrink-0" />
                   <div>
                    <span className="text-sm text-muted-foreground">Phone Number</span>
                    <p className="text-foreground font-medium">{userProfile?.phoneNumber || <span className="italic text-muted-foreground">Not set</span>}</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <MapPin className="mr-3 h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                   <div>
                    <span className="text-sm text-muted-foreground">Address</span>
                    <p className="text-foreground font-medium whitespace-pre-wrap">{userProfile?.address || <span className="italic text-muted-foreground">Not set</span>}</p>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="font-headline text-primary">Edit Profile</DialogTitle>
            <DialogDescription>
              Update your phone number and address. Click save when you&apos;re done.
            </DialogDescription>
          </DialogHeader>
          <EditProfileForm
            initialData={userProfile}
            onSave={handleSaveProfile}
            onCancel={() => setIsEditDialogOpen(false)}
            isSaving={isSavingProfile}
          />
        </DialogContent>
      </Dialog>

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
                    {order.items.slice(0, 2).map(item => ( 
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
