/**
 * Page Transitions Plugin
 * 
 * Uses router.beforeResolve to properly block navigation until animations complete.
 * This is the correct way to ensure exit animations finish before route changes.
 */

import { playAllExit, playAllEnter } from '../composables/useMotionController'

export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  
  let isFirstLoad = true
  let isTransitioning = false
  
  console.log('[PageTransition] 🔧 Plugin initializing...')
  
  // beforeEach blocks navigation until we return/resolve
  router.beforeEach(async (to, from) => {
    // Skip on initial load or same route
    if (isFirstLoad) {
      console.log('[PageTransition] ⏭️  First load, skipping')
      isFirstLoad = false
      return true
    }
    
    if (!from.name || to.path === from.path) {
      return true
    }
    
    // Prevent concurrent transitions - block if already transitioning
    if (isTransitioning) {
      console.log('[PageTransition] ⏸️  Already transitioning, blocking navigation')
      return false
    }
    
    console.log('[PageTransition] ========== NAVIGATION BLOCKED ==========')
    console.log('[PageTransition] From:', from.path, '→ To:', to.path)
    console.log('[PageTransition] ⏳ Waiting for exit animations...')
    
    isTransitioning = true
    
    // Safety timeout - if animation takes too long, allow navigation anyway
    const timeout = setTimeout(() => {
      console.warn('[PageTransition] ⚠️  Animation timeout - forcing navigation')
      isTransitioning = false
    }, 3000) // 3 second max
    
    try {
      // Run exit animations - this MUST complete before navigation
      await playAllExit('page')
      
      // Extra delay to ensure animation is visually complete
      // Exit animation takes ~0.9s, so 200ms buffer ensures smooth transition
      await new Promise(resolve => setTimeout(resolve, 200))
      
      clearTimeout(timeout)
      console.log('[PageTransition] ✅ Exit animations complete - navigation will proceed')
    } catch (e) {
      clearTimeout(timeout)
      console.error('[PageTransition] ❌ Exit error:', e)
      // Still allow navigation even on error
    } finally {
      // Ensure flag is reset even if something goes wrong
      // (though navigation should proceed after this function)
    }
    
    // Navigation will proceed ONLY after this async function completes
    return true
  })
  
  // After route changes, trigger enter animations
  router.afterEach(async (to, from) => {
    // Skip on initial load
    if (!from.name) {
      return
    }
    
    console.log('[PageTransition] ========== ROUTE CHANGED ==========')
    console.log('[PageTransition] Now on:', to.path)
    
    // Wait for new page components to mount and register
    await nextTick()
    await new Promise(resolve => setTimeout(resolve, 200))
    
    try {
      console.log('[PageTransition] 🎬 Running enter animations...')
      await playAllEnter('page')
      console.log('[PageTransition] ✅ Enter animations complete')
    } catch (e) {
      console.error('[PageTransition] ❌ Enter error:', e)
    } finally {
      isTransitioning = false
      console.log('[PageTransition] 🏁 Transition finished')
    }
  })
  
  console.log('[PageTransition] ✅ Plugin initialized')
  console.log('[PageTransition] 📋 Using: beforeEach (blocks), afterEach (enters)')
})

