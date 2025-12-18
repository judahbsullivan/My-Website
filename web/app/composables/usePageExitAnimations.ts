// Composable to manage page enter and exit animations
// Components register their animations, and the page transition calls them

type EnterAnimation = () => Promise<any>
type ExitAnimation = () => Promise<void>

// Singleton maps - shared across all uses of this composable
const enterAnimations: Map<string, EnterAnimation> = new Map()
const exitAnimations: Map<string, ExitAnimation> = new Map()

// Register an enter animation for a component
export function registerEnterAnimation(key: string, animation: EnterAnimation) {
  console.log('[PageTransition] Registering enter:', key)
  enterAnimations.set(key, animation)
}

// Unregister an enter animation
export function unregisterEnterAnimation(key: string) {
  console.log('[PageTransition] Unregistering enter:', key)
  enterAnimations.delete(key)
}

// Register an exit animation for a component
export function registerExitAnimation(key: string, animation: ExitAnimation) {
  console.log('[PageTransition] Registering exit:', key)
  exitAnimations.set(key, animation)
}

// Unregister an exit animation
export function unregisterExitAnimation(key: string) {
  console.log('[PageTransition] Unregistering exit:', key)
  exitAnimations.delete(key)
}

// Run all registered enter animations in parallel
export async function runAllEnterAnimations(): Promise<void> {
  const keys = Array.from(enterAnimations.keys())
  const animations = Array.from(enterAnimations.values())
  
  console.log('[PageTransition] Running enter animations for:', keys)
  
  if (animations.length === 0) {
    console.log('[PageTransition] No enter animations registered!')
    return
  }

  try {
    await Promise.all(animations.map(fn => fn()))
    console.log('[PageTransition] All enter animations completed')
  } catch (e) {
    console.error('[PageTransition] Enter animation error:', e)
  }
}

// Run all registered exit animations in parallel
export async function runAllExitAnimations(): Promise<void> {
  const keys = Array.from(exitAnimations.keys())
  const animations = Array.from(exitAnimations.values())
  
  console.log('[PageTransition] Running exit animations for:', keys)
  
  if (animations.length === 0) {
    console.log('[PageTransition] No exit animations registered!')
    return
  }

  try {
    await Promise.all(animations.map(fn => fn()))
    console.log('[PageTransition] All exit animations completed')
  } catch (e) {
    console.error('[PageTransition] Exit animation error:', e)
  }
}

// Clear all registered animations (for cleanup)
export function clearAllAnimations() {
  enterAnimations.clear()
  exitAnimations.clear()
}

// Composable wrapper for convenience
export function usePageExitAnimations() {
  return {
    registerEnterAnimation,
    unregisterEnterAnimation,
    registerExitAnimation,
    unregisterExitAnimation,
    runAllEnterAnimations,
    runAllExitAnimations,
    clearAllAnimations
  }
}
