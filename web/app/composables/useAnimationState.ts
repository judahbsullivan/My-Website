/**
 * Central Animation State Management
 * 
 * This composable provides a global state for animations across the app.
 * It tracks:
 * - Menu open/close state
 * - Current animation phase (enter/exit)
 * - Source of animation trigger (menu/page/manual)
 * 
 * Philosophy:
 * Animations are stateful behaviors, not lifecycle side-effects.
 * This state allows animations to be triggered from multiple sources
 * without consuming or losing state after the first run.
 */

import { ref, computed } from 'vue'
import { useNuxtApp } from '#app'

export type AnimationPhase = 'idle' | 'entering' | 'exiting'
export type AnimationSource = 'menu' | 'page' | 'manual' | 'initial'

interface AnimationState {
  phase: AnimationPhase
  source: AnimationSource
  isMenuOpen: boolean
}

// Singleton state - shared across all instances
const state = ref<AnimationState>({
  phase: 'idle',
  source: 'initial',
  isMenuOpen: false
})

export function useAnimationState() {
  const phase = computed(() => state.value.phase)
  const source = computed(() => state.value.source)
  const isMenuOpen = computed(() => state.value.isMenuOpen)
  const isAnimating = computed(() => phase.value !== 'idle')
  
  /**
   * Sets the current animation phase
   */
  function setPhase(newPhase: AnimationPhase, newSource: AnimationSource = 'manual') {
    state.value.phase = newPhase
    state.value.source = newSource
    console.log('[AnimationState]', `Phase: ${newPhase}, Source: ${newSource}`)
  }
  
  /**
   * Marks animation as entering
   */
  function startEnter(source: AnimationSource = 'manual') {
    setPhase('entering', source)
  }
  
  /**
   * Marks animation as exiting
   */
  function startExit(source: AnimationSource = 'manual') {
    setPhase('exiting', source)
  }
  
  /**
   * Marks animation as complete and idle
   */
  function complete() {
    setPhase('idle', state.value.source)
  }
  
  /**
   * Sets menu open state
   * Also manages body scroll lock when menu is open
   */
  function setMenuOpen(open: boolean) {
    state.value.isMenuOpen = open
    console.log('[AnimationState]', `Menu: ${open ? 'open' : 'closed'}`)
    
    // Lock/unlock body scroll based on menu state
    if (import.meta.client) {
      if (open) {
        // Disable ScrollSmoother if active
        try {
          const nuxtApp = useNuxtApp()
          const scrollSmoother = (nuxtApp as any).$scrollSmootherInstance || ((nuxtApp as any).$ScrollSmoother && typeof (nuxtApp as any).$ScrollSmoother !== 'function' ? (nuxtApp as any).$ScrollSmoother : null)
          if (scrollSmoother && typeof scrollSmoother.paused === 'function') {
            scrollSmoother.paused(true)
            console.log('[AnimationState] ScrollSmoother paused')
          }
        } catch (e) {
          console.warn('[AnimationState] Could not pause ScrollSmoother:', e)
        }
        
        // Store current scroll position
        const scrollY = window.scrollY
        document.documentElement.style.setProperty('--scroll-y', `${scrollY}px`)
        
        // Lock scroll on both html and body
        document.documentElement.style.overflow = 'hidden'
        document.documentElement.style.position = 'fixed'
        document.documentElement.style.top = `-${scrollY}px`
        document.documentElement.style.width = '100%'
        document.body.style.overflow = 'hidden'
        document.body.style.position = 'fixed'
        document.body.style.top = `-${scrollY}px`
        document.body.style.width = '100%'
        
        // Also lock ScrollSmoother wrapper if active
        const smoothWrapper = document.getElementById('smooth-wrapper')
        if (smoothWrapper) {
          smoothWrapper.style.overflow = 'hidden'
          smoothWrapper.style.position = 'fixed'
          smoothWrapper.style.top = `-${scrollY}px`
          smoothWrapper.style.width = '100%'
        }
      } else {
        // Re-enable ScrollSmoother if active
        try {
          const nuxtApp = useNuxtApp()
          const scrollSmoother = (nuxtApp as any).$scrollSmootherInstance || ((nuxtApp as any).$ScrollSmoother && typeof (nuxtApp as any).$ScrollSmoother !== 'function' ? (nuxtApp as any).$ScrollSmoother : null)
          if (scrollSmoother && typeof scrollSmoother.paused === 'function') {
            scrollSmoother.paused(false)
            console.log('[AnimationState] ScrollSmoother resumed')
          }
        } catch (e) {
          console.warn('[AnimationState] Could not resume ScrollSmoother:', e)
        }
        
        // Restore scroll position
        const scrollY = document.documentElement.style.getPropertyValue('--scroll-y')
        
        // Unlock scroll
        document.documentElement.style.overflow = ''
        document.documentElement.style.position = ''
        document.documentElement.style.top = ''
        document.documentElement.style.width = ''
        document.body.style.overflow = ''
        document.body.style.position = ''
        document.body.style.top = ''
        document.body.style.width = ''
        
        // Unlock ScrollSmoother wrapper if active
        const smoothWrapper = document.getElementById('smooth-wrapper')
        if (smoothWrapper) {
          smoothWrapper.style.overflow = ''
          smoothWrapper.style.position = ''
          smoothWrapper.style.top = ''
          smoothWrapper.style.width = ''
        }
        
        // Restore scroll position
        if (scrollY) {
          window.scrollTo(0, parseInt(scrollY) || 0)
        }
      }
    }
  }
  
  /**
   * Toggles menu state
   */
  function toggleMenu() {
    setMenuOpen(!state.value.isMenuOpen)
  }
  
  return {
    // State
    phase,
    source,
    isMenuOpen,
    isAnimating,
    
    // Actions
    setPhase,
    startEnter,
    startExit,
    complete,
    setMenuOpen,
    toggleMenu
  }
}

