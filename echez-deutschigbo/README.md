# DeutschIgbo - German to Igbo Language Learning Platform

> Learn Igbo through German - The first language learning app for German speakers learning Igbo.

[![Status](https://img.shields.io/badge/Status-In%20Development-yellow)]() 
[![Phase](https://img.shields.io/badge/Phase-1%20Complete-green)]() 
[![Tech](https://img.shields.io/badge/Tech-Angular%2019%20%2B%20Firebase-blue)]()

---

## 🎯 Project Overview

**DeutschIgbo** is a web-based language learning platform designed specifically for German speakers who want to learn Igbo. With zero direct competitors in this niche, we're building the first comprehensive German-Igbo learning experience.

### Target Market
- **Primary:** German speakers with Nigerian heritage
- **Secondary:** German speakers interested in Igbo culture
- **Market size:** 24,000-61,000 potential users
- **Revenue potential:** €12K-€24K/year at 2,000 users

---

## ✨ Features (Phase 1 Complete)

### ✅ Implemented
- ✅ Landing page with hero section
- ✅ User authentication (Email + Google)
- ✅ User dashboard
- ✅ Responsive header navigation
- ✅ German language UI
- ✅ Firebase backend integration

### 🔄 Coming Next (Phase 2)
- ⏳ 30+ structured lessons
- ⏳ 500+ vocabulary flashcards
- ⏳ Native audio pronunciation
- ⏳ Interactive exercises
- ⏳ Progress tracking
- ⏳ Spaced repetition system

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 9+
- Firebase account

### Installation

```bash
# Clone repository
git clone <repo-url>
cd echez-deutschigbo

# Install dependencies
cd frontend
npm install

# Configure Firebase
# Add your Firebase config to:
# frontend/src/environments/environment.ts

# Start development server
npm start
```

Open **http://localhost:4200/**

---

## 📚 Tech Stack

### Frontend
- **Framework:** Angular 19 (Standalone Components)
- **Language:** TypeScript 5.7
- **Styling:** Custom CSS with CSS Variables
- **State Management:** Angular Signals
- **Forms:** Reactive Forms

### Backend
- **Auth:** Firebase Authentication
- **Database:** Cloud Firestore
- **Hosting:** Firebase Hosting
- **Storage:** Firebase Storage (for audio files)

### Development
- **Build Tool:** Angular CLI
- **Version Control:** Git
- **Code Style:** ESLint + Prettier

---

## 📁 Project Structure

```
echez-deutschigbo/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/            # Core services (auth, firebase)
│   │   │   ├── features/        # Feature modules
│   │   │   │   ├── auth/        # Authentication
│   │   │   │   ├── home/        # Landing page
│   │   │   │   └── dashboard/   # User dashboard
│   │   │   └── shared/          # Shared components
│   │   ├── assets/          # Images, audio files
│   │   └── environments/    # Config files
│   └── firebase.json    # Firebase config
└── README.md
```

---

## 🎨 Design System

### Brand Colors
- **Primary (Nigerian Green):** `#008751`
- **Secondary (German Red):** `#DD0000`
- **Accent (German Gold):** `#FFCE00`

### Typography
- **Headings:** Poppins (600 weight)
- **Body:** Inter (400/500 weight)

### Breakpoints
- **Mobile:** 0-768px
- **Tablet:** 769-1024px
- **Desktop:** 1025px+

---

## 🛣️ Roadmap

### Phase 1: Foundation ✅ COMPLETE
- [x] Project setup
- [x] Authentication system
- [x] Landing page
- [x] Dashboard
- [x] Navigation

### Phase 2: Core Features (Week 2-3) 🔄 IN PROGRESS
- [ ] Lesson system
- [ ] Vocabulary flashcards
- [ ] Audio playback
- [ ] Exercise system
- [ ] Progress tracking

### Phase 3: Content (Week 4-5)
- [ ] 10 beginner lessons
- [ ] 500+ vocabulary words
- [ ] Native audio recordings
- [ ] Cultural context content

### Phase 4: Polish & Launch (Week 6)
- [ ] User testing
- [ ] Bug fixes
- [ ] Performance optimization
- [ ] SEO optimization
- [ ] Deploy to production

---

## 📊 Progress

**Current Phase:** 1 / 4  
**Completion:** 25%  
**Lines of Code:** ~2,500+  
**Components:** 4 major features  
**Time Invested:** ~5 hours  

---

## 📝 License

Private project - All rights reserved

---

## 👥 Contact

**Developer:** echez  
**Project Start:** September 2026  
**Target Launch:** October 2026  

---

## 🚀 Commands

```bash
# Development
npm start                # Start dev server
npm run build            # Build for production
npm test                 # Run unit tests
npm run lint             # Lint code

# Firebase
firebase deploy          # Deploy to production
firebase emulators:start # Run local emulators
```

---

**Built with ❤️ for language learners and cultural preservation!**

🇩🇪 Deutsch ↔️ Igbo 🇳🇬
