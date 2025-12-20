<template>
  <Teleport to="body">
    
  <UiBentoBox
    ref="buttonRef"
      :class="[
        'menu-button',
        'fixed top-2 right-4 md:right-6 z-100 cursor-pointer',
        'flex flex-col items-center justify-center gap-1.5',
        'w-12 h-12 p-2',
        'transition-colors rounded-full',
        'aspect-square',
        'bg-white/90 dark:bg-gray-800/90',
        'backdrop-blur-sm',
        'border border-border/50'
      ]"
    :rounded="'2xl'"
    :padding="'none'"
    :hover="false"
    :border="false"
    :gradient="false"
    @click="handleClick"
    :aria-label="isMenuOpen ? 'Close menu' : 'Open menu'"
    :aria-expanded="isMenuOpen"
  >
    <!-- Hamburger Lines -->
    <span 
      ref="topLineRef" 
      :class="[
        'block w-full h-0.5 transition-all',
        'bg-black dark:bg-white'
      ]"
    ></span>
    <span 
      ref="middleLineRef" 
      :class="[
        'block w-full h-0.5 transition-all',
        'bg-black dark:bg-white'
      ]"
    ></span>
    <span 
      ref="bottomLineRef" 
      :class="[
        'block w-full h-0.5 transition-all',
        'bg-black dark:bg-white'
      ]"
    ></span>
  </UiBentoBox>
  </Teleport>
</template>

<script setup lang="ts">
/**
 * MenuButton Component
 * 
 * Features:
 * - Scale in/out animations
 * - ScrollTrigger animation (desktop only) - shows/hides based on scroll
 * - Hamburger lines animate to X when menu opens
 * - Bento box shape (rounded-full)
 * - Keeps existing state management with useAnimationState
 */

import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useNuxtApp } from '#app'
import { useAnimationState } from '../../composables/useAnimationState'
import { playAllExit, playAllEnter, useMotionController } from '../../composables/useMotionController'

const buttonRef = ref<any>(null)
const topLineRef = ref<HTMLElement | null>(null)
const middleLineRef = ref<HTMLElement | null>(null)
const bottomLineRef = ref<HTMLElement | null>(null)
const headerRef = ref<HTMLElement | null>(null)

const animationState = useAnimationState()
const nuxtApp = useNuxtApp()
const motionController = useMotionController('menuButton')

// Direct access to the computed refs from animationState
const isAnimating = animationState.isAnimating
const isMenuOpen = animationState.isMenuOpen

let scrollTriggerInstance: any = null
let scrollTriggerInitialized = false

/**
 * Get the header element for ScrollTrigger
 */
function getHeaderElement(): HTMLElement | null {
  if (import.meta.server) return null
  // Try to find the header element
  const header = document.querySelector('header')
  return header || null
}

/**
 * Setup ScrollTrigger animation (desktop only)
 * Shows button when scrolling past header, hides when back at top
 */
function setupScrollAnimation() {
  if (import.meta.server) return
  if (scrollTriggerInitialized) return

  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  const ScrollTrigger = (nuxtApp as any).$ScrollTrigger || (gsap as any)?.ScrollTrigger

  if (!gsap || !ScrollTrigger) {
    console.warn('[MenuButton] GSAP or ScrollTrigger not available')
    return
  }

  // Register ScrollTrigger if needed
  if (gsap.registerPlugin && ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger)
  }

  nextTick(() => {
    const button = buttonRef.value?.el || buttonRef.value
    const header = getHeaderElement()

    if (!button || !header) {
      // Retry after a delay
      setTimeout(() => setupScrollAnimation(), 100)
      return
    }

    scrollTriggerInitialized = true

    // Check if desktop
    const isDesktop = window.innerWidth >= 768
    if (!isDesktop) {
      // On mobile, ensure button is visible (CSS already handles this)
      return
    }

    // Ensure initial state matches CSS (hidden on desktop)
    gsap.set(button, { scale: 0, opacity: 0, pointerEvents: 'none' })

    // Check initial scroll position
    const checkInitialScroll = () => {
      const headerBottom = header.getBoundingClientRect().bottom
      const isPastHeader = headerBottom <= 0
      
      if (isPastHeader) {
        // Already scrolled past header, show button
        gsap.to(button, {
          scale: 1,
          opacity: 1,
          pointerEvents: 'auto',
          duration: 0.25,
          ease: 'power2.out'
        })
      }
    }
    
    // Check immediately
    checkInitialScroll()

    // Create ScrollTrigger - show when scrolling away from header
    scrollTriggerInstance = ScrollTrigger.create({
      trigger: header,
      start: 'bottom top',
      onEnter: () => {
        // Scrolled past header - show button
        gsap.to(button, {
          scale: 1,
          opacity: 1,
          pointerEvents: 'auto',
          duration: 0.25,
          ease: 'power2.out'
        })
      },
      onLeaveBack: () => {
        // Scrolled back to header - hide button
        gsap.to(button, {
          scale: 0,
          opacity: 0,
          pointerEvents: 'none',
          duration: 0.25,
          ease: 'power2.in'
        })
        // Close menu if open
        if (isMenuOpen.value) {
          animationState.setMenuOpen(false)
        }
      },
    })
  })
}

/**
 * Animate hamburger lines when menu opens/closes
 */
function animateLines() {
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  if (!gsap) return

  const topLine = topLineRef.value
  const middleLine = middleLineRef.value
  const bottomLine = bottomLineRef.value
  const button = buttonRef.value?.el || buttonRef.value

  if (!topLine || !middleLine || !bottomLine || !button) return

  if (isMenuOpen.value) {
    // Transform to X
    gsap.to(topLine, {
      y: 7,
      rotate: 45,
      transformOrigin: 'center',
      duration: 0.3,
      ease: 'power2.out'
    })
    gsap.to(middleLine, {
      opacity: 0,
      duration: 0.2,
      ease: 'power2.out'
    })
    gsap.to(bottomLine, {
      y: -7,
      rotate: -45,
      transformOrigin: 'center',
      duration: 0.3,
      ease: 'power2.out'
    })
  } else {
    // Transform back to hamburger
    gsap.to(topLine, {
      y: 0,
      rotate: 0,
      transformOrigin: 'center',
      duration: 0.3,
      ease: 'power2.out'
    })
    gsap.to(middleLine, {
      opacity: 1,
      duration: 0.2,
      ease: 'power2.out'
    })
    gsap.to(bottomLine, {
      y: 0,
      rotate: 0,
      transformOrigin: 'center',
      duration: 0.3,
      ease: 'power2.out'
    })
  }
}

// Watch menu state to animate lines
watch(isMenuOpen, () => {
  nextTick(() => {
    animateLines()
  })
})

/**
 * Enter Animation Execution - Simplified
 */
async function performEnterAnimation(): Promise<void> {
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  if (!gsap) return

  const button = buttonRef.value?.el || buttonRef.value
  if (!button) return

  gsap.to(button, {
    opacity: 1,
    scale: 1,
    duration: 0.25,
    ease: 'power2.out'
  })
}

/**
 * Exit Animation Execution - Simplified
 */
async function performExitAnimation(): Promise<void> {
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  if (!gsap) return

  const button = buttonRef.value?.el || buttonRef.value
  if (!button) return

  await gsap.to(button, {
    opacity: 0,
    scale: 0,
    duration: 0.2,
    ease: 'power2.in'
  }).then()
}

async function playEnter(): Promise<void> {
  await performEnterAnimation()
}

async function playExit(): Promise<void> {
  await performExitAnimation()
}

async function handleClick() {
  if (isAnimating.value) {
    return
  }

  const willOpen = !isMenuOpen.value

  try {
    if (willOpen) {
      // Opening menu: Exit all components
      await playAllExit('menu')
      // Update menu state
      animationState.setMenuOpen(true)
    } else {
      // Closing menu: Update state first
      animationState.setMenuOpen(false)
      // Wait for menu exit animation
      await new Promise(resolve => setTimeout(resolve, 650))
      await nextTick()
      // Enter all page components
      await playAllEnter('menu')
    }
  } catch (error) {
    console.error('[MenuButton] Animation error:', error)
    animationState.setMenuOpen(false)
  }
}

onMounted(() => {
  // Setup ScrollTrigger animation (handles visibility)
  setupScrollAnimation()
})

onUnmounted(() => {
  // Cleanup ScrollTrigger
  if (scrollTriggerInstance?.kill) {
    scrollTriggerInstance.kill()
    scrollTriggerInstance = null
  }
  scrollTriggerInitialized = false
})
</script>

<style scoped>
/* Initial state - hidden on desktop, visible on mobile */
.menu-button {
  /* Mobile: visible by default */
  opacity: 1;
  transform: scale(1);
  pointer-events: auto;
}

/* Desktop: hidden initially, ScrollTrigger will show it */
@media (min-width: 768px) {
  .menu-button {
    opacity: 0;
    transform: scale(0);
    pointer-events: none;
  }
}

/* Ensure button is square */
.menu-button {
  width: 3rem;
  height: 3rem;
  min-width: 3rem;
  min-height: 3rem;
  max-width: 3rem;
  max-height: 3rem;
  flex-shrink: 0;
}

/* Hamburger lines styling */
span {
  display: block;
  width: 100%;
  height: 2px;
  flex-shrink: 0;
}
</style>
