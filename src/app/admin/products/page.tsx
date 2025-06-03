
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase/config';
import { getAllProducts, type ProductWithId } from '@/lib/firebase/firestore';
import SectionTitle from '@/components/SectionTitle';
import ProductList from '@/components/admin/ProductList';
import { Button } from '@/components/ui/button';
import { Loader2, AlertCircle, PlusCircle, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ManageProductsPage() {
  const { currentUser, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [products, setProducts] = useState<ProductWithId[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading) {
      if (!currentUser || !isAdmin) {
        router.replace('/admin/login');
        return;
      }
      fetchProducts();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, isAdmin, authLoading, router]);

  const fetchProducts = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const fetchedProducts = await getAllProducts(db);
      setProducts(fetchedProducts);
    } catch (err: any) {
      console.error('Error fetching products:', err);
      setError(err.message || 'Failed to load products. Please try again.');
      toast({
        title: 'Error Loading Products',
        description: err.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Placeholder functions for edit and delete
  const handleEditProduct = (productId: string) => {
    toast({ title: 'Edit Action (Coming Soon)', description: `TODO: Edit product ${productId}` });
    // router.push(`/admin/products/edit/${productId}`); // Future implementation
  };

  const handleDeleteProduct = (productId: string) => {
    toast({ title: 'Delete Action (Coming Soon)', description: `TODO: Delete product ${productId}` });
    // TODO: Implement delete confirmation and logic
  };

  if (authLoading || (!currentUser && !authLoading) || (!isAdmin && !authLoading) ) {
     // This initial loading state also covers the time until the redirect in useEffect happens
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Verifying admin access and loading products...</p>
      </div>
    );
  }


  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <Button variant="outline" onClick={() => router.push('/admin/dashboard')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
        <SectionTitle className="mb-0 text-center sm:text-left">Manage Coffee Products</SectionTitle>
        <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Link href="/admin/products/add">
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Product
          </Link>
        </Button>
      </div>

      {isLoading && !error && (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="h-8 w-8 animate-spin text-primary mr-3" />
          <p className="text-muted-foreground">Loading products...</p>
        </div>
      )}

      {error && !isLoading && (
        <div className="bg-destructive/10 border border-destructive text-destructive p-4 rounded-md flex items-center gap-3">
          <AlertCircle className="h-6 w-6" />
          <div>
            <h4 className="font-semibold">Failed to load products</h4>
            <p className="text-sm">{error}</p>
          </div>
        </div>
      )}

      {!isLoading && !error && (
        <ProductList
          products={products}
          onEdit={handleEditProduct}
          onDelete={handleDeleteProduct}
        />
      )}
    </div>
  );
}
