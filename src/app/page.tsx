'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { collection, onSnapshot, query, where } from 'firebase/firestore';

import type { WishlistItem } from '@/lib/types';
import { useAuth } from '@/app/auth';
import { db } from '@/lib/firebase';
import { WishlistTable } from '@/components/dashboard/wishlist-table';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2 } from 'lucide-react';
import { WishlistForm } from '@/components/dashboard/wishlist-form';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isLoadingItems, setIsLoadingItems] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      setIsLoadingItems(true);
      const q = query(collection(db, 'wishlist'), where('userId', '==', user.uid));
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const items: WishlistItem[] = [];
        querySnapshot.forEach((doc) => {
          items.push({ id: doc.id, ...doc.data() } as WishlistItem);
        });
        setWishlistItems(items);
        setIsLoadingItems(false);
      });

      return () => unsubscribe();
    }
  }, [user]);

  if (loading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <div className="flex min-h-screen w-full flex-col">
        <Header />
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
          <div className="flex items-center">
            <h1 className="font-headline text-3xl font-bold">My Wishlist</h1>
            <div className="ml-auto flex items-center gap-2">
              <Button size="sm" onClick={() => setIsFormOpen(true)}>
                <PlusCircle className="h-4 w-4" />
                <span>Add Item</span>
              </Button>
            </div>
          </div>
          {isLoadingItems ? (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
              <div className="flex flex-col items-center gap-2 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <h3 className="text-2xl font-bold tracking-tight">Loading your wishes...</h3>
                <p className="text-sm text-muted-foreground">Please wait a moment.</p>
              </div>
            </div>
          ) : wishlistItems.length > 0 ? (
            <WishlistTable data={wishlistItems} />
          ) : (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
              <div className="flex flex-col items-center gap-2 text-center">
                <h3 className="text-2xl font-bold tracking-tight">Your wishlist is empty</h3>
                <p className="text-sm text-muted-foreground">Start by adding a new item to your wishlist.</p>
                <Button className="mt-4" onClick={() => setIsFormOpen(true)}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add your first item
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>
      <WishlistForm isOpen={isFormOpen} onOpenChange={setIsFormOpen} />
    </>
  );
}
