# Echez – DeutschIgbo Implementation Guide

This guide will walk you through implementing the Echez – DeutschIgbo language learning platform from scratch.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Firebase Setup](#firebase-setup)
3. [Angular Configuration](#angular-configuration)
4. [Core Features Implementation](#core-features-implementation)
5. [Testing](#testing)
6. [Deployment](#deployment)

---

## Prerequisites

### Required Software
- **Node.js**: v18 or higher
- **npm**: v9 or higher
- **Angular CLI**: v18
- **Git**: Latest version
- **Firebase CLI**: Latest version

### Install Firebase CLI
```bash
npm install -g firebase-tools
```

### Verify Installation
```bash
node --version
npm --version
ng version
firebase --version
```

---

## Firebase Setup

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add project"
3. Enter project name: `echez-deutschigbo`
4. Disable Google Analytics (optional for MVP)
5. Click "Create project"

### Step 2: Enable Authentication

1. In Firebase Console, go to **Authentication**
2. Click "Get started"
3. Enable **Email/Password** authentication
4. Enable **Google** sign-in provider
5. Add authorized domain: `localhost` (for development)

### Step 3: Create Firestore Database

1. Go to **Firestore Database**
2. Click "Create database"
3. Choose **Start in test mode** (we'll deploy rules later)
4. Select location: `europe-west3` (Frankfurt)
5. Click "Enable"

### Step 4: Enable Firebase Storage

1. Go to **Storage**
2. Click "Get started"
3. Start in **test mode**
4. Use same location as Firestore
5. Click "Done"

### Step 5: Get Firebase Configuration

1. Go to **Project Settings** (gear icon)
2. Scroll to "Your apps"
3. Click **Web** icon (`</>`)
4. Register app name: `echez-deutschigbo-web`
5. Copy the Firebase configuration object

### Step 6: Configure Angular Environment

Create `frontend/src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
  }
};
```

Create `frontend/src/environments/environment.prod.ts`:

```typescript
export const environment = {
  production: true,
  firebase: {
    // Same config as above
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
  }
};
```

### Step 7: Deploy Firebase Rules

```bash
cd echez-deutschigbo/firebase
firebase login
firebase init

# Select:
# - Firestore
# - Storage
# - Hosting

# Use existing project: echez-deutschigbo
# Accept default file names
# Configure as single-page app: Yes
# Set up automatic builds: No

# Deploy rules
firebase deploy --only firestore:rules
firebase deploy --only storage:rules
```

---

## Angular Configuration

### Step 1: Install Dependencies

```bash
cd frontend
npm install @angular/fire
npm install firebase
```

### Step 2: Create Firebase Configuration Service

Create `frontend/src/app/core/firebase/firebase.config.ts`:

```typescript
import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { provideStorage, getStorage } from '@angular/fire/storage';
import { environment } from '../../../environments/environment';

export const firebaseConfig: ApplicationConfig['providers'] = [
  provideFirebaseApp(() => initializeApp(environment.firebase)),
  provideAuth(() => getAuth()),
  provideFirestore(() => getFirestore()),
  provideStorage(() => getStorage())
];
```

### Step 3: Update App Configuration

Update `frontend/src/app/app.config.ts`:

```typescript
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';
import { firebaseConfig } from './core/firebase/firebase.config';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(),
    ...firebaseConfig
  ]
};
```

---

## Core Features Implementation

### 1. Authentication Service

Create `frontend/src/app/core/auth/auth.service.ts`:

```typescript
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
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async signIn(email: string, password: string) {
    try {
      await signInWithEmailAndPassword(this.auth, email, password);
      await this.updateLastLogin();
      this.router.navigate(['/dashboard']);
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
      
      this.router.navigate(['/dashboard']);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async signOut() {
    try {
      await signOut(this.auth);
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
```

### 2. Auth Guard

Create `frontend/src/app/core/guards/auth.guard.ts`:

```typescript
import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../auth/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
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
```

### 3. Lesson Service

Create `frontend/src/app/shared/services/lesson.service.ts`:

```typescript
import { Injectable, inject } from '@angular/core';
import { Firestore, collection, doc, getDoc, getDocs, query, where, orderBy } from '@angular/fire/firestore';
import { Observable, from, map } from 'rxjs';

export interface Lesson {
  id: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  order: number;
  title: string;
  titleIgbo: string;
  description: string;
  estimatedTime: number;
  isPremium: boolean;
  sections: any[];
  vocabulary: string[];
  nextLesson: string | null;
  previousLesson: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class LessonService {
  private firestore = inject(Firestore);

  getLessonById(lessonId: string): Observable<Lesson | null> {
    return from(
      getDoc(doc(this.firestore, `lessons/${lessonId}`))
    ).pipe(
      map(docSnap => {
        if (docSnap.exists()) {
          return { id: docSnap.id, ...docSnap.data() } as Lesson;
        }
        return null;
      })
    );
  }

  getLessonsByLevel(level: string): Observable<Lesson[]> {
    const q = query(
      collection(this.firestore, 'lessons'),
      where('level', '==', level),
      orderBy('order', 'asc')
    );

    return from(getDocs(q)).pipe(
      map(snapshot =>
        snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lesson))
      )
    );
  }

  getAllLessons(): Observable<Lesson[]> {
    return from(getDocs(collection(this.firestore, 'lessons'))).pipe(
      map(snapshot =>
        snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lesson))
      )
    );
  }
}
```

### 4. Progress Service

Create `frontend/src/app/shared/services/progress.service.ts`:

```typescript
import { Injectable, inject } from '@angular/core';
import { Firestore, doc, setDoc, getDoc, collection, query, where, getDocs } from '@angular/fire/firestore';
import { AuthService } from '../../core/auth/auth.service';
import { Observable, from, map } from 'rxjs';

export interface LessonProgress {
  lessonId: string;
  userId: string;
  completed: boolean;
  score: number;
  timeSpent: number;
  lastAccessed: Date;
  completedAt?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class ProgressService {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);

  async saveProgress(lessonId: string, progress: Partial<LessonProgress>) {
    const user = this.authService.currentUser();
    if (!user) return;

    const progressData: LessonProgress = {
      lessonId,
      userId: user.uid,
      completed: progress.completed || false,
      score: progress.score || 0,
      timeSpent: progress.timeSpent || 0,
      lastAccessed: new Date(),
      ...(progress.completed && { completedAt: new Date() })
    };

    await setDoc(
      doc(this.firestore, `users/${user.uid}/progress/${lessonId}`),
      progressData,
      { merge: true }
    );
  }

  getProgress(lessonId: string): Observable<LessonProgress | null> {
    const user = this.authService.currentUser();
    if (!user) return from([null]);

    return from(
      getDoc(doc(this.firestore, `users/${user.uid}/progress/${lessonId}`))
    ).pipe(
      map(docSnap => {
        if (docSnap.exists()) {
          return docSnap.data() as LessonProgress;
        }
        return null;
      })
    );
  }

  getAllProgress(): Observable<LessonProgress[]> {
    const user = this.authService.currentUser();
    if (!user) return from([[]]);

    return from(
      getDocs(collection(this.firestore, `users/${user.uid}/progress`))
    ).pipe(
      map(snapshot =>
        snapshot.docs.map(doc => doc.data() as LessonProgress)
      )
    );
  }

  getCompletionPercentage(): Observable<number> {
    return this.getAllProgress().pipe(
      map(progressList => {
        if (progressList.length === 0) return 0;
        const completed = progressList.filter(p => p.completed).length;
        return Math.round((completed / progressList.length) * 100);
      })
    );
  }
}
```

---

## Next Steps

### Phase 1: Basic Structure (Week 1)
1. ✅ Project setup complete
2. ✅ Firebase configuration complete
3. ✅ Content structure created
4. 🔄 Implement authentication UI
5. 🔄 Create landing page
6. 🔄 Build lesson viewer component

### Phase 2: Core Features (Week 2-3)
1. Implement vocabulary flashcard system
2. Add audio playback functionality
3. Create exercise components
4. Build progress tracking dashboard
5. Implement spaced repetition algorithm

### Phase 3: Content & Polish (Week 4-5)
1. Complete all 10 beginner lessons
2. Add 500+ vocabulary words
3. Record/generate audio files
4. User testing and feedback
5. Bug fixes and optimization

### Phase 4: Launch (Week 6)
1. Deploy to Firebase Hosting
2. Set up custom domain
3. Configure analytics
4. Launch marketing campaign

---

## Useful Commands

### Development
```bash
cd frontend
npm start                    # Start dev server
npm run build               # Build for production
npm test                    # Run tests
npm run lint                # Lint code
```

### Firebase
```bash
firebase login              # Login to Firebase
firebase deploy             # Deploy everything
firebase deploy --only hosting  # Deploy hosting only
firebase deploy --only firestore:rules  # Deploy Firestore rules
firebase serve              # Test locally
```

### Git
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

---

## Resources

- [Angular Documentation](https://angular.io/docs)
- [Firebase Documentation](https://firebase.google.com/docs)
- [AngularFire Documentation](https://github.com/angular/angularfire)
- [Igbo Language Resources](https://www.igboguide.org/)

---

## Support

For questions or issues:
- Email: support@echez-deutschigbo.com
- GitHub Issues: [Create an issue]
- Documentation: See `/docs` folder

---

**Good luck building Echez – DeutschIgbo! 🚀**
