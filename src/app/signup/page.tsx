
import SectionTitle from '@/components/SectionTitle';
import SignupForm from './SignupForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function SignupPage() {
  return (
    <div className="max-w-md mx-auto">
      <SectionTitle>Create Your Account</SectionTitle>
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-primary">Sign Up</CardTitle>
          <CardDescription>Join SipStream to discover your perfect coffee.</CardDescription>
        </CardHeader>
        <CardContent>
          <SignupForm />
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-accent hover:text-accent/80">
              Log in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
