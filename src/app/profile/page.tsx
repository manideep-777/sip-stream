
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { UserCircle, Construction } from 'lucide-react';
// import { useAuth } from '@/context/AuthContext'; // We'll use this later

export default function ProfilePage() {
  // const { currentUser } = useAuth(); // Placeholder for now

  return (
    <div className="max-w-2xl mx-auto">
      <SectionTitle>Your Profile</SectionTitle>
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-primary flex items-center">
            <UserCircle className="mr-3 h-7 w-7 text-accent" />
            User Profile
          </CardTitle>
          <CardDescription>Manage your account details and preferences here.</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Placeholder for profile details - to be implemented */}
          {/* For now, show current user email if available, or a placeholder */}
          {/* {currentUser ? (
            <div>
              <p className="text-lg font-semibold">Email:</p>
              <p className="text-muted-foreground">{currentUser.email}</p>
            </div>
          ) : (
            <p className="text-muted-foreground">Loading profile information...</p>
          )} */}
          <Alert className="mt-6">
            <Construction className="h-5 w-5" />
            <AlertTitle>Under Construction!</AlertTitle>
            <AlertDescription>
              This profile page is currently under development. More features coming soon!
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
