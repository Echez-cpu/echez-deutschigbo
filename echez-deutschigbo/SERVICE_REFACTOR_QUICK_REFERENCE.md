# Service Refactor - Quick Reference Guide

## Service Overview

### ProgressService (`/core/services/progress.service.ts`)
**Purpose:** Track user progress through lessons

```typescript
import { ProgressService } from '@core/services/progress.service';

// Inject
private progressService = inject(ProgressService);

// Check if lesson is unlocked
const isUnlocked = this.progressService.isLessonUnlocked('lesson-001');

// Get lesson progress
const progress = this.progressService.getLessonProgress('lesson-001');
// Returns: { lessonId, userId, level, completionCount, bestScore, isUnlocked }

// Complete a lesson
await this.progressService.completeLesson('lesson-001', 95);

// Get all progress (Observable)
this.progressService.getAllProgress().subscribe(progress => {
  console.log('Total lessons:', progress.length);
});
```

---

### UserStatsService (`/core/services/user-stats.service.ts`)
**Purpose:** Manage user statistics and achievements

```typescript
import { UserStatsService } from '@core/services/user-stats.service';

// Inject
private statsService = inject(UserStatsService);

// Get user stats
this.statsService.getUserStats().subscribe(stats => {
  console.log('XP:', stats.totalXP);
  console.log('Streak:', stats.currentStreak);
});

// Add XP
await this.statsService.addXP(10);

// Track lesson completion
await this.statsService.incrementLessonsCompleted();

// Get user level (calculated from XP)
const level = this.statsService.getUserLevel();
```

---

### LessonService (`/core/services/lesson.service.ts`)
**Purpose:** Fetch lesson data and content

```typescript
import { LessonService } from '@core/services/lesson.service';

// Get all units
this.lessonService.getAllUnits().subscribe(units => {
  console.log('Units:', units);
});

// Get lessons for a unit
this.lessonService.getUnitLessons('unit-001').subscribe(lessons => {
  console.log('Lessons:', lessons);
});

// Get vocabulary for lesson
this.lessonService.getLessonVocabulary('lesson-001').subscribe(vocab => {
  console.log('Vocabulary:', vocab);
});
```

---

## Common Patterns

### Complete a Lesson with Full Tracking
```typescript
async completeLessonSession(lessonId: string, score: number) {
  // 1. Save progress
  await this.progressService.completeLesson(lessonId, score);
  
  // 2. Award XP
  const xpEarned = Math.round(score / 10);
  await this.statsService.addXP(xpEarned);
  
  // 3. Increment lesson counter
  await this.statsService.incrementLessonsCompleted();
}
```

### Display User Dashboard
```typescript
ngOnInit() {
  this.statsService.getUserStats().subscribe(stats => {
    this.totalXP = stats.totalXP;
    this.currentStreak = stats.currentStreak;
    this.level = this.statsService.getUserLevel();
  });
  
  this.progressService.getAllProgress().subscribe(progress => {
    this.completedLessons = progress.filter(p => p.completionCount > 0).length;
  });
}
```

---

## Migration Checklist

When updating components:

1. **Add imports:**
   ```typescript
   import { ProgressService } from '@core/services/progress.service';
   import { UserStatsService } from '@core/services/user-stats.service';
   ```

2. **Inject services:**
   ```typescript
   private progressService = inject(ProgressService);
   private statsService = inject(UserStatsService);
   ```

3. **Update method calls:**
   - `lessonService.getLessonProgress()` → `progressService.getLessonProgress()`
   - `lessonService.completeLesson()` → `progressService.completeLesson()`
   - `lessonService.getUserStats()` → `statsService.getUserStats()`

---

## Best Practices

1. **Always check authentication:**
   ```typescript
   const user = this.authService.currentUser();
   if (!user) return;
   ```

2. **Handle errors gracefully:**
   ```typescript
   try {
     await this.progressService.completeLesson(lessonId, score);
   } catch (error) {
     console.error('Failed to save progress:', error);
   }
   ```

3. **Use signals for reactive UI:**
   ```typescript
   progress = this.progressService.currentProgress;
   ```

---

## Troubleshooting

### "User not authenticated" errors
- Ensure user is logged in before accessing services
- Check `authService.currentUser()` returns valid user

### Progress not saving
- Check Firestore rules allow writes to `users/{uid}/...`
- Verify user has valid `uid`
- Check browser console for Firestore errors

---

## Related Files
- Full documentation: `SERVICE_DUPLICATION_FIX_COMPLETE.md`
- Service files: `/frontend/src/app/core/services/`
