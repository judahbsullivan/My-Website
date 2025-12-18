// Prevent multiple initializations
let isInitializing = false
let hasInitialized = false

export default defineNuxtPlugin({
  name: 'scroll-smoother',
  setup() {
    if (import.meta.server) return

    // Prevent multiple plugin runs
    if (hasInitialized || isInitializing) {
      console.log('[ScrollSmoother] Plugin already initialized or initializing, skipping')
      return
    }

    const nuxtApp = useNuxtApp()
    const { isIntroLoaderComplete } = useIntroLoader()
    
    // Wait for DOM and intro loader to be ready
    const initScrollSmoother = () => {
      if (isInitializing || hasInitialized) {
        console.log('[ScrollSmoother] Already initializing or initialized, skipping')
        return
      }
      
      isInitializing = true
      const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
      // $ScrollSmoother is the plugin class provided by @hypernym/nuxt-gsap
      const ScrollSmootherClass = (nuxtApp.$ScrollSmoother as any) || (typeof window !== 'undefined' && (window as any).ScrollSmoother)

      if (!gsap || !ScrollSmootherClass) {
        console.warn('GSAP or ScrollSmoother not available')
        isInitializing = false
        return
      }

      // Check if wrapper and content exist
      const wrapper = document.getElementById('smooth-wrapper')
      const content = document.getElementById('smooth-content')
      
      if (!wrapper || !content) {
        // Retry if elements don't exist yet (but only if not already initialized)
        if (!hasInitialized) {
          isInitializing = false
          setTimeout(initScrollSmoother, 100)
        }
        return
      }

      try {
        // Register ScrollSmoother if not already registered
        if (gsap.registerPlugin && !gsap.plugins?.scrollSmoother) {
          gsap.registerPlugin(ScrollSmootherClass)
        }

        // Check if ScrollSmoother is already initialized
        if (ScrollSmootherClass.get()) {
          console.log('ScrollSmoother already initialized')
          // Store the existing instance
          const existingSmoother = ScrollSmootherClass.get()
          if (!(nuxtApp as any).$ScrollSmoother) {
            (nuxtApp as any).$ScrollSmoother = existingSmoother
          }
          hasInitialized = true
          isInitializing = false
          return
        }

        // Check if smoother instance already provided (as $ScrollSmoother)
        if ((nuxtApp as any).$ScrollSmoother && typeof (nuxtApp as any).$ScrollSmoother !== 'function') {
          console.log('ScrollSmoother instance already provided, skipping initialization')
          hasInitialized = true
          isInitializing = false
          return
        }

        // Initialize ScrollSmoother
        const smoother = ScrollSmootherClass.create({
          wrapper: '#smooth-wrapper',
          content: '#smooth-content',
          smooth: 1.2, // Smooth scroll speed (1-2 is recommended)
          effects: true, // Enable effects for parallax
          smoothTouch: 0.1, // Smooth scroll on touch devices (0 = disabled)
          normalizeScroll: true, // Normalize scroll across browsers
          ignoreMobileResize: true, // Prevent issues on mobile resize
        })
        
        if (smoother) {
          console.log('ScrollSmoother initialized successfully')
          // Store smoother instance as $ScrollSmoother (the class is accessed via the plugin)
          // We'll store the instance, but need to be careful not to overwrite the class
          // Check if it's already the instance (not a function/class)
          if (!(nuxtApp as any).$ScrollSmoother || typeof (nuxtApp as any).$ScrollSmoother === 'function') {
            try {
              // Store instance separately to avoid overwriting the class
              Object.defineProperty(nuxtApp, '$scrollSmootherInstance', {
                value: smoother,
                writable: false,
                configurable: true
              })
            } catch (e) {
              // If defineProperty fails, try direct assignment
              (nuxtApp as any).$scrollSmootherInstance = smoother
            }
          }
          // Add class to enable ScrollSmoother styles
          document.documentElement.classList.add('scroll-smoother-active')
          hasInitialized = true
        } else {
          console.warn('ScrollSmoother returned null - using normal scroll')
        }
      } catch (error) {
        console.warn('Failed to initialize ScrollSmoother:', error)
        console.log('Falling back to normal scrolling')
      } finally {
        isInitializing = false
      }
    }

    // Wait for intro loader to complete before initializing
    const checkAndInit = () => {
      if (isIntroLoaderComplete.value) {
        // Small delay to ensure layout is ready
        setTimeout(initScrollSmoother, 300)
      } else {
        // Check again after a short delay
        setTimeout(checkAndInit, 100)
      }
    }

    // Start checking after a small delay to ensure DOM is ready
    if (typeof window !== 'undefined') {
      setTimeout(checkAndInit, 500)
    }

    // Cleanup on app close
    return {
      provide: {
        scrollSmoother: () => (nuxtApp as any).$scrollSmootherInstance || ScrollSmootherClass?.get()
      }
    }
  },
  hooks: {
    'app:beforeMount'() {
      // Additional initialization if needed
    }
  }
})

