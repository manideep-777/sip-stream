
'use client';

import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import type { UserProfile } from '@/lib/firebase/firestore';
import { Loader2, Save } from 'lucide-react';
import { useEffect } from 'react';

const editProfileSchema = z.object({
  phoneNumber: z.string().optional().refine(val => !val || /^\+?[1-9]\d{1,14}$/.test(val), {
    message: "Please enter a valid phone number (e.g., +1234567890).",
  }),
  address: z.string().max(200, "Address should be less than 200 characters.").optional(),
});

export type EditProfileFormData = z.infer<typeof editProfileSchema>;

interface EditProfileFormProps {
  initialData: UserProfile | null;
  onSave: (data: EditProfileFormData) => Promise<void>;
  onCancel: () => void;
  isSaving: boolean;
}

export default function EditProfileForm({ initialData, onSave, onCancel, isSaving }: EditProfileFormProps) {
  const form = useForm<EditProfileFormData>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      phoneNumber: initialData?.phoneNumber || '',
      address: initialData?.address || '',
    },
  });

 useEffect(() => {
    form.reset({
      phoneNumber: initialData?.phoneNumber || '',
      address: initialData?.address || '',
    });
  }, [initialData, form]);

  const handleFormSubmit: SubmitHandler<EditProfileFormData> = async (data) => {
    await onSave(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="phoneNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Number</FormLabel>
              <FormControl>
                <Input type="tel" placeholder="e.g., +1234567890" {...field} disabled={isSaving} />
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
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Textarea placeholder="123 Main St, Anytown, USA" rows={3} {...field} disabled={isSaving} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
