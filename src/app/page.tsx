
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import SectionTitle from '@/components/SectionTitle';
import ProductCard from '@/components/ProductCard';
import { db } from '@/lib/firebase/config';
import { getAllProducts, type ProductWithId } from '@/lib/firebase/firestore';
import { ArrowRight, Star, Loader2, AlertCircle } from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<ProductWithId[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const allProducts = await getAllProducts(db);
        // Sort by popularity descending, then take the top 3
        const sortedByPopularity = [...allProducts].sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
        setFeaturedProducts(sortedByPopularity.slice(0, 3));
      } catch (err: any) {
        console.error("Error fetching products for home page:", err);
        setError(err.message || "Failed to load featured coffees.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const testimonials = [
    { id: 1, name: 'Sarah L.', quote: "SipStream's AI recommender found my new favorite coffee! The quality is outstanding.", avatar: 'https://placehold.co/100x100.png', hint: 'woman portrait' },
    { id: 2, name: 'Mike P.', quote: "Fast shipping and incredible beans. The Morning Bliss Light Roast is a game-changer.", avatar: 'https://placehold.co/100x100.png', hint: 'man portrait' },
    { id: 3, name: 'Chen W.', quote: "I love the minimalist design and easy navigation. Finding the perfect coffee has never been simpler.", avatar: 'https://placehold.co/100x100.png', hint: 'person smiling' },
  ];

  return (
    <div className="space-y-16 md:space-y-24">
      {/* Hero Section */}
      <section className="text-center py-16 md:py-24 bg-gradient-to-br from-background to-accent/10 rounded-lg shadow-lg">
        <div className="container mx-auto px-4">
          <h1 className="font-headline text-5xl md:text-7xl font-extrabold text-primary mb-6">
            Discover Your Perfect Sip
          </h1>
          <p className="text-lg md:text-xl text-foreground mb-8 max-w-2xl mx-auto">
            Explore a curated selection of the world&apos;s finest coffees, or let our AI guide you to a personalized recommendation.
          </p>
          <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 transition-transform hover:scale-105">
            <Link href="/products">
              Shop Now <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Featured Products Section */}
      <section>
        <SectionTitle>Featured Coffees</SectionTitle>
        {isLoading && (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="h-8 w-8 animate-spin text-primary mr-3" />
            <p className="text-muted-foreground">Loading featured coffees...</p>
          </div>
        )}
        {error && !isLoading && (
          <div className="bg-destructive/10 border border-destructive text-destructive p-4 rounded-md flex items-center gap-3 justify-center">
            <AlertCircle className="h-6 w-6" />
            <div>
              <h4 className="font-semibold">Could not load featured coffees</h4>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        )}
        {!isLoading && !error && featuredProducts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
        {!isLoading && !error && featuredProducts.length === 0 && (
           <p className="text-center text-muted-foreground py-10">No featured coffees available at the moment. Check back soon!</p>
        )}
        <div className="text-center mt-8">
          <Button asChild variant="outline">
            <Link href="/products">View All Products</Link>
          </Button>
        </div>
      </section>

      {/* About Us Section */}
      <section className="py-12 bg-card rounded-lg shadow-md">
        <div className="container mx-auto px-4">
          <SectionTitle>Our Story</SectionTitle>
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-muted-foreground mb-4">
              At SipStream, we believe that every cup of coffee should be an experience. Founded by passionate coffee enthusiasts, our mission is to bring you exceptional coffees from around the globe, sourced ethically and roasted to perfection.
            </p>
            <p className="text-muted-foreground">
              We leverage innovative technology, like our AI-powered recommender, to help you discover new tastes and find the coffee that truly resonates with your palate. Join us on a journey of flavor and aroma, one sip at a time.
            </p>
          </div>
        </div>
      </section>

      {/* Customer Testimonials Section */}
      <section>
        <SectionTitle>What Our Customers Say</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.id} className="bg-background shadow-lg">
              <CardContent className="p-6 text-center">
                <Image
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  width={80}
                  height={80}
                  data-ai-hint={testimonial.hint}
                  className="rounded-full mx-auto mb-4 border-2 border-accent"
                />
                <p className="text-muted-foreground italic mb-3">&quot;{testimonial.quote}&quot;</p>
                <div className="flex justify-center mb-2">
                  {[...Array(5)].map((_, i) => <Star key={i} className="h-5 w-5 text-yellow-400 fill-yellow-400" />)}
                </div>
                <p className="font-semibold text-primary">{testimonial.name}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
