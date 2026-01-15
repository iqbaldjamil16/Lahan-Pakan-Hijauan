import Link from 'next/link';
import { Stethoscope } from 'lucide-react';

export function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2"
      aria-label="PKH Mateng home page"
    >
      <Stethoscope className="h-6 w-6 text-primary" />
      <span className="font-headline text-xl font-bold tracking-tight text-foreground">
        PKH Mateng
      </span>
    </Link>
  );
}
