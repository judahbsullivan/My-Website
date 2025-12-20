<template>
  <div class="flex flex-col">
    <div ref="titleWrapperRef" class="overflow-hidden">
      <UiTitle 
        ref="titleRef"
        as="h1" 
        size="5xl" 
        weight="bold" 
        align="left"
        class="uppercase leading-[0.9] tracking-tight font-bold text-left m-0 opacity-0"
      >
      {{ headerData.title }}
    </UiTitle>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useNuxtApp } from '#app'
import { useMotionController } from '../../composables/useMotionController'

interface Props {
  headerData: {
    title: string
    tagline?: string
  }
}

defineProps<Props>()

const motionController = useMotionController('aboutHeader')
const nuxtApp = useNuxtApp()

const titleWrapperRef = ref<HTMLElement | null>(null)
const titleRef = ref<any>(null)

let storedTitleSplit: any = null
let storedElements: { titleWrapper: HTMLElement | null, title: HTMLElement | null } = {
  titleWrapper: null,
  title: null
}

/**
 * Get DOM elements from Vue refs
 */
function getElements(): { titleWrapper: HTMLElement | null, title: HTMLElement | null } | null {
  const titleWrapper = titleWrapperRef.value
  const titleComponent = titleRef.value as any
  const title = titleComponent?.el || titleComponent?.$el || (titleWrapper?.querySelector('h1, h2, h3, h4, h5, h6') as HTMLElement)
  
  if (!title) return null
  
  return { titleWrapper, title }
}

/**
 * Create title split for enter animation
 */
function createTitleSplit(gsap: any, SplitText: any, title: HTMLElement): any {
  if (!SplitText) return null
  
  try {
    gsap.set(title, { lineHeight: '0.9' })
    const titleSplit = new SplitText(title, {
      type: 'chars',
      mask: 'chars',
      smartWrap: true,
      charsClass: 'char++',
    })
    
    if (titleSplit.chars && titleSplit.chars.length > 0) {
      titleSplit.chars.forEach((char: HTMLElement) => {
        gsap.set(char, {
          opacity: 0,
          yPercent: 120,
          rotationX: -90,
          lineHeight: '0.9'
        })
      })
    }
    
    return titleSplit
  } catch (e) {
    return null
  }
}

/**
 * Enter Animation Execution - Simplified
 */
async function performEnterAnimation(): Promise<void> {
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  const SplitText = nuxtApp.$SplitText as any
  
  if (!gsap) return
  
  const elements = storedElements.title ? storedElements : getElements()
  if (!elements?.title) return
  
  const { title } = elements
  storedElements = elements
  
  // Cleanup old splits
  if (storedTitleSplit?.revert) {
    try { storedTitleSplit.revert() } catch (e) {}
    storedTitleSplit = null
  }
  
  // Ensure element is visible
  gsap.set(title, { visibility: 'visible' })
  
  // Create split
  const titleSplit = title ? createTitleSplit(gsap, SplitText, title) : null
  storedTitleSplit = titleSplit
  
  const tl = gsap.timeline()
  
  if (titleSplit?.chars && titleSplit.chars.length > 0) {
    tl.to(title, { opacity: 1, duration: 0.001 }, 0)
    tl.to(titleSplit.chars, {
      opacity: 1,
      yPercent: 0,
      rotationX: 0,
      duration: 0.5,
      stagger: { amount: 0.3, from: 'start' },
      ease: 'power2.out'
    })
  } else if (title) {
    gsap.set(title, { opacity: 0, y: 20 })
    tl.to(title, {
      opacity: 1,
      y: 0,
      duration: 0.4,
      ease: 'power2.out'
    })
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
  
  const { titleWrapper, title } = storedElements
  
  if (!title) return
  
  // Create split if needed for exit
  let titleSplit = storedTitleSplit
  if (!titleSplit && title) {
    try {
      if (SplitText) {
        titleSplit = new SplitText(title, {
          type: 'chars',
          mask: 'chars',
          smartWrap: true,
          charsClass: 'char++',
        })
      }
    } catch (e) {
      titleSplit = null
    }
  }
  
  const tl = gsap.timeline({
    onComplete: () => {
      // Cleanup splits
      if (titleSplit?.revert) {
        try { titleSplit.revert() } catch (e) {}
      }
      storedTitleSplit = null
      
      // Reset elements to initial enter state
      if (title) gsap.set(title, { opacity: 0, y: 20, visibility: 'inherit' })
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
    tl.to(title, { autoAlpha: 0, duration: contentDuration, ease: 'power2.in' }, 0)
  }
  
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
  if (storedTitleSplit?.revert) {
    try { storedTitleSplit.revert() } catch (e) {}
  }
  storedTitleSplit = null
  storedElements = { titleWrapper: null, title: null }
})
</script>

<style scoped>
/* SplitText mask styles - prevent line-height changes */
:deep(.char) {
  display: inline-block;
  overflow: hidden;
  vertical-align: baseline;
  transform-style: preserve-3d;
  line-height: 0.9;
  white-space: pre-wrap;
}

:deep(.line) {
  overflow: hidden;
}

/* Ensure title maintains line-height and prevents reflow */
:deep(h1) {
  line-height: 0.9 !important;
  display: block;
  min-height: 1.8em;
  margin: 0 !important;
}

/* Title wrapper should maintain height */
[ref="titleWrapperRef"] {
  min-height: fit-content;
}
</style>


