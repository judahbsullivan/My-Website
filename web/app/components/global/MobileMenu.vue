<template>
  <Teleport to="body">
    <!-- Menu Panel - Bento Box Style (appears below nav, like IntroLoader) -->
    <div
      v-if="isVisible"
      ref="navPanelRef"
      class="fixed top-16 left-0 right-0 bottom-0 z-50 bg-background overflow-y-auto opacity-0 scale-95"
    >
      <div class="w-full px-4 sm:px-6 py-4 sm:py-6">
        <!-- Bento Grid Container - Matching IntroLoader style -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <UiTitle 
            ref="menuTitleRef" 
            as="h3" 
            size="4xl" 
            weight="bold" 
            className="col-span-2 uppercase sm:col-span-4 text-muted-foreground mb-2 opacity-0 translate-y-2.5"
          >
            Menu 
          </UiTitle>
          <!-- Navigation Box - Spans 2 columns -->
          <UiBentoBox
            ref="navBoxRef"
            container
            backdrop
            border
            shadow
            padding="md"
            rounded="xl"
            :className="`col-span-2 flex flex-col justify-between bg-card/90 dark:bg-card/90 border-border/50 opacity-0 scale-80 translate-y-8 -rotate-5`"
          >
            <UiTitle 
              ref="navTitleRef" 
              as="h2" 
              size="lg" 
              weight="medium" 
              className="text-muted-foreground pb-2 opacity-0 translate-y-3 transition transform "
            >
              Navigation
            </UiTitle>
            <div class="grid grid-cols-2 pt-5 sm:grid-cols-3 gap-2">
              <NuxtLink
                v-for="link in navLinks"
                :key="link.to"
                :to="link.to"
                @click="close"
                :class="`nav-link text-xs font-medium text-center p-2 rounded-lg transition-colors ${
                  isActive(link.to) 
                    ? 'bg-primary/20 text-primary border border-primary/30' 
                    : 'bg-muted/50 hover:bg-muted border border-border/30'
                }`"
              >
                {{ link.label }}
              </NuxtLink>
            </div>
          </UiBentoBox>

          <!-- Social Links Box - Spans 2 columns -->
          <UiBentoBox
            ref="socialBoxRef"
            container
            backdrop
            border
            shadow
            padding="md"
            rounded="xl"
            :className="`col-span-2 flex flex-col justify-between bg-primary/15 dark:bg-primary/20 border-primary/30 opacity-0 scale-80 translate-y-8 -rotate-5`"
          >
            <UiTitle 
              ref="socialTitleRef" 
              as="h3" 
              size="lg" 
              weight="medium" 
              className="text-muted-foreground mb-2 opacity-0 translate-y-2.5"
            >
              Connect
            </UiTitle>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <a
                v-for="social in homeData.sections.socialBox.icons.slice(0, 4)"
                :key="social.name"
                :href="social.href || aboutData.intro.github"
                target="_blank"
                rel="noopener noreferrer"
                :class="`social-link text-xs font-medium text-center p-2 rounded-lg transition-colors flex items-center gap-3  border border-border/30 justify-center`" >
                <div :class="`w-4 h-4 rounded-lg ${social.bubbleBg} flex items-center justify-center ${social.bubbleHover}`">
                  <Icon :name="social.icon" :class="`w-4 h-4 ${social.iconColor}`" />
                </div>
                <span class="text-[10px] font-medium text-foreground">{{ social.name }}</span>
              </a>
            </div>
          </UiBentoBox>

          <!-- GitHub Avatar Box -->
          <UiBentoBox
            ref="githubBoxRef"
            container
            backdrop
            border
            shadow
            padding="md"
            rounded="xl"
            :className="`col-span-1 bg-secondary/15 dark:bg-secondary/20 border-secondary/30 opacity-0 scale-80 translate-y-8 -rotate-5`"
          >
            <div v-if="githubAvatar" ref="avatarRef" class="flex flex-col items-center justify-center gap-2 opacity-0 translate-y-2.5">
              <img 
                :src="githubAvatar" 
                alt="Judah Sullivan"
                class="w-10 h-10 rounded-full border-2 border-border"
              />
              <div class="text-center">
                <p ref="githubUsernameRef" class="text-[10px] font-semibold text-foreground opacity-0">judahbsullivan</p>
                <p ref="githubLabelRef" class="text-[9px] text-muted-foreground opacity-0">GitHub</p>
              </div>
            </div>
          </UiBentoBox>

          <!-- GitHub Stats Box -->
          <UiBentoBox
            ref="statsBoxRef"
            container
            backdrop
            border
            shadow
            padding="md"
            rounded="xl"
            :className="`col-span-1 bg-success/15 dark:bg-success/20 border-success/30 opacity-0 scale-80 translate-y-8 -rotate-5`"
          >
            <div ref="statsRef" class="flex flex-col items-center justify-center gap-1.5 opacity-0 translate-y-2.5">
              <Icon name="heroicons:star" class="w-5 h-5 text-orange-500 dark:text-yellow-400" />
              <p ref="starsLabelRef" class="text-[10px] text-muted-foreground text-center opacity-0">Total Stars</p>
              <p ref="starsValueRef" class="text-sm font-bold text-foreground opacity-0">{{ totalStars || '...' }}</p>
            </div>
          </UiBentoBox>

          <!-- Contributions Box -->
          <UiBentoBox
            ref="contribBoxRef"
            container
            backdrop
            border
            shadow
            padding="md"
            rounded="xl"
            :className="`col-span-1 bg-info/15 dark:bg-info/20 border-info/30 opacity-0 scale-80 translate-y-8 -rotate-5`"
          >
            <div ref="contribRef" class="flex flex-col items-center justify-center gap-1.5 opacity-0 translate-y-2.5">
              <Icon name="heroicons:chart-bar" class="w-5 h-5 text-success" />
              <p ref="contribLabelRef" class="text-[10px] text-muted-foreground text-center opacity-0">Contribs</p>
              <p ref="contribValueRef" class="text-sm font-bold text-foreground opacity-0">{{ totalContributions || '...' }}</p>
            </div>
          </UiBentoBox>

          <!-- GitHub Link Box -->
          <UiBentoBox
            ref="githubLinkBoxRef"
            container
            backdrop
            border
            shadow
            padding="md"
            rounded="xl"
            :className="`col-span-1 bg-muted/50 dark:bg-muted/20 border-border/30 opacity-0 scale-80 translate-y-8 -rotate-5`"
          >
            <a
              href="https://github.com/judahbsullivan"
              target="_blank"
              rel="noopener noreferrer"
              ref="githubLinkRef"
              class="flex flex-col items-center justify-center gap-1.5 h-full opacity-0 translate-y-2.5"
            >
              <Icon name="logos:github-icon" class="w-5 h-5 text-foreground" />
              <p class="text-[10px] font-medium text-foreground text-center">View Profile</p>
            </a>
          </UiBentoBox>

        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
/**
 * MobileMenu Component - Bento Box Style with Motion Controller
 * 
 * Uses the same animation architecture as other components:
 * - playEnter() and playExit() methods
 * - Registers with motion controller
 * - Works seamlessly with menu toggle
 */

import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useNuxtApp } from '#app'
import homeData from '../../data/home.json'
import aboutData from '../../data/about.json'

interface Props {
  isOpen: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
}>()

const route = useRoute()
const nuxtApp = useNuxtApp()
const gsap = nuxtApp.$gsap as typeof import('gsap').gsap
const SplitText = nuxtApp.$SplitText as any

// Refs
const navPanelRef = ref<HTMLElement | null>(null)
const menuTitleRef = ref<any>(null)
const navBoxRef = ref<any>(null)
const socialBoxRef = ref<any>(null)
const githubBoxRef = ref<any>(null)
const statsBoxRef = ref<any>(null)
const contribBoxRef = ref<any>(null)
const githubLinkBoxRef = ref<any>(null)
const navTitleRef = ref<any>(null)
const socialTitleRef = ref<any>(null)
const avatarRef = ref<HTMLElement | null>(null)
const statsRef = ref<HTMLElement | null>(null)
const contribRef = ref<HTMLElement | null>(null)
const githubLinkRef = ref<HTMLElement | null>(null)
const githubUsernameRef = ref<HTMLElement | null>(null)
const githubLabelRef = ref<HTMLElement | null>(null)
const starsLabelRef = ref<HTMLElement | null>(null)
const starsValueRef = ref<HTMLElement | null>(null)
const contribLabelRef = ref<HTMLElement | null>(null)
const contribValueRef = ref<HTMLElement | null>(null)

const isVisible = ref(false)

// Store elements for exit animation
let storedElements: {
  navBox: HTMLElement | null
  socialBox: HTMLElement | null
  githubBox: HTMLElement | null
  statsBox: HTMLElement | null
  contribBox: HTMLElement | null
  githubLinkBox: HTMLElement | null
  menuTitle: HTMLElement | null
  navTitle: HTMLElement | null
  socialTitle: HTMLElement | null
  avatar: HTMLElement | null
  stats: HTMLElement | null
  contrib: HTMLElement | null
  githubLink: HTMLElement | null
  githubUsername: HTMLElement | null
  githubLabel: HTMLElement | null
  starsLabel: HTMLElement | null
  starsValue: HTMLElement | null
  contribLabel: HTMLElement | null
  contribValue: HTMLElement | null
} = {
  navBox: null,
  socialBox: null,
  githubBox: null,
  statsBox: null,
  contribBox: null,
  githubLinkBox: null,
  menuTitle: null,
  navTitle: null,
  socialTitle: null,
  avatar: null,
  stats: null,
  contrib: null,
  githubLink: null,
  githubUsername: null,
  githubLabel: null,
  starsLabel: null,
  starsValue: null,
  contribLabel: null,
  contribValue: null
}

// Store SplitText instances
let storedMenuTitleSplit: any = null
let storedNavTitleSplit: any = null
let storedSocialTitleSplit: any = null
let storedGithubUsernameSplit: any = null
let storedGithubLabelSplit: any = null
let storedStarsLabelSplit: any = null
let storedStarsValueSplit: any = null
let storedContribLabelSplit: any = null
let storedContribValueSplit: any = null

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
]

// Fetch GitHub stats (same as WhatIDoAndFacts) - using useLazyFetch to avoid top-level await
const { data: githubStats } = useLazyFetch('https://api.github.com/users/judahbsullivan', {
  default: () => null,
  server: false,
  transform: (data: any) => {
    if (!data) return null
    return {
      avatar_url: data.avatar_url,
      public_repos: data.public_repos,
      followers: data.followers,
      following: data.following,
    }
  }
})

const githubAvatar = computed(() => githubStats.value?.avatar_url || null)

const { data: reposData } = useLazyFetch('https://api.github.com/users/judahbsullivan/repos?per_page=100&sort=updated', {
  default: () => [],
  server: false,
  transform: (data: any[]) => {
    if (!data || !Array.isArray(data)) return []
    return data
  }
})

const totalStars = computed(() => {
  if (!reposData.value || !Array.isArray(reposData.value)) return null
  const stars = reposData.value.reduce((sum: number, repo: any) => sum + (repo.stargazers_count || 0), 0)
  return stars > 0 ? stars.toLocaleString() : '0'
})

const { data: contributionCount } = useLazyFetch('https://github-contributions-api.jogruber.de/v4/judahbsullivan', {
  default: () => null,
  server: false,
  transform: (data: any) => {
    if (!data || !data.contributions) return null
    let total = 0
    const startDate = new Date('2024-02-24')
    if (Array.isArray(data.contributions)) {
      data.contributions.forEach((year: any) => {
        if (year.weeks && Array.isArray(year.weeks)) {
          year.weeks.forEach((week: any) => {
            if (week.contributionDays && Array.isArray(week.contributionDays)) {
              week.contributionDays.forEach((day: any) => {
                if (day.date) {
                  const dayDate = new Date(day.date)
                  if (dayDate >= startDate) {
                    total += day.contributionCount || 0
                  }
                }
              })
            }
          })
        }
      })
    }
    return total > 0 ? total : null
  }
})

const { data: altContributionData } = useLazyFetch('https://github-contributions-api.deno.dev/judahbsullivan.json', {
  default: () => null,
  server: false,
  transform: (data: any) => {
    if (!data) return null
    if (data.total) return data.total
    return null
  }
})

const totalContributions = computed(() => {
  if (contributionCount.value !== null && contributionCount.value !== undefined && contributionCount.value > 0) {
    return contributionCount.value.toLocaleString()
  }
  if (altContributionData.value !== null && altContributionData.value !== undefined && altContributionData.value > 0) {
    return altContributionData.value.toLocaleString()
  }
  return '808'
})

const isActive = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

const close = () => {
  emit('close')
}

const resolveEl = (maybeEl: any): HTMLElement | null => {
  if (!maybeEl) return null
  if (maybeEl instanceof HTMLElement) return maybeEl
  if ((maybeEl as any)?.$el instanceof HTMLElement) return (maybeEl as any).$el
  if ((maybeEl as any)?.el instanceof HTMLElement) return (maybeEl as any).el
  return null
}

/**
 * Exit Animation
 */
async function performExitAnimation(): Promise<void> {
  if (!gsap) return

  const {
    navBox,
    socialBox,
    githubBox,
    statsBox,
    contribBox,
    githubLinkBox,
    menuTitle,
    navTitle,
    socialTitle,
    avatar,
    stats,
    contrib,
    githubLink
  } = storedElements

  const tl = gsap.timeline({
    onComplete: () => {
      // Cleanup SplitText instances
      const splits = [
        storedMenuTitleSplit,
        storedNavTitleSplit,
        storedSocialTitleSplit,
        storedGithubUsernameSplit,
        storedGithubLabelSplit,
        storedStarsLabelSplit,
        storedStarsValueSplit,
        storedContribLabelSplit,
        storedContribValueSplit
      ]
      splits.forEach(split => {
        if (split?.revert) {
          try { split.revert() } catch (e) {}
        }
      })
      storedMenuTitleSplit = null
      storedNavTitleSplit = null
      storedSocialTitleSplit = null
      storedGithubUsernameSplit = null
      storedGithubLabelSplit = null
      storedStarsLabelSplit = null
      storedStarsValueSplit = null
      storedContribLabelSplit = null
      storedContribValueSplit = null

      // Reset all elements to initial enter state (like IntroLoader)
      const allBoxes = [navBox, socialBox, githubBox, statsBox, contribBox, githubLinkBox].filter(Boolean) as HTMLElement[]
      allBoxes.forEach(box => {
        gsap.set(box, { opacity: 0, scale: 0.8, y: 30, rotation: -5, visibility: 'inherit' })
      })
      
      if (menuTitle) gsap.set(menuTitle, { opacity: 0, y: 10, visibility: 'inherit' })
      if (navTitle) gsap.set(navTitle, { opacity: 0, y: 10, visibility: 'inherit' })
      if (socialTitle) gsap.set(socialTitle, { opacity: 0, y: 10, visibility: 'inherit' })
      if (avatar) gsap.set(avatar, { opacity: 0, y: 10, visibility: 'inherit' })
      if (stats) gsap.set(stats, { opacity: 0, y: 10, visibility: 'inherit' })
      if (contrib) gsap.set(contrib, { opacity: 0, y: 10, visibility: 'inherit' })
      if (githubLink) gsap.set(githubLink, { opacity: 0, y: 10, visibility: 'inherit' })

      // Hide menu
      isVisible.value = false
    }
  })

  // 1. Animate out titles with SplitText (chars) - like IntroLoader name chars
  if (storedMenuTitleSplit?.chars) {
    tl.to(storedMenuTitleSplit.chars, {
      opacity: 0,
      yPercent: -120,
      rotationX: 90,
      duration: 0.35,
      stagger: { amount: 0.2, from: 'start' },
      ease: 'power2.in'
    }, 0)
  }

  if (storedNavTitleSplit?.chars) {
    tl.to(storedNavTitleSplit.chars, {
      opacity: 0,
      yPercent: -120,
      rotationX: 90,
      duration: 0.35,
      stagger: { amount: 0.2, from: 'start' },
      ease: 'power2.in'
    }, 0)
  }

  if (storedSocialTitleSplit?.chars) {
    tl.to(storedSocialTitleSplit.chars, {
      opacity: 0,
      yPercent: -120,
      rotationX: 90,
      duration: 0.35,
      stagger: { amount: 0.2, from: 'start' },
      ease: 'power2.in'
    }, 0)
  }

  // 2. Animate out text content with SplitText (lines)
  const textSplits = [
    { split: storedGithubUsernameSplit, element: storedElements.githubUsername },
    { split: storedGithubLabelSplit, element: storedElements.githubLabel },
    { split: storedStarsLabelSplit, element: storedElements.starsLabel },
    { split: storedStarsValueSplit, element: storedElements.starsValue },
    { split: storedContribLabelSplit, element: storedElements.contribLabel },
    { split: storedContribValueSplit, element: storedElements.contribValue }
  ]

  textSplits.forEach(({ split, element }) => {
    if (split?.lines && split.lines.length > 0) {
      tl.to(split.lines, {
        opacity: 0,
        yPercent: -100,
        duration: 0.35,
        stagger: 0.02,
        ease: 'power2.in'
      }, 0)
    } else if (element) {
      // Fallback: animate the element directly
      tl.to(element, {
        opacity: 0,
        y: -10,
        duration: 0.3,
        ease: 'power2.in'
      }, 0)
    }
  })

  // 3. Animate out other content elements
  const contentElements = [avatar, stats, contrib, githubLink].filter(Boolean) as HTMLElement[]
  if (contentElements.length > 0) {
    tl.to(contentElements, {
      opacity: 0,
      y: -10,
      duration: 0.35,
      stagger: 0.06,
      ease: 'power2.in'
    }, 0)
  }

  // 4. Animate out boxes (like IntroLoader exit - reverse order with stagger)
  const allBoxes = [navBox, socialBox, githubBox, statsBox, contribBox, githubLinkBox].filter(Boolean) as HTMLElement[]
  if (allBoxes.length > 0) {
    const reversedBoxes = [...allBoxes].reverse()
    tl.to(reversedBoxes, {
      opacity: 0,
      scale: 0.85,
      y: -25,
      rotation: 8,
      duration: 0.35,
      stagger: { amount: 0.25, from: 'start' },
      ease: 'power2.in'
    }, '-=0.1')
  }

  // 5. Animate panel out (fade and scale, like IntroLoader container)
  if (navPanelRef.value) {
    tl.to(navPanelRef.value, { 
      opacity: 0, 
      scale: 0.92,
      y: -15,
      duration: 0.35, 
      ease: 'power2.in' 
    }, '-=0.25')
  }

  await tl.then()
}

/**
 * Enter Animation
 */
async function performEnterAnimation(): Promise<void> {
  if (!gsap) return

  // Wait for elements to be ready
  let retries = 0
  while (retries < 10) {
    await nextTick()
    const navBox = resolveEl(navBoxRef.value)
    const githubUsername = githubUsernameRef.value
    if (navBox && githubUsername) break
    await new Promise(resolve => setTimeout(resolve, 50))
    retries++
  }

  const navBox = resolveEl(navBoxRef.value)
  const socialBox = resolveEl(socialBoxRef.value)
  const githubBox = resolveEl(githubBoxRef.value)
  const statsBox = resolveEl(statsBoxRef.value)
  const contribBox = resolveEl(contribBoxRef.value)
  const githubLinkBox = resolveEl(githubLinkBoxRef.value)
  // Resolve UiTitle refs (they expose .el)
  const menuTitleComponent = menuTitleRef.value as any
  const menuTitle = menuTitleComponent?.el || menuTitleComponent?.$el || (navPanelRef.value?.querySelector('h3') as HTMLElement)
  const navTitleComponent = navTitleRef.value as any
  const navTitle = navTitleComponent?.el || navTitleComponent?.$el || (navBox?.querySelector('h2') as HTMLElement)
  const socialTitleComponent = socialTitleRef.value as any
  const socialTitle = socialTitleComponent?.el || socialTitleComponent?.$el || (socialBox?.querySelector('h3') as HTMLElement)
  const avatar = avatarRef.value
  const stats = statsRef.value
  const contrib = contribRef.value
  const githubLink = githubLinkRef.value
  const githubUsername = githubUsernameRef.value
  const githubLabel = githubLabelRef.value
  const starsLabel = starsLabelRef.value
  const starsValue = starsValueRef.value
  const contribLabel = contribLabelRef.value
  const contribValue = contribValueRef.value

  // Store elements
  storedElements = {
    navBox,
    socialBox,
    githubBox,
    statsBox,
    contribBox,
    githubLinkBox,
    menuTitle,
    navTitle,
    socialTitle,
    avatar,
    stats,
    contrib,
    githubLink,
    githubUsername,
    githubLabel,
    starsLabel,
    starsValue,
    contribLabel,
    contribValue
  }

  // Reset all elements to initial state (like IntroLoader)
  const allBoxes = [navBox, socialBox, githubBox, statsBox, contribBox, githubLinkBox].filter(Boolean) as HTMLElement[]
  allBoxes.forEach(box => {
    gsap.set(box, { opacity: 0, scale: 0.8, y: 30, rotation: -5, visibility: 'inherit' })
  })
  
  // Helper function to create title split (chars)
  const createTitleSplit = (element: HTMLElement | null): any => {
    if (!element || !SplitText) return null
    
    // Check if element has text content
    if (!element.textContent || element.textContent.trim() === '') {
      gsap.set(element, { opacity: 0, y: 10, visibility: 'inherit' })
      return null
    }
    
    try {
      // Ensure element is visible for SplitText to work - temporarily show it
      const originalOpacity = element.style.opacity
      const originalVisibility = element.style.visibility
      const originalDisplay = element.style.display
      element.style.opacity = '1'
      element.style.visibility = 'visible'
      if (originalDisplay === 'none') element.style.display = 'block'
      
      // Force a reflow to ensure element is laid out
      void element.offsetHeight
      
      gsap.set(element, { lineHeight: '0.9', visibility: 'inherit' })
      const split = new SplitText(element, {
        type: 'chars',
        mask: 'chars',
        smartWrap: true,
        charsClass: 'char++',
      })
      
      // Restore original styles
      element.style.opacity = originalOpacity
      element.style.visibility = originalVisibility
      if (originalDisplay === 'none') element.style.display = originalDisplay
      
      if (split.chars && split.chars.length > 0) {
        split.chars.forEach((char: HTMLElement) => {
          gsap.set(char, { opacity: 0, yPercent: 120, rotationX: -90, lineHeight: '0.9', visibility: 'inherit' })
        })
        return split
      }
      
      // Fallback if no chars created
      gsap.set(element, { opacity: 0, y: 10, visibility: 'inherit' })
      if (split.revert) split.revert()
      return null
    } catch (e) {
      console.warn('[MobileMenu] SplitText failed for title:', element, e)
      // Fallback: simple fade
      gsap.set(element, { opacity: 0, y: 10, visibility: 'inherit' })
      return null
    }
  }

  // Helper function to create text split (lines)
  const createTextSplit = (element: HTMLElement | null): any => {
    if (!element || !SplitText) {
      if (element) gsap.set(element, { opacity: 0, y: 10, visibility: 'inherit' })
      return null
    }
    
    // Check if element has text content
    if (!element.textContent || element.textContent.trim() === '') {
      gsap.set(element, { opacity: 0, y: 10, visibility: 'inherit' })
      return null
    }
    
    try {
      // Ensure element is visible for SplitText to work - temporarily show it
      const originalOpacity = element.style.opacity
      const originalVisibility = element.style.visibility
      const originalDisplay = element.style.display
      element.style.opacity = '1'
      element.style.visibility = 'visible'
      if (originalDisplay === 'none') element.style.display = 'block'
      
      // Force a reflow to ensure element is laid out
      void element.offsetHeight
      
      const split = new SplitText(element, {
        type: 'lines',
        linesClass: 'line++',
      })
      
      // Restore original styles
      element.style.opacity = originalOpacity
      element.style.visibility = originalVisibility
      if (originalDisplay === 'none') element.style.display = originalDisplay
      
      if (split.lines && split.lines.length > 0) {
        split.lines.forEach((line: HTMLElement) => {
          gsap.set(line, { opacity: 0, yPercent: 100, visibility: 'inherit' })
        })
        return split
      }
      
      // Fallback: if no lines, treat as single element
      gsap.set(element, { opacity: 0, y: 10, visibility: 'inherit' })
      if (split.revert) split.revert()
      return null
    } catch (e) {
      console.warn('[MobileMenu] SplitText failed for element:', element, e)
      // Fallback: simple fade
      if (element) gsap.set(element, { opacity: 0, y: 10, visibility: 'inherit' })
      return null
    }
  }

  // Create splits for titles
  storedMenuTitleSplit = createTitleSplit(menuTitle)
  storedNavTitleSplit = createTitleSplit(navTitle)
  storedSocialTitleSplit = createTitleSplit(socialTitle)

  // Create splits for text content
  storedGithubUsernameSplit = createTextSplit(githubUsername)
  storedGithubLabelSplit = createTextSplit(githubLabel)
  storedStarsLabelSplit = createTextSplit(starsLabel)
  storedStarsValueSplit = createTextSplit(starsValue)
  storedContribLabelSplit = createTextSplit(contribLabel)
  storedContribValueSplit = createTextSplit(contribValue)

  // Set initial states for non-SplitText elements
  if (avatar) gsap.set(avatar, { opacity: 0, y: 10, visibility: 'inherit' })
  if (stats) gsap.set(stats, { opacity: 0, y: 10, visibility: 'inherit' })
  if (contrib) gsap.set(contrib, { opacity: 0, y: 10, visibility: 'inherit' })
  if (githubLink) gsap.set(githubLink, { opacity: 0, y: 10, visibility: 'inherit' })

  const masterTl = gsap.timeline()

  // 1. Animate panel/container in (like IntroLoader - fade and scale)
  if (navPanelRef.value) {
    gsap.set(navPanelRef.value, { opacity: 0, scale: 0.9 })
    masterTl.fromTo(navPanelRef.value,
      { opacity: 0, scale: 0.9 },
      { 
        opacity: 1, 
        scale: 1, 
        duration: 0.6, 
        ease: 'power3.out' 
      }
    )
  }

  // 2. Animate boxes in (like IntroLoader - with bounce and stagger)
  if (allBoxes.length > 0) {
    masterTl.fromTo(allBoxes,
      {
        opacity: 0,
        scale: 0.8,
        y: 30,
        rotation: -5
      },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        rotation: 0,
        duration: 0.6,
        stagger: { amount: 0.4, from: 'start', ease: 'power2.out' },
        ease: 'back.out(1.4)'
      },
      '-=0.3'
    )
  }

  // 3. Animate main menu title first (like Hero title)
  if (storedMenuTitleSplit?.chars && storedMenuTitleSplit.chars.length > 0) {
    if (menuTitle) masterTl.to(menuTitle, { opacity: 1, duration: 0.001 }, '-=0.3')
    masterTl.to(storedMenuTitleSplit.chars, {
      opacity: 1,
      yPercent: 0,
      rotationX: 0,
      duration: 0.5,
      stagger: { amount: 0.4, from: 'start' },
      ease: 'power3.out'
    }, '-=0.3')
  } else if (menuTitle) {
    masterTl.fromTo(menuTitle,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
      '-=0.2'
    )
  }

  // 4. Animate section titles (nav and social) with overlap
  if (storedNavTitleSplit?.chars && storedNavTitleSplit.chars.length > 0) {
    if (navTitle) masterTl.to(navTitle, { opacity: 1, duration: 0.001 }, '-=0.25')
    masterTl.to(storedNavTitleSplit.chars, {
      opacity: 1,
      yPercent: 0,
      rotationX: 0,
      duration: 0.5,
      stagger: { amount: 0.4, from: 'start' },
      ease: 'power3.out'
    }, '-=0.25')
  } else if (navTitle) {
    masterTl.fromTo(navTitle,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
      '-=0.2'
    )
  }

  if (storedSocialTitleSplit?.chars && storedSocialTitleSplit.chars.length > 0) {
    if (socialTitle) masterTl.to(socialTitle, { opacity: 1, duration: 0.001 }, '-=0.25')
    masterTl.to(storedSocialTitleSplit.chars, {
      opacity: 1,
      yPercent: 0,
      rotationX: 0,
      duration: 0.5,
      stagger: { amount: 0.4, from: 'start' },
      ease: 'power3.out'
    }, '-=0.25')
  } else if (socialTitle) {
    masterTl.fromTo(socialTitle,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
      '-=0.2'
    )
  }

  // 5. Animate text content with SplitText (lines) - like Hero paragraph
  const textSplits = [
    { split: storedGithubUsernameSplit, element: githubUsername },
    { split: storedGithubLabelSplit, element: githubLabel },
    { split: storedStarsLabelSplit, element: starsLabel },
    { split: storedStarsValueSplit, element: starsValue },
    { split: storedContribLabelSplit, element: contribLabel },
    { split: storedContribValueSplit, element: contribValue }
  ]

  textSplits.forEach(({ split, element }) => {
    if (split?.lines && split.lines.length > 0) {
      if (element) masterTl.to(element, { opacity: 1, duration: 0.001 }, '-=0.3')
      masterTl.to(split.lines, {
        opacity: 1,
        yPercent: 0,
        duration: 0.5,
        stagger: { amount: 0.3, from: 'start' },
        ease: 'power2.out'
      }, '-=0.3')
    } else if (element) {
      // Fallback: animate the element directly
      masterTl.fromTo(element,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
        '-=0.2'
      )
    }
  })

  // 6. Animate other content elements (like IntroLoader text elements)
  const contentElements = [avatar, stats, contrib, githubLink].filter(Boolean) as HTMLElement[]
  if (contentElements.length > 0) {
    masterTl.fromTo(contentElements,
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: 0.35,
        stagger: 0.06,
        ease: 'power2.out'
      },
      '-=0.4'
    )
  }

  await masterTl.then()
}

/**
 * Public interface methods
 */
async function playEnter(): Promise<void> {
  console.log('[MobileMenu] playEnter called')
  isVisible.value = true
  await nextTick()
  // Wait a bit more for DOM to be fully ready
  await new Promise(resolve => setTimeout(resolve, 50))
  await performEnterAnimation()
}

async function playExit(): Promise<void> {
  console.log('[MobileMenu] playExit called')
  await performExitAnimation()
}

// Watch for menu state changes - control menu directly
// Menu is NOT part of playAllEnter/playAllExit - it animates independently
// Scroll lock is now handled in useAnimationState.setMenuOpen
watch(() => props.isOpen, async (newVal) => {
  if (newVal) {
    // Menu opening - animate in (scroll lock handled by animationState)
    await playEnter()
  } else {
    // Menu closing - animate out (scroll unlock handled by animationState)
    await playExit()
  }
})

onMounted(() => {
  console.log('[MobileMenu] Component mounted')
  // Note: Menu is NOT registered with motion controller
  // It animates independently based on menu open/close state
  // This prevents it from being included in playAllEnter/playAllExit
})

onUnmounted(() => {
  console.log('[MobileMenu] Component unmounting')
  // Scroll unlock is handled by animationState, but ensure it's unlocked on unmount
  if (import.meta.client) {
    document.body.style.overflow = 'auto'
  }
})
</script>

<style scoped>
/* SplitText mask styles for titles (chars) */
:deep(.char) {
  display: inline-block;
  overflow: hidden;
  vertical-align: baseline;
  transform-style: preserve-3d;
  line-height: 0.9;
  white-space: pre-wrap;
}

/* SplitText mask styles for text content (lines) */
:deep(.line) {
  overflow: hidden;
  display: block;
}

:deep(h2),
:deep(h3) {
  line-height: 0.9 !important;
  display: block;
}
</style>
