<template>
  <div ref="sectionRef" class="flex flex-col gap-4 opacity-0">
    <div ref="titleWrapperRef" class="overflow-hidden">
      <UiTitle ref="titleRef" as="h1" size="4xl" weight="bold" align="left"
        class="uppercase leading-[0.9] tracking-tight font-bold text-left m-0 opacity-0">
        {{ headerData.title }}
      </UiTitle>
    </div>
    <div ref="descriptionWrapperRef" class="overflow-hidden max-w-3xl">
      <p ref="descriptionRef"
        class="text-base sm:text-lg text-muted-foreground leading-relaxed opacity-0 translate-y-2.5">
        {{ headerData.description }}
      </p>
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
    description: string
  }
  exitAnimationKey?: string
}

const props = withDefaults(defineProps<Props>(), {
  exitAnimationKey: 'contentHeader'
})

const motionController = useMotionController(props.exitAnimationKey)
const nuxtApp = useNuxtApp()

const sectionRef = ref<HTMLElement | null>(null)
const titleWrapperRef = ref<HTMLElement | null>(null)
const titleRef = ref<any>(null)
const descriptionWrapperRef = ref<HTMLElement | null>(null)
const descriptionRef = ref<HTMLElement | null>(null)

let storedTitleSplit: any = null
let storedDescriptionSplit: any = null
let storedElements: {
  section: HTMLElement | null
  title: HTMLElement | null
  description: HTMLElement | null
} = {
  section: null,
  title: null,
  description: null
}

/**
 * Get DOM elements from Vue refs
 */
function getElements() {
  const section = sectionRef.value
  const titleComponent = titleRef.value as any
  const title = titleComponent?.el || titleComponent?.$el || (titleWrapperRef.value?.querySelector('h1, h2, h3, h4, h5, h6') as HTMLElement)
  const description = descriptionRef.value
  
  if (!section || !title || !description) return null
  
  return { section, title, description }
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
 * Create description split for enter animation
 */
function createDescriptionSplit(gsap: any, SplitText: any, description: HTMLElement): any {
  if (!SplitText || !description) return null
  try {
    const descriptionSplit = new SplitText(description, {
      type: 'lines',
      mask: 'lines',
      smartWrap: true,
      linesClass: 'line++',
    })
    if (descriptionSplit.lines && descriptionSplit.lines.length > 0) {
      gsap.set(descriptionSplit.lines, {
        opacity: 0,
        yPercent: 100
      })
    }
    return descriptionSplit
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
  
  // Retry getting elements if not ready (up to 10 times)
  let elements = storedElements.section ? storedElements : getElements()
  let retries = 0
  while (!elements && retries < 10) {
    await nextTick()
    await new Promise(resolve => setTimeout(resolve, 50))
    elements = getElements()
    retries++
  }
  if (!elements) return
  
  const { section, title, description } = elements
  storedElements = elements
  
  // Cleanup old splits
  if (storedTitleSplit?.revert) { try { storedTitleSplit.revert() } catch (e) {} }
  if (storedDescriptionSplit?.revert) { try { storedDescriptionSplit.revert() } catch (e) {} }
  storedTitleSplit = null
  storedDescriptionSplit = null
  
  // Ensure elements are visible
  gsap.set(section, { visibility: 'visible' })
  if (title) {
    gsap.set(title, { visibility: 'visible' })
    // Temporarily make title visible for SplitText
    const originalOpacity = title.style.opacity
    title.style.opacity = '1'
    title.offsetHeight // Force reflow
    storedTitleSplit = createTitleSplit(gsap, SplitText, title)
    title.style.opacity = originalOpacity || '0'
  }
  if (description) {
    gsap.set(description, { visibility: 'visible' })
    // Temporarily make description visible for SplitText
    const originalOpacity = description.style.opacity
    description.style.opacity = '1'
    description.offsetHeight // Force reflow
    storedDescriptionSplit = createDescriptionSplit(gsap, SplitText, description)
    description.style.opacity = originalOpacity || '0'
  }
  
  const tl = gsap.timeline()
  
  tl.to(section, {
    opacity: 1,
    y: 0,
    duration: 0.55,
    ease: 'power3.out'
  })
  
  if (storedTitleSplit?.chars && storedTitleSplit.chars.length > 0) {
    tl.to(title, { opacity: 1, duration: 0.001 }, '-=0.35')
    tl.to(storedTitleSplit.chars, {
      opacity: 1,
      yPercent: 0,
      rotationX: 0,
      duration: 0.5,
      stagger: { amount: 0.4, from: 'start' },
      ease: 'power3.out',
      onComplete: () => {
        if (storedTitleSplit?.chars) {
          storedTitleSplit.chars.forEach((char: HTMLElement) => {
            gsap.set(char, { opacity: 1, yPercent: 0, rotationX: 0 })
          })
        }
      }
    }, '-=0.25')
  } else if (title) {
    tl.to(title, {
      opacity: 1,
      y: 0,
      duration: 0.4,
      ease: 'power2.out'
    }, '-=0.2')
  }
  
  if (storedDescriptionSplit?.lines && storedDescriptionSplit.lines.length > 0) {
    tl.to(description, { opacity: 1, duration: 0.001 }, '-=0.3')
    tl.to(storedDescriptionSplit.lines, {
      opacity: 1,
      yPercent: 0,
      duration: 0.5,
      stagger: { amount: 0.3, from: 'start' },
      ease: 'power2.out',
      onComplete: () => {
        if (storedDescriptionSplit?.lines) {
          storedDescriptionSplit.lines.forEach((line: HTMLElement) => {
            gsap.set(line, { opacity: 1, yPercent: 0 })
          })
        }
      }
    }, '-=0.25')
  } else if (description) {
    tl.to(description, {
      opacity: 1,
      y: 0,
      duration: 0.4,
      ease: 'power2.out'
    }, '-=0.2')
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
  
  const { section, title, description } = storedElements
  if (!section) return
  
  let titleSplit = storedTitleSplit
  let descriptionSplit = storedDescriptionSplit
  
  if (!titleSplit && SplitText && title) {
    try {
      titleSplit = new SplitText(title, {
        type: 'chars',
        mask: 'chars',
        smartWrap: true,
        charsClass: 'char++',
      })
    } catch (e) {
      titleSplit = null
    }
  }
  
  if (!descriptionSplit && SplitText && description) {
    try {
      descriptionSplit = new SplitText(description, {
        type: 'lines',
        mask: 'lines',
        smartWrap: true,
        linesClass: 'line++',
      })
    } catch (e) {
      descriptionSplit = null
    }
  }
  
  const tl = gsap.timeline({
    onComplete: () => {
      if (titleSplit?.revert) { try { titleSplit.revert() } catch (e) {} }
      if (descriptionSplit?.revert) { try { descriptionSplit.revert() } catch (e) {} }
      storedTitleSplit = null
      storedDescriptionSplit = null
      
      // Reset elements
      gsap.set(section, { opacity: 0, y: 20, visibility: 'inherit', clearProps: 'transform' })
      if (title) gsap.set(title, { opacity: 0, y: 20, visibility: 'inherit', clearProps: 'transform' })
      if (description) gsap.set(description, { opacity: 0, y: 10, visibility: 'inherit', clearProps: 'transform' })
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
  
  if (descriptionSplit?.lines && descriptionSplit.lines.length > 0) {
    tl.to(descriptionSplit.lines, {
      yPercent: -100,
      autoAlpha: 0,
      duration: contentDuration,
      stagger: { amount: 0.2, from: 'end' },
      ease: 'power2.in'
    }, 0)
  }
  if (description) {
    tl.to(description, { autoAlpha: 0, duration: contentDuration, ease: 'power2.in' }, 0)
  }
  
  const containerDelay = contentDuration * 0.85
  tl.to(section, {
    autoAlpha: 0,
    scale: 0.9,
    y: -20,
    rotation: 2,
    duration: 0.45,
    ease: 'power2.in'
  }, containerDelay)
  
  await tl.then()
}

onMounted(() => {
  motionController.register({
    enter: performEnterAnimation,
    exit: performExitAnimation
  })
  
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
  if (storedDescriptionSplit?.revert) { try { storedDescriptionSplit.revert() } catch (e) {} }
  storedTitleSplit = null
  storedDescriptionSplit = null
  storedElements = { section: null, title: null, description: null }
})
</script>

<style scoped>
/* SplitText mask styles */
::deep(.char) {
  display: inline-block;
  overflow: hidden;
  vertical-align: baseline;
  transform-style: preserve-3d;
  line-height: 0.9;
  white-space: pre-wrap;
}

::deep(.line) {
  overflow: hidden;
}

::deep(h1) {
  line-height: 0.9 !important;
  display: block;
  min-height: 1.8em;
  margin: 0 !important;
}
</style>
