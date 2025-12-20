/**
 * Page Transitions Plugin - Simplified
 * Handles all page transitions and initial load animations
 */

import { watch, nextTick } from 'vue'
import { playAllExit, playAllEnter } from '../composables/useMotionController'
import { useIntroLoader } from '../composables/useIntroLoader'

export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  const { isIntroLoaderComplete } = useIntroLoader()
  
  let isFirstLoad = true
  let isTransitioning = false
  
  // Handle initial load after intro loader completes
  watch(isIntroLoaderComplete, async (complete) => {
    if (complete && isFirstLoad) {
      isFirstLoad = false
      await nextTick()
      // Give components time to mount and register
      await new Promise(resolve => setTimeout(resolve, 200))
      await playAllEnter('page')
    }
  }, { immediate: true })
  
  // Handle page transitions
  router.beforeEach(async (to, from) => {
    if (isFirstLoad || !from.name || to.path === from.path || isTransitioning) {
      return true
    }
    
    isTransitioning = true
    
    try {
      await playAllExit('page')
      await new Promise(resolve => setTimeout(resolve, 150))
    } catch (e) {
      console.error('[PageTransition] Exit error:', e)
    }
    
    return true
  })
  
  router.afterEach(async (to, from) => {
    if (!from.name || isFirstLoad) {
      return
    }
    
    // Give components time to mount and register
    await nextTick()
    await new Promise(resolve => setTimeout(resolve, 200))
    
    try {
      await playAllEnter('page')
    } catch (e) {
      console.error('[PageTransition] Enter error:', e)
    } finally {
      isTransitioning = false
    }
  })
})

