
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase/config';
import { getAllProducts, type ProductWithId, deleteProduct, addProduct, type ProductDataForFirestore } from '@/lib/firebase/firestore';
import { mockProducts } from '@/lib/mockData'; // Import mockProducts
import SectionTitle from '@/components/SectionTitle';
import ProductList from '@/components/admin/ProductList';
import { Button } from '@/components/ui/button';
import { Loader2, AlertCircle, PlusCircle, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function ManageProductsPage() {
  const { currentUser, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [products, setProducts] = useState<ProductWithId[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!currentUser || !isAdmin) {
        router.replace('/admin/login');
        return;
      }
      fetchProductsAndSeedIfEmpty();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, isAdmin, authLoading, router]);

  const fetchProductsAndSeedIfEmpty = async () => {
    setIsLoading(true);
    setError(null);
    try {
      let fetchedProducts = await getAllProducts(db);

      if (fetchedProducts.length === 0) {
        toast({
          title: 'No products found in database.',
          description: 'Seeding mock products into Firestore...',
        });
        for (const mockProduct of mockProducts) {
          const productData: ProductDataForFirestore = {
            name: mockProduct.name,
            price: mockProduct.price,
            imageUrl: mockProduct.imageUrl,
            imageHint: mockProduct.imageHint,
            type: mockProduct.type,
            roastLevel: mockProduct.roastLevel,
            description: mockProduct.description,
          };
          await addProduct(db, productData);
        }
        toast({
          title: 'Mock Products Seeded!',
          description: `${mockProducts.length} products added to Firestore.`,
        });
        fetchedProducts = await getAllProducts(db); // Re-fetch after seeding
      }
      setProducts(fetchedProducts);
    } catch (err: any) {
      console.error('Error fetching or seeding products:', err);
      setError(err.message || 'Failed to load or seed products. Please try again.');
      toast({
        title: 'Error Loading Products',
        description: err.message || 'An unexpected error occurred during fetch/seed.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditProduct = (productId: string) => {
    router.push(`/admin/products/edit/${productId}`);
  };

  const handleDeleteProduct = (productId: string) => {
    setProductToDelete(productId);
    setIsAlertOpen(true);
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    try {
      await deleteProduct(db, productToDelete);
      toast({
        title: 'Product Deleted',
        description: `Product has been successfully deleted.`,
      });
      setProducts(prevProducts => prevProducts.filter(p => p.id !== productToDelete));
    } catch (err: any) {
      console.error('Error deleting product:', err);
      toast({
        title: 'Error Deleting Product',
        description: err.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsAlertOpen(false);
      setProductToDelete(null);
      setIsDeleting(false);
    }
  };

  if (authLoading || (!currentUser && !authLoading) || (!isAdmin && !authLoading) ) {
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
         <Button variant="outline" asChild>
          <Link href="/admin/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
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

      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              product &quot;{products.find(p => p.id === productToDelete)?.name || productToDelete}&quot;.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setProductToDelete(null)} disabled={isDeleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteProduct}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive"
            >
              {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

