
'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Menu, X, ShoppingCart, LogOut, UserCircle, Loader2, User, ListOrdered, ShieldCheck, LayoutDashboard, PlusCircle, Package, BarChart3, Settings } from 'lucide-react';
import Logo from './Logo';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"


const mainNavLinks = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Products' },
  { href: '/ai-recommender', label: 'AI Recommender' },
  { href: '/contact', label: 'Contact Us' },
];

const adminNavLinks = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/orders', label: 'Orders', icon: ListOrdered },
  { href: '/admin/users', label: 'Users', icon: User },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { getCartItemCount } = useCart();
  const [cartItemCount, setCartItemCount] = useState(0);
  const { currentUser, loading: authLoading, logout, isAdmin } = useAuth();

  useEffect(() => {
    setCartItemCount(getCartItemCount());
  }, [getCartItemCount, pathname]);


  const NavLinkItem = ({ href, label, icon: Icon, isMobile = false }: { href: string; label: string; icon?: React.ElementType; isMobile?: boolean}) => (
    <Link
      href={href}
      className={cn(
        "text-foreground hover:text-primary transition-colors px-3 py-2 rounded-md text-sm font-medium flex items-center",
        pathname === href ? "bg-accent/20 text-primary font-semibold" : "",
        isMobile ? "w-full" : ""
      )}
      onClick={() => {
        setIsMobileMenuOpen(false);
      }}
    >
      {Icon && <Icon className={cn("mr-2 h-4 w-4", { "text-accent": pathname === href && !isMobile })} />}
      {label}
    </Link>
  );
  
  const AuthLinks = () => {
    if (authLoading) {
      return <Loader2 className="h-5 w-5 animate-spin text-primary" />;
    }
    if (currentUser) {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <UserCircle className="h-6 w-6 text-primary" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none text-primary">My Account</p>
                <p className="text-xs leading-none text-muted-foreground truncate">
                  {currentUser.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {isAdmin && (
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link href="/admin/dashboard">
                  <ShieldCheck className="mr-2 h-4 w-4 text-accent" />
                  <span>Admin Dashboard</span>
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link href="/profile">
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link href="/orders">
                <ListOrdered className="mr-2 h-4 w-4" />
                <span>My Orders</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }
    return (
      <>
        <Button variant="ghost" asChild size="sm">
          <Link href="/login">Log In</Link>
        </Button>
        <Button asChild size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href="/signup">Sign Up</Link>
        </Button>
      </>
    );
  };
  
  const MobileAuthLinks = () => {
    if (authLoading) {
       return <div className="px-3 py-2"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>;
    }
    if (currentUser) {
      return (
        <>
          <div className="px-3 py-2 text-sm font-medium text-muted-foreground border-b mb-2">
            {currentUser.email}
          </div>
          {isAdmin && (
            <>
              <NavLinkItem href="/admin/dashboard" label="Admin Dashboard" icon={ShieldCheck} isMobile={true}/>
            </>
          )}
          <NavLinkItem href="/profile" label="Profile" icon={User} isMobile={true}/>
          <NavLinkItem href="/orders" label="My Orders" icon={ListOrdered} isMobile={true}/>
          <button
            onClick={async () => {
              await logout();
              setIsMobileMenuOpen(false);
            }}
            className="w-full text-left text-destructive hover:bg-destructive/10 transition-colors px-3 py-2 rounded-md text-sm font-medium flex items-center"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Log Out
          </button>
        </>
      );
    }
    return (
      <>
        <NavLinkItem href="/login" label="Log In" isMobile={true} />
        <NavLinkItem href="/signup" label="Sign Up" isMobile={true} />
      </>
    );
  }

  const isOnAdminRoute = isAdmin && pathname.startsWith('/admin');

  // Group admin links for desktop to consolidate specific views vs main management areas.
  // Example: Group product add/edit under a "Products" dropdown if menu gets too long.
  // For now, direct links are fine as the number is manageable.

  const desktopAdminNavLinks = adminNavLinks.filter(link => 
    // Example: Hide 'Add Product' from top bar if it's also accessible via 'Products' list page
    // !['/admin/products/add'].includes(link.href) 
    true // Keep all for now
  );


  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Logo />
          <div className="hidden md:flex items-center space-x-1">
            {isOnAdminRoute 
              ? desktopAdminNavLinks.map((link) => (
                  <NavLinkItem key={link.href} href={link.href} label={link.label} icon={link.icon} />
                ))
              : mainNavLinks.map((link) => (
                  <NavLinkItem key={link.href} href={link.href} label={link.label} />
                ))}
          </div>
          <div className="hidden md:flex items-center space-x-2">
            {!isOnAdminRoute && (
                <Button asChild variant="ghost" size="icon" aria-label="Cart" className="relative">
                <Link href="/cart">
                    <ShoppingCart className="h-5 w-5" />
                    {cartItemCount > 0 && (
                    <Badge variant="destructive" className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-xs rounded-full">
                        {cartItemCount}
                    </Badge>
                    )}
                </Link>
                </Button>
            )}
            <AuthLinks />
          </div>
          <div className="md:hidden flex items-center">
             {!isOnAdminRoute && (
                <Button asChild variant="ghost" size="icon" className="mr-1 relative" aria-label="Cart">
                <Link href="/cart">
                    <ShoppingCart className="h-5 w-5" />
                    {cartItemCount > 0 && (
                    <Badge variant="destructive" className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-xs rounded-full">
                        {cartItemCount}
                    </Badge>
                    )}
                </Link>
                </Button>
             )}
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[280px] bg-background p-4">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <div className="flex justify-between items-center mb-6">
                  <Logo />
                   <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)} aria-label="Close menu">
                     <X className="h-6 w-6" />
                   </Button>
                </div>
                <div className="flex flex-col space-y-1">
                  {isOnAdminRoute
                    ? adminNavLinks.map((link) => ( // Use full adminNavLinks for mobile
                        <NavLinkItem key={link.href} href={link.href} label={link.label} icon={link.icon} isMobile={true}/>
                      ))
                    : mainNavLinks.map((link) => (
                        <NavLinkItem key={link.href} href={link.href} label={link.label} isMobile={true}/>
                      ))}
                  <div className="pt-2 mt-2 border-t">
                     <MobileAuthLinks />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
