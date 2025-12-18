<template>
  <button
    ref="buttonRef"
    @click="handleClick"
    :disabled="isAnimating"
    class="relative flex items-center justify-center w-10 h-10 rounded-lg bg-muted hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    type="button"
    :aria-label="isAnimating ? 'Animation in progress' : (isMenuOpen ? 'Close menu' : 'Open menu')"
  >
    <!-- Menu Icon (3 lines) -->
    <svg 
      v-if="!isAnimating && !isMenuOpen" 
      class="w-5 h-5" 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24"
    >
      <path 
        stroke-linecap="round" 
        stroke-linejoin="round" 
        stroke-width="2" 
        d="M4 6h16M4 12h16M4 18h16" 
      />
    </svg>
    
    <!-- Close Icon (X) -->
    <svg 
      v-if="!isAnimating && isMenuOpen" 
      class="w-5 h-5" 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24"
    >
      <path 
        stroke-linecap="round" 
        stroke-linejoin="round" 
        stroke-width="2" 
        d="M6 18L18 6M6 6l12 12" 
      />
    </svg>
    
    <!-- Loading Spinner -->
    <svg 
      v-if="isAnimating" 
      class="w-5 h-5 animate-spin" 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24"
    >
      <path 
        stroke-linecap="round" 
        stroke-linejoin="round" 
        stroke-width="2" 
        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
      />
    </svg>
  </button>
</template>

<script setup lang="ts">
/**
 * MenuButton Component
 * 
 * Demonstrates the new animation architecture in action:
 * - Toggles menu open/close state
 * - Triggers exit → enter animation cycle
 * - Uses motion controller to orchestrate animations
 * - Works independently of page navigation
 * 
 * Flow:
 * 1. User clicks button
 * 2. Toggle menu state
 * 3. If opening: Play exit → wait → play enter
 * 4. If closing: Play enter (to restore)
 * 5. Update global animation state
 */

import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { useNuxtApp } from '#app'
import { useAnimationState } from '../../composables/useAnimationState'
import { playAllExit, playAllEnter, useMotionController } from '../../composables/useMotionController'

const buttonRef = ref<HTMLElement | null>(null)
const animationState = useAnimationState()
const nuxtApp = useNuxtApp()
const motionController = useMotionController('menuButton')

// Direct access to the computed refs from animationState
const isAnimating = animationState.isAnimating
const isMenuOpen = animationState.isMenuOpen

// Enter animation for button
async function performEnterAnimation(): Promise<void> {
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  if (!gsap || !buttonRef.value) return
  
  const button = buttonRef.value
  gsap.fromTo(button, 
    { opacity: 0, scale: 0.8, rotation: -90 },
    { opacity: 1, scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(1.4)' }
  )
}

// Exit animation for button
async function performExitAnimation(): Promise<void> {
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  if (!gsap || !buttonRef.value) return
  
  const button = buttonRef.value
  await gsap.to(button, {
    opacity: 0.5,
    scale: 0.9,
    duration: 0.2,
    ease: 'power2.in'
  }).then()
  
  // Reset for next enter
  gsap.set(button, { opacity: 1, scale: 1, rotation: 0, visibility: 'inherit' })
}

async function playEnter(): Promise<void> {
  await performEnterAnimation()
}

async function playExit(): Promise<void> {
  await performExitAnimation()
}

async function handleClick() {
  if (isAnimating.value) {
    console.log('[MenuButton] Animation already in progress, ignoring click')
    return
  }

  const willOpen = !isMenuOpen.value
  console.log('[MenuButton]', willOpen ? 'Opening menu' : 'Closing menu')

  try {
    if (willOpen) {
      // Opening menu: Exit button, then exit all components
      console.log('[MenuButton] Triggering exit animations...')
      
      // Exit button first
      await motionController.playExit('menu')
      
      // Then exit all page components
      await playAllExit('menu')
      
      // Update menu state
      animationState.setMenuOpen(true)
      
      // Wait a bit before allowing re-entry
      await new Promise(resolve => setTimeout(resolve, 300))
      
      console.log('[MenuButton] Exit complete, menu is now open')
    } else {
      // Closing menu: Re-enter all components, then button
      console.log('[MenuButton] Closing menu, will trigger enter animations...')
      
      // Update menu state first
      animationState.setMenuOpen(false)
      
      // Wait for menu exit animation to complete (menu slides out ~600ms)
      // Reduced delay since motion controller now handles timing better
      await new Promise(resolve => setTimeout(resolve, 650))
      
      // Wait for DOM updates
      await nextTick()
      
      console.log('[MenuButton] Menu closed, triggering enter animations...')
      
      // Enter all page components first (they handle their own timing)
      await playAllEnter('menu')
      
      // Small delay before button enters
      await new Promise(resolve => setTimeout(resolve, 100))
      
      // Then enter button
      await motionController.playEnter('menu')
      
      console.log('[MenuButton] Enter complete, menu is now closed')
    }
  } catch (error) {
    console.error('[MenuButton] Animation error:', error)
    // Reset state on error
    animationState.setMenuOpen(false)
  }
}

onMounted(() => {
  // Register button animations with motion controller
  motionController.register({
    enter: playEnter,
    exit: playExit
  })
  
  // Initial enter animation
  nextTick(() => {
    if (buttonRef.value) {
      performEnterAnimation()
    }
  })
})

onUnmounted(() => {
  motionController.unregister()
})
</script>