/**
 * Motion Controller - Animation Orchestration Layer
 * 
 * This composable provides a standardized way to register and control animations.
 * It separates animation orchestration from execution.
 * 
 * Key Features:
 * - Animations are replayable and reversible
 * - Can be triggered from multiple sources (menu, page, manual)
 * - Animations don't depend on component lifecycle
 * - State is never "consumed" after first run
 * 
 * Usage:
 * ```ts
 * const { register, playEnter, playExit } = useMotionController('hero')
 * 
 * register({
 *   enter: async () => { ... },
 *   exit: async () => { ... }
 * })
 * 
 * await playEnter('menu') // Trigger from menu
 * await playExit('page')  // Trigger from page transition
 * ```
 */

import { useAnimationState, type AnimationSource } from './useAnimationState'

export interface MotionDefinition {
  enter: () => Promise<void> | void
  exit: () => Promise<void> | void
}

interface ControllerInstance {
  id: string
  definition: MotionDefinition | null
  isPlaying: boolean
}

// Registry of all motion controllers
const controllers = new Map<string, ControllerInstance>()

export function useMotionController(id: string) {
  const animationState = useAnimationState()
  
  // Get or create controller instance
  let controller = controllers.get(id)
  if (!controller) {
    controller = {
      id,
      definition: null,
      isPlaying: false
    }
    controllers.set(id, controller)
  }
  
  /**
   * Register animation definitions
   * Can be called multiple times - updates the definition
   */
  function register(definition: MotionDefinition) {
    controller!.definition = definition
    console.log('[MotionController]', `Registered: ${id}`)
  }
  
  /**
   * Unregister animation definitions
   */
  function unregister() {
    if (controller) {
      controller.definition = null
      console.log('[MotionController]', `Unregistered: ${id}`)
    }
  }
  
  /**
   * Play enter animation
   * Idempotent - can be called multiple times safely
   * 
   * @param source - Where the trigger came from (menu/page/manual)
   */
  async function playEnter(source: AnimationSource = 'manual'): Promise<void> {
    if (!controller?.definition) {
      console.warn('[MotionController]', `No definition for ${id}`)
      return
    }
    
    // If already playing, wait for it to complete (don't skip)
    if (controller.isPlaying) {
      console.log('[MotionController]', `${id} already playing, waiting...`)
      // Wait a bit and retry
      await new Promise(resolve => setTimeout(resolve, 100))
      // Retry once
      if (controller.isPlaying) {
        console.log('[MotionController]', `${id} still playing, will retry...`)
        await new Promise(resolve => setTimeout(resolve, 200))
      }
      // If still playing, proceed anyway (might be stuck)
      if (controller.isPlaying) {
        console.warn('[MotionController]', `${id} was stuck, forcing enter`)
        controller.isPlaying = false
      }
    }
    
    console.log('[MotionController]', `${id} playEnter (${source})`)
    controller.isPlaying = true
    animationState.startEnter(source)
    
    try {
      await controller.definition.enter()
      console.log('[MotionController]', `${id} enter complete`)
    } catch (error) {
      console.error('[MotionController]', `${id} enter error:`, error)
    } finally {
      controller.isPlaying = false
      animationState.complete()
    }
  }
  
  /**
   * Play exit animation
   * Idempotent - can be called multiple times safely
   * 
   * @param source - Where the trigger came from (menu/page/manual)
   */
  async function playExit(source: AnimationSource = 'manual'): Promise<void> {
    if (!controller?.definition) {
      console.warn('[MotionController]', `No definition for ${id}`)
      return
    }
    
    // If already playing, wait for it to complete (don't skip)
    if (controller.isPlaying) {
      console.log('[MotionController]', `${id} already playing, waiting...`)
      await new Promise(resolve => setTimeout(resolve, 100))
      if (controller.isPlaying) {
        await new Promise(resolve => setTimeout(resolve, 200))
      }
      if (controller.isPlaying) {
        console.warn('[MotionController]', `${id} was stuck, forcing exit`)
        controller.isPlaying = false
      }
    }
    
    console.log('[MotionController]', `${id} playExit (${source})`)
    controller.isPlaying = true
    animationState.startExit(source)
    
    try {
      await controller.definition.exit()
      console.log('[MotionController]', `${id} exit complete`)
    } catch (error) {
      console.error('[MotionController]', `${id} exit error:`, error)
    } finally {
      controller.isPlaying = false
      animationState.complete()
    }
  }
  
  /**
   * Play exit then enter sequence
   * Useful for "refresh" animations
   */
  async function playExitEnter(source: AnimationSource = 'manual', delayMs = 300): Promise<void> {
    await playExit(source)
    await new Promise(resolve => setTimeout(resolve, delayMs))
    await playEnter(source)
  }
  
  return {
    register,
    unregister,
    playEnter,
    playExit,
    playExitEnter
  }
}

/**
 * Get all registered controller IDs
 */
export function getRegisteredControllers(): string[] {
  return Array.from(controllers.keys())
}

/**
 * Play enter for all registered controllers
 */
export async function playAllEnter(source: AnimationSource = 'manual'): Promise<void> {
  const registered = Array.from(controllers.values()).filter(c => c.definition)
  
  if (registered.length === 0) {
    console.log('[MotionController] playAllEnter - no controllers registered yet')
    return
  }
  
  console.log('[MotionController] playAllEnter - running', registered.length, 'controllers:', registered.map(c => c.id))
  
  // Small delay to ensure DOM is ready after menu closes
  // This gives components time to reset after exit
  if (source === 'menu') {
    await new Promise(resolve => setTimeout(resolve, 50))
  }
  
  const promises = registered.map(c => {
    const controller = useMotionController(c.id)
    return controller.playEnter(source).catch(error => {
      console.error('[MotionController] Error in', c.id, 'enter:', error)
    })
  })
  
  await Promise.all(promises)
  console.log('[MotionController] playAllEnter - all controllers complete')
}

/**
 * Play exit for all registered controllers
 */
export async function playAllExit(source: AnimationSource = 'manual'): Promise<void> {
  const registered = Array.from(controllers.values()).filter(c => c.definition)
  
  if (registered.length === 0) {
    console.log('[MotionController] playAllExit - no controllers registered')
    return
  }
  
  console.log('[MotionController] playAllExit - running', registered.length, 'controllers:', registered.map(c => c.id))
  
  const promises = registered.map(c => {
    const controller = useMotionController(c.id)
    return controller.playExit(source)
  })
  
  await Promise.all(promises)
}

