
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase/config';
import { getProductById, type ProductWithId } from '@/lib/firebase/firestore';
import SectionTitle from '@/components/SectionTitle';
import EditProductForm from '@/components/admin/EditProductForm';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, AlertCircle, ArrowLeft, Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';


export default function EditProductPage() {
  const { currentUser, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const routeParams = useParams();
  // Ensure plainParams is a plain object
  const plainParams = { ...routeParams };
  const productId = plainParams.productId as string;
  const { toast } = useToast();

  const [product, setProduct] = useState<ProductWithId | null>(null);
  const [isLoadingProduct, setIsLoadingProduct] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading) {
      if (!currentUser || !isAdmin) {
        router.replace('/admin/login');
        return;
      }
      if (productId) {
        fetchProductDetails();
      } else {
        setError("Product ID is missing.");
        setIsLoadingProduct(false);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, isAdmin, authLoading, router, productId]);

  const fetchProductDetails = async () => {
    setIsLoadingProduct(true);
    setError(null);
    try {
      const fetchedProduct = await getProductById(db, productId);
      if (fetchedProduct) {
        setProduct(fetchedProduct);
      } else {
        setError(`Product with ID "${productId}" not found.`);
        toast({
            title: 'Product Not Found',
            description: `Could not find a product with ID ${productId}.`,
            variant: 'destructive',
        });
      }
    } catch (err: any) {
      console.error('Error fetching product details:', err);
      setError(err.message || 'Failed to load product details.');
      toast({
        title: 'Error Loading Product',
        description: err.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingProduct(false);
    }
  };

  const handleSaveSuccess = () => {
    // Optionally, could refetch product details here if staying on the page,
    // or navigate back to the product list.
    router.push('/admin/products');
  };
  
  if (authLoading || (!currentUser && !authLoading) || (!isAdmin && !authLoading)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Verifying admin access...</p>
      </div>
    );
  }
  
  if (isLoadingProduct) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading product details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-lg mx-auto text-center py-10">
         <div className="mb-6">
            <Button variant="outline" asChild>
                <Link href="/admin/products">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Product List
                </Link>
            </Button>
        </div>
        <Card className="border-destructive shadow-md">
            <CardHeader>
                <CardTitle className="text-destructive flex items-center justify-center">
                    <AlertCircle className="mr-2 h-6 w-6" /> Error
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">{error}</p>
            </CardContent>
        </Card>
      </div>
    );
  }

  if (!product) {
     // This case should ideally be covered by the error state if product not found
    return (
      <div className="max-w-lg mx-auto text-center py-10">
        <p className="text-muted-foreground">Product not found or could not be loaded.</p>
         <Button variant="outline" asChild className="mt-4">
            <Link href="/admin/products">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Product List
            </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Button variant="outline" asChild>
          <Link href="/admin/products">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Product List
          </Link>
        </Button>
      </div>
      <SectionTitle>Edit Coffee Product</SectionTitle>
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-primary flex items-center">
            <Edit className="mr-3 h-6 w-6 text-accent" />
            Product Details
          </CardTitle>
          <CardDescription>Update the details for &quot;{product.name}&quot;.</CardDescription>
        </CardHeader>
        <CardContent>
          <EditProductForm product={product} onSaveSuccess={handleSaveSuccess} />
        </CardContent>
      </Card>
    </div>
  );
}
