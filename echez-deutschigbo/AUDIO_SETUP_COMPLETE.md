# ✅ Audio Recording Setup Complete!

## What’s Been Created

I’ve created comprehensive guides to help you replace AI-generated audio with your own native Igbo pronunciation recordings.

### 📚 Documentation Created

1. **AUDIO_QUICK_START.md** (Root folder)
   - One-page quick reference
   - 3-step process overview
   - Perfect for when you’re ready to start

2. **docs/AUDIO_RECORDING_GUIDE.md** (Docs folder)
   - Complete 344-line guide
   - Equipment recommendations
   - Step-by-step Audacity tutorial
   - Firebase upload methods
   - Troubleshooting section

---

## Quick Overview

### The 3-Step Process

**1. Record 📱**
- Use your smartphone (it’s good enough!)
- Find quietest room in house
- Hold phone 6-8 inches from mouth
- Record each word twice (backup)

**2. Process 🎚️**
- Download free Audacity software
- Import recording
- Remove background noise
- Normalize volume to -1.0 dB
- Export as individual MP3 files (192 kbps)

**3. Upload ☁️**
- Firebase Console → Storage
- Create folder: `audio/free/vocabulary`
- Upload MP3 files
- Copy download URLs
- Update lesson JSON files with URLs

---

## Equipment Options

### Start with €0 (Smartphone)
✅ Your smartphone mic is surprisingly good
✅ Voice Memos (iOS) or Voice Recorder (Android)
✅ No additional cost
✅ Perfect for testing and learning workflow

### Upgrade to €70-100 (USB Microphone)
When you’re ready for better quality:
- **Samson Q2U** (~€70) - Best value
- **Blue Yeti Nano** (~€100) - Popular choice
- Pop filter (~€15)
- Total: ~€85-115

---

## File Organization

### Naming Convention
```
✅ ndewo.mp3
✅ ututu-oma.mp3
✅ kedu-ka-i-mere.mp3
❌ Ndewo.mp3 (no capitals)
❌ ndẹwo.mp3 (no special characters)
```

**Rule:** `lowercase-with-hyphens.mp3`

### Folder Structure
```
frontend/src/assets/audio/
├── free/
│   ├── vocabulary/     ← Start here (60 words)
│   │   ├── ndewo.mp3
│   │   ├── daalu.mp3
│   │   └── ...
│   └── lessons/
│       └── lesson-01/
└── premium/
    └── vocabulary/
```

---

## Timeline Estimate

### Week 1: Setup & Testing
- **Day 1-2:** Get equipment (or use phone)
- **Day 3:** Learn Audacity basics
- **Day 4-5:** Record 10 test words
- **Day 6:** Process and upload test recordings
- **Day 7:** Test in application

### Week 2-3: Free Tier (PRIORITY!)
- **Lesson 1:** 12 words (2 hours)
- **Lesson 2:** 12 words (2 hours)
- **Lesson 3:** 12 words (2 hours)
- **Lesson 4:** 12 words (2 hours)
- **Lesson 5:** 12 words (2 hours)
- **Processing:** 3 hours
- **Total: 60 words in 13 hours**

### Week 4+: Premium Content
- Intermediate lessons
- Advanced vocabulary
- Quality review and polish

---

## Step-by-Step Workflow

### Step 1: Record (30-60 minutes)
```
1. Find quiet room (closet works great!)
2. Open Voice Memos/Recorder
3. Hold phone 6-8 inches from mouth
4. Press record
5. For each word:
   [1 sec silence]
   Say word naturally
   [1 sec pause]
   Say word again (backup)
   [2 sec pause]
6. Stop recording
7. Save file

Goal: 40-50 words per session
```

### Step 2: Process in Audacity (30 minutes)
```
1. Download Audacity: audacityteam.org
2. File → Open → your recording

3. Remove Noise:
   - Select 1-2 seconds of silence
   - Effect → Noise Reduction → Get Noise Profile
   - Select all (Ctrl+A)
   - Effect → Noise Reduction → Apply (12 dB)

4. Normalize Volume:
   - Select all (Ctrl+A)
   - Effect → Normalize → -1.0 dB → OK

5. Label Words:
   - Play recording
   - Click at start of each word
   - Press Ctrl+B to add label
   - Type filename: "ndewo"
   - Repeat for all words

6. Export:
   - File → Export → Export Multiple
   - Format: MP3
   - Quality: 192 kbps
   - Split by: Labels
   - Export!

All files created automatically!
```

### Step 3: Upload to Firebase (15 minutes)

**Option A: Manual (good for testing)**
```
1. Open console.firebase.google.com
2. Select your project
3. Click Storage in sidebar
4. Create folder: audio/free/vocabulary
5. Click Upload file
6. Select your MP3 files
7. Wait for upload
8. Click each file → Copy Download URL
9. Paste URLs in lesson JSON files
```

**Option B: Batch Script (faster for many files)**
```bash
# Setup (one-time)
cd echez-deutschigbo
npm install firebase-admin
# Get service account key from Firebase Console
# Save as scripts/serviceAccountKey.json

# Run upload
node scripts/upload-audio.js
```

See full script in `docs/AUDIO_RECORDING_GUIDE.md`

---

## Quality Tips

### Environment
✅ Closet with hanging clothes (natural dampening)
✅ Early morning or late night (quieter)
✅ Turn OFF all appliances (fridge, fans, AC)
✅ Close all doors and windows

### Recording
✅ Drink water (not coffee/dairy)
✅ Warm up voice (humming, lip trills)
✅ Natural speaking pace
✅ Consistent distance from mic
✅ Take 5-min breaks every 30 minutes

### Technical
✅ Sample rate: 44100 Hz
✅ Format: MP3, 192 kbps, Mono
✅ Peak level: -6 to -12 dB (during recording)
✅ Normalized to: -1.0 dB (after processing)
✅ File size: 20-50 KB per word

---

## Common Issues & Solutions

### Background Noise
**Problem:** Hissing, humming
**Solutions:**
- Record in closet
- Turn off all appliances
- Use Audacity noise reduction (12 dB)
- Record at night when quieter

### Inconsistent Volume
**Problem:** Some words loud, others quiet
**Solutions:**
- Mark microphone position with tape
- Maintain consistent distance
- Use Audacity normalize effect
- Record all words in one session

### Harsh P, B Sounds (Plosives)
**Problem:** Popping on P, B, T sounds
**Solutions:**
- Buy pop filter (€15)
- Position mic slightly off-axis
- Move back to 8-10 inches
- Apply high-pass filter in Audacity

### Upload Failures
**Problem:** Firebase upload errors
**Solutions:**
- Check internet connection
- Upload smaller batches (10 files)
- Verify filenames (no special characters)
- Check Firebase Storage quota

---

## Resources

### Software (Free)
- **Audacity:** https://www.audacityteam.org/
- **Audacity Manual:** https://manual.audacityteam.org/
- **Voice Memos:** Pre-installed on iOS
- **Voice Recorder:** Pre-installed on Android

### Hardware
- **Samson Q2U:** Amazon, ~€70
- **Blue Yeti Nano:** Amazon, ~€100
- **Pop Filters:** Amazon, ~€10-20

### Documentation
- **Quick Start:** `AUDIO_QUICK_START.md`
- **Full Guide:** `docs/AUDIO_RECORDING_GUIDE.md`
- **Implementation:** `docs/IMPLEMENTATION_GUIDE.md`

---

## Next Steps

### Today (15 minutes)
1. ✅ Read AUDIO_QUICK_START.md
2. ⏳ Download Audacity (free)
3. ⏳ Find quiet room
4. ⏳ Open Voice Memos/Recorder
5. ⏳ Record 5 test words:
   - ndewo
   - daalu
   - ututu-oma
   - ka-o-di
   - kedu

### This Week (3-4 hours)
1. ⏳ Process test recordings in Audacity
2. ⏳ Upload to Firebase Storage
3. ⏳ Update one lesson JSON file
4. ⏳ Test audio playback in app
5. ⏳ Finalize workflow

### Next 2 Weeks (13 hours)
1. ⏳ Record Lesson 1 (12 words)
2. ⏳ Record Lessons 2-5 (48 more words)
3. ⏳ Process all recordings
4. ⏳ Batch upload to Firebase
5. ⏳ Update all free tier lesson files
6. ⏳ Launch with native audio!

---

## Audio File Checklist

### Lesson 1: Greetings (12 words)
- [ ] ndewo.mp3
- [ ] ututu-oma.mp3
- [ ] ehihie-oma.mp3
- [ ] mgbede-oma.mp3
- [ ] kedu-ka-i-mere.mp3
- [ ] adi-m-mma.mp3
- [ ] daalu.mp3
- [ ] o-dighi-ihe.mp3
- [ ] aha-m-bu.mp3
- [ ] kedu-aha-gi.mp3
- [ ] ka-o-di.mp3
- [ ] ka-emesia.mp3

### Lesson 2: Numbers (10 words)
- [ ] otu.mp3
- [ ] abuo.mp3
- [ ] ato.mp3
- [ ] ano.mp3
- [ ] ise.mp3
- [ ] isii.mp3
- [ ] asaa.mp3
- [ ] asato.mp3
- [ ] itolu.mp3
- [ ] iri.mp3

*(Expand for lessons 3-5...)*

---

## Success Metrics

**Goal:** Replace all free tier audio (60 words) with native recordings

**Progress Tracking:**
```
Total Words: 60
Recorded: 0/60 (0%)
Processed: 0/60 (0%)
Uploaded: 0/60 (0%)
Integrated: 0/60 (0%)

Estimated Time: 13 hours
Time Spent: 0 hours
```

**Quality Metrics:**
- ✅ No background noise
- ✅ Consistent volume across all files
- ✅ Clear pronunciation
- ✅ Natural speaking pace
- ✅ All files < 50 KB
- ✅ Playback works on all devices

---

## Why This Matters

### AI vs. Native Audio

**AI-Generated:**
❌ Robotic tone
❌ Incorrect emphasis
❌ No cultural authenticity
❌ Generic pronunciation

**Your Native Recording:**
✅ Authentic pronunciation
✅ Natural tone and rhythm
✅ Cultural accuracy
✅ Personal connection
✅ **10x more valuable to learners!**

### Impact

> "Hearing authentic Igbo pronunciation from a native speaker is the difference between learning words and truly understanding the language."

Your recordings will:
- Help learners pronounce correctly
- Build cultural connection
- Increase trust in the platform
- Differentiate from competitors
- Enable premium pricing

---

## Summary

🎉 **You now have everything you need to record professional audio!**

**Equipment:** Start with smartphone (€0)
**Software:** Free Audacity
**Time:** 13 hours for free tier
**Quality:** Professional results
**Impact:** 10x more valuable platform

**The workflow is:**
1. Record with phone in quiet room (30-60 min)
2. Process in Audacity (30 min)
3. Upload to Firebase (15 min)
4. Update JSON files (15 min)

**Start today with 5 test words!**

---

## Questions?

Refer to:
- **Quick reference:** `AUDIO_QUICK_START.md`
- **Full guide:** `docs/AUDIO_RECORDING_GUIDE.md`
- **Implementation:** `docs/IMPLEMENTATION_GUIDE.md`

---

**Your native voice will transform Echez into an authentic, premium learning experience! 🎙️🚀**

**Ready? Open Voice Memos and record "ndewo" right now!**
