import Link from 'next/link';

export function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2"
      aria-label="PKH Mateng home page"
    >
      <span className="font-headline text-xl font-bold tracking-tight text-foreground">
        PKH Mateng
      </span>
    </Link>
  );
}
