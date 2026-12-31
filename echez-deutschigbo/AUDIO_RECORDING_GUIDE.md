# 🎤 AUDIO RECORDING SYSTEM - Quick Guide

## 📦 WHAT'S READY

### ✅ 1. In-App Recorder (Browser-Based)
- **URL:** http://localhost:4200/admin/audio-recorder
- Record directly in browser
- Instant upload to Firebase
- Progress tracking
- Auto-advance to next word

### ✅ 2. Upload Script (Batch Upload)
- **Location:** `/scripts/audio-tools/upload-audio.js`
- Upload pre-recorded audio files
- Batch processing
- Auto-update Firestore

### ✅ 3. Audio Service (Frontend)
- Native audio priority
- TTS fallback
- Caching for performance

---

## 🚀 METHOD 1: Record in Browser (Easiest!)

**Steps:**
1. Start app: `cd frontend && npm start`
2. Go to: http://localhost:4200/admin/audio-recorder
3. Grant microphone permission
4. Click "Record German" or "Record Igbo"
5. Speak clearly
6. Click "Stop" → "Play" (review) → "Save & Upload"
7. App auto-advances to next word!

**Perfect for:** Quick recordings, real-time testing

---

## 🚀 METHOD 2: Upload Pre-Recorded Files

**Steps:**

1. **Record audio** (Voice Memos, Audacity, etc.)

2. **Name files:**
```
vocab-100-de.mp3  (German)
vocab-100-ig.mp3  (Igbo)
vocab-101-de.mp3
vocab-101-ig.mp3
```

3. **Place in folders:**
```
/recordings/
  /german/  (put vocab-XXX-de.mp3 here)
  /igbo/    (put vocab-XXX-ig.mp3 here)
```

4. **Get Firebase credentials:**
   - Firebase Console → Project Settings → Service Accounts
   - "Generate new private key"
   - Save as: `firebase-service-account.json` (project root)

5. **Install & Run:**
```bash
npm install firebase-admin
node scripts/audio-tools/upload-audio.js
```

**Perfect for:** Batch recording, professional quality

---

## 🎙️ RECORDING TIPS

**Environment:**
- Quiet room
- Close windows
- Turn off fans/AC
- Use closet if needed (sound absorption)

**Technique:**
- Normal conversational pace
- Emphasize Igbo tones!
- 6 inches from mic
- 2-5 seconds per word

**Quality:**
- Test first 5 words
- Listen back
- Re-record mistakes immediately

**Microphone:**
- Laptop mic: OK for MVP
- iPhone headphones: Good!
- USB mic ($50): Better
- Professional ($100+): Best

---

## 📁 FILE STRUCTURE

```
echez-deutschigbo/
├── scripts/audio-tools/upload-audio.js  # Upload script
├── recordings/
│   ├── german/   # Your German .mp3 files
│   └── igbo/     # Your Igbo .mp3 files
├── firebase-service-account.json       # GET THIS FROM FIREBASE
└── frontend/src/app/features/admin/audio-recorder/  # In-app recorder
```

---

## ✅ TEST YOUR AUDIO

1. Go to: http://localhost:4200/flashcards
2. Start session
3. Click speaker icon 🔊
4. Should play YOUR recording!

---

## 🆘 TROUBLESHOOTING

**Microphone not working:**
- Check browser permissions
- Try Chrome (works best)
- Close other apps using mic

**Upload script fails:**
```bash
# Check firebase credentials exist
ls firebase-service-account.json

# Check file naming
ls recordings/german/  # Should see vocab-100-de.mp3 format

# Run with logging
node scripts/audio-tools/upload-audio.js
```

**Audio not playing:**
- Check browser console for errors
- Verify Firestore has `audioUrlGerman`/`audioUrlIgbo` fields
- Check Firebase Storage has the files

---

## 📊 PROGRESS TRACKING

In-app recorder shows:
- Total Words: 102
- German Recorded: X
- Igbo Recorded: Y
- Progress: Z%

Each word shows:
- ✅ If already recorded
- ▶️ Play existing audio

---

## 💡 WORKFLOW

**Phase 1: Test (30 min)**
- Record 5-10 words
- Test playback
- Verify quality

**Phase 2: Batch (3-4 hours)**
- In-app: 2-3 hour sessions, 50-70 words each
- OR offline: Record all, then upload script

**Phase 3: QA (1 hour)**
- Listen to all
- Re-record unclear ones

---

## 📞 QUICK COMMANDS

```bash
# Start app
cd frontend && npm start

# Open recorder
open http://localhost:4200/admin/audio-recorder

# Upload recordings
node scripts/audio-tools/upload-audio.js

# Check recordings
ls -R recordings/
```

---

**Status:** ✅ Ready to Use  
**Start:** Record 5 test words today!  
**Next:** Batch record remaining words  
**Goal:** 200 words with native audio! 🎤✨
