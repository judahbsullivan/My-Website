/**
 * Generic exit animation composable
 * Accepts an animation function that will be called when exiting
 */
export function useExit() {
  /**
   * Runs the exit animation
   * @param animateFn - Function that performs the exit animation
   */
  async function animate(animateFn: () => Promise<void> | void): Promise<void> {
    if (import.meta.server) {
      return Promise.resolve()
    }
    
    try {
      await animateFn()
    } catch (error) {
      // Silently fail on exit animation errors
      console.warn('[useExit] Animation error:', error)
    }
  }
  
  return {
    animate
  }
}

