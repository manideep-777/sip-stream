
import type { Metadata } from 'next';

// You might want a different title or specific metadata for admin pages
export const metadata: Metadata = {
  title: 'SipStream Admin',
  description: 'Admin dashboard for SipStream.',
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // This layout ensures admin pages don't inherit the main site's navbar/footer by default.
    // You can add a specific admin navbar or sidebar here if needed.
    <div className="min-h-screen bg-muted/40"> 
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
