<template>
  <section class="space-y-4">
    <div ref="titleWrapperRef" class="overflow-hidden">
      <UiTitle ref="titleRef" as="h2" size="lg" weight="bold" class="text-2xl sm:text-3xl font-bold text-foreground">
        Featured
      </UiTitle>
    </div>

    <UiBentoBox ref="sectionBoxRef" container backdrop border shadow padding="lg" rounded="2xl"
      :className="'opacity-0 scale-95 translate-y-6'">
      <div ref="gridRef" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <NuxtLink v-for="(playground, index) in playgrounds" :key="playground.id" :to="`/playground/${playground.slug}`"
          class="group block">
          <UiBentoBox :ref="el => setCardRef(el, index)" :size="'lg'" :variant="getVariant(index)" :hover="true"
            :className="'flex-col items-start justify-between h-full opacity-0 scale-90 -rotate-3'">
            <div class="w-full">
              <div v-if="playground.previewImageUrl"
                class="mb-4 rounded-lg overflow-hidden aspect-video bg-muted relative">
                <NuxtImg 
                  :src="getImageUrl(playground.previewImageUrl)" 
                  :alt="playground.title"
                  width="400"
                  height="225"
                  fit="cover"
                  quality="80"
                  format="webp"
                  loading="lazy"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                />
                <div class="absolute top-3 right-3 flex gap-2">
                  <span :class="[
                    'px-2 py-1 text-xs font-medium rounded-full',
                    playground.isVueComponent ? 'bg-primary/20 text-primary' : 'bg-secondary/20 text-blue-500'
                  ]">
                    {{ playground.codeType }}
                  </span>
                  <span v-if="playground.requiresSubscription"
                    class="px-2 py-1 text-xs font-medium rounded-full bg-amber-500/20 text-amber-500 flex items-center gap-1">
                    <Icon name="heroicons:lock-closed" class="w-3 h-3" />
                    Premium
                  </span>
                </div>
              </div>
              <div v-else class="mb-4 rounded-lg aspect-video bg-muted flex items-center justify-center relative">
                <Icon name="heroicons:code-bracket" class="w-12 h-12 text-muted-foreground" />
                <div class="absolute top-3 right-3 flex gap-2">
                  <span :class="[
                    'px-2 py-1 text-xs font-medium rounded-full',
                    playground.isVueComponent ? 'bg-primary/20 text-primary' : 'bg-secondary/20 text-blue-500'
                  ]">
                    {{ playground.codeType }}
                  </span>
                  <span v-if="playground.requiresSubscription"
                    class="px-2 py-1 text-xs font-medium rounded-full bg-amber-500/20 text-amber-500 flex items-center gap-1">
                    <Icon name="heroicons:lock-closed" class="w-3 h-3" />
                    Premium
                  </span>
                </div>
              </div>
              <div class="flex items-center gap-2 mb-3">
                <span class="px-2 py-1 text-xs font-medium rounded-full bg-primary/20 text-primary">
                  {{ playground.category }}
                </span>
                <span v-if="playground.isFeatured"
                  class="px-2 py-1 text-xs font-medium rounded-full bg-amber-500/20 text-amber-500">
                  Featured
                </span>
              </div>
              <h3
                class="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                {{ playground.title }}
              </h3>
              <p class="text-sm text-muted-foreground line-clamp-3 mb-4">
                {{ playground.description }}
              </p>
            </div>
            <div class="flex items-center justify-between w-full text-xs text-muted-foreground">
              <span class="flex items-center gap-1">
                <Icon name="heroicons:eye" class="w-4 h-4" />
                {{ playground.viewCount }}
              </span>
              <span class="flex items-center gap-1">
                <Icon name="heroicons:heart" class="w-4 h-4" />
                {{ playground.likeCount }}
              </span>
              <span v-if="playground.publishedAt" class="flex items-center gap-1">
                <Icon name="heroicons:calendar" class="w-4 h-4" />
                {{ formatDate(playground.publishedAt) }}
              </span>
            </div>
          </UiBentoBox>
        </NuxtLink>
      </div>
    </UiBentoBox>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useNuxtApp } from '#app'
import { useMotionController } from '../../composables/useMotionController'
import type { Playground } from '~/../../shared/types'

interface Props {
  playgrounds: Playground[]
}

defineProps<Props>()

const motionController = useMotionController('playgroundGrid')
const nuxtApp = useNuxtApp()
const config = useRuntimeConfig()
const apiBase = config.public.apiBase

const sectionBoxRef = ref<any>(null)
const titleWrapperRef = ref<HTMLElement | null>(null)
const titleRef = ref<any>(null)
const gridRef = ref<HTMLElement | null>(null)
const cardRefs = ref<(any | null)[]>([])

function setCardRef(el: any, index: number) {
  if (!el) return
  if (!cardRefs.value) cardRefs.value = []
  cardRefs.value[index] = el as any
}

let storedTitleSplit: any = null
let storedElements: {
  box: HTMLElement | null
  title: HTMLElement | null
  cards: HTMLElement[]
} = {
  box: null,
  title: null,
  cards: []
}

const resolveEl = (maybeEl: any): HTMLElement | null => {
  if (!maybeEl) return null
  if (maybeEl instanceof HTMLElement) return maybeEl
  if ((maybeEl as any)?.$el instanceof HTMLElement) return (maybeEl as any).$el
  if ((maybeEl as any)?.el instanceof HTMLElement) return (maybeEl as any).el
  return null
}

const getImageUrl = (url?: string | null): string => {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `${apiBase}${url}`
}

const formatDate = (dateString?: string): string => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const getVariant = (index: number): 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'default' => {
  const variants: Array<'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'default'> = [
    'primary',
    'secondary',
    'success',
    'info',
    'warning',
    'default'
  ]
  return variants[index % variants.length] || 'default'
}

/**
 * Get DOM elements from Vue refs
 */
function getElements() {
  const box = resolveEl(sectionBoxRef.value)
  const titleComponent = titleRef.value as any
  const title = titleComponent?.el || titleComponent?.$el || (titleWrapperRef.value?.querySelector('h2, h3, h4') as HTMLElement)
  const cards = cardRefs.value.map(resolveEl).filter(Boolean) as HTMLElement[]
  
  if (!box || !title) return null
  
  return { box, title, cards }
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
    console.error('[PlaygroundGrid] GSAP not available')
    return
  }
  
  const elements = storedElements.box ? storedElements : getElements()
  if (!elements) {
    console.error('[PlaygroundGrid] Elements not ready')
    throw new Error('Elements not ready')
  }
  
  const { box, title, cards } = elements
  storedElements = elements
  
  // Cleanup old splits
  if (storedTitleSplit?.revert) { try { storedTitleSplit.revert() } catch (e) {} }
  storedTitleSplit = null
  
  // Reset transforms
  gsap.set(box, { opacity: 0, scale: 0.95, y: 24, x: 0, clearProps: 'transform' })
  if (title) gsap.set(title, { opacity: 0, yPercent: 120, rotationX: -90, x: 0, clearProps: 'transform' })
  if (cards.length > 0) {
    gsap.set(cards, { opacity: 0, y: 20, scale: 0.9, rotation: -3, x: 0, clearProps: 'transform' })
  }
  
  // Create fresh splits
  storedTitleSplit = title ? createTitleSplit(gsap, SplitText, title) : null
  
  const tl = gsap.timeline()
  
  tl.to(box, {
    opacity: 1,
    scale: 1,
    y: 0,
    duration: 0.6,
    ease: 'power3.out'
  })
  
  if (storedTitleSplit?.chars && storedTitleSplit.chars.length > 0) {
    tl.to(title, { opacity: 1, duration: 0.001 }, '-=0.35')
    tl.to(storedTitleSplit.chars, {
      opacity: 1,
      yPercent: 0,
      rotationX: 0,
      duration: 0.5,
      stagger: { amount: 0.35, from: 'start' },
      ease: 'power3.out',
      onComplete: () => {
        if (storedTitleSplit?.chars) {
          storedTitleSplit.chars.forEach((char: HTMLElement) => {
            gsap.set(char, { opacity: 1, yPercent: 0, rotationX: 0 })
          })
        }
      }
    }, '-=0.35')
  } else if (title) {
    tl.to(title, {
      opacity: 1,
      y: 0,
      duration: 0.45,
      ease: 'power2.out'
    }, '-=0.25')
  }
  
  if (cards.length > 0) {
    tl.to(cards, {
      opacity: 1,
      y: 0,
      scale: 1,
      rotation: 0,
      duration: 0.45,
      stagger: 0.06,
      ease: 'power2.out'
    }, '-=0.35')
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
  
  const { box, title, cards } = storedElements
  if (!box) return
  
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
      gsap.set(box, { opacity: 0, scale: 0.95, y: 24, visibility: 'inherit', clearProps: 'transform' })
      if (title) gsap.set(title, { opacity: 0, y: 10, visibility: 'inherit', clearProps: 'transform' })
      if (cards.length > 0) {
        gsap.set(cards, { opacity: 0, y: 20, scale: 0.9, rotation: -3, visibility: 'inherit', clearProps: 'transform' })
      }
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
  } else if (title) {
    tl.to(title, { y: -10, autoAlpha: 0, duration: contentDuration, ease: 'power2.in' }, 0)
  }
  
  if (cards.length > 0) {
    tl.to(cards, {
      y: -12,
      scale: 0.9,
      autoAlpha: 0,
      duration: contentDuration,
      stagger: 0.06,
      ease: 'back.in(1.6)'
    }, 0)
  }
  
  tl.to(box, {
    autoAlpha: 0,
    scale: 0.85,
    y: -28,
    rotation: 4,
    duration: 0.5,
    ease: 'power2.in'
  }, contentDuration * 0.85)
  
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
  storedElements = { box: null, title: null, cards: [] }
})
</script>

<style scoped>
::deep(.char) {
  display: inline-block;
  overflow: hidden;
  vertical-align: baseline;
  transform-style: preserve-3d;
  line-height: 0.9;
  white-space: pre-wrap;
}
</style>
