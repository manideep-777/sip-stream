
'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarTrigger,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
} from '@/components/ui/sidebar';
import Logo from '@/components/layout/Logo';
import { LayoutDashboard, ShoppingBag, ListOrdered, Users, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';

// No specific metadata for client component layout, 
// metadata is typically handled in server component layouts or pages.

export default function AdminLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const pathname = usePathname();
  const { logout, currentUser, isAdmin } = useAuth();

  const adminNavLinks = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/products', label: 'Products', icon: ShoppingBag },
    { href: '/admin/orders', label: 'Orders', icon: ListOrdered },
    { href: '/admin/users', label: 'Users', icon: Users },
  ];

  return (
    <SidebarProvider defaultOpen>
      <div className="flex min-h-screen bg-muted/40">
        <Sidebar collapsible="icon" className="border-r">
          <SidebarHeader className="p-4 border-b">
            <div className="flex items-center justify-between">
              <div className="group-data-[collapsible=icon]:hidden">
                <Logo />
              </div>
              <SidebarTrigger className="group-data-[collapsible=icon]:block hidden" />
            </div>
          </SidebarHeader>
          <SidebarContent className="flex-1 overflow-y-auto">
            <SidebarMenu className="p-2 space-y-1">
              {adminNavLinks.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/admin/dashboard')}
                    tooltip={item.label}
                  >
                    <Link href={item.href}>
                      <item.icon />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarHeader className="p-2 border-t mt-auto">
            {currentUser && isAdmin && (
                 <SidebarMenuButton onClick={logout} tooltip="Log Out">
                    <LogOut />
                    <span>Log Out</span>
                </SidebarMenuButton>
            )}
          </SidebarHeader>
        </Sidebar>
        <SidebarInset className="flex-1">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 md:hidden">
            {/* Mobile Header Content - e.g., breadcrumbs, mobile sidebar trigger if needed */}
             <SidebarTrigger />
             <div className="ml-auto">
                <Logo />
             </div>
          </header>
          <main className="container mx-auto px-4 py-8 sm:px-6">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
