# 🎙️ Audio Recording - Quick Reference

## Replace AI Audio in 3 Steps

### 1. Record (📱 Use Your Smartphone!)

```
• Find quietest room (closet works great!)
• Hold phone 6-8 inches from mouth
• Record: "Ndewo" [pause] "Ndewo" [pause] next word...
• Save recording
```

### 2. Process (🎚️ Free Audacity Software)

```
1. Download Audacity: audacityteam.org
2. Import your recording
3. Select silence → Effect → Noise Reduction → Get Profile
4. Select all (Ctrl+A) → Effect → Noise Reduction → Apply
5. Select all → Effect → Normalize → -1.0 dB
6. Label each word (Ctrl+B) → File → Export Multiple
7. Choose MP3, 192kbps
```

### 3. Upload (☁️ Firebase Storage)

```
1. console.firebase.google.com → Your Project → Storage
2. Create folder: audio/free/vocabulary
3. Upload your MP3 files
4. Click file → Copy Download URL
5. Paste URL in lesson JSON file:

   Before:
   "audioUrl": "/audio/ndewo.mp3"
   
   After:
   "audioUrl": "https://firebasestorage.googleapis.com/.../ndewo.mp3?alt=media&token=xyz"
```

---

## File Naming Rules

✅ ndewo.mp3
✅ ututu-oma.mp3  
✅ kedu-ka-i-mere.mp3

❌ Ndewo.mp3 (no capitals)
❌ ndẹwo.mp3 (no special chars)
❌ ndewo hello.mp3 (no spaces)

**Pattern:** `lowercase-with-hyphens.mp3`

---

## Recording Tips

💧 **Drink water** (not coffee/dairy)
🗣️ **Warm up voice** (humming, lip trills)
📏 **Mark mic position** (stay consistent)
⏸️ **Break every 30 min**
✅ **Record backup takes**
🔄 **Check quality immediately**

---

## Equipment

**Budget (€0):** Your smartphone - good enough!
**Recommended (€70-100):** Samson Q2U or Blue Yeti Nano

---

## Timeline

**Week 1:** Setup + 10 test words
**Week 2-3:** Lessons 1-5 (60 words) - **Priority!**
**Week 4+:** Premium content

**Time per lesson:** 2-3 hours (recording + processing)

---

## Troubleshooting

🔊 **Background noise?** Record in closet, use noise reduction
📢 **Inconsistent volume?** Mark mic position, normalize all
💥 **Harsh P/B sounds?** Pop filter or position mic off-axis
☁️ **Upload fails?** Smaller batches, check filenames

---

## Start Now!

1. Open Voice Memos/Recorder on phone
2. Find quiet room
3. Record these 5 words:
   - ndewo
   - daalu
   - ututu-oma
   - ka-o-di
   - kedu

**Full guide:** `docs/AUDIO_RECORDING_GUIDE.md`

---

**Your native pronunciation will make Echez truly authentic! 🎙️🚀**
