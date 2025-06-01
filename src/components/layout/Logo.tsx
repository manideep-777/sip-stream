import { Coffee } from 'lucide-react';
import Link from 'next/link';

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-2xl font-bold font-headline text-primary hover:text-primary/80 transition-colors">
      <Coffee className="h-7 w-7 text-accent" />
      SipStream
    </Link>
  );
}
