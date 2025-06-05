
'use client';

import { useEffect, useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import SectionTitle from '@/components/SectionTitle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Clock, Mail, MapPin, Phone, Send, Loader2, AlertCircle } from 'lucide-react';
import { db } from '@/lib/firebase/config';
import { getStoreSettings, type StoreSettings } from '@/lib/firebase/firestore';

const contactFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  message: z.string().min(10, { message: "Message must be at least 10 characters." }).max(500, { message: "Message cannot exceed 500 characters."}),
});

type ContactFormData = z.infer<typeof contactFormSchema>;

// Default values, to be overridden by Firestore if available
const defaultContactInfo = {
  ourLocation: 'SipStream Headquarters',
  address: '123 Coffee Bean Street, Brewville, CA 90210',
  email: 'hello@sipstream.com',
  phone: '(123) 456-7890',
  openingHours: 'Monday - Friday: 8:00 AM - 6:00 PM\nSaturday: 9:00 AM - 4:00 PM\nSunday: Closed',
  googleMapEmbed: '<p class="text-center text-muted-foreground p-4">Map data not available. Please configure in admin settings.</p>',
};

export default function ContactPage() {
  const { toast } = useToast();
  const [storeSettings, setStoreSettings] = useState<StoreSettings | null>(null);
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: '',
      email: '',
      message: '',
    },
  });

  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoadingSettings(true);
      setSettingsError(null);
      try {
        const settings = await getStoreSettings(db);
        if (settings) {
          setStoreSettings(settings);
        } else {
          setStoreSettings(defaultContactInfo as StoreSettings); // Use defaults if nothing in DB
           toast({
            title: "Using Default Info",
            description: "Store contact information is using default values. Please configure in admin settings.",
            variant: "default"
          });
        }
      } catch (err: any) {
        console.error("Error fetching store settings for contact page:", err);
        setSettingsError(err.message || "Failed to load store contact information.");
        setStoreSettings(defaultContactInfo as StoreSettings); // Fallback to defaults on error
        toast({
          title: 'Error Loading Contact Info',
          description: err.message || 'Displaying default information.',
          variant: 'destructive',
        });
      } finally {
        setIsLoadingSettings(false);
      }
    };
    fetchSettings();
  }, [toast]);

  const onSubmit: SubmitHandler<ContactFormData> = async (data) => {
    console.log("Contact form submitted:", data);
    // Placeholder for actual submission logic
    toast({
      title: "Message Sent!",
      description: "Thank you for contacting us. We'll get back to you soon.",
    });
    form.reset();
  };

  const displayOpeningHours = storeSettings?.openingHours?.split('\n').map((line, index) => (
    <p key={index} className="text-muted-foreground">{line}</p>
  ));

  return (
    <div>
      <SectionTitle>Get In Touch</SectionTitle>
      <div className="grid md:grid-cols-2 gap-12">
        {/* Contact Form */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-primary">Send Us a Message</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="you@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Message</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Your inquiry or feedback..." rows={5} {...field} />
                      </FormControl>
                      <FormDescription>Max 500 characters.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? 'Sending...' : <> <Send className="mr-2 h-4 w-4" /> Send Message </>}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Contact Details & Map */}
        <div className="space-y-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="font-headline text-2xl text-primary">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoadingSettings && (
                <div className="flex items-center justify-center p-4">
                  <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
                  <span className="text-muted-foreground">Loading contact info...</span>
                </div>
              )}
              {settingsError && !isLoadingSettings && (
                 <div className="text-destructive flex items-center p-4 bg-destructive/10 rounded-md">
                    <AlertCircle className="h-5 w-5 mr-2"/> {settingsError}
                 </div>
              )}
              {!isLoadingSettings && storeSettings && (
                <>
                  <div className="flex items-start">
                    <MapPin className="h-6 w-6 text-accent mr-3 mt-1 shrink-0" />
                    <div>
                      <h3 className="font-semibold">{storeSettings.ourLocation || defaultContactInfo.ourLocation}</h3>
                      <p className="text-muted-foreground whitespace-pre-line">{storeSettings.address || defaultContactInfo.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Mail className="h-6 w-6 text-accent mr-3 mt-1 shrink-0" />
                    <div>
                      <h3 className="font-semibold">Email Us</h3>
                      <a href={`mailto:${storeSettings.contactEmail || defaultContactInfo.email}`} className="text-muted-foreground hover:text-primary">
                        {storeSettings.contactEmail || defaultContactInfo.email}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Phone className="h-6 w-6 text-accent mr-3 mt-1 shrink-0" />
                    <div>
                      <h3 className="font-semibold">Call Us</h3>
                      <a href={`tel:${storeSettings.contactPhone || defaultContactInfo.phone}`} className="text-muted-foreground hover:text-primary">
                        {storeSettings.contactPhone || defaultContactInfo.phone}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Clock className="h-6 w-6 text-accent mr-3 mt-1 shrink-0" />
                    <div>
                      <h3 className="font-semibold">Opening Hours</h3>
                      {displayOpeningHours}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
          
          <Card className="shadow-lg">
            <CardHeader>
                <CardTitle className="font-headline text-2xl text-primary">Find Us Here</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingSettings && (
                <div className="aspect-video bg-muted rounded-md flex items-center justify-center p-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              )}
              {!isLoadingSettings && storeSettings?.googleMapEmbed && (
                <div 
                  className="aspect-video bg-muted rounded-md overflow-hidden [&_iframe]:w-full [&_iframe]:h-full"
                  dangerouslySetInnerHTML={{ __html: storeSettings.googleMapEmbed }}
                />
              )}
               {!isLoadingSettings && !storeSettings?.googleMapEmbed && (
                 <div className="aspect-video bg-muted rounded-md flex items-center justify-center p-4 text-center">
                    <MapPin className="h-8 w-8 mx-auto mb-2 text-accent" />
                    <p className="text-muted-foreground">
                      Map embed code not found. Please configure it in admin settings.
                    </p>
                 </div>
               )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
