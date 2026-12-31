import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { Auth } from '@angular/fire/auth';
import { AuthService } from '../auth/auth.service';

export const authGuard: CanActivateFn = async (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);

  console.log('🔒 AuthGuard: Starting auth check for route:', state.url);
  console.log('🔒 AuthGuard: Before authStateReady - currentUser:', auth.currentUser);

  // Wait for Firebase to restore authentication state from persistence
  // This is the official Firebase way to ensure auth state is fully loaded
  await auth.authStateReady();

  console.log('🔒 AuthGuard: After authStateReady - currentUser:', auth.currentUser);

  // Now we can safely check if user is authenticated
  if (auth.currentUser) {
    console.log('✅ AuthGuard: User is authenticated:', auth.currentUser.email);
    console.log('✅ AuthGuard: Allowing access to:', state.url);
    return true;
  }

  // User is not authenticated, redirect to login with return URL
  console.log('❌ AuthGuard: User not authenticated');
  console.log('❌ AuthGuard: Redirecting to /auth/login from:', state.url);
  return router.createUrlTree(['/auth/login'], { 
    queryParams: { returnUrl: state.url } 
  });
};

export const premiumGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isPremium()) {
    return true;
  }

  router.navigate(['/upgrade']);
  return false;
};
