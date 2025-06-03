
'use client';

import type { ProductWithId } from '@/lib/firebase/firestore';
import Image from 'next/image';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, PackageSearch } from 'lucide-react';

interface ProductListProps {
  products: ProductWithId[];
  onEdit: (productId: string) => void; // Placeholder
  onDelete: (productId: string) => void; // Placeholder
}

export default function ProductList({ products, onEdit, onDelete }: ProductListProps) {
  if (products.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground bg-card shadow-md rounded-lg">
        <PackageSearch className="mx-auto h-16 w-16 mb-4 text-primary" />
        <h3 className="text-xl font-semibold mb-2">No Products Found</h3>
        <p>You haven't added any products yet. Get started by adding your first coffee!</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border shadow-md bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[80px]">Image</TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Roast</TableHead>
            <TableHead>Popularity</TableHead>
            <TableHead>Created At</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell>
                <div className="relative h-12 w-12 rounded-md overflow-hidden border">
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    sizes="48px"
                    className="object-cover"
                    data-ai-hint={product.imageHint}
                  />
                </div>
              </TableCell>
              <TableCell className="font-medium">{product.name}</TableCell>
              <TableCell className="text-right">${product.price.toFixed(2)}</TableCell>
              <TableCell className="capitalize">
                <Badge variant="secondary">{product.type}</Badge>
              </TableCell>
              <TableCell className="capitalize">
                 <Badge 
                    variant={
                        product.roastLevel === 'light' ? 'default' :
                        product.roastLevel === 'medium' ? 'outline' :
                        'destructive' // Example: use destructive for dark roast
                    }
                    className={
                        product.roastLevel === 'light' ? 'bg-yellow-200 text-yellow-800 border-yellow-300' :
                        product.roastLevel === 'medium' ? 'bg-orange-200 text-orange-800 border-orange-300' :
                        'bg-stone-600 text-stone-100 border-stone-700' // dark roast
                    }
                 >
                    {product.roastLevel}
                </Badge>
              </TableCell>
              <TableCell>{product.popularity}</TableCell>
              <TableCell>
                {product.createdAt ? format(product.createdAt.toDate(), 'PP') : 'N/A'}
              </TableCell>
              <TableCell className="text-right space-x-2">
                <Button variant="outline" size="icon" onClick={() => onEdit(product.id)} aria-label="Edit product" className="hover:text-primary">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="destructive" size="icon" onClick={() => onDelete(product.id)} aria-label="Delete product">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
