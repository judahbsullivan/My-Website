<template>
  <section class=" min-h-screen">
    <div class="px-4 sm:px-6">
      <UiBentoBox
        ref="bentoBoxRef"
        container
        backdrop
        border
        shadow
        padding="lg"
        rounded="2xl"
        :className="`${homeData.sections.aboutMe.background} opacity-0 scale-95 translate-y-6 -rotate-2`"
      >
        <div ref="titleWrapperRef" class="overflow-hidden mb-6">
          <UiTitle ref="titleRef" as="h2" size="4xl" weight="bold" align="left" class="opacity-0">
            About Me
          </UiTitle>
        </div>
        <div class="space-y-4">
          <div>
            <p ref="taglineRef" class="text-lg sm:text-xl font-semibold text-foreground mb-2 opacity-0 translate-y-4">
              {{ aboutData.header.tagline }}
            </p>
            <p ref="descriptionRef" class="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed opacity-0 translate-y-4">
              {{ aboutData.intro.description }}
            </p>
          </div>
          <div ref="metaRef" class="flex flex-wrap items-center gap-4 pt-4 border-t border-border/50 opacity-0 translate-y-4">
            <div class="flex items-center gap-2 text-sm text-muted-foreground">
              <Icon name="heroicons:map-pin" class="w-4 h-4" />
              <span>{{ aboutData.intro.location }}</span>
            </div>
            <div v-if="aboutData.intro.status" class="px-3 py-1 text-xs font-medium rounded-full bg-success/20 text-success">
              {{ aboutData.intro.status }}
            </div>
          </div>
          <div ref="linksRef" class="flex items-center gap-4 pt-2 opacity-0 translate-y-4">
            <a 
              :href="aboutData.intro.github" 
              target="_blank" 
              rel="noopener noreferrer"
              class="text-sm text-primary hover:underline flex items-center gap-2"
            >
              <Icon name="heroicons:code-bracket-square" class="w-4 h-4" />
              GitHub
            </a>
            <a 
              v-if="aboutData.intro.website"
              :href="aboutData.intro.website" 
              target="_blank" 
              rel="noopener noreferrer"
              class="text-sm text-primary hover:underline flex items-center gap-2"
            >
              <Icon name="heroicons:globe-alt" class="w-4 h-4" />
              Website
            </a>
            <NuxtLink
              to="/about"
              class="text-sm text-primary hover:underline flex items-center gap-2"
            >
              Learn more
              <Icon name="heroicons:arrow-right" class="w-4 h-4" />
            </NuxtLink>
          </div>
        </div>
      </UiBentoBox>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useNuxtApp } from '#app'
import { useMotionController } from '../../composables/useMotionController'
import homeData from '../../data/home.json'
import aboutData from '../../data/about.json'

const motionController = useMotionController('aboutMe')
const nuxtApp = useNuxtApp()

const bentoBoxRef = ref<any>(null)
const titleWrapperRef = ref<HTMLElement | null>(null)
const titleRef = ref<any>(null)
const taglineRef = ref<HTMLElement | null>(null)
const descriptionRef = ref<HTMLElement | null>(null)
const metaRef = ref<HTMLElement | null>(null)
const linksRef = ref<HTMLElement | null>(null)

let storedTitleSplit: any = null
let storedElements: {
  bentoBox: HTMLElement | null
  title: HTMLElement | null
  tagline: HTMLElement | null
  description: HTMLElement | null
  meta: HTMLElement | null
  links: HTMLElement | null
} = {
  bentoBox: null,
  title: null,
  tagline: null,
  description: null,
  meta: null,
  links: null
}

/**
 * Get DOM elements from Vue refs
 */
function getElements() {
  const bentoBox = bentoBoxRef.value?.el || bentoBoxRef.value?.$el || bentoBoxRef.value
  const titleComponent = titleRef.value as any
  const title = titleComponent?.el || titleComponent?.$el || (titleWrapperRef.value?.querySelector('h2') as HTMLElement)
  const tagline = taglineRef.value
  const description = descriptionRef.value
  const meta = metaRef.value
  const links = linksRef.value
  
  if (!bentoBox || !title) return null
  
  return { bentoBox, title, tagline, description, meta, links }
}

/**
 * Create title split for enter animation
 */
function createTitleSplit(gsap: any, SplitText: any, title: HTMLElement): any {
  if (!SplitText || !title) return null
  try {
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
          rotationX: -90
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
  
  const elements = storedElements.bentoBox ? storedElements : getElements()
  if (!elements) return
  
  const { bentoBox, title, tagline, description, meta, links } = elements
  storedElements = elements
  
  // Cleanup old splits
  if (storedTitleSplit?.revert) { try { storedTitleSplit.revert() } catch (e) {} }
  storedTitleSplit = null
  
  // Ensure elements are visible
  gsap.set(bentoBox, { visibility: 'visible' })
  if (title) gsap.set(title, { visibility: 'visible' })
  if (tagline) gsap.set(tagline, { visibility: 'visible' })
  if (description) gsap.set(description, { visibility: 'visible' })
  if (meta) gsap.set(meta, { visibility: 'visible' })
  if (links) gsap.set(links, { visibility: 'visible' })
  
  // Create fresh splits
  storedTitleSplit = title ? createTitleSplit(gsap, SplitText, title) : null
  
  const tl = gsap.timeline()
  
  // 1. Bento box
  tl.to(bentoBox, {
    opacity: 1,
    scale: 1,
    y: 0,
    rotation: 0,
    duration: 0.5,
    ease: 'power2.out'
  })
  
  // 2. Title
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
  
  // 3. Tagline and description
  if (tagline) {
    tl.to(tagline, {
      opacity: 1,
      y: 0,
      duration: 0.4,
      ease: 'power2.out'
    }, '-=0.2')
  }
  if (description) {
    tl.to(description, {
      opacity: 1,
      y: 0,
      duration: 0.4,
      ease: 'power2.out'
    }, '-=0.3')
  }
  
  // 4. Meta and links
  if (meta) {
    tl.to(meta, {
      opacity: 1,
      y: 0,
      duration: 0.3,
      ease: 'power2.out'
    }, '-=0.2')
  }
  if (links) {
    tl.to(links, {
      opacity: 1,
      y: 0,
      duration: 0.3,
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
  
  const { bentoBox, title, tagline, description, meta, links } = storedElements
  if (!bentoBox) return
  
  let titleSplit = storedTitleSplit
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
  
  const tl = gsap.timeline({
    onComplete: () => {
      if (titleSplit?.revert) { try { titleSplit.revert() } catch (e) {} }
      storedTitleSplit = null
      
      // Reset elements
      gsap.set(bentoBox, { opacity: 0, scale: 0.95, y: 24, rotation: -2, visibility: 'inherit', clearProps: 'transform' })
      if (title) gsap.set(title, { opacity: 0, y: 20, visibility: 'inherit', clearProps: 'transform' })
      if (tagline) gsap.set(tagline, { opacity: 0, y: 16, visibility: 'inherit', clearProps: 'transform' })
      if (description) gsap.set(description, { opacity: 0, y: 16, visibility: 'inherit', clearProps: 'transform' })
      if (meta) gsap.set(meta, { opacity: 0, y: 16, visibility: 'inherit', clearProps: 'transform' })
      if (links) gsap.set(links, { opacity: 0, y: 16, visibility: 'inherit', clearProps: 'transform' })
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
  
  if (tagline) {
    tl.to(tagline, { y: -10, autoAlpha: 0, duration: contentDuration, ease: 'power2.in' }, 0)
  }
  if (description) {
    tl.to(description, { y: -10, autoAlpha: 0, duration: contentDuration, ease: 'power2.in' }, 0)
  }
  
  if (meta) {
    tl.to(meta, { y: -8, autoAlpha: 0, duration: contentDuration - 0.1, ease: 'power2.in' }, 0)
  }
  if (links) {
    tl.to(links, { y: -8, autoAlpha: 0, duration: contentDuration - 0.1, ease: 'power2.in' }, 0)
  }
  
  const containerDelay = contentDuration * 0.85
  tl.to(bentoBox, {
    autoAlpha: 0,
    scale: 0.9,
    y: -20,
    rotation: 3,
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
  storedTitleSplit = null
  storedElements = {
    bentoBox: null,
    title: null,
    tagline: null,
    description: null,
    meta: null,
    links: null
  }
})
</script>

<style scoped>
/* SplitText mask styles */
:deep(.char) {
  display: inline-block;
  overflow: hidden;
  vertical-align: baseline;
  transform-style: preserve-3d;
  line-height: 0.9;
  white-space: pre-wrap;
}
</style>

