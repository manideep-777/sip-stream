
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase/config';
import { getAllUsersAdmin, toggleUserAdminStatus, type UserProfileWithId } from '@/lib/firebase/firestore';
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Loader2, Users, AlertCircle, ArrowLeft, ShieldCheck, ShieldOff, UserX } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function AdminUsersPage() {
  const { currentUser, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [allUsers, setAllUsers] = useState<UserProfileWithId[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const [userToToggle, setUserToToggle] = useState<UserProfileWithId | null>(null);
  const [isToggleAlertOpen, setIsToggleAlertOpen] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!currentUser || !isAdmin) {
        router.replace('/admin/login');
        return;
      }
      fetchUsers();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, isAdmin, authLoading, router]);

  const fetchUsers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const fetchedUsers = await getAllUsersAdmin(db);
      setAllUsers(fetchedUsers);
    } catch (err: any) {
      console.error('Error fetching all users for admin:', err);
      setError(err.message || 'Failed to load users.');
      toast({
        title: 'Error Loading Users',
        description: err.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleAdminStatus = (user: UserProfileWithId) => {
    if (user.id === currentUser?.uid) {
      toast({
        title: 'Action Not Allowed',
        description: "You cannot change your own admin status.",
        variant: 'destructive',
      });
      return;
    }
    setUserToToggle(user);
    setIsToggleAlertOpen(true);
  };

  const confirmToggleAdminStatus = async () => {
    if (!userToToggle) return;
    setUpdatingUserId(userToToggle.id);
    try {
      await toggleUserAdminStatus(db, userToToggle.id, userToToggle.isAdmin ?? false);
      setAllUsers(prevUsers => 
        prevUsers.map(u => 
          u.id === userToToggle.id ? { ...u, isAdmin: !(userToToggle.isAdmin ?? false) } : u
        )
      );
      toast({
        title: 'Admin Status Updated',
        description: `Admin status for ${userToToggle.email || userToToggle.id} has been ${!(userToToggle.isAdmin ?? false) ? 'granted' : 'revoked'}.`,
      });
    } catch (err: any) {
      console.error('Error toggling admin status:', err);
      toast({
        title: 'Update Failed',
        description: err.message || 'Could not update admin status.',
        variant: 'destructive',
      });
    } finally {
      setUpdatingUserId(null);
      setIsToggleAlertOpen(false);
      setUserToToggle(null);
    }
  };

  if (authLoading || (!currentUser && !authLoading) || (!isAdmin && !authLoading)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Verifying admin access...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <Button variant="outline" asChild>
          <Link href="/admin/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
        <SectionTitle className="mb-0 text-center sm:text-left">Manage Users</SectionTitle>
        <div className="w-auto sm:w-[170px]"></div> 
      </div>
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-primary flex items-center">
            <Users className="mr-3 h-6 w-6 text-accent" />
            All Registered Users
          </CardTitle>
          <CardDescription>View and manage user accounts and roles.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-primary mr-3" />
              <p className="text-muted-foreground">Loading users...</p>
            </div>
          )}

          {error && !isLoading && (
            <div className="bg-destructive/10 border border-destructive text-destructive p-4 rounded-md flex items-center gap-3 my-4">
              <AlertCircle className="h-6 w-6" />
              <div>
                <h4 className="font-semibold">Failed to load users</h4>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          )}

          {!isLoading && !error && allUsers.length === 0 && (
            <div className="text-center py-12 text-muted-foreground bg-card/30 shadow-sm rounded-lg">
              <UserX className="mx-auto h-16 w-16 mb-4 text-primary" />
              <h3 className="text-xl font-semibold mb-2">No Users Found</h3>
              <p>There are no users in the system yet.</p>
            </div>
          )}

          {!isLoading && !error && allUsers.length > 0 && (
            <div className="rounded-lg border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone Number</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead className="text-center">Is Admin?</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allUsers.map((user) => (
                    <TableRow key={user.id} className={user.isAdmin ? 'bg-accent/10 hover:bg-accent/20' : 'hover:bg-muted/50'}>
                      <TableCell className="font-medium">{user.email || 'N/A'}</TableCell>
                      <TableCell>{user.phoneNumber || 'N/A'}</TableCell>
                      <TableCell className="truncate max-w-[200px]">{user.address || 'N/A'}</TableCell>
                      <TableCell>
                        {user.createdAt ? format(user.createdAt.toDate(), 'PP') : 'N/A'}
                      </TableCell>
                      <TableCell className="text-center">
                        {user.isAdmin ? (
                            <Badge className="bg-green-500 hover:bg-green-600 text-white">
                                <ShieldCheck className="mr-1 h-3.5 w-3.5"/> Yes
                            </Badge>
                        ) : (
                            <Badge variant="secondary">
                                <ShieldOff className="mr-1 h-3.5 w-3.5"/> No
                            </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Switch
                          id={`admin-switch-${user.id}`}
                          checked={user.isAdmin}
                          onCheckedChange={() => handleToggleAdminStatus(user)}
                          disabled={updatingUserId === user.id || user.id === currentUser?.uid}
                          aria-label={`Toggle admin status for ${user.email || user.id}`}
                          className={user.id === currentUser?.uid ? 'cursor-not-allowed opacity-50' : ''}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
        {allUsers.length > 0 && (
            <CardFooter className="text-sm text-muted-foreground pt-4 border-t">
                Displaying {allUsers.length} user(s).
            </CardFooter>
        )}
      </Card>

      <AlertDialog open={isToggleAlertOpen} onOpenChange={setIsToggleAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Admin Status Change</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to {userToToggle?.isAdmin ? 'revoke' : 'grant'} admin privileges for {' '}
              <span className="font-semibold text-foreground">{userToToggle?.email || userToToggle?.id}</span>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsToggleAlertOpen(false)} disabled={updatingUserId === userToToggle?.id}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmToggleAdminStatus}
              disabled={updatingUserId === userToToggle?.id}
              className={userToToggle?.isAdmin ? 
                "bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive" :
                "bg-green-600 text-white hover:bg-green-700 focus-visible:ring-green-500"
              }
            >
              {updatingUserId === userToToggle?.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {userToToggle?.isAdmin ? 'Revoke Admin' : 'Grant Admin'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
