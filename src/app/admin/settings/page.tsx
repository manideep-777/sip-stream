
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2, Save, ArrowLeft, SettingsIcon, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { db } from '@/lib/firebase/config';
import { getStoreSettings, saveStoreSettings, type StoreSettings } from '@/lib/firebase/firestore';
import { useToast } from '@/hooks/use-toast';

const storeSettingsSchema = z.object({
  storeName: z.string().min(1, "Store name is required.").max(100, "Store name is too long."),
  contactEmail: z.string().email("Invalid email address.").min(1, "Contact email is required."),
  contactPhone: z.string().min(1, "Contact phone is required.").max(20, "Phone number is too long."),
  address: z.string().min(1, "Address is required.").max(300, "Address is too long."),
});

type StoreSettingsFormData = z.infer<typeof storeSettingsSchema>;

const defaultSettings: StoreSettings = {
  storeName: 'SipStream',
  contactEmail: 'contact@sipstream.com',
  contactPhone: '(123) 456-7890',
  address: '123 Coffee Lane, Brewville, CA 90210',
};

export default function AdminSettingsPage() {
  const { currentUser, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(true); // For fetching settings
  const [isSaving, setIsSaving] = useState(false); // For saving settings
  const [error, setError] = useState<string | null>(null);

  const form = useForm<StoreSettingsFormData>({
    resolver: zodResolver(storeSettingsSchema),
    defaultValues: defaultSettings,
  });

  useEffect(() => {
    if (!authLoading) {
      if (!currentUser || !isAdmin) {
        router.replace('/admin/login');
        return;
      }
      fetchSettings();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, isAdmin, authLoading, router]);

  const fetchSettings = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const settings = await getStoreSettings(db);
      if (settings) {
        form.reset(settings);
      } else {
        // If no settings in DB, form will use defaultValues or you can explicitly set defaults here
        form.reset(defaultSettings); 
        toast({
            title: "Default Settings Loaded",
            description: "No settings found in database, using default values. Save to persist them.",
            variant: "default"
        })
      }
    } catch (err: any) {
      console.error("Error fetching store settings:", err);
      setError(err.message || "Failed to load store settings.");
      toast({
        title: 'Error Loading Settings',
        description: err.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit: SubmitHandler<StoreSettingsFormData> = async (data) => {
    setIsSaving(true);
    setError(null);
    try {
      await saveStoreSettings(db, data);
      toast({
        title: 'Settings Saved!',
        description: 'Your store settings have been updated successfully.',
      });
    } catch (err: any) {
      console.error("Error saving store settings:", err);
      setError(err.message || "Failed to save store settings.");
       toast({
        title: 'Error Saving Settings',
        description: err.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (authLoading || (!currentUser && !authLoading) || (!isAdmin && !authLoading && isLoading)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Verifying admin access & loading settings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <Button variant="outline" asChild>
          <Link href="/admin/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
        <SectionTitle className="mb-0 text-center sm:text-left">Store Settings</SectionTitle>
        <div className="w-auto sm:w-[170px]"></div> 
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-primary flex items-center">
            <SettingsIcon className="mr-3 h-6 w-6 text-accent" />
            Configure Store Information
          </CardTitle>
          <CardDescription>Manage general settings for your SipStream store.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-primary mr-3" />
              <p className="text-muted-foreground">Loading settings...</p>
            </div>
          )}
          {error && !isLoading && (
            <div className="bg-destructive/10 border border-destructive text-destructive p-4 rounded-md flex items-center gap-3 my-4">
              <AlertCircle className="h-6 w-6" />
              <div>
                <h4 className="font-semibold">Failed to load settings</h4>
                <p className="text-sm">{error}</p>
                 <Button variant="outline" onClick={fetchSettings} className="mt-2">Retry</Button>
              </div>
            </div>
          )}
          {!isLoading && !error && (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="storeName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Store Name</FormLabel>
                      <FormControl>
                        <Input placeholder="SipStream" {...field} disabled={isSaving} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="contactEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="contact@example.com" {...field} disabled={isSaving} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="contactPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Phone</FormLabel>
                      <FormControl>
                        <Input type="tel" placeholder="(123) 456-7890" {...field} disabled={isSaving} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Store Address</FormLabel>
                      <FormControl>
                        <Textarea placeholder="123 Main St, Anytown, USA" rows={3} {...field} disabled={isSaving} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <CardFooter className="px-0 pt-6">
                  <Button type="submit" className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary/90" disabled={isSaving || isLoading}>
                    {isSaving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving Settings...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" /> Save Settings
                      </>
                    )}
                  </Button>
                </CardFooter>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
