import { Injectable, inject, signal } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  user,
  User
} from '@angular/fire/auth';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  isPremium: boolean;
  createdAt: Date;
  lastLogin: Date;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);
  private router = inject(Router);

  user$ = user(this.auth);
  currentUser = signal<User | null>(null);
  userProfile = signal<UserProfile | null>(null);

  constructor() {
    this.user$.subscribe(user => {
      this.currentUser.set(user);
      if (user) {
        this.loadUserProfile(user.uid);
      } else {
        this.userProfile.set(null);
      }
    });
  }

  async signUp(email: string, password: string, displayName: string) {
    try {
      const credential = await createUserWithEmailAndPassword(
        this.auth,
        email,
        password
      );
      
      await this.createUserProfile(credential.user, displayName);
      
      // Wait for Firebase auth state to propagate and signals to update
      // This prevents race condition with authGuard on /lessons route
      await new Promise(resolve => setTimeout(resolve, 150));
      
      this.router.navigate(['/lessons']); // Navigate to learning path after registration
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async signIn(email: string, password: string) {
    try {
      await signInWithEmailAndPassword(this.auth, email, password);
      await this.updateLastLogin();
      
      // Wait for Firebase auth state to propagate and signals to update
      // This prevents race condition with authGuard on /lessons route
      await new Promise(resolve => setTimeout(resolve, 150));
      
      this.router.navigate(['/lessons']); // Navigate to learning path
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async signInWithGoogle() {
    try {
      const provider = new GoogleAuthProvider();
      const credential = await signInWithPopup(this.auth, provider);
      
      const userDoc = await getDoc(
        doc(this.firestore, `users/${credential.user.uid}`)
      );
      
      if (!userDoc.exists()) {
        await this.createUserProfile(
          credential.user,
          credential.user.displayName || 'User'
        );
      } else {
        await this.updateLastLogin();
      }
      
      // Wait for Firebase auth state to propagate and signals to update
      // This prevents race condition with authGuard on /lessons route
      await new Promise(resolve => setTimeout(resolve, 150));
      
      this.router.navigate(['/lessons']); // Navigate to learning path
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async signOut() {
    try {
      await signOut(this.auth);
      
      // Wait for Firebase auth state to propagate and signals to update
      // This prevents race condition with homeGuard
      await new Promise(resolve => setTimeout(resolve, 150));
      
      this.router.navigate(['/']);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  private async createUserProfile(user: User, displayName: string) {
    const userProfile: UserProfile = {
      uid: user.uid,
      email: user.email!,
      displayName,
      isPremium: false,
      createdAt: new Date(),
      lastLogin: new Date()
    };

    await setDoc(doc(this.firestore, `users/${user.uid}`), userProfile);
    this.userProfile.set(userProfile);
  }

  private async loadUserProfile(uid: string) {
    const userDoc = await getDoc(doc(this.firestore, `users/${uid}`));
    if (userDoc.exists()) {
      this.userProfile.set(userDoc.data() as UserProfile);
    }
  }

  private async updateLastLogin() {
    const user = this.currentUser();
    if (user) {
      await setDoc(
        doc(this.firestore, `users/${user.uid}`),
        { lastLogin: new Date() },
        { merge: true }
      );
    }
  }

  isAuthenticated(): boolean {
    return this.currentUser() !== null;
  }

  isPremium(): boolean {
    return this.userProfile()?.isPremium || false;
  }
}
