<template>
  <section class="w-full">
    <div class="px-4 sm:px-6">
      <UiBentoBox
        ref="bannerBoxRef"
        container
        backdrop
        border
        shadow
        padding="none"
        rounded="2xl"
        :className="`${homeData.sections.marquee?.background || 'bg-primary/5'} opacity-0 scale-95 translate-y-6 overflow-hidden`"
      >
        <div class="relative py-6 overflow-hidden space-y-4">
          <!-- Gradient overlays for smooth fade -->
          <div class="absolute left-0 top-0 bottom-0 w-24 bg-linear-to-r from-background/90 to-transparent z-10 pointer-events-none" />
          <div class="absolute right-0 top-0 bottom-0 w-24 bg-linear-to-l from-background/90 to-transparent z-10 pointer-events-none" />
          
          <!-- Row 1: Going Left -->
          <div ref="marqueeRow1Ref" class="flex opacity-0">
            <div ref="row1Track1Ref" class="flex shrink-0 items-center gap-8 px-4">
              <template v-for="(item, index) in row1Items" :key="`row1-1-${index}`">
                <div class="flex items-center gap-3 text-foreground/80">
                  <Icon v-if="item.icon" :name="item.icon" class="w-5 h-5 text-primary" />
                  <span class="text-sm font-medium whitespace-nowrap">{{ item.text }}</span>
                </div>
                <span class="text-primary/40">•</span>
              </template>
            </div>
            <div ref="row1Track2Ref" class="flex shrink-0 items-center gap-8 px-4">
              <template v-for="(item, index) in row1Items" :key="`row1-2-${index}`">
                <div class="flex items-center gap-3 text-foreground/80">
                  <Icon v-if="item.icon" :name="item.icon" class="w-5 h-5 text-primary" />
                  <span class="text-sm font-medium whitespace-nowrap">{{ item.text }}</span>
                </div>
                <span class="text-primary/40">•</span>
              </template>
            </div>
          </div>
          
          <!-- Row 2: Going Right (Opposite) -->
          <div ref="marqueeRow2Ref" class="flex opacity-0">
            <div ref="row2Track1Ref" class="flex shrink-0 items-center gap-8 px-4">
              <template v-for="(item, index) in row2Items" :key="`row2-1-${index}`">
                <div class="flex items-center gap-3 text-foreground/70">
                  <Icon v-if="item.icon" :name="item.icon" class="w-5 h-5 text-secondary-foreground" />
                  <span class="text-sm font-medium whitespace-nowrap">{{ item.text }}</span>
                </div>
                <span class="text-secondary-foreground/40">◆</span>
              </template>
            </div>
            <div ref="row2Track2Ref" class="flex shrink-0 items-center gap-8 px-4">
              <template v-for="(item, index) in row2Items" :key="`row2-2-${index}`">
                <div class="flex items-center gap-3 text-foreground/70">
                  <Icon v-if="item.icon" :name="item.icon" class="w-5 h-5 text-secondary-foreground" />
                  <span class="text-sm font-medium whitespace-nowrap">{{ item.text }}</span>
                </div>
                <span class="text-secondary-foreground/40">◆</span>
              </template>
            </div>
          </div>
          
          <!-- Row 3: Going Left (Same as Row 1) -->
          <div ref="marqueeRow3Ref" class="flex opacity-0">
            <div ref="row3Track1Ref" class="flex shrink-0 items-center gap-8 px-4">
              <template v-for="(item, index) in row3Items" :key="`row3-1-${index}`">
                <div class="flex items-center gap-3 text-foreground/80">
                  <Icon v-if="item.icon" :name="item.icon" class="w-5 h-5 text-primary" />
                  <span class="text-sm font-medium whitespace-nowrap">{{ item.text }}</span>
                </div>
                <span class="text-primary/40">•</span>
              </template>
            </div>
            <div ref="row3Track2Ref" class="flex shrink-0 items-center gap-8 px-4">
              <template v-for="(item, index) in row3Items" :key="`row3-2-${index}`">
                <div class="flex items-center gap-3 text-foreground/80">
                  <Icon v-if="item.icon" :name="item.icon" class="w-5 h-5 text-primary" />
                  <span class="text-sm font-medium whitespace-nowrap">{{ item.text }}</span>
                </div>
                <span class="text-primary/40">•</span>
              </template>
            </div>
          </div>
        </div>
      </UiBentoBox>
    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * MarqueeBanner Component - Motion Controller Integration
 * 
 * Uses the same animation architecture as Hero:
 * - playEnter() and playExit() methods
 * - Registers with motion controller
 * - Works with menu toggle and page transitions
 */

import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useNuxtApp } from '#app'
import { useMotionController } from '../../composables/useMotionController'
import { useIntroLoader } from '../../composables/useIntroLoader'
import homeData from '../../data/home.json'

const { isIntroLoaderComplete } = useIntroLoader()
const motionController = useMotionController('marquee')
const nuxtApp = useNuxtApp()

// Row 1: Frontend & Frameworks
const row1Items = homeData.sections.marquee.row1Items

// Row 2: Backend & Infrastructure
const row2Items = homeData.sections.marquee.row2Items

// Row 3: Skills & Practices
const row3Items = homeData.sections.marquee.row3Items

const bannerBoxRef = ref<any>(null)
const marqueeRow1Ref = ref<HTMLElement | null>(null)
const marqueeRow2Ref = ref<HTMLElement | null>(null)
const marqueeRow3Ref = ref<HTMLElement | null>(null)
const row1Track1Ref = ref<HTMLElement | null>(null)
const row1Track2Ref = ref<HTMLElement | null>(null)
const row2Track1Ref = ref<HTMLElement | null>(null)
const row2Track2Ref = ref<HTMLElement | null>(null)
const row3Track1Ref = ref<HTMLElement | null>(null)
const row3Track2Ref = ref<HTMLElement | null>(null)

let scrollTriggers: any[] = []
let marqueeTweens: any[] = []

// Store actual DOM elements for exit animation
let storedElements: {
  box: HTMLElement | null
  row1: HTMLElement | null
  row2: HTMLElement | null
  row3: HTMLElement | null
} = {
  box: null,
  row1: null,
  row2: null,
  row3: null
}

const resolveEl = (maybeEl: any): HTMLElement | null => {
  if (!maybeEl) return null
  if (maybeEl instanceof HTMLElement) return maybeEl
  if ((maybeEl as any)?.$el instanceof HTMLElement) return (maybeEl as any).$el
  if ((maybeEl as any)?.el instanceof HTMLElement) return (maybeEl as any).el
  return null
}

function setupScrollAnimation() {
  if (import.meta.server) return
  
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  // ScrollTrigger is available via the Nuxt GSAP plugin
  const ScrollTrigger = (nuxtApp as any).$ScrollTrigger || (gsap as any).ScrollTrigger
  
  if (!gsap || !ScrollTrigger) {
    console.warn('[Marquee] GSAP or ScrollTrigger not available')
    return
  }
  
  // Cleanup existing ScrollTriggers
  scrollTriggers.forEach((st) => {
    if (st?.scrollTrigger) st.scrollTrigger.kill()
    if (st?.kill) st.kill()
  })
  scrollTriggers = []
  
  nextTick(() => {
    const box = resolveEl(bannerBoxRef.value)
    const row1 = marqueeRow1Ref.value
    const row2 = marqueeRow2Ref.value
    const row3 = marqueeRow3Ref.value
    
    if (!box) return
    
    // Create timeline with ScrollTrigger
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: box,
        start: 'top 85%',
        once: true
      }
    })
    
    // 1. Box comes in with scale, opacity (matching other sections)
    tl.fromTo(box, 
      { opacity: 0, scale: 0.95, y: 24 },
      { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: 'power3.out' }
    )
    
    // 2. Rows fade in with stagger
    const rows = [row1, row2, row3].filter(Boolean)
    if (rows.length > 0) {
      tl.fromTo(rows,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.1, ease: 'power2.out' },
        '-=0.3'
      )
    }
    
    // 3. Start marquee animations after entrance completes
    tl.call(() => {
      startMarquees(gsap)
    })
    
    // Store DOM elements for exit animation
    storedElements = { box, row1, row2, row3 }
    console.log('[Marquee] Stored DOM elements and created ScrollTrigger')
    
    scrollTriggers.push(tl)
  })
}

function startMarquees(gsap: any) {
  // Row 1: Going Left
  if (row1Track1Ref.value && row1Track2Ref.value) {
    const trackWidth = row1Track1Ref.value.offsetWidth
    const tween = gsap.to([row1Track1Ref.value, row1Track2Ref.value], {
      x: `-=${trackWidth}`,
      duration: 25,
      ease: 'none',
      repeat: -1,
      modifiers: {
        x: (x: string) => `${parseFloat(x) % trackWidth}px`
      }
    })
    marqueeTweens.push(tween)
  }
  
  // Row 2: Going Right (Opposite direction)
  if (row2Track1Ref.value && row2Track2Ref.value) {
    const trackWidth = row2Track1Ref.value.offsetWidth
    // Start from negative position to go right
    gsap.set([row2Track1Ref.value, row2Track2Ref.value], { x: -trackWidth })
    const tween = gsap.to([row2Track1Ref.value, row2Track2Ref.value], {
      x: `+=${trackWidth}`,
      duration: 30,
      ease: 'none',
      repeat: -1,
      modifiers: {
        x: (x: string) => {
          const xNum = parseFloat(x)
          // Wrap around when going right
          return `${((xNum % trackWidth) + trackWidth) % trackWidth - trackWidth}px`
        }
      }
    })
    marqueeTweens.push(tween)
  }
  
  // Row 3: Going Left (Same as Row 1, slightly different speed)
  if (row3Track1Ref.value && row3Track2Ref.value) {
    const trackWidth = row3Track1Ref.value.offsetWidth
    const tween = gsap.to([row3Track1Ref.value, row3Track2Ref.value], {
      x: `-=${trackWidth}`,
      duration: 28,
      ease: 'none',
      repeat: -1,
      modifiers: {
        x: (x: string) => `${parseFloat(x) % trackWidth}px`
      }
    })
    marqueeTweens.push(tween)
  }
}

/**
 * Enter Animation Execution
 */
async function performEnterAnimation(): Promise<void> {
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  if (!gsap) return

  const box = resolveEl(bannerBoxRef.value)
  const row1 = marqueeRow1Ref.value
  const row2 = marqueeRow2Ref.value
  const row3 = marqueeRow3Ref.value

  if (!box) {
    throw new Error('Marquee elements not ready')
  }

  // Store for exit
  storedElements = { box, row1, row2, row3 }

  const tl = gsap.timeline()

  // 1. Box comes in
  gsap.set(box, { opacity: 0, scale: 0.95, y: 24 })
  tl.to(box, { 
    opacity: 1, 
    scale: 1, 
    y: 0, 
    duration: 0.6, 
    ease: 'power3.out' 
  })

  // 2. Rows fade in with stagger
  const rows = [row1, row2, row3].filter(Boolean)
  if (rows.length > 0) {
    tl.fromTo(rows,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.4, stagger: 0.1, ease: 'power2.out' },
      '-=0.3'
    )
  }

  // 3. Start marquee animations after entrance completes
  tl.call(() => {
    startMarquees(gsap)
  })

  await tl.then()
  
  // Re-establish ScrollTrigger after enter animation completes
  // This ensures scroll-based animations work after menu toggle
  setupScrollAnimation()
}

/**
 * Exit Animation Execution
 * Resets to initial state after completion
 */
async function performExitAnimation(): Promise<void> {
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  if (!gsap || !storedElements.box) return

  const { box, row1, row2, row3 } = storedElements

  // Stop marquee animations
  marqueeTweens.forEach((tween) => {
    if (tween?.kill) tween.kill()
  })
  marqueeTweens = []

  const tl = gsap.timeline({
    onComplete: () => {
      // Reset to initial enter state
      gsap.set(box, { opacity: 0, scale: 0.95, y: 24, visibility: 'inherit' })
      const rows = [row1, row2, row3].filter(Boolean)
      if (rows.length > 0) {
        gsap.set(rows, { opacity: 0, y: 10, visibility: 'inherit' })
      }
      console.log('[Marquee] Elements reset to initial enter state')
    }
  })

  const contentDuration = 0.5

  // 1. Rows fade out first
  const rows = [row1, row2, row3].filter(Boolean)
  if (rows.length > 0) {
    tl.to(rows, {
      autoAlpha: 0,
      y: -25,
      duration: contentDuration,
      stagger: 0.08,
      ease: 'power2.in'
    }, 0)
  }

  // 2. Box fades and scales
  const containerDelay = contentDuration * 0.85
  tl.to(box, {
    autoAlpha: 0,
    scale: 0.85,
    y: -40,
    duration: 0.5,
    ease: 'power2.in'
  }, containerDelay)

  await tl.then()
}

/**
 * Public interface methods
 */
async function playEnter(): Promise<void> {
  console.log('[Marquee] playEnter called')
  
  // Wait for elements if not ready
  let retries = 0
  while (!resolveEl(bannerBoxRef.value) && retries < 10) {
    await new Promise(resolve => setTimeout(resolve, 50))
    retries++
  }
  
  await performEnterAnimation()
}

async function playExit(): Promise<void> {
  console.log('[Marquee] playExit called')
  
  if (!storedElements.box) {
    console.warn('[Marquee] playExit called but no elements stored')
    return
  }
  
  await performExitAnimation()
}

onMounted(() => {
  console.log('[Marquee] Component mounted, registering motion controller')
  
  // Register with motion controller
  motionController.register({
    enter: playEnter,
    exit: playExit
  })
  
  // Store elements immediately
  nextTick(() => {
    const box = resolveEl(bannerBoxRef.value)
    const row1 = marqueeRow1Ref.value
    const row2 = marqueeRow2Ref.value
    const row3 = marqueeRow3Ref.value
    
    if (box) {
      storedElements = { box, row1, row2, row3 }
    }
  })
  
  // Setup scroll-triggered animation for initial load (only if not triggered by motion controller)
  if (!import.meta.server) {
    // Only use ScrollTrigger if intro loader hasn't completed yet
    watch(isIntroLoaderComplete, (complete) => {
      if (complete) {
        // Small delay to let motion controller handle it first
        setTimeout(() => {
          // If elements are still in initial state, use ScrollTrigger as fallback
          const box = resolveEl(bannerBoxRef.value)
          if (box && getComputedStyle(box).opacity === '0') {
            setupScrollAnimation()
          }
        }, 200)
      }
    }, { immediate: true })
  }
})

onUnmounted(() => {
  console.log('[Marquee] Component unmounting, unregistering motion controller')
  
  // Unregister from motion controller
  motionController.unregister()

  // Cleanup ScrollTriggers
  scrollTriggers.forEach((st) => {
    if (st?.scrollTrigger) st.scrollTrigger.kill()
    if (st?.kill) st.kill()
  })
  scrollTriggers = []
  
  // Kill all marquee tweens
  marqueeTweens.forEach((tween) => {
    if (tween?.kill) tween.kill()
  })
  marqueeTweens = []
  
  // Reset stored elements
  storedElements = {
    box: null,
    row1: null,
    row2: null,
    row3: null
  }
})
</script>

