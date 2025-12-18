import { nextTick } from 'vue'

/**
 * Generic enter animation composable
 * Accepts an animation function that will be called when entering
 */
export function useEnter() {
  /**
   * Runs the enter animation
   * @param animateFn - Function that performs the enter animation
   * @param retryCount - Internal retry counter
   */
  async function animate(
    animateFn: () => Promise<any> | any,
    retryCount = 0
  ): Promise<any> {
    if (import.meta.server) return null
    
    return new Promise((resolve) => {
      nextTick(async () => {
        try {
          const result = await animateFn()
          resolve(result)
        } catch (error) {
          // Retry if elements aren't ready yet
          if (retryCount < 10) {
            setTimeout(() => {
              animate(animateFn, retryCount + 1).then(resolve)
            }, 50)
            return
          }
          resolve(null)
        }
      })
    })
  }
  
  return {
    animate
  }
}

