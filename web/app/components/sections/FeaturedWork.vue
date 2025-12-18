<template>
  <!-- Creative Grid Section -->
  <section class="w-full">
    <div class="px-4 sm:px-6">
      <UiBentoBox
        ref="sectionBoxRef"
        container
        backdrop
        border
        shadow
        padding="lg"
        rounded="2xl"
        :className="`${homeData.sections.featuredWork.background} opacity-0 scale-95 translate-y-6`"
      >
        <!-- Header -->
        <div class="mb-6">
          <UiTitle ref="sectionTitleRef" as="h2" size="md" weight="semibold" class="mb-3">
            {{ homeData.sections.featuredWork.title }}
          </UiTitle>
          <p ref="sectionDescRef" class="text-sm text-muted-foreground max-w-2xl leading-relaxed">
            {{ homeData.sections.featuredWork.description }}
          </p>
        </div>

        <!-- Creative Grid Layout -->
        <div v-if="pending" class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div v-for="i in 5" :key="i" class="aspect-video rounded-xl bg-muted animate-pulse" />
        </div>
        <div v-else-if="error" class="text-center py-12">
          <Icon name="heroicons:exclamation-triangle" class="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p class="text-muted-foreground">Unable to load featured projects</p>
          <p class="text-xs text-muted-foreground mt-2">API may be unavailable</p>
        </div>
        <div v-else-if="featuredProjects && featuredProjects.length > 0" class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- Large Featured Card (First Project) -->
        <NuxtLink
          v-if="featuredProjects[0]"
          :to="`/projects/${featuredProjects[0].slug}`"
          class="md:col-span-2 aspect-video rounded-xl overflow-hidden group relative"
        >
          <UiBentoBox
            :variant="getVariant(0)"
            size="full"
            padding="none"
            rounded="xl"
            className="h-full flex-col items-start justify-end p-6 relative"
            hover
          >
            <div v-if="featuredProjects[0].imageUrl" class="absolute inset-0 z-0 rounded-xl overflow-hidden">
              <NuxtImg
                :src="getImageUrl(featuredProjects[0].imageUrl)"
                :alt="featuredProjects[0].title"
                width="800"
                height="450"
                fit="cover"
                quality="80"
                format="webp"
                preload
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div class="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent" />
            </div>
            <div class="relative z-10 w-full">
              <div class="flex items-center gap-2 mb-2">
                <span class="px-2 py-1 text-xs font-medium rounded-full bg-primary/30 text-primary backdrop-blur-sm">
                  {{ featuredProjects[0].category }}
                </span>
                <span v-if="featuredProjects[0].isFeatured" class="px-2 py-1 text-xs font-medium rounded-full bg-amber-500/30 text-amber-300 backdrop-blur-sm">
                  Featured
                </span>
              </div>
              <h3 class="text-xl font-bold text-white mb-2 group-hover:text-primary transition-colors line-clamp-2">
                {{ featuredProjects[0].title }}
              </h3>
              <p class="text-sm text-white/80 line-clamp-2">
                {{ featuredProjects[0].description }}
              </p>
            </div>
          </UiBentoBox>
        </NuxtLink>

        <!-- Small Card 1 (Second Project) -->
        <NuxtLink
          v-if="featuredProjects[1]"
          :to="`/projects/${featuredProjects[1].slug}`"
          class="aspect-square rounded-xl overflow-hidden group relative"
        >
          <UiBentoBox
            :variant="getVariant(1)"
            size="full"
            padding="none"
            rounded="xl"
            className="h-full flex-col items-start justify-end p-4 relative"
            hover
          >
            <div v-if="featuredProjects[1].imageUrl" class="absolute inset-0 z-0 rounded-xl overflow-hidden">
              <NuxtImg
                :src="getImageUrl(featuredProjects[1].imageUrl)"
                :alt="featuredProjects[1].title"
                width="400"
                height="400"
                fit="cover"
                quality="80"
                format="webp"
                loading="lazy"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div class="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent" />
            </div>
            <div class="relative z-10 w-full">
              <span class="px-2 py-1 text-xs font-medium rounded-full bg-primary/30 text-primary backdrop-blur-sm mb-2 inline-block">
                {{ featuredProjects[1].category }}
              </span>
              <h3 class="text-sm font-bold text-white mb-1.5 group-hover:text-primary transition-colors line-clamp-2">
                {{ featuredProjects[1].title }}
              </h3>
              <p class="text-xs text-white/70 line-clamp-2">
                {{ featuredProjects[1].description }}
              </p>
            </div>
          </UiBentoBox>
        </NuxtLink>

        <!-- Small Card 2 (Third Project) -->
        <NuxtLink
          v-if="featuredProjects[2]"
          :to="`/projects/${featuredProjects[2].slug}`"
          class="aspect-square rounded-xl overflow-hidden group relative"
        >
          <UiBentoBox
            :variant="getVariant(2)"
            size="full"
            padding="none"
            rounded="xl"
            className="h-full flex-col items-start justify-end p-4 relative"
            hover
          >
            <div v-if="featuredProjects[2].imageUrl" class="absolute inset-0 z-0 rounded-xl overflow-hidden">
              <NuxtImg
                :src="getImageUrl(featuredProjects[2].imageUrl)"
                :alt="featuredProjects[2].title"
                width="400"
                height="400"
                fit="cover"
                quality="80"
                format="webp"
                loading="lazy"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div class="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent" />
            </div>
            <div class="relative z-10 w-full">
              <span class="px-2 py-1 text-xs font-medium rounded-full bg-primary/30 text-primary backdrop-blur-sm mb-2 inline-block">
                {{ featuredProjects[2].category }}
              </span>
              <h3 class="text-sm font-bold text-white mb-1.5 group-hover:text-primary transition-colors line-clamp-2">
                {{ featuredProjects[2].title }}
              </h3>
              <p class="text-xs text-white/70 line-clamp-2">
                {{ featuredProjects[2].description }}
              </p>
            </div>
          </UiBentoBox>
        </NuxtLink>

        <!-- Medium Card (Fourth Project) -->
        <NuxtLink
          v-if="featuredProjects[3]"
          :to="`/projects/${featuredProjects[3].slug}`"
          class="md:col-span-2 aspect-video rounded-xl overflow-hidden group relative"
        >
          <UiBentoBox
            :variant="getVariant(3)"
            size="full"
            padding="none"
            rounded="xl"
            className="h-full flex-col items-start justify-end p-6 relative"
            hover
          >
            <div v-if="featuredProjects[3].imageUrl" class="absolute inset-0 z-0 rounded-xl overflow-hidden">
              <NuxtImg
                :src="getImageUrl(featuredProjects[3].imageUrl)"
                :alt="featuredProjects[3].title"
                width="400"
                height="400"
                fit="cover"
                quality="80"
                format="webp"
                loading="lazy"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div class="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent" />
            </div>
            <div class="relative z-10 w-full">
              <div class="flex items-center gap-2 mb-2">
                <span class="px-2 py-1 text-xs font-medium rounded-full bg-primary/30 text-primary backdrop-blur-sm">
                  {{ featuredProjects[3].category }}
                </span>
              </div>
              <h3 class="text-lg font-bold text-white mb-2 group-hover:text-primary transition-colors line-clamp-2">
                {{ featuredProjects[3].title }}
              </h3>
              <p class="text-sm text-white/80 line-clamp-2">
                {{ featuredProjects[3].description }}
              </p>
            </div>
          </UiBentoBox>
        </NuxtLink>

        <!-- Small Card 3 (Fifth Project) -->
        <NuxtLink
          v-if="featuredProjects[4]"
          :to="`/projects/${featuredProjects[4].slug}`"
          class="aspect-square rounded-xl overflow-hidden group relative"
        >
          <UiBentoBox
            :variant="getVariant(4)"
            size="full"
            padding="none"
            rounded="xl"
            className="h-full flex-col items-start justify-end p-4 relative"
            hover
          >
            <div v-if="featuredProjects[4].imageUrl" class="absolute inset-0 z-0 rounded-xl overflow-hidden">
              <NuxtImg
                :src="getImageUrl(featuredProjects[4].imageUrl)"
                :alt="featuredProjects[4].title"
                width="400"
                height="400"
                fit="cover"
                quality="80"
                format="webp"
                loading="lazy"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div class="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent" />
            </div>
            <div class="relative z-10 w-full">
              <span class="px-2 py-1 text-xs font-medium rounded-full bg-primary/30 text-primary backdrop-blur-sm mb-2 inline-block">
                {{ featuredProjects[4].category }}
              </span>
              <h3 class="text-sm font-bold text-white mb-1.5 group-hover:text-primary transition-colors line-clamp-2">
                {{ featuredProjects[4].title }}
              </h3>
              <p class="text-xs text-white/70 line-clamp-2">
                {{ featuredProjects[4].description }}
              </p>
            </div>
          </UiBentoBox>
        </NuxtLink>
      </div>
        <div v-else-if="!pending && !error" class="text-center py-12">
          <Icon name="heroicons:folder" class="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p class="text-muted-foreground">No featured projects yet</p>
        </div>
      </UiBentoBox>
    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * FeaturedWork Component - Motion Controller Integration
 * 
 * Uses the same animation architecture as Hero:
 * - playEnter() and playExit() methods
 * - Registers with motion controller
 * - Works with menu toggle and page transitions
 */

import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useNuxtApp } from '#app'
import { useMotionController } from '../../composables/useMotionController'
import { useIntroLoader } from '../../composables/useIntroLoader'
import type { Project } from '~/../../shared/types'
import homeData from '../../data/home.json'

const { isIntroLoaderComplete } = useIntroLoader()
const motionController = useMotionController('featuredWork')
const nuxtApp = useNuxtApp()

const config = useRuntimeConfig()
const apiBase = config.public.apiBase
const sectionBoxRef = ref<any>(null)
const sectionTitleRef = ref<any>(null)
const sectionDescRef = ref<HTMLElement | null>(null)

// Store SplitText instances for exit animation
let storedTitleSplit: any = null
let storedDescSplit: any = null

// Store actual DOM elements for exit animation
let storedElements: {
  box: HTMLElement | null
  title: HTMLElement | null
  desc: HTMLElement | null
} = {
  box: null,
  title: null,
  desc: null
}

// Fetch featured projects
const { data: projects, pending, error } = useFetch<Project[]>(
  `${apiBase}/api/projects/featured`,
  {
    default: () => [],
    server: false, // Fetch on client-side only to avoid blocking SSR
    lazy: true // Don't block page rendering
  }
)

const featuredProjects = computed(() => {
  return projects.value?.slice(0, 5) || []
})

// Get full image URL
const getImageUrl = (url?: string | null): string => {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `${apiBase}${url}`
}

// Get variant based on index to cycle through different colors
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

// ScrollTrigger animations matching Hero style
let scrollTriggers: any[] = []

const resolveEl = (maybeEl: any): HTMLElement | null => {
  if (!maybeEl) return null
  if (maybeEl instanceof HTMLElement) return maybeEl
  if ((maybeEl as any)?.$el instanceof HTMLElement) return (maybeEl as any).$el
  if ((maybeEl as any)?.el instanceof HTMLElement) return (maybeEl as any).el
  return null
}

function setupScrollAnimation() {
  if (import.meta.server) return
  
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  const SplitText = nuxtApp.$SplitText as any
  // ScrollTrigger is available via the Nuxt GSAP plugin
  const ScrollTrigger = (nuxtApp as any).$ScrollTrigger || (gsap as any).ScrollTrigger
  
  if (!gsap || !ScrollTrigger) {
    console.warn('[FeaturedWork] GSAP or ScrollTrigger not available')
    return
  }
  
  // Cleanup existing ScrollTriggers
  scrollTriggers.forEach((st) => {
    if (st?.scrollTrigger) st.scrollTrigger.kill()
    if (st?.kill) st.kill()
  })
  scrollTriggers = []
    
    nextTick(() => {
      const box = resolveEl(sectionBoxRef.value)
      const titleComponent = sectionTitleRef.value as any
      const title = titleComponent?.el || titleComponent?.$el || (box?.querySelector('h2') as HTMLElement)
      const desc = sectionDescRef.value
      
      if (!box || !title) return
      
      // Split title with mask (matching Hero)
      let titleSplit: any = null
      try {
        if (SplitText) {
          gsap.set(title, { lineHeight: '0.9' })
          titleSplit = new SplitText(title, {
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
        }
      } catch (e) {
        titleSplit = null
      }
      
      // Split description with lines mask
      let descSplit: any = null
      try {
        if (SplitText && desc) {
          descSplit = new SplitText(desc, {
            type: 'lines',
            mask: 'lines',
            smartWrap: true,
            linesClass: 'line++',
          })
          if (descSplit.lines && descSplit.lines.length > 0) {
            gsap.set(descSplit.lines, {
              opacity: 0,
              yPercent: 100
            })
          }
        }
      } catch (e) {
        descSplit = null
      }
      
      // Create timeline with ScrollTrigger
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: box,
          start: 'top 80%',
          once: true
        }
      })
      
      // 1. Fade in container with scale (matching Hero/IntroLoader exactly)
      // Animate from Tailwind initial state (opacity-0 scale-95 translate-y-6)
      tl.fromTo(box, 
        {
          opacity: 0,
          scale: 0.95,
          y: 24
        },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.6,
          ease: 'power3.out'
        }
      )
      
      // 2. Animate title chars with stagger and 3D rotation (matching Hero/IntroLoader exactly)
      if (titleSplit && titleSplit.chars) {
        tl.to(titleSplit.chars, {
          opacity: 1,
          yPercent: 0,
          rotationX: 0,
          duration: 0.5,
          stagger: {
            amount: 0.4,
            from: 'start'
          },
          ease: 'power3.out'
        }, '-=0.3')
      }
      
      // 3. Animate description lines (matching Hero paragraph exactly)
      if (descSplit && descSplit.lines) {
        tl.to(descSplit.lines, {
          opacity: 1,
          yPercent: 0,
          duration: 0.5,
          stagger: {
            amount: 0.3,
            from: 'start'
          },
          ease: 'power2.out'
        }, '-=0.3')
      } else if (desc) {
        tl.fromTo(desc,
          {
            opacity: 0,
            y: 10
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: 'power2.out'
          }, '-=0.2')
      }
      
      // Store split instances for exit animation
      storedTitleSplit = titleSplit
      storedDescSplit = descSplit
      
      // Store DOM elements for exit animation
      storedElements = { box, title, desc }
      console.log('[FeaturedWork] Stored DOM elements for exit')
      
      scrollTriggers.push(tl)
    })
}

/**
 * Exit Animation Execution
 * Resets to initial state after completion
 */
async function performExitAnimation(): Promise<void> {
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  const SplitText = nuxtApp.$SplitText as any

  if (!gsap || !storedElements.box) return

  const { box, title, desc } = storedElements

  const tl = gsap.timeline({
    onComplete: () => {
      // Cleanup splits
      if (storedTitleSplit?.revert) {
        try { storedTitleSplit.revert() } catch (e) {}
      }
      if (storedDescSplit?.revert) {
        try { storedDescSplit.revert() } catch (e) {}
      }
      storedTitleSplit = null
      storedDescSplit = null
      
      // Reset to initial enter state
      gsap.set(box, { opacity: 0, scale: 0.95, y: 24, visibility: 'inherit' })
      if (title) gsap.set(title, { opacity: 0, y: 20, visibility: 'inherit' })
      if (desc) gsap.set(desc, { opacity: 0, y: 10, visibility: 'inherit' })
      console.log('[FeaturedWork] Elements reset to initial enter state')
    }
  })

    const contentDuration = 0.5
    const contentStagger = 0.2

    // Use stored splits or create new ones
    let titleSplit = storedTitleSplit
    let descSplit = storedDescSplit

    if (!titleSplit && SplitText && title) {
      try {
        console.log('[FeaturedWork] Creating new title SplitText')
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

    if (!descSplit && SplitText && desc) {
      try {
        console.log('[FeaturedWork] Creating new desc SplitText')
        descSplit = new SplitText(desc, { 
          type: 'lines',
          mask: 'lines',
          smartWrap: true,
          linesClass: 'line++',
        })
      } catch (e) {
        descSplit = null
      }
    }

    // 1. Title chars mask away
    if (titleSplit && titleSplit.chars && titleSplit.chars.length > 0) {
      console.log('[FeaturedWork] Animating title with SplitText:', titleSplit.chars.length, 'chars')
      tl.to(titleSplit.chars, {
        yPercent: -120,
        rotationX: 90,
        autoAlpha: 0,
        duration: contentDuration,
        stagger: {
          amount: contentStagger,
          from: 'end'
        },
        ease: 'power2.in'
      }, 0)
    }
    // Always fade title element
    if (title) {
      tl.to(title, {
        autoAlpha: 0,
        duration: contentDuration,
        ease: 'power2.in'
      }, 0)
    }

    // 2. Description lines mask away
    if (descSplit && descSplit.lines && descSplit.lines.length > 0) {
      console.log('[FeaturedWork] Animating desc with SplitText:', descSplit.lines.length, 'lines')
      tl.to(descSplit.lines, {
        yPercent: -100,
        autoAlpha: 0,
        duration: contentDuration,
        stagger: {
          amount: 0.15,
          from: 'end'
        },
        ease: 'power2.in'
      }, 0)
    }
    // Always fade desc element
    if (desc) {
      tl.to(desc, {
        autoAlpha: 0,
        duration: contentDuration,
        ease: 'power2.in'
      }, 0)
    }

    // 3. Project cards fade and scale out
    const projectCards = box.querySelectorAll('a')
    console.log('[FeaturedWork] Found project cards:', projectCards.length)
    if (projectCards.length > 0) {
      tl.to(projectCards, {
        scale: 0.85,
        autoAlpha: 0,
        y: -25,
        duration: contentDuration,
        stagger: 0.05,
        ease: 'power2.in'
      }, 0)
    }

    // 4. Container fades and scales - starts after content is mostly done
    const containerDelay = contentDuration * 0.85
    console.log('[FeaturedWork] Container will animate at:', containerDelay)
    
    tl.to(box, {
      autoAlpha: 0,
      scale: 0.85,
      y: -40,
      rotation: 4,
      duration: 0.5,
      ease: 'power2.in'
    }, containerDelay)

    await tl.then()
}

/**
 * Enter Animation Execution
 * (Extracted from ScrollTrigger setup)
 */
async function performEnterAnimation(): Promise<void> {
  const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
  const SplitText = nuxtApp.$SplitText as any
  if (!gsap) return

  const box = resolveEl(sectionBoxRef.value)
  const titleComponent = sectionTitleRef.value as any
  const title = titleComponent?.el || titleComponent?.$el || (box?.querySelector('h2') as HTMLElement)
  const desc = sectionDescRef.value

  if (!box || !title || !desc) {
    console.error('[FeaturedWork] Elements not ready for enter animation')
    return
  }

  storedElements = { box, title, desc }

  // Cleanup old splits if they exist
  if (storedTitleSplit?.revert) {
    try { storedTitleSplit.revert() } catch (e) {}
  }
  if (storedDescSplit?.revert) {
    try { storedDescSplit.revert() } catch (e) {}
  }

  // Create splits with error handling
  let titleSplit: any = null
  let descSplit: any = null
  
  try {
    if (title && SplitText) {
      titleSplit = new SplitText(title, { type: 'chars', mask: 'chars', smartWrap: true, charsClass: 'char++' })
      if (titleSplit?.chars) {
        gsap.set(titleSplit.chars, { opacity: 0, yPercent: 120, rotationX: -90 })
      }
    }
  } catch (e) {
    console.warn('[FeaturedWork] Failed to create title split:', e)
    titleSplit = null
  }

  try {
    if (desc && SplitText) {
      descSplit = new SplitText(desc, { type: 'lines', mask: 'lines', smartWrap: true, linesClass: 'line++' })
      if (descSplit?.lines) {
        gsap.set(descSplit.lines, { opacity: 0, yPercent: 100 })
      }
    }
  } catch (e) {
    console.warn('[FeaturedWork] Failed to create desc split:', e)
    descSplit = null
  }

  storedTitleSplit = titleSplit
  storedDescSplit = descSplit

  const tl = gsap.timeline()

  // Box comes in - this MUST complete
  // Reset to initial state first (ensure no leftover rotation from exit)
  gsap.set(box, { 
    opacity: 0, 
    scale: 0.95, 
    y: 24, 
    rotation: 0,
    visibility: 'inherit'
  })
  
  // Animate to final state - use fromTo to ensure clean animation
  tl.fromTo(box, 
    { opacity: 0, scale: 0.95, y: 24, rotation: 0 },
    { 
      opacity: 1, 
      scale: 1, 
      y: 0, 
      rotation: 0,
      duration: 0.6, 
      ease: 'power3.out'
    }
  )

  // Title
  if (titleSplit?.chars && titleSplit.chars.length > 0) {
    tl.to(title, { opacity: 1, duration: 0.001 }, '-=0.3')
    tl.to(titleSplit.chars, { 
      opacity: 1, 
      yPercent: 0, 
      rotationX: 0, 
      duration: 0.5, 
      stagger: { amount: 0.3, from: 'start' }, 
      ease: 'power3.out' 
    }, '-=0.3')
  } else {
    gsap.set(title, { opacity: 0, y: 20 })
    tl.to(title, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, '-=0.2')
  }

  // Description
  if (descSplit?.lines && descSplit.lines.length > 0) {
    tl.to(desc, { opacity: 1, duration: 0.001 }, '-=0.25')
    tl.to(descSplit.lines, { 
      opacity: 1, 
      yPercent: 0, 
      duration: 0.5, 
      stagger: { amount: 0.2, from: 'start' }, 
      ease: 'power2.out' 
    }, '-=0.3')
  } else {
    gsap.set(desc, { opacity: 0, y: 10 })
    tl.to(desc, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, '-=0.2')
  }

  // Ensure timeline completes
  await tl.then()
  
  console.log('[FeaturedWork] Enter animation complete')
  
  // Re-establish ScrollTrigger after enter animation completes
  // This ensures scroll-based animations work after menu toggle
  setupScrollAnimation()
}

/**
 * Public interface methods
 */
async function playEnter(): Promise<void> {
  console.log('[FeaturedWork] playEnter called')
  await performEnterAnimation()
}

async function playExit(): Promise<void> {
  console.log('[FeaturedWork] playExit called')
  if (!storedElements.box) {
    console.warn('[FeaturedWork] playExit called but no elements stored')
    return
  }
  await performExitAnimation()
}

onMounted(() => {
  console.log('[FeaturedWork] Component mounted, registering motion controller')
  
  // Register with motion controller
  motionController.register({
    enter: playEnter,
    exit: playExit
  })
  
  // Store elements immediately as fallback (in case ScrollTrigger hasn't fired)
  nextTick(() => {
    const box = resolveEl(sectionBoxRef.value)
    const titleComponent = sectionTitleRef.value as any
    const title = titleComponent?.el || titleComponent?.$el || (box?.querySelector('h2') as HTMLElement)
    const desc = sectionDescRef.value
    
    if (box && !storedElements.box) {
      storedElements = { box, title, desc }
      console.log('[FeaturedWork] Stored elements on mount (fallback)')
    }
  })
  
  setupScrollAnimation()
})

onUnmounted(() => {
  console.log('[FeaturedWork] Component unmounting, unregistering motion controller')
  
  // Unregister from motion controller
  motionController.unregister()
  
  // Cleanup ScrollTriggers
  scrollTriggers.forEach((st) => {
    if (st?.scrollTrigger) st.scrollTrigger.kill()
    if (st?.kill) st.kill()
  })
  scrollTriggers = []
  
  // Reset state for clean re-mount
  storedTitleSplit = null
  storedDescSplit = null
  storedElements = {
    box: null,
    title: null,
    desc: null
  }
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

/* Ensure title maintains line-height */
:deep(h2) {
  line-height: 0.9 !important;
  display: block;
}
</style>

