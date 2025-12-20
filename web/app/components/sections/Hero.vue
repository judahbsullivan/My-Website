<template>
  <section class="w-full">
    <div class="px-4 sm:px-6">
      <UiBentoBox
            ref="bentoBoxRef"
            container
            backdrop
            border
            shadow
            padding="lg"
            rounded="2xl"
            :className="`${homeData.sections.hero.background} opacity-0 scale-90 -rotate-3`"
          >
            <!-- Badge -->
            <div
              ref="badgeRef"
              class="inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/40 px-3 py-1 text-xs font-medium text-muted-foreground mb-4 sm:mb-5 opacity-0 scale-80 translate-y-8 -rotate-5"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shrink-0" />
              <span>{{ homeData.sections.hero.badge.text }}</span>
            </div>

            <!-- Title -->
            <div ref="titleWrapperRef" class="mb-6 overflow-hidden">
              <UiTitle 
                ref="titleRef"
                as="h1"
                size="4xl"
                weight="bold"
                align="left"
                class="uppercase leading-[0.9] tracking-tight font-bold text-left opacity-0"
              >
                {{ homeData.sections.hero.title }}
              </UiTitle>
            </div>

            <!-- Paragraph -->
            <div class="overflow-hidden mb-8">
              <p 
                ref="paragraphRef"
                class="text-base sm:text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed opacity-0"
              >
                {{ homeData.sections.hero.paragraph }}
              </p>
            </div>

            <!-- CTA Buttons -->
            <div class="flex flex-col md:flex-row w-full md:justify-between md:items-center gap-6">
              <div class='flex flex-wrap items-center gap-3 sm:gap-4'>
                <div ref="primaryBtnRef" class="opacity-0 scale-80 translate-y-8 -rotate-5">
                  <UiButton :to="homeData.sections.hero.primaryButton.to" variant="primary" size="lg" class="flex items-center gap-2 text-sm sm:text-base">
                    {{ homeData.sections.hero.primaryButton.text }}
                    <span aria-hidden="true">→</span>
                  </UiButton>
                </div>

                <div ref="secondaryBtnRef" class="opacity-0 scale-80 translate-y-8 -rotate-5">
                  <UiButton :to="homeData.sections.hero.secondaryButton.to" variant="outline" size="lg" class="border-border/60 bg-background/40 text-sm sm:text-base">
                    {{ homeData.sections.hero.secondaryButton.text }}
                  </UiButton>
                </div>
              </div>

              <div 
                ref="statusRef"
                class="flex items-center gap-3 shrink-0 opacity-0 translate-y-2.5"
              >
                <span class="w-2.5 h-2.5 rounded-full bg-success animate-pulse shrink-0" />
                <span class="text-xs sm:text-sm text-muted-foreground">
                  {{ homeData.sections.hero.status.text }}
                </span>
              </div>
            </div>

      </UiBentoBox>
    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * Hero Component - Reusable Animation Architecture
 * 
 * This component demonstrates the new animation architecture where:
 * - Animations are stateful behaviors, not lifecycle side-effects
 * - playEnter() and playExit() can be called from multiple sources
 * - Animations are idempotent and replayable
 * - No state is "consumed" after first run
 * 
 * Architecture:
 * 1. Motion Controller (useMotionController) - Orchestrates when to play
 * 2. Animation Execution (performEnterAnimation/performExitAnimation) - How to animate
 * 3. Central State (useAnimationState) - Tracks global animation state
 * 
 * This scales to other components by:
 * - Registering unique IDs with useMotionController
 * - Defining enter/exit animation functions
 * - Calling playEnter/playExit from any trigger source
 */

import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useNuxtApp } from '#app'
import { useIntroLoader } from '../../composables/useIntroLoader'
import { useMotionController } from '../../composables/useMotionController'
import homeData from '../../data/home.json'

interface HeroElements {
  bentoBox: HTMLElement | null
  badge: HTMLElement | null
  title: HTMLElement | null
  paragraph: HTMLElement | null
  primaryBtn: HTMLElement | null
  secondaryBtn: HTMLElement | null
  status: HTMLElement | null
}

interface HeroSplits {
  titleSplit: any
  paragraphSplit: any
}

const { isIntroLoaderComplete } = useIntroLoader()
const motionController = useMotionController('hero')
const nuxtApp = useNuxtApp()

// Refs
const bentoBoxRef = ref<any>(null)
const badgeRef = ref<HTMLElement | null>(null)
const titleWrapperRef = ref<HTMLElement | null>(null)
const titleRef = ref<any>(null)
const paragraphRef = ref<HTMLElement | null>(null)
const primaryBtnRef = ref<HTMLElement | null>(null)
const secondaryBtnRef = ref<HTMLElement | null>(null)
const statusRef = ref<HTMLElement | null>(null)

/**
 * Animation State Management
 * 
 * Why animations re-enter correctly:
 * - Elements are reset to initial state after each exit
 * - playEnter() checks and prepares elements before animating
 * - No dependency on hasAnimated flag - can run indefinitely
 * 
 * How this scales:
 * - Other components use the same pattern
 * - Register with unique ID via useMotionController
 * - Define performEnter/performExit specific to component
 * - Call playEnter/playExit from anywhere
 */
let storedSplits: HeroSplits | null = null
let storedElements: HeroElements = {
  bentoBox: null,
  badge: null,
  title: null,
  paragraph: null,
  primaryBtn: null,
  secondaryBtn: null,
  status: null
}

/**
 * Gets DOM elements from Vue refs
 */
function getElements(): HeroElements | null {
    const bentoBox = bentoBoxRef.value?.el || bentoBoxRef.value?.$el || bentoBoxRef.value
    const badge = badgeRef.value
    const titleWrapper = titleWrapperRef.value
    const titleComponent = titleRef.value as any
    const title = titleComponent?.el || titleComponent?.$el || (titleWrapper?.querySelector('h1, h2, h3, h4, h5, h6') as HTMLElement)
    const paragraph = paragraphRef.value
    const primaryBtn = primaryBtnRef.value
    const secondaryBtn = secondaryBtnRef.value
    const status = statusRef.value
    
    if (!bentoBox || !badge || !title || !paragraph) {
    return null
  }
  
  return {
    bentoBox,
    badge,
    title,
    paragraph,
    primaryBtn,
    secondaryBtn,
    status
  }
    }
    
// ========== ENTER ANIMATION LOGIC ==========

function createTitleSplit(gsap: any, SplitText: any, title: HTMLElement): any {
  if (!SplitText) return null
  
  try {
        // gsap.set(title, { lineHeight: '0.9' })
    const titleSplit = new SplitText(title, {
          type: 'chars, sentences',
          mask: 'chars',
          smartWrap: true,
          charsClass: 'char++',
          linesClass: 'line++',
        })
    
        if (titleSplit.chars && titleSplit.chars.length > 0) {
          titleSplit.chars.forEach((char: HTMLElement) => {
            gsap.set(char, {
              opacity: 0,
              yPercent: 120,
              rotationX: -90,
              lineHeight: '0.9'
            })
          })
        }
    
    return titleSplit
  } catch (e) {
    return null
      }
    }
    
function createParagraphSplit(gsap: any, SplitText: any, paragraph: HTMLElement): any {
  if (!SplitText || !paragraph) return null
  
    try {
    const paragraphSplit = new SplitText(paragraph, {
          type: 'lines',
          mask: 'lines',
          smartWrap: true,
          linesClass: 'line++',
        })
    
        if (paragraphSplit.lines && paragraphSplit.lines.length > 0) {
          gsap.set(paragraphSplit.lines, {
            opacity: 0,
            yPercent: 100
          })
        }
    
    return paragraphSplit
  } catch (e) {
    return null
  }
}

/**
 * Enter Animation Execution
 * 
 * Defines HOW the hero animates in.
 * This is pure animation logic - no state management.
 * Can be called multiple times safely.
 */
async function performEnterAnimation(): Promise<void> {
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  const SplitText = nuxtApp.$SplitText as any
  
  if (!gsap) {
    console.error('[Hero] GSAP not available')
    return
  }
  
  // Use stored elements (set by playEnter) or get fresh
  const elements = storedElements.bentoBox ? storedElements : getElements()
  if (!elements || !elements.bentoBox) {
    console.error('[Hero] Elements not ready for enter animation')
    throw new Error('Elements not ready')
  }
  
  const { bentoBox, badge, title, paragraph, primaryBtn, secondaryBtn, status } = elements
  
  // Update stored elements
  storedElements = elements
  
  console.log('[Hero] performEnterAnimation - elements ready:', {
    bentoBox: !!bentoBox,
    badge: !!badge,
    title: !!title,
    paragraph: !!paragraph
  })
  
  // Cleanup old splits if they exist
  if (storedSplits) {
    cleanupSplits(storedSplits.titleSplit, storedSplits.paragraphSplit)
    storedSplits = null
  }
  
  // Create fresh splits
  const titleSplit = title ? createTitleSplit(gsap, SplitText, title) : null
  const paragraphSplit = paragraph ? createParagraphSplit(gsap, SplitText, paragraph) : null
  
  // Store for exit
  if (titleSplit || paragraphSplit) {
    storedSplits = { titleSplit, paragraphSplit }
  }
  
  // Create master timeline
  const tl = gsap.timeline()
  
  // 1. Container
  gsap.set(bentoBox, { opacity: 0, scale: 0.9, rotation: -3 })
  tl.to(bentoBox, {
    opacity: 1,
    scale: 1,
    rotation: 0,
    duration: 0.7,
    ease: 'back.out(1.4)'
  })
  
  // 2. Badge
  tl.fromTo(badge,
    { opacity: 0, scale: 0.8, y: 30, rotation: -5 },
    { opacity: 1, scale: 1, y: 0, rotation: 0, duration: 0.6, ease: 'back.out(1.4)' },
    '-=0.3'
  )
  
  // 3. Title
  if (titleSplit?.chars) {
    tl.to(title, { opacity: 1, duration: 0.001 }, '-=0.3')
    tl.to(titleSplit.chars, {
      opacity: 1,
      yPercent: 0,
      rotationX: 0,
      duration: 0.5,
      stagger: { amount: 0.4, from: 'start' },
      ease: 'power3.out'
    }, '-=0.3')
  } else {
    tl.fromTo(title,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
      '-=0.2'
    )
  }
  
  // 4. Paragraph
  if (paragraphSplit?.lines) {
    tl.to(paragraph, { opacity: 1, duration: 0.001 }, '-=0.25')
    tl.to(paragraphSplit.lines, {
      opacity: 1,
      yPercent: 0,
      duration: 0.5,
      stagger: { amount: 0.3, from: 'start' },
      ease: 'power2.out'
    }, '-=0.3')
  } else if (paragraph) {
    tl.fromTo(paragraph,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
      '-=0.2'
    )
  }
  
  // 5. Buttons
  const buttonBoxes = [primaryBtn, secondaryBtn].filter(Boolean) as HTMLElement[]
  if (buttonBoxes.length > 0) {
    tl.fromTo(buttonBoxes,
      { opacity: 0, scale: 0.8, y: 30, rotation: -5 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        rotation: 0,
        duration: 0.5,
        stagger: { amount: 0.4, from: 'start', ease: 'power2.out' },
        ease: 'back.out(1.2)'
      },
      '-=0.3'
    )
  }
  
  // 6. Status
  if (status) {
    tl.fromTo(status,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
      '-=0.2'
    )
  }
  
  // Wait for animation to complete
  await tl.then()
}

// ========== EXIT ANIMATION LOGIC ==========

function createTitleSplitForExit(gsap: any, SplitText: any, title: HTMLElement | null): any {
  if (!SplitText || !title) return null
  try {
    return new SplitText(title, {
          type: 'chars',
          mask: 'chars',
          smartWrap: true,
          charsClass: 'char++',
        })
      } catch (e) {
    return null
      }
    }

function createParagraphSplitForExit(gsap: any, SplitText: any, paragraph: HTMLElement | null): any {
  if (!SplitText || !paragraph) return null
      try {
    return new SplitText(paragraph, {
          type: 'lines',
          mask: 'lines',
          smartWrap: true,
          linesClass: 'line++',
        })
      } catch (e) {
    return null
  }
}

function cleanupSplits(titleSplit: any, paragraphSplit: any) {
  if (titleSplit?.revert) {
    try { titleSplit.revert() } catch (e) {}
  }
  if (paragraphSplit?.revert) {
    try { paragraphSplit.revert() } catch (e) {}
  }
}

/**
 * Exit Animation Execution
 * 
 * Defines HOW the hero animates out.
 * Resets all elements to initial enter state after completion.
 * This ensures enter can always run immediately after exit.
 */
async function performExitAnimation(): Promise<void> {
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  const SplitText = nuxtApp.$SplitText as any
  
  if (!gsap || !storedElements.bentoBox) return
  
  const { bentoBox, badge, title, paragraph, primaryBtn, secondaryBtn, status } = storedElements
  
  // Use stored splits or create new ones
  let titleSplit = storedSplits?.titleSplit
  let paragraphSplit = storedSplits?.paragraphSplit
  
  if (!titleSplit && title) {
    titleSplit = createTitleSplitForExit(gsap, SplitText, title)
  }
  
  if (!paragraphSplit && paragraph) {
    paragraphSplit = createParagraphSplitForExit(gsap, SplitText, paragraph)
  }
  
  const tl = gsap.timeline({
    onComplete: () => {
      // Cleanup splits
      cleanupSplits(titleSplit, paragraphSplit)
      
      // Reset all elements to initial enter state
      // CRITICAL: Must reset visibility since exit uses autoAlpha (which sets visibility: hidden)
      // Using visibility: 'inherit' restores visibility so enter animation can show elements
      gsap.set(bentoBox, { opacity: 0, scale: 0.9, rotation: -3, y: 0, visibility: 'inherit' })
      if (badge) gsap.set(badge, { opacity: 0, scale: 0.8, y: 30, rotation: -5, visibility: 'inherit' })
      if (title) gsap.set(title, { opacity: 0, y: 20, visibility: 'inherit' })
      if (paragraph) gsap.set(paragraph, { opacity: 0, y: 10, visibility: 'inherit' })
      const buttonBoxes = [primaryBtn, secondaryBtn].filter(Boolean) as HTMLElement[]
      if (buttonBoxes.length > 0) gsap.set(buttonBoxes, { opacity: 0, scale: 0.8, y: 30, rotation: -5, visibility: 'inherit' })
      if (status) gsap.set(status, { opacity: 0, y: 10, visibility: 'inherit' })
      
      console.log('[Hero] Elements reset to initial enter state')
    }
  })

  const contentDuration = 0.5
  const containerDelay = contentDuration * 0.85
  
  // Animate text out
  if (titleSplit?.chars?.length > 0) {
    tl.to(titleSplit.chars, {
      yPercent: -120,
      rotationX: 90,
      autoAlpha: 0,
      duration: contentDuration,
      stagger: { amount: 0.3, from: 'end' },
      ease: 'power2.in'
    }, 0)
  }
  if (title) {
    tl.to(title, { autoAlpha: 0, duration: contentDuration, ease: 'power2.in' }, 0)
  }

  if (paragraphSplit?.lines?.length > 0) {
    tl.to(paragraphSplit.lines, {
      yPercent: -100,
      autoAlpha: 0,
      duration: contentDuration,
      stagger: { amount: 0.2, from: 'end' },
      ease: 'power2.in'
    }, 0)
  }
  if (paragraph) {
    tl.to(paragraph, { autoAlpha: 0, duration: contentDuration, ease: 'power2.in' }, 0)
  }

  // Animate buttons and badge
  const buttonBoxes = [primaryBtn, secondaryBtn].filter(Boolean) as HTMLElement[]
  if (buttonBoxes.length > 0) {
    tl.to(buttonBoxes, {
      scale: 0,
      autoAlpha: 0,
      duration: contentDuration,
      stagger: 0.08,
      ease: 'back.in(1.7)'
    }, 0)
  }

  if (badge) {
    tl.to(badge, {
      scale: 0,
      autoAlpha: 0,
      duration: contentDuration - 0.1,
      ease: 'back.in(1.7)'
    }, 0)
  }

  if (status) {
    tl.to(status, {
      y: -15,
      autoAlpha: 0,
      duration: contentDuration - 0.15,
      ease: 'power2.in'
    }, 0)
  }

  // Container exits last
  tl.to(bentoBox, {
    autoAlpha: 0,
    scale: 0.85,
    y: -40,
    rotation: 5,
    duration: 0.5,
    ease: 'power2.in'
  }, containerDelay)
  
  // Wait for animation to complete
  await tl.then()
}

// ========== PUBLIC ANIMATION INTERFACE ==========

/**
 * playEnter - Public method to trigger enter animation
 * 
 * Idempotent: Can be called multiple times safely
 * Replayable: Works even after exit has been called
 * Multi-source: Works from menu, page transition, or manual trigger
 */
async function playEnter(): Promise<void> {
  console.log('[Hero] playEnter called')
  
  // Try stored elements first, then get fresh ones
  let elements = storedElements.bentoBox ? storedElements : getElements()
  
  // Wait for elements if not ready
  let retries = 0
  while (!elements && retries < 10) {
    await new Promise(resolve => setTimeout(resolve, 50))
    elements = getElements()
    retries++
  }
  
  if (!elements) {
    console.error('[Hero] playEnter failed - elements not found after retries')
    return
  }
  
  // Update stored elements
  storedElements = elements
  
  console.log('[Hero] Starting enter animation...')
  await performEnterAnimation()
  console.log('[Hero] Enter animation complete')
}

/**
 * playExit - Public method to trigger exit animation
 * 
 * Idempotent: Can be called multiple times safely
 * Reversible: Always resets to initial state for re-entry
 * Multi-source: Works from menu, page transition, or manual trigger
 */
async function playExit(): Promise<void> {
  console.log('[Hero] playExit called')
  
  if (!storedElements.bentoBox) {
    console.warn('[Hero] playExit called but no elements stored')
    return
  }
  
  await performExitAnimation()
}

// ========== LIFECYCLE ==========

// Global flag to track if intro animation has ever run
// This persists across component mounts/unmounts
let hasRunInitialAnimation = false

onMounted(() => {
  console.log('[Hero] Component mounted, registering motion controller')
  
  // Register animation definitions with motion controller
  // This allows the controller to trigger our animations from any source
  motionController.register({
    enter: playEnter,
    exit: playExit
  })
  
  // Store elements once DOM is ready
  nextTick(() => {
    const elements = getElements()
    if (elements) {
      storedElements = elements
    }
  })
  
  // Initial enter animation after intro loader
  // Only runs ONCE on first page load, not on navigation
  // The pageTransitions plugin handles navigation animations
  if (!hasRunInitialAnimation) {
    watch(isIntroLoaderComplete, (complete) => {
      if (complete && !hasRunInitialAnimation) {
        console.log('[Hero] Initial page load - triggering intro animation')
        hasRunInitialAnimation = true
        setTimeout(() => {
          motionController.playEnter('initial')
        }, 150)
      }
    }, { immediate: true })
  }
})

onUnmounted(() => {
  console.log('[Hero] Component unmounting, unregistering motion controller')
  
  // Unregister from motion controller
  motionController.unregister()
  
  // Cleanup splits
  if (storedSplits) {
    cleanupSplits(storedSplits.titleSplit, storedSplits.paragraphSplit)
  }
  
  // Reset stored state
  storedSplits = null
  storedElements = {
    bentoBox: null,
    badge: null,
    title: null,
    paragraph: null,
    primaryBtn: null,
    secondaryBtn: null,
    status: null
  }
})
</script>

<style scoped>
/* SplitText mask styles - prevent line-height changes */
:deep(.char) {
  display: inline-block;
  overflow: hidden;
  vertical-align: baseline;
  transform-style: preserve-3d;
  line-height: 0.9;
  white-space: pre-wrap;
}

:deep(.line) {
  overflow: hidden;
}

/* Ensure title maintains line-height and prevents reflow */
:deep(h1) {
  line-height: 0.9 !important;
  display: block;
  min-height: 1.8em; /* Prevent height changes */
}

/* Title wrapper should maintain height */
[ref="titleWrapperRef"] {
  min-height: fit-content;
}
</style>
