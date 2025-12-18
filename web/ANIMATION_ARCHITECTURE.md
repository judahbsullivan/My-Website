# Reusable Animation Architecture

## 🎯 Overview

This document explains the new animation architecture that allows animations to be:
- **Replayable**: Can run multiple times without state issues
- **Reversible**: Always reset properly for re-entry
- **Multi-source**: Triggered from menu, page transitions, or manual calls
- **Idempotent**: Safe to call multiple times
- **Decoupled**: Separate orchestration from execution

## 🏗️ Architecture Layers

### 1. Central State (`useAnimationState`)

**Purpose**: Global state tracking for animations across the app

**Location**: `web/app/composables/useAnimationState.ts`

**Responsibilities**:
- Track current animation phase (idle/entering/exiting)
- Track animation source (menu/page/manual/initial)
- Track menu open/close state
- Provide state to all components

**Key API**:
```typescript
const { 
  phase,        // Current animation phase
  source,       // Where animation was triggered from
  isMenuOpen,   // Menu state
  isAnimating,  // Whether any animation is running
  startEnter,   // Mark entering
  startExit,    // Mark exiting
  complete,     // Mark complete
  setMenuOpen,  // Update menu state
  toggleMenu    // Toggle menu
} = useAnimationState()
```

**Why it exists**: Animations need global coordination. This prevents conflicts and provides visibility into what's happening.

---

### 2. Motion Controller (`useMotionController`)

**Purpose**: Orchestration layer - decides WHEN to play animations

**Location**: `web/app/composables/useMotionController.ts`

**Responsibilities**:
- Register component animation definitions
- Provide playEnter/playExit methods
- Coordinate multiple components
- Prevent duplicate plays
- Track what's currently animating

**Key API**:
```typescript
// In a component
const motionController = useMotionController('hero')

// Register your animations
motionController.register({
  enter: async () => { /* animation logic */ },
  exit: async () => { /* animation logic */ }
})

// Play from anywhere
await motionController.playEnter('menu')
await motionController.playExit('page')

// Cleanup
motionController.unregister()
```

**Global helpers**:
```typescript
import { playAllEnter, playAllExit } from '~/composables/useMotionController'

// Play all registered components
await playAllEnter('page')
await playAllExit('menu')
```

**Why it exists**: Components shouldn't know about each other. The controller orchestrates multiple components from a single trigger.

---

### 3. Component Animation Execution

**Purpose**: Defines HOW a specific component animates

**Example**: `web/app/components/sections/Hero.vue`

**Responsibilities**:
- Define enter animation logic
- Define exit animation logic
- Reset state after exit
- Store and cleanup resources (splits, elements)

**Pattern**:
```typescript
// 1. Create motion controller instance
const motionController = useMotionController('unique-id')

// 2. Define animation execution functions
async function performEnterAnimation(): Promise<void> {
  // Pure animation logic
  // Uses GSAP, stores splits, etc.
}

async function performExitAnimation(): Promise<void> {
  // Pure animation logic
  // Cleans up and resets to initial state
}

// 3. Create public interface methods
async function playEnter(): Promise<void> {
  // Prepare elements
  // Call performEnterAnimation
}

async function playExit(): Promise<void> {
  // Call performExitAnimation
  // Reset to enter state
}

// 4. Register on mount
onMounted(() => {
  motionController.register({
    enter: playEnter,
    exit: playExit
  })
})

// 5. Unregister on unmount
onUnmounted(() => {
  motionController.unregister()
})
```

**Why it exists**: Each component knows its own animation logic. This layer is component-specific and reusable.

---

## 🔄 Animation Flow

### Initial Page Load
```
1. Hero.vue mounts
2. Registers with motionController('hero')
3. Watches isIntroLoaderComplete
4. When complete: motionController.playEnter('initial')
5. performEnterAnimation() executes
6. Elements animate in
```

### Menu Toggle (Open)
```
1. User clicks MenuButton
2. MenuButton calls playAllExit('menu')
3. Motion controller finds 'hero' registered
4. Calls hero.playExit()
5. performExitAnimation() executes
6. Elements animate out and reset to initial state
7. Menu state updates to open
```

### Menu Toggle (Close)
```
1. User clicks MenuButton again
2. MenuButton calls playAllEnter('menu')
3. Motion controller finds 'hero' registered
4. Calls hero.playEnter()
5. performEnterAnimation() executes
6. Elements animate in (from reset state)
7. Menu state updates to closed
```

### Page Navigation
```
1. User navigates to new route
2. Page transition onLeave triggers
3. Calls playAllExit('page')
4. All registered components exit
5. Route changes
6. Page transition onEnter triggers
7. Calls playAllEnter('page')
8. All registered components enter
```

---

## ✅ Key Design Principles

### 1. Animations are Stateful Behaviors

❌ **Old way**: Animations as lifecycle side-effects
```typescript
onMounted(() => {
  if (!hasAnimated) {
    animateIn()
    hasAnimated = true  // Can never animate again!
  }
})
```

✅ **New way**: Animations as callable behaviors
```typescript
async function playEnter() {
  // Can be called any time
  // Always works
  // Prepares state
  await performEnterAnimation()
}
```

### 2. Reset After Exit

**Critical**: Exit animations MUST reset elements to initial enter state

```typescript
async function performExitAnimation(): Promise<void> {
  const tl = gsap.timeline({
    onComplete: () => {
      // Reset to initial state
      gsap.set(element, { opacity: 0, scale: 0.9, y: 0 })
    }
  })
  
  // Animate out
  tl.to(element, { opacity: 0, scale: 0.5, y: -100 })
}
```

**Why**: Enter animations expect elements in their initial state. Without reset, re-entry animations break.

### 3. Separation of Concerns

| Layer | Knows About | Doesn't Know About |
|-------|-------------|-------------------|
| State | Phase, source, menu state | Animation details, GSAP |
| Controller | What components exist, when to play | How components animate |
| Component | Its own animation logic | Other components, orchestration |

### 4. Idempotency

All public methods are safe to call multiple times:

```typescript
// Safe to call multiple times
await motionController.playEnter('menu')
await motionController.playEnter('menu')  // Won't double-play

// Controller tracks isPlaying internally
if (controller.isPlaying) return
```

---

## 🧪 Testing the System

### Test 1: Menu Open/Close
1. Click menu button
2. Hero should exit
3. Click menu button again
4. Hero should re-enter smoothly
5. No flicker, no stuck state

### Test 2: Multiple Clicks
1. Click menu button rapidly
2. Only one animation should play at a time
3. Button should disable during animation

### Test 3: Page Navigation
1. Navigate to another page
2. Hero should exit
3. Navigate back
4. Hero should enter
5. Menu button should still work after navigation

### Test 4: Mixed Triggers
1. Click menu to exit
2. Navigate away (during exit)
3. Navigate back
4. Everything should enter correctly

---

## 🚀 Adding New Components

To add animation support to a new component:

### Step 1: Import Motion Controller
```typescript
import { useMotionController } from '~/composables/useMotionController'
const motionController = useMotionController('my-component')
```

### Step 2: Define Animation Functions
```typescript
async function performEnterAnimation(): Promise<void> {
  // Your enter animation with GSAP
}

async function performExitAnimation(): Promise<void> {
  // Your exit animation with GSAP
  // MUST reset to initial state in onComplete
}
```

### Step 3: Create Public Interface
```typescript
async function playEnter(): Promise<void> {
  // Prepare elements
  await performEnterAnimation()
}

async function playExit(): Promise<void> {
  await performExitAnimation()
}
```

### Step 4: Register on Mount
```typescript
onMounted(() => {
  motionController.register({
    enter: playEnter,
    exit: playExit
  })
})

onUnmounted(() => {
  motionController.unregister()
})
```

### Step 5: Use in Page Transitions (Optional)
Already works! `playAllEnter/playAllExit` will include your component automatically.

---

## 🔍 Debugging

### Enable Logs
The system has extensive console logging:
- `[AnimationState]` - State changes
- `[MotionController]` - Orchestration events
- `[Hero]` - Component-specific events
- `[MenuButton]` - Menu interactions
- `[PageTransition]` - Page navigation

### Common Issues

**Issue**: Animations flicker on re-entry
**Cause**: Exit animation not resetting to initial state
**Fix**: Add `gsap.set()` calls in exit `onComplete`

**Issue**: Animation plays twice
**Cause**: Multiple triggers (lifecycle + controller)
**Fix**: Use motion controller exclusively, avoid `onMounted` animations

**Issue**: Elements "jump" before animating
**Cause**: Initial CSS state doesn't match GSAP starting state
**Fix**: Ensure CSS classes match GSAP initial values

**Issue**: Animation doesn't work after first play
**Cause**: State consumed or not reset
**Fix**: Remove `hasAnimated` flags, use idempotent methods

---

## 📊 Migration Path

Current state: **Hero component only**

To migrate other components:
1. Test Hero thoroughly first
2. Pick next component (e.g., MarqueeBanner)
3. Follow "Adding New Components" guide
4. Test each component individually
5. Test all components together
6. Remove old `useEnter/useExit/usePageExitAnimations` when all migrated

---

## 🎨 View Transitions API

The architecture preserves the View Transitions API:
- Page transitions still use `view-transition-name`
- CSS-based transitions work alongside GSAP
- No conflicts with the native API
- Can combine both for complex effects

---

## 📚 File Reference

| File | Purpose |
|------|---------|
| `composables/useAnimationState.ts` | Central state management |
| `composables/useMotionController.ts` | Animation orchestration |
| `components/sections/Hero.vue` | Example implementation |
| `components/ui/MenuButton.vue` | Menu toggle trigger |
| `pages/index.vue` | Page transition integration |

---

## 💡 Philosophy

> "Animations are stateful behaviors, not lifecycle side-effects."

This means:
- Animations can be triggered at any time
- Animations can be replayed infinitely
- Animations are not consumed on first run
- Animations are not tied to component mount/unmount
- Animations are orchestrated, not auto-run

The architecture ensures animations are **first-class features** of your components, not accidental side-effects.

---

## ✨ Benefits

✅ **No duplicate animation logic** - Define once, trigger from anywhere
✅ **No stuck states** - Idempotent and resettable
✅ **No flicker** - Proper state management
✅ **No consumed state** - Replayable forever
✅ **Clear separation** - State, orchestration, execution
✅ **Easy debugging** - Extensive logging
✅ **Easy testing** - Multiple trigger sources work identically
✅ **Easy scaling** - Add new components with same pattern

---

## 🎓 Next Steps

1. ✅ Test the Hero component with menu toggle
2. ✅ Test page navigation
3. ✅ Verify no regressions
4. 📋 Migrate next component (if desired)
5. 📋 Add more trigger sources (keyboard shortcuts, etc.)
6. 📋 Add animation queuing/sequencing
7. 📋 Add animation cancellation
8. 📋 Add animation direction (forward/reverse)

