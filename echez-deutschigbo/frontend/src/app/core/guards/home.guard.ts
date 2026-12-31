import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { Auth } from '@angular/fire/auth';

// Home Guard - Redirects authenticated users from marketing page to learning path
export const homeGuard: CanActivateFn = async (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);

  console.log('🏠 HomeGuard: Checking authentication status');

  // Wait for Firebase to restore authentication state from persistence
  await auth.authStateReady();

  console.log('🏠 HomeGuard: After authStateReady - currentUser:', auth.currentUser);

  if (auth.currentUser) {
    // User is logged in, redirect to learning path
    console.log('✅ HomeGuard: User authenticated, redirecting to /lessons');
    return router.createUrlTree(['/lessons']);
  }

  // User is not logged in, show marketing home page
  console.log('✅ HomeGuard: User not authenticated, showing home page');
  return true;
};
