
import SectionTitle from '@/components/SectionTitle';
import AdminLoginForm from './AdminLoginForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldAlert } from 'lucide-react';

export default function AdminLoginPage() {
  return (
    <div className="max-w-md mx-auto mt-10">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="text-center">
          <ShieldAlert className="mx-auto h-12 w-12 text-primary mb-3" />
          <CardTitle className="font-headline text-3xl text-primary">Admin Portal</CardTitle>
          <CardDescription>Please log in with your administrator credentials.</CardDescription>
        </CardHeader>
        <CardContent>
          <AdminLoginForm />
        </CardContent>
      </Card>
    </div>
  );
}
