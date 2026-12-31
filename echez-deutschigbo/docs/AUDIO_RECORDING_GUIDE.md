# 🎙️ Audio Recording Guide - Replace AI with Your Voice

## Quick Start (5 Minutes)

**Replace AI audio in 3 steps:**

1. **📱 Record**: Smartphone in quiet room, 6-8 inches from mouth
2. **🎚️ Process**: Audacity → Remove noise → Normalize → Export MP3 (192kbps)
3. **☁️ Upload**: Firebase Console → Storage → Upload → Copy URLs → Update JSON

**Start now!** Record 5 test words: "ndewo", "daalu", "ututu-oma", "ka-o-di", "kedu"

---

## Equipment

### Budget (€0) - START HERE ✅
- **Your smartphone** (good enough!)
- Voice Memos (iOS) / Voice Recorder (Android)
- Quiet room (closet = natural vocal booth)

### Recommended (€70-100) 🎤  
- **Samson Q2U** (~€70) or **Blue Yeti Nano** (~€100)
- Pop filter (~€15)
- Free Audacity software

---

## Recording Setup

**Environment:**
- Closet with clothes (dampens sound)
- Close doors/windows
- OFF: fans, AC, fridge
- Best time: Early morning or late night

**Microphone:**
- Distance: 6-8 inches from mouth
- Angle: Slightly off-axis (not direct)
- Height: At mouth level

---

## Recording Process

### Audacity Setup

Download: https://www.audacityteam.org/

**Settings:**
- Sample Rate: 44100 Hz
- Channels: Mono
- Level: Peak at -6 to -12 dB

### Recording Pattern

```
[1 sec silence]
"Ndewo" (natural)
[1 sec pause]
"Ndewo" (backup)
[2 sec pause]
[next word...]
```

### Session Structure (60 min)
```
00-05: Setup & test
05-30: Record 20-25 words
30-35: Break
35-55: Record 20-25 more
55-60: Review

Goal: 40-50 words per session
```

**Tips:**
✅ Drink water
✅ Natural pace
✅ Consistent distance
✅ Breaks every 30 min
❌ No coffee/dairy (mouth clicks)

---

## Audio Processing

### In Audacity

**1. Import:** File → Open → your recording

**2. Remove Noise:**
1. Select 1-2 sec silence
2. Effect → Noise Reduction → Get Noise Profile
3. Select all (Ctrl+A)
4. Effect → Noise Reduction → Apply (12 dB)

**3. Normalize:**
1. Select all (Ctrl+A)
2. Effect → Normalize → -1.0 dB

**4. Export Individual Files:**

**Method A: Manual (small batches)**
- Select one word → File → Export Selected → MP3, 192kbps

**Method B: Labels (RECOMMENDED)**
1. Play recording
2. Click at each word start → Press Ctrl+B
3. Type filename: "ndewo"
4. Repeat for all
5. File → Export → Export Multiple
6. MP3, 192kbps, split by labels
7. All files created at once!

---

## File Organization

### Naming
✅ ndewo.mp3
✅ ututu-oma.mp3
✅ kedu-ka-i-mere.mp3
❌ Ndewo.mp3 (no capitals)
❌ ndẹwo.mp3 (no diacritics)

**Pattern:** `lowercase-with-hyphens.mp3`

### Folder Structure
```
frontend/src/assets/audio/
├── free/
│   ├── vocabulary/
│   │   ├── ndewo.mp3
│   │   ├── daalu.mp3
│   │   └── ...
│   └── lessons/
│       └── lesson-01/
└── premium/
    └── vocabulary/
```

---

## Firebase Upload

### Method 1: Console (Easy)

1. Go to https://console.firebase.google.com
2. Your Project → Storage
3. Create folder: `audio/free/vocabulary`
4. Upload file → Select MP3s
5. Click file → Copy Download URL
6. Paste in lesson JSON

**URL format:**
```
https://firebasestorage.googleapis.com/v0/b/PROJECT.appspot.com/o/audio%2Ffree%2Fvocabulary%2Fndewo.mp3?alt=media&token=TOKEN
```

### Method 2: Batch Script (Fast)

**Setup:**
```bash
cd echez-deutschigbo
npm install firebase-admin
# Get service account key from Firebase Console
# Save as scripts/serviceAccountKey.json
```

**Create scripts/upload-audio.js:**
```javascript
const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: 'YOUR-PROJECT.appspot.com'
});

const bucket = admin.storage().bucket();

async function uploadFile(local, remote) {
  await bucket.upload(local, {
    destination: remote,
    metadata: {
      contentType: 'audio/mpeg',
      cacheControl: 'public, max-age=31536000'
    }
  });
  console.log(`✅ ${remote}`);
}

async function main() {
  const files = fs.readdirSync('./frontend/src/assets/audio/free/vocabulary');
  for (const file of files) {
    if (file.endsWith('.mp3')) {
      await uploadFile(
        `./frontend/src/assets/audio/free/vocabulary/${file}`,
        `audio/free/vocabulary/${file}`
      );
    }
  }
  console.log('✨ Done!');
}

main();
```

**Run:**
```bash
node scripts/upload-audio.js
```

---

## Update Lesson Files

**Before:**
```json
{
  "audioUrl": "/audio/ndewo.mp3"
}
```

**After:**
```json
{
  "audioUrl": "https://firebasestorage.googleapis.com/.../ndewo.mp3?alt=media&token=xyz"
}
```

---

## Workflow Summary

### Week 1: Setup
- Buy/test mic
- Learn Audacity
- Record 10 test words
- Upload & test

### Week 2-3: Free Tier (Priority!)
- Lesson 1: 12 words (2 hrs)
- Lesson 2: 12 words (2 hrs)
- Lesson 3: 12 words (2 hrs)
- Lesson 4: 12 words (2 hrs)
- Lesson 5: 12 words (2 hrs)
- Process: 3 hrs
**Total: 60 words, 13 hours**

### Week 4+: Premium
- Intermediate lessons
- Advanced vocabulary

---

## Quality Checklist

**Before:**
- [ ] Quiet room
- [ ] Mic 6-8 inches away
- [ ] Voice warmed up
- [ ] Test recording good

**During:**
- [ ] Clear pronunciation
- [ ] Natural pace
- [ ] Consistent volume
- [ ] Breaks every 30 min

**After:**
- [ ] No noise
- [ ] Consistent volume
- [ ] Proper naming
- [ ] Uploaded to Firebase
- [ ] JSON updated
- [ ] Tested in app

---

## Troubleshooting

**Background noise:**
- Record in closet
- Turn off appliances
- Use noise reduction (12 dB)

**Inconsistent volume:**
- Mark mic position
- Use compressor
- Normalize to -1 dB

**Plosives (harsh P, B):**
- Use pop filter
- Position off-axis
- Move back 8-10 inches

**Upload fails:**
- Check internet
- Smaller batches
- No special chars in filename

---

## Audio Specs

```yaml
Recording: 44100 Hz, Mono, -6 to -12 dB
Export: MP3, 192 kbps, Mono
Size: 20-50 KB per word
Naming: lowercase-with-hyphens.mp3
```

---

## Resources

- **Audacity:** https://www.audacityteam.org/
- **Manual:** https://manual.audacityteam.org/
- **Samson Q2U:** Amazon, ~€70
- **Blue Yeti Nano:** Amazon, ~€100

---

## Next Steps

**Today:**
1. ✅ Read this guide
2. ⏳ Download Audacity
3. ⏳ Record 5 test words
4. ⏳ Process & upload
5. ⏳ Test in app

**This Week:**
- Record Lesson 1 (12 words)
- Process and upload
- Update JSON
- Verify playback

**Start now! Your native voice will make Echez 10x more valuable! 🎙️🚀**
