
'use client';

import type { ReactNode } from 'react';
// No specific metadata for client component layout,
// metadata is typically handled in server component layouts or pages.

export default function AdminLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="bg-muted/40 min-h-[calc(100vh_-_var(--header-height)_-_var(--footer-height))]">
      {/* The main app Navbar will be visible above this layout */}
      <main className="container mx-auto px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
