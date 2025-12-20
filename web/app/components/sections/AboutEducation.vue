<template>
  <UiBentoBox
    ref="bentoBoxRef"
    container
    backdrop
    border
    shadow
    padding="lg"
    rounded="2xl"
    :className="`self-start ${educationData.background} opacity-0 scale-90 -rotate-3`"
  >
    <div class="flex items-center gap-3 mb-6">
      <div class="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center">
        <Icon name="heroicons:academic-cap" class="w-6 h-6 text-blue-500" />
      </div>
      <h3 ref="titleRef" class="text-xl font-bold text-foreground opacity-0">
        {{ educationData.title }}
      </h3>
    </div>
    <div class="space-y-6">
      <div
        v-for="(edu, index) in educationData.educations"
        :key="edu.degree"
        :ref="el => { if (el) eduItemRefs[index] = el as HTMLElement }"
        class="border-l-2 border-blue-500/30 pl-4"
      >
        <div class="flex items-start justify-between mb-2">
          <div>
            <h4 class="text-base font-semibold text-foreground">{{ edu.degree }}</h4>
            <p class="text-sm text-muted-foreground">{{ edu.institution }}</p>
          </div>
          <span class="text-xs text-muted-foreground whitespace-nowrap">{{ edu.year }}</span>
        </div>
        <p class="text-sm text-foreground">{{ edu.description }}</p>
      </div>
    </div>
  </UiBentoBox>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useNuxtApp } from '#app'
import { useMotionController } from '../../composables/useMotionController'

interface Props {
  educationData: {
    title: string
    background: string
    educations: Array<{
      degree: string
      institution: string
      year: string
      description: string
    }>
  }
}

const props = defineProps<Props>()

const motionController = useMotionController('aboutEducation')
const nuxtApp = useNuxtApp()

const bentoBoxRef = ref<any>(null)
const titleRef = ref<HTMLElement | null>(null)
const eduItemRefs = ref<(HTMLElement | null)[]>([])

let storedTitleSplit: any = null
let storedElements: { bentoBox: HTMLElement | null; title: HTMLElement | null; items: HTMLElement[] } = {
  bentoBox: null,
  title: null,
  items: []
}

const resolveEl = (maybeEl: any): HTMLElement | null => {
  if (!maybeEl) return null
  if (maybeEl instanceof HTMLElement) return maybeEl
  if ((maybeEl as any)?.$el instanceof HTMLElement) return (maybeEl as any).$el
  if ((maybeEl as any)?.el instanceof HTMLElement) return (maybeEl as any).el
  return null
}

/**
 * Get DOM elements from Vue refs
 */
function getElements() {
  const bentoBox = resolveEl(bentoBoxRef.value)
  const title = titleRef.value
  const items = eduItemRefs.value.filter(Boolean) as HTMLElement[]
  
  if (!bentoBox || !title) return null
  
  return { bentoBox, title, items }
}

/**
 * Create title split for enter animation
 */
function createTitleSplit(gsap: any, SplitText: any, title: HTMLElement): any {
  if (!SplitText || !title) return null
  try {
    gsap.set(title, { lineHeight: '0.9' })
    const titleSplit = new SplitText(title, {
      type: 'chars',
      mask: 'chars',
      smartWrap: true,
      charsClass: 'char++'
    })
    if (titleSplit.chars && titleSplit.chars.length > 0) {
      titleSplit.chars.forEach((char: HTMLElement) => {
        gsap.set(char, { opacity: 0, yPercent: 120, rotationX: -90, lineHeight: '0.9' })
      })
    }
    return titleSplit
  } catch (e) {
    return null
  }
}

/**
 * Enter Animation Execution
 */
async function performEnterAnimation(): Promise<void> {
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  const SplitText = nuxtApp.$SplitText as any
  
  if (!gsap) {
    console.error('[AboutEducation] GSAP not available')
    return
  }
  
  // Use stored elements or get fresh
  const elements = storedElements.bentoBox ? storedElements : getElements()
  if (!elements) {
    console.error('[AboutEducation] Elements not ready for enter animation')
    throw new Error('Elements not ready')
  }
  
  const { bentoBox, title, items } = elements
  
  // Update stored elements
  storedElements = elements
  
  // Cleanup old splits
  if (storedTitleSplit?.revert) { try { storedTitleSplit.revert() } catch (e) {} }
  storedTitleSplit = null
  
  // Ensure elements are visible
  gsap.set(bentoBox, { visibility: 'visible', zIndex: 'auto' })
  if (title) gsap.set(title, { visibility: 'visible' })
  if (items.length > 0) {
    items.forEach(item => gsap.set(item, { visibility: 'visible' }))
  }
  
  // Create fresh splits
  storedTitleSplit = title ? createTitleSplit(gsap, SplitText, title) : null
  
  const tl = gsap.timeline()
  
  tl.to(bentoBox, {
    opacity: 1,
    scale: 1,
    rotation: 0,
    duration: 0.5,
    ease: 'power2.out'
  })
  
  if (storedTitleSplit?.chars && storedTitleSplit.chars.length > 0) {
    tl.to(title, { opacity: 1, duration: 0.001 }, '-=0.3')
    tl.to(storedTitleSplit.chars, {
      opacity: 1,
      yPercent: 0,
      rotationX: 0,
      duration: 0.4,
      stagger: { amount: 0.3, from: 'start' },
      ease: 'power2.out'
    }, '-=0.3')
  } else if (title) {
    tl.to(title, {
      opacity: 1,
      y: 0,
      duration: 0.4,
      ease: 'power2.out'
    }, '-=0.3')
  }
  
  if (items.length > 0) {
    tl.to(items, {
      opacity: 1,
      y: 0,
      duration: 0.4,
      stagger: 0.05,
      ease: 'power2.out'
    }, '-=0.3')
  }
  
  await tl.then()
}

/**
 * Exit Animation Execution
 */
async function performExitAnimation(): Promise<void> {
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  const SplitText = nuxtApp.$SplitText as any
  
  if (!gsap) return
  
  const { bentoBox, title, items } = storedElements
  
  if (!bentoBox) return
  
  // Create split if needed for exit
  let titleSplit = storedTitleSplit
  if (!titleSplit && title) {
    try {
      if (SplitText) {
        titleSplit = new SplitText(title, {
          type: 'chars',
          mask: 'chars',
          smartWrap: true,
          charsClass: 'char++'
        })
      }
    } catch (e) {
      titleSplit = null
    }
  }
  
  const tl = gsap.timeline({
    onComplete: () => {
      // Cleanup splits
      if (titleSplit?.revert) { try { titleSplit.revert() } catch (e) {} }
      storedTitleSplit = null
      
      // Reset elements to initial enter state
      gsap.set(bentoBox, { 
        opacity: 0, 
        scale: 0.9, 
        rotation: -3, 
        visibility: 'inherit',
        zIndex: 'auto',
        clearProps: 'transform'
      })
      if (title) gsap.set(title, { opacity: 0, y: 20, visibility: 'inherit', clearProps: 'transform' })
      if (items.length > 0) gsap.set(items, { opacity: 0, y: 20, visibility: 'inherit', clearProps: 'transform' })
    }
  })
  
  const contentDuration = 0.5
  
  if (titleSplit?.chars && titleSplit.chars.length > 0) {
    tl.to(titleSplit.chars, {
      yPercent: -120,
      rotationX: 90,
      autoAlpha: 0,
      duration: contentDuration,
      stagger: { amount: 0.25, from: 'end' },
      ease: 'power2.in'
    }, 0)
  }
  if (title) {
    tl.to(title, { y: -10, autoAlpha: 0, duration: contentDuration, ease: 'power2.in' }, 0)
  }
  
  if (items.length > 0) {
    tl.to(items, {
      y: -10,
      autoAlpha: 0,
      duration: contentDuration,
      stagger: 0.05,
      ease: 'power2.in'
    }, 0)
  }
  
  const containerDelay = contentDuration * 0.85
  tl.to(bentoBox, {
    autoAlpha: 0,
    scale: 0.85,
    y: -30,
    rotation: 4,
    duration: 0.5,
    ease: 'power2.in'
  }, containerDelay)
  
  await tl.then()
}

onMounted(() => {
  // Register with motion controller
  motionController.register({
    enter: performEnterAnimation,
    exit: performExitAnimation
  })
  
  // Store elements
  nextTick(() => {
    const elements = getElements()
    if (elements) {
      storedElements = elements
    }
  })
})

onUnmounted(() => {
  motionController.unregister()
  if (storedTitleSplit?.revert) { try { storedTitleSplit.revert() } catch (e) {} }
  storedTitleSplit = null
  storedElements = { bentoBox: null, title: null, items: [] }
})
</script>
