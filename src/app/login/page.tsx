'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GoogleAuthProvider, signInWithRedirect, getRedirectResult } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/app/auth';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.push('/');
      } else {
        // Check for redirect result after authentication
        getRedirectResult(auth)
          .then((result) => {
            if (result) {
              // This gives you a Google Access Token. You can use it to access the Google API.
              // const credential = GoogleAuthProvider.credentialFromResult(result);
              // const token = credential?.accessToken;
              // The signed-in user info.
              // const user = result.user;
              router.push('/');
            }
          })
          .catch((error) => {
            // Handle Errors here.
            console.error(error);
          })
          .finally(() => {
            setIsSigningIn(false);
          });
      }
    }
  }, [user, loading, router]);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    const provider = new GoogleAuthProvider();
    await signInWithRedirect(auth, provider);
  };

  if (loading || user || isSigningIn) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex justify-center">
          <Icons.logo className="h-16 w-16" />
        </div>
        <h1 className="font-headline text-4xl font-bold tracking-tight text-foreground">
          Welcome to Wishzen
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Your personal wishlist with AI-powered prioritization.
        </p>
        <div className="mt-8">
          <Button
            onClick={handleSignIn}
            disabled={isSigningIn}
            className="w-full max-w-xs transition-transform duration-300 ease-in-out hover:scale-105"
            size="lg"
            variant="outline"
          >
            {isSigningIn ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Icons.google className="mr-2 h-5 w-5" />
            )}
            Sign in with Google
          </Button>
        </div>
        <p className="mt-12 px-8 text-center text-sm text-muted-foreground">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
