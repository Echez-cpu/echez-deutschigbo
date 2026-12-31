import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { homeGuard } from './core/guards/home.guard';

// All components are now lazy-loaded for better performance
// No eager imports needed!

export const routes: Routes = [
  // Public routes - Home page (keep eager for instant load on marketing page)
  { 
    path: '', 
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent),
    canActivate: [homeGuard] // Redirects authenticated users to /lessons
  },
  
  // Firebase test component (dev only, lazy load to reduce bundle)
  { 
    path: 'test', 
    loadComponent: () => import('./features/firebase-test/firebase-test.component').then(m => m.FirebaseTestComponent)
  },

  // Auth routes - Lazy loaded (only needed for unauthenticated users)
  {
    path: 'auth',
    loadComponent: () => import('./features/auth/auth-layout.component').then(m => m.AuthLayoutComponent),
    children: [
      { 
        path: 'login', 
        loadComponent: () => import('./features/auth/components/login/login.component').then(m => m.LoginComponent)
      },
      { 
        path: 'register', 
        loadComponent: () => import('./features/auth/components/register/register.component').then(m => m.RegisterComponent)
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },

  // Protected routes - All lazy loaded (only needed after authentication)
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard]
  },
  {
    path: 'vocabulary',
    loadComponent: () => import('./features/vocabulary/vocabulary-list/vocabulary-list.component').then(m => m.VocabularyListComponent),
    canActivate: [authGuard]
  },
  {
    path: 'flashcards',
    loadComponent: () => import('./features/vocabulary/flashcard-session/flashcard-session.component').then(m => m.FlashcardSessionComponent),
    canActivate: [authGuard]
  },
  {
    path: 'lessons',
    loadComponent: () => import('./features/lessons/learning-path/learning-path.component').then(m => m.LearningPathComponent),
    canActivate: [authGuard]
  },
  {
    path: 'lessons/:id',
    loadComponent: () => import('./features/lessons/lesson-detail/lesson-detail.component').then(m => m.LessonDetailComponent),
    canActivate: [authGuard]
  },
  
  // Admin routes - Content management
  {
    path: 'admin/bulk-import',
    loadComponent: () => import('./features/admin/bulk-import/bulk-import.component').then(m => m.BulkImportComponent),
    canActivate: [authGuard]
  },
  {
    path: 'admin/audio-recorder',
    loadComponent: () => import('./features/admin/audio-recorder/audio-recorder.component').then(m => m.AudioRecorderComponent),
    canActivate: [authGuard]
  },

  // Fallback
  { path: '**', redirectTo: '' }
];


