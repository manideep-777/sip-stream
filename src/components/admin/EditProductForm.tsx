
'use client';

import { useEffect, useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { updateProduct, type ProductDataForFirestore, coffeeTypes, roastLevels, type ProductWithId } from '@/lib/firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useRouter } from 'next/navigation';
import { Loader2, Save } from 'lucide-react';

const productFormSchema = z.object({
  name: z.string().min(3, { message: "Product name must be at least 3 characters." }).max(100, { message: "Product name must be less than 100 characters." }),
  price: z.coerce.number().positive({ message: "Price must be a positive number." }),
  imageUrl: z.string().url({ message: "Please enter a valid URL for the image." }).min(1, { message: "Image URL is required." }),
  imageHint: z.string().min(1, { message: "Image hint is required." }).max(50, { message: "Image hint must be less than 50 characters." }),
  type: z.enum(coffeeTypes, { errorMap: () => ({ message: "Please select a valid coffee type." }) }),
  roastLevel: z.enum(roastLevels, { errorMap: () => ({ message: "Please select a valid roast level." }) }),
  description: z.string().min(10, { message: "Description must be at least 10 characters." }).max(1000, { message: "Description must be less than 1000 characters." }),
});

type ProductFormData = z.infer<typeof productFormSchema>;

interface EditProductFormProps {
  product: ProductWithId;
  onSaveSuccess?: () => void; 
}

export default function EditProductForm({ product, onSaveSuccess }: EditProductFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: product.name || '',
      price: product.price || 0,
      imageUrl: product.imageUrl || '',
      imageHint: product.imageHint || '',
      type: product.type,
      roastLevel: product.roastLevel,
      description: product.description || '',
    },
  });

  useEffect(() => {
    // Reset form if the product prop changes (e.g., if the parent component re-fetches)
    form.reset({
        name: product.name || '',
        price: product.price || 0,
        imageUrl: product.imageUrl || '',
        imageHint: product.imageHint || '',
        type: product.type,
        roastLevel: product.roastLevel,
        description: product.description || '',
    });
  }, [product, form]);

  const onSubmit: SubmitHandler<ProductFormData> = async (data) => {
    setIsLoading(true);
    try {
      const productDataToUpdate: Partial<ProductDataForFirestore> = { ...data };
      await updateProduct(db, product.id, productDataToUpdate);
      toast({
        title: "Product Updated!",
        description: `Product "${data.name}" has been successfully updated.`,
      });
      if (onSaveSuccess) {
        onSaveSuccess();
      } else {
        router.push('/admin/products'); // Default redirect if no callback
      }
    } catch (error: any) {
      console.error("Error updating product:", error);
      toast({
        title: "Failed to Update Product",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Ethiopian Yirgacheffe" {...field} disabled={isLoading} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price ($)</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" placeholder="e.g., 19.99" {...field} disabled={isLoading} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="imageUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Image URL</FormLabel>
              <FormControl>
                <Input type="url" placeholder="https://placehold.co/400x400.png" {...field} disabled={isLoading} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="imageHint"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Image AI Hint</FormLabel>
              <FormControl>
                <Input placeholder="e.g., coffee bag" {...field} disabled={isLoading} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Coffee Type</FormLabel>
                <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {coffeeTypes.map(type => (
                      <SelectItem key={type} value={type} className="capitalize">{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="roastLevel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Roast Level</FormLabel>
                <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select roast level" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {roastLevels.map(level => (
                      <SelectItem key={level} value={level} className="capitalize">{level}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Detailed description of the coffee..." rows={5} {...field} disabled={isLoading} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary/90" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving Changes...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" /> Save Changes
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
