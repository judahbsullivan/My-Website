<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<style>
/* Disable default CSS transitions - we handle animations with GSAP */
.page-enter-active,
.page-leave-active {
  transition: none !important;
}

.page-enter-from,
.page-leave-to {
  opacity: 1;
  filter: none;
}
</style>
