import { Injectable, inject } from '@angular/core';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { AuthService } from '../auth/auth.service';

/**
 * One-time migration service to move dailyGoal from localStorage to Firestore
 * This ensures backward compatibility for existing users
 */
@Injectable({
  providedIn: 'root'
})
export class DailyGoalMigrationService {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);

  /**
   * Migrate daily goal from localStorage to Firestore
   * Run this once on app init
   */
  async migrateFromLocalStorage(): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) return;

    try {
      // Check if data already exists in Firestore
      const goalDocRef = doc(this.firestore, `users/${user.uid}/settings/dailyGoal`);
      const existingDoc = await getDoc(goalDocRef);
      
      if (existingDoc.exists()) {
        // Already migrated, just clean up localStorage
        localStorage.removeItem('dailyGoal');
        return;
      }

      // Check if data exists in localStorage
      const saved = localStorage.getItem('dailyGoal');
      if (!saved) return;

      const parsed = JSON.parse(saved);
      const targetXP = parsed.targetXP || 20;

      // Save to Firestore
      await setDoc(
        goalDocRef,
        { 
          targetXP,
          migratedAt: new Date(),
          userId: user.uid
        },
        { merge: true }
      );

      // Remove from localStorage after successful migration
      localStorage.removeItem('dailyGoal');
      console.log('✅ Daily goal migrated from localStorage to Firestore');
    } catch (error) {
      console.error('Failed to migrate daily goal:', error);
      // Don't remove localStorage on error to prevent data loss
    }
  }
}
