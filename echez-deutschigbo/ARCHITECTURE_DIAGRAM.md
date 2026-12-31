# Architecture Diagram - Infrastructure Services

## Service Dependency Graph

```
┌─────────────────────────────────────────────────────────┐
│                     APP COMPONENT                        │
│  (Root component with global Toast display)             │
└─────────────────┬───────────────────────────────────────┘
                  │
         ┌────────────────┐
         │ ToastComponent │
         └────────┬───────┘
                  │
         ┌────────────────┐
         │  ToastService  │
         └────────────────┘

┌─────────────────────────────────────────────────────────┐
│                  FEATURE COMPONENTS                      │
│  (Dashboard, Learning Path, Lesson Detail, etc.)        │
└─────────────────┬───────────────────────────────────────┘
                  │
         ┌────────────────────┐
         │  Business Services │
         │  - ProgressService │
         │  - UserStatsService│
         │  - LessonService   │
         └─────────┬──────────┘
                   │
    ┌──────────────────────────────────────┐
    │    INFRASTRUCTURE SERVICES            │
    │                                       │
    │  ┌──────────────────────────────┐   │
    │  │   ErrorHandlerService        │   │
    │  │  - retryOperation()          │   │
    │  │  - handleError()             │   │
    │  │  - isRecoverable()           │   │
    │  └──────────────────────────────┘   │
    │                                       │
    │  ┌──────────────────────────────┐   │
    │  │   LoadingService             │   │
    │  │  - setLoading()              │   │
    │  │  - withLoading()             │   │
    │  │  - getLoadingSignal()        │   │
    │  └──────────────────────────────┘   │
    │                                       │
    │  ┌──────────────────────────────┐   │
    │  │   ToastService               │   │
    │  │  - success()                 │   │
    │  │  - error()                   │   │
    │  │  - warning()                 │   │
    │  │  - info()                    │   │
    │  └──────────────────────────────┘   │
    └───────────────────────────────────────┘
                   │
         ┌────────────────────┐
         │   Angular Fire     │
         │   (Firestore)      │
         └────────────────────┘
                   │
         ┌────────────────────┐
         │   Firebase         │
         │   (Backend)        │
         └────────────────────┘
```

## Current Status

✅ Infrastructure Services Complete
✅ Service Integration Complete
✅ Unit Tests Created (22 tests)
✅ Build Passing
⏳ Component Fixes Pending
⏳ Additional Tests Pending

