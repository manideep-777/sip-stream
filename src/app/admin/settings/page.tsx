
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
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
  ourLocation: z.string().min(1, "Location name is required.").max(150, "Location name is too long."),
  openingHours: z.string().min(1, "Opening hours are required.").max(500, "Opening hours text is too long."),
  googleMapEmbed: z.string().min(1, "Google Map embed code is required.").refine(value => value.startsWith('<iframe') && value.endsWith('</iframe>'), {
    message: "Please provide a valid <iframe> embed code from Google Maps.",
  }),
});

type StoreSettingsFormData = z.infer<typeof storeSettingsSchema>;

const defaultSettings: StoreSettingsFormData = {
  storeName: 'SipStream',
  contactEmail: 'contact@sipstream.com',
  contactPhone: '(123) 456-7890',
  address: '123 Coffee Lane, Brewville, CA 90210',
  ourLocation: 'SipStream Flagship Store',
  openingHours: 'Monday - Friday: 8:00 AM - 6:00 PM\nSaturday: 9:00 AM - 4:00 PM\nSunday: Closed',
  googleMapEmbed: '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.5212005476036!2d106.8195973147685!3d-6.194741995514927!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f42191f6971f%3A0x918c3a6bd3e1bc62!2sPlaza%20Indonesia!5e0!3m2!1sen!2sid!4v1622800629703!5m2!1sen!2sid" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy"></iframe>',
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
        form.reset({
            storeName: settings.storeName || defaultSettings.storeName,
            contactEmail: settings.contactEmail || defaultSettings.contactEmail,
            contactPhone: settings.contactPhone || defaultSettings.contactPhone,
            address: settings.address || defaultSettings.address,
            ourLocation: settings.ourLocation || defaultSettings.ourLocation,
            openingHours: settings.openingHours || defaultSettings.openingHours,
            googleMapEmbed: settings.googleMapEmbed || defaultSettings.googleMapEmbed,
        });
      } else {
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
                <FormField
                  control={form.control}
                  name="ourLocation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Our Location (Display Name)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., SipStream Downtown Cafe" {...field} disabled={isSaving} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="openingHours"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Opening Hours</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Mon-Fri: 9 AM - 5 PM..." rows={4} {...field} disabled={isSaving} />
                      </FormControl>
                      <FormDescription>Enter each day/time on a new line for best display.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="googleMapEmbed"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Google Map Embed Code</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Paste your <iframe> code from Google Maps here..." rows={5} {...field} disabled={isSaving} />
                      </FormControl>
                      <FormDescription>Get this by going to Google Maps, finding your location, clicking "Share", then "Embed a map", and copying the HTML.</FormDescription>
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
