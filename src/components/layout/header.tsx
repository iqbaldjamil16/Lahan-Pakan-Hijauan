"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useRef, useCallback, useEffect } from 'react';
import { Logo } from './logo';
import { cn } from '@/lib/utils';
import { Button, buttonVariants } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { PanelLeft, ClipboardList } from 'lucide-react';
import { ActivationDialog } from '../activation-dialog';
import { NavContent } from './nav-content';

export function Header() {
  const [isClient, setIsClient] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isActivationDialogOpen, setIsActivationDialogOpen] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleButtonPress = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      setIsActivationDialogOpen(true);
    }, 2000); // 2 seconds
  }, []);

  const handleButtonRelease = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);
  
  const handleSuccess = useCallback(() => {
    setIsActivationDialogOpen(false);
    setIsSheetOpen(true);
  }, []);

  const handleMenuToggle = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsSheetOpen(p => !p);
  };

  if (!isClient) {
    return (
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
             <Button variant="ghost" size="icon">
                <PanelLeft className="h-6 w-6" />
                <span className="sr-only">Buka Menu</span>
              </Button>
            <Logo />
          </div>
          <nav className="flex items-center">
            <Link
              href="/laporan"
              className={cn(
                  buttonVariants({ variant: "outline", size: "default" }),
                  "flex items-center gap-2"
              )}
            >
              <ClipboardList className="h-4 w-4" />
              <span>Data Lap.</span>
            </Link>
          </nav>
        </div>
      </header>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
              <Button
                aria-label="Toggle menu"
                variant="ghost"
                size="icon"
                className="bg-accent/80 text-accent-foreground hover:bg-accent"
                onMouseDown={handleButtonPress}
                onMouseUp={handleButtonRelease}
                onTouchStart={handleButtonPress}
                onTouchEnd={handleButtonRelease}
                onClick={handleMenuToggle}
              >
                <PanelLeft className="h-6 w-6" />
              </Button>
              <SheetContent side="left" className="w-[280px] p-0 bg-card">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <NavContent onLinkClick={() => setIsSheetOpen(false)} />
              </SheetContent>
            </Sheet>
            
            <div className="hidden md:block">
              <Logo />
            </div>
          </div>
          
          <div className="md:hidden">
            <Logo />
          </div>

          <nav className="flex items-center">
            <Link
              href="/laporan"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'default' }),
                'font-semibold transition-colors flex items-center gap-2',
                pathname === '/laporan'
                ? 'bg-primary/10 border-primary/50 text-primary'
                : 'text-muted-foreground'
              )}
            >
              <ClipboardList className="h-4 w-4" />
              <span>Data Lap.</span>
            </Link>
          </nav>
        </div>
      </header>
      <ActivationDialog
        open={isActivationDialogOpen}
        onOpenChange={setIsActivationDialogOpen}
        onSuccess={handleSuccess}
      />
    </>
  );
}
