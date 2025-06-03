
'use client';

import { useState, useEffect, useMemo } from 'react';
import ProductCard from '@/components/ProductCard';
import SectionTitle from '@/components/SectionTitle';
import { db } from '@/lib/firebase/config';
import { getAllProducts, type ProductWithId, coffeeTypes, roastLevels } from '@/lib/firebase/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Filter, X, Loader2, AlertCircle } from 'lucide-react';

type SortOption = 'popularity' | 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc';

export default function ProductsPage() {
  const [allProducts, setAllProducts] = useState<ProductWithId[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<ProductWithId['type'] | 'all'>('all');
  const [selectedRoast, setSelectedRoast] = useState<ProductWithId['roastLevel'] | 'all'>('all');
  const [sortOption, setSortOption] = useState<SortOption>('popularity');
  const [filteredProducts, setFilteredProducts] = useState<ProductWithId[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const productsFromDB = await getAllProducts(db);
        setAllProducts(productsFromDB);
      } catch (err: any) {
        console.error("Error fetching products:", err);
        setError(err.message || "Failed to load products. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    let productsToProcess = [...allProducts];

    if (searchTerm) {
      productsToProcess = productsToProcess.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (selectedType !== 'all') {
      productsToProcess = productsToProcess.filter(p => p.type === selectedType);
    }
    if (selectedRoast !== 'all') {
      productsToProcess = productsToProcess.filter(p => p.roastLevel === selectedRoast);
    }

    productsToProcess = [...productsToProcess].sort((a, b) => {
      switch (sortOption) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'popularity':
        default:
          return (b.popularity || 0) - (a.popularity || 0);
      }
    });

    setFilteredProducts(productsToProcess);
  }, [allProducts, searchTerm, selectedType, selectedRoast, sortOption]);

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedType('all');
    setSelectedRoast('all');
    setSortOption('popularity');
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchTerm) count++;
    if (selectedType !== 'all') count++;
    if (selectedRoast !== 'all') count++;
    return count;
  }, [searchTerm, selectedType, selectedRoast]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-400px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading our delicious coffees...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-400px)] text-center">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <SectionTitle as="h3" className="text-2xl mb-2">Failed to Load Coffees</SectionTitle>
        <p className="text-muted-foreground mb-6">{error}</p>
        <Button onClick={() => {
          setIsLoading(true); // Set loading true before re-fetching
          const fetchProducts = async () => {
            setError(null);
            try {
              const productsFromDB = await getAllProducts(db);
              setAllProducts(productsFromDB);
            } catch (err: any) {
              console.error("Error re-fetching products:", err);
              setError(err.message || "Failed to load products. Please try again.");
            } finally {
              setIsLoading(false);
            }
          };
          fetchProducts();
        }} variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div>
      <SectionTitle>Our Coffee Selection</SectionTitle>
      
      <div className="mb-8 p-6 bg-card rounded-lg shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <Label htmlFor="search" className="block text-sm font-medium text-muted-foreground mb-1">Search Coffee</Label>
            <Input
              id="search"
              type="text"
              placeholder="Enter coffee name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
          </div>
          <div>
            <Label htmlFor="type-filter" className="block text-sm font-medium text-muted-foreground mb-1">Filter by Type</Label>
            <Select value={selectedType} onValueChange={(value) => setSelectedType(value as ProductWithId['type'] | 'all')}>
              <SelectTrigger id="type-filter" className="w-full">
                <SelectValue placeholder="Select Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {coffeeTypes.map(type => (
                  <SelectItem key={type} value={type} className="capitalize">{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="roast-filter" className="block text-sm font-medium text-muted-foreground mb-1">Filter by Roast</Label>
            <Select value={selectedRoast} onValueChange={(value) => setSelectedRoast(value as ProductWithId['roastLevel'] | 'all')}>
              <SelectTrigger id="roast-filter" className="w-full">
                <SelectValue placeholder="Select Roast Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roasts</SelectItem>
                {roastLevels.map(roast => (
                  <SelectItem key={roast} value={roast} className="capitalize">{roast}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="sort-by" className="block text-sm font-medium text-muted-foreground mb-1">Sort By</Label>
            <Select value={sortOption} onValueChange={(value) => setSortOption(value as SortOption)}>
              <SelectTrigger id="sort-by" className="w-full">
                <SelectValue placeholder="Sort Products" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popularity">Popularity</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
                <SelectItem value="name-asc">Name: A to Z</SelectItem>
                <SelectItem value="name-desc">Name: Z to A</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        {activeFilterCount > 0 && (
          <div className="mt-4 flex items-center justify-end">
            <Button variant="ghost" onClick={resetFilters} className="text-sm text-accent hover:text-accent/80">
              <X className="mr-1 h-4 w-4" /> Clear Filters ({activeFilterCount})
            </Button>
          </div>
        )}
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Filter className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-xl text-muted-foreground">No coffees match your current filters.</p>
          <p className="text-sm text-muted-foreground mt-2">Try adjusting your search or filter criteria.</p>
        </div>
      )}
    </div>
  );
}
