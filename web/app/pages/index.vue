<template>
  <div class="min-h-screen space-y-6 pt-18 pb-10">
    <div data-home-section="hero">
    <SectionsHero />
    </div>
    <div data-home-section="marquee">
    <SectionsMarqueeBanner />
    </div>
    <div data-home-section="what-i-do">
    <SectionsWhatIDoAndFacts />
    </div>
    <div data-home-section="featured">
    <SectionsFeaturedWork />
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Home Page
 * 
 * Page transitions are handled globally by the pageTransitions.client.ts plugin.
 * This integrates with the motion controller to:
 * 
 * 1. Play exit animations before leaving
 * 2. Play enter animations after arriving
 * 3. Work with both menu toggle and page navigation
 * 4. No duplicate animation logic needed
 */

useHead({
  title: 'Home | Judah Sullivan',
})
</script>
