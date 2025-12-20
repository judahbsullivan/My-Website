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
  }
  
  function unregister() {
    if (controller) {
      controller.definition = null
    }
  }
  
  /**
   * Play enter animation
   * Idempotent - can be called multiple times safely
   * 
   * @param source - Where the trigger came from (menu/page/manual)
   */
  async function playEnter(source: AnimationSource = 'manual'): Promise<void> {
    if (!controller?.definition) return
    
    // Skip if already playing - prevents flickering
    if (controller.isPlaying) {
      return
    }
    
    controller.isPlaying = true
    animationState.startEnter(source)
    
    try {
      await controller.definition.enter()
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
    if (!controller?.definition) return
    
    // Skip if already playing - prevents flickering
    if (controller.isPlaying) {
      return
    }
    
    controller.isPlaying = true
    animationState.startExit(source)
    
    try {
      await controller.definition.exit()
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
  if (registered.length === 0) return
  
  // Small delay for menu source only
  if (source === 'menu') {
    await new Promise(resolve => setTimeout(resolve, 50))
  }
  
  await Promise.all(registered.map(c => {
    const controller = useMotionController(c.id)
    return controller.playEnter(source).catch(() => {})
  }))
}

/**
 * Play exit for all registered controllers
 */
export async function playAllExit(source: AnimationSource = 'manual'): Promise<void> {
  const registered = Array.from(controllers.values()).filter(c => c.definition)
  if (registered.length === 0) return
  
  await Promise.all(registered.map(c => {
    const controller = useMotionController(c.id)
    return controller.playExit(source).catch(() => {})
  }))
}

