
'use client';

import Image from 'next/image';
import type { ProductWithId } from '@/lib/firebase/firestore'; // Import ProductWithId
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: ProductWithId; // Change type here
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItemToCart } = useCart();

  const handleAddToCart = () => {
    // The addItemToCart function in CartContext expects a 'Product' type from 'lib/mockData'.
    // ProductWithId is structurally compatible with it (contains all required fields like id, name, price, etc.).
    // So, we can pass the 'product' (which is ProductWithId) directly.
    addItemToCart(product, 1);
  };

  return (
    <Card className="overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:scale-105 flex flex-col h-full">
      <CardHeader className="p-0">
        <div className="aspect-square relative w-full">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover"
            data-ai-hint={product.imageHint}
          />
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-lg font-headline mb-1 group-hover:text-accent transition-colors">{product.name}</CardTitle>
        <p className="text-sm text-muted-foreground capitalize mb-2">
          {product.roastLevel} Roast - {product.type}
        </p>
        <p className="text-sm text-foreground line-clamp-3">{product.description}</p>
      </CardContent>
      <CardFooter className="p-4 flex justify-between items-center border-t">
        <p className="text-xl font-bold text-primary">${product.price.toFixed(2)}</p>
        <Button size="sm" variant="outline" className="bg-accent text-accent-foreground hover:bg-accent/90" onClick={handleAddToCart}>
          <ShoppingCart className="mr-2 h-4 w-4" /> Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
}
