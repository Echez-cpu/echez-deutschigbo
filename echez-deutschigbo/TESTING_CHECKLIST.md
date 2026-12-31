# 🧪 Testing Checklist - Phase 3 Complete Flow

## ✅ Pre-Test Setup
- [ ] Server running on http://localhost:4200
- [ ] Browser console open (F12)
- [ ] Network tab open (optional)
- [ ] **Optional:** Clear localStorage: `localStorage.clear()` in console

---

## 📄 Test Flow 1: Complete Learning Journey

### Step 1: Authentication
- [ ] Go to http://localhost:4200
- [ ] Click "Anmelden" (Login)
- [ ] Login or create new account
- [ ] **Expected:** Redirect to dashboard

### Step 2: Dashboard Initial State
- [ ] Check stats display:
  - [ ] Lessons completed: 0 (if fresh)
  - [ ] Streak: 0 days 🔥
  - [ ] XP: 0 ⭐
  - [ ] Vocabulary: 99
- [ ] Check primary action card
  - [ ] Should show: "Lesson 1: Basic Greetings" (if fresh)
  - [ ] Or next incomplete lesson
- [ ] **Expected:** All stats show 0 for new users

### Step 3: Navigate to Lessons
- [ ] Click "Alle Lektionen" button
- [ ] **Expected:** See learning path with 3 units, 8 lessons
- [ ] Verify Lesson 1 is unlocked ✅
- [ ] Verify other lessons are locked 🔒

### Step 4: View Lesson Detail
- [ ] Click "Start" on Lesson 1
- [ ] **Expected:** Lesson detail page loads
- [ ] Verify lesson info displays:
  - [ ] Icon: 👋
  - [ ] Title: "Basic Greetings"
  - [ ] Description visible
  - [ ] Difficulty badge: "beginner"
  - [ ] Word count: 10 words
  - [ ] Time estimate: 15 min
- [ ] Check progress section:
  - [ ] Shows "🎯 Ready to start this lesson!" (if not started)
  - [ ] Or shows completion count and level circles

### Step 5: Preview Vocabulary
- [ ] Scroll to vocabulary grid
- [ ] Verify 10 vocabulary cards display
- [ ] Test audio buttons:
  - [ ] Click "🔊 DE" on "Hallo" → hear German pronunciation
  - [ ] Click "🔊 IG" on "Hallo" → hear Igbo pronunciation
- [ ] Verify all cards have German + Igbo text
- [ ] **Expected:** Audio plays for each word

### Step 6: Start Practice
- [ ] Scroll to "Start Practice" button
- [ ] Click "🚀 Start Practice"
- [ ] **Expected:** Redirect to flashcard session
- [ ] **Expected:** URL contains `?lessonId=lesson1`

### Step 7: Complete Flashcard Session
- [ ] Practice all 10 flashcards:
  - [ ] Click "Antwort zeigen" to reveal
  - [ ] Rate each card 1-5
  - [ ] Try to score 60%+ (rate 3+ on 6 cards)
- [ ] Progress bar updates after each card
- [ ] **Expected:** Cards match lesson vocabulary

### Step 8: Session Complete
- [ ] After final card, see completion screen:
  - [ ] 🎉 Celebration icon
  - [ ] "Du hast die Lektion abgeschlossen und +10 XP verdient!"
  - [ ] Stats show: Total cards, Correct, Accuracy %
  - [ ] Time statistics displayed
- [ ] **Expected:** XP message shows if 60%+ accuracy

### Step 9: Return to Lessons
- [ ] Click "← Zurück zu Lektionen" button
- [ ] **Expected:** Back on /lessons page
- [ ] Verify Lesson 1 now shows:
  - [ ] "1x completed" badge
  - [ ] Bronze/Silver/Gold icon (based on score)
  - [ ] Check mark or level indicator
- [ ] Verify Lesson 2 is NOW UNLOCKED! 🎉
- [ ] **Expected:** Progress saved and visible

### Step 10: Dashboard Updates
- [ ] Click logo or "Dashboard" to return home
- [ ] Verify stats updated:
  - [ ] Lessons completed: 1 ✅
  - [ ] XP: 10 ⭐
  - [ ] Streak: 1 day 🔥 (if first practice today)
- [ ] Check primary action card:
  - [ ] Should now suggest "Lesson 2: Numbers 1-10"
- [ ] **Expected:** All stats reflect completed lesson

---

## 📄 Test Flow 2: Multiple Lessons

### Repeat Flow
- [ ] Complete Lesson 2
- [ ] Return to lessons → see Lesson 3 unlocked
- [ ] Dashboard shows 2 lessons, 20 XP
- [ ] **Expected:** Linear progression continues

### Test Re-doing Lesson
- [ ] Go back to Lesson 1 detail
- [ ] Click "Start Practice" again
- [ ] Complete with higher score (80%+)
- [ ] **Expected:** Level upgrades (Bronze → Silver)
- [ ] **Expected:** Completion count increments (2x)

---

## 📄 Test Flow 3: Locked Lessons

- [ ] On /lessons page, try clicking locked lesson
- [ ] **Expected:** Shows lock icon, no "Start" button
- [ ] Click lesson anyway
- [ ] **Expected:** Detail page shows locked state
- [ ] **Expected:** "Complete previous lessons to unlock" message

---

## 🔍 Edge Cases to Test

### Navigation
- [ ] Back button works from lesson detail
- [ ] Breadcrumbs work (if implemented)
- [ ] Browser back/forward work correctly

### Audio
- [ ] Multiple audio buttons work simultaneously
- [ ] Audio plays in both German and Igbo
- [ ] No audio errors in console

### Progress Persistence
- [ ] Refresh page → progress still visible
- [ ] Close browser → reopen → progress retained
- [ ] **Expected:** LocalStorage persists data

### Responsive Design
- [ ] Resize browser window
- [ ] Test on mobile view (DevTools)
- [ ] **Expected:** Layout adapts gracefully

---

## 📊 Data Verification (Console)

### Check LocalStorage
```javascript
// In browser console:
JSON.parse(localStorage.getItem('userProgress'))
JSON.parse(localStorage.getItem('userStats'))
```

**Expected:**
- `userProgress`: Array with lesson progress objects
- `userStats`: Object with totalXP, currentStreak, lastStudyDate

### Check Network Requests
- [ ] No 404 errors
- [ ] No failed API calls
- [ ] Audio files load (TTS API calls)

---

## ✅ Success Criteria

**All tests pass if:**

✅ Can complete full lesson flow without errors
✅ Progress saves and displays correctly
✅ XP and streak update properly
✅ Next lesson unlocks automatically
✅ Audio works for all vocabulary
✅ Dashboard reflects real-time stats
✅ Navigation works smoothly
✅ UI is responsive and polished
✅ No console errors

---

## 🐛 Issues Found

**Record any issues here:**

1. _Issue description_
   - Steps to reproduce:
   - Expected:
   - Actual:
   - Severity: Critical / High / Medium / Low

2. ...

---

## 🎓 Congratulations!

If all tests pass, you have a fully working language learning platform! 🎉

**Next Steps:**
- Share with friends for feedback
- Add more lessons
- Improve audio quality
- Add achievements
- Launch beta! 🚀

