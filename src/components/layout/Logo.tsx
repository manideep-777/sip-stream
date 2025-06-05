
'use client';

import { Coffee } from 'lucide-react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';

export default function Logo() {
  const { storeName, loadingSettings } = useStore();

  // Display default or fetched name. Could show a skeleton/placeholder while loading if desired.
  const displayName = loadingSettings ? 'SipStream' : (storeName || 'SipStream');

  return (
    <Link href="/" className="flex items-center gap-2 text-2xl font-bold font-headline text-primary hover:text-primary/80 transition-colors">
      <Coffee className="h-7 w-7 text-accent" />
      {displayName}
    </Link>
  );
}
