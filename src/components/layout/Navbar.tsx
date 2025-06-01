
'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Menu, X, ShoppingCart } from 'lucide-react';
import Logo from './Logo';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { Badge } from '@/components/ui/badge';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Products' },
  { href: '/ai-recommender', label: 'AI Recommender' },
  { href: '/contact', label: 'Contact Us' },
];

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { getCartItemCount } = useCart();
  const [cartItemCount, setCartItemCount] = useState(0);

  useEffect(() => {
    // Ensure cart count is updated on client after hydration
    setCartItemCount(getCartItemCount());
  }, [getCartItemCount, pathname]); // Re-check on navigation or cart changes reflected by provider updates


  const NavLinkItem = ({ href, label }: { href: string; label: string }) => (
    <Link
      href={href}
      className={cn(
        "text-foreground hover:text-primary transition-colors px-3 py-2 rounded-md text-sm font-medium",
        pathname === href ? "bg-accent/20 text-primary font-semibold" : ""
      )}
      onClick={() => setIsMobileMenuOpen(false)}
    >
      {label}
    </Link>
  );
  
  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Logo />
          <div className="hidden md:flex items-center space-x-4">
            {navLinks.map((link) => (
              <NavLinkItem key={link.href} href={link.href} label={link.label} />
            ))}
            <Button asChild variant="ghost" size="icon" aria-label="Cart" className="relative">
              <Link href="/cart">
                <ShoppingCart className="h-5 w-5" />
                {cartItemCount > 0 && (
                  <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs rounded-full">
                    {cartItemCount}
                  </Badge>
                )}
              </Link>
            </Button>
          </div>
          <div className="md:hidden flex items-center">
             <Button asChild variant="ghost" size="icon" className="mr-2 relative" aria-label="Cart">
              <Link href="/cart">
                <ShoppingCart className="h-5 w-5" />
                 {cartItemCount > 0 && (
                  <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs rounded-full">
                    {cartItemCount}
                  </Badge>
                )}
              </Link>
            </Button>
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[250px] bg-background p-4">
                <div className="flex justify-between items-center mb-6">
                  <Logo />
                   <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)} aria-label="Close menu">
                     <X className="h-6 w-6" />
                   </Button>
                </div>
                <div className="flex flex-col space-y-3">
                  {navLinks.map((link) => (
                     <NavLinkItem key={link.href} href={link.href} label={link.label} />
                  ))}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
