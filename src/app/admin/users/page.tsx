
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Users } from 'lucide-react';

export default function AdminUsersPage() {
  const { currentUser, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading) {
      if (!currentUser || !isAdmin) {
        router.replace('/admin/login');
      }
    }
  }, [currentUser, isAdmin, authLoading, router]);

  if (authLoading || !currentUser || !isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Verifying admin access...</p>
      </div>
    );
  }

  return (
    <div>
      <SectionTitle>Manage Users</SectionTitle>
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-primary flex items-center">
            <Users className="mr-3 h-6 w-6 text-accent" />
            User Management
          </CardTitle>
          <CardDescription>View and manage user accounts. (Coming Soon)</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This section will display a list of all registered users. You will be able to view user details, manage roles (e.g., promote to admin, though this should be handled carefully), and potentially disable accounts.
          </p>
           <div className="mt-6 p-8 border-2 border-dashed border-muted rounded-lg text-center">
            <p className="text-lg font-semibold text-primary">Feature Under Development</p>
            <p className="text-muted-foreground mt-2">User management tools will be available here soon.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
