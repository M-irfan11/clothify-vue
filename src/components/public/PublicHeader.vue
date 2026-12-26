<template>
  <header
    class="site-header"
    :class="{
      'site-header--solid': isSolid,
      'site-header--hero': isHome && !isSolid
    }"
  >
    <div class="site-header__inner">
      <router-link class="site-brand" :to="{ name: 'public.home' }" aria-label="Clothify home" @click="closeMenu">
        <span class="site-brand__mark" aria-hidden="true">C</span>
        <span>Clothify</span>
      </router-link>

      <button
        class="site-menu-toggle"
        type="button"
        :aria-expanded="menuOpen"
        aria-controls="public-navigation"
        :aria-label="menuOpen ? 'Close navigation menu' : 'Open navigation menu'"
        @click="menuOpen = !menuOpen"
      >
        <span aria-hidden="true">{{ menuOpen ? '×' : '☰' }}</span>
      </button>

      <nav id="public-navigation" class="site-navigation" :class="{ 'site-navigation--open': menuOpen }" aria-label="Main navigation">
        <router-link :to="{ name: 'public.home' }" @click="closeMenu">Home</router-link>
        <router-link :to="{ name: 'public.products' }" @click="closeMenu">Products</router-link>
        <router-link :to="{ name: 'public.manufacturing-process' }" @click="closeMenu">Manufacturing Process</router-link>
        <router-link :to="{ name: 'public.about' }" @click="closeMenu">About</router-link>
        <router-link :to="{ name: 'public.contact' }" @click="closeMenu">Contact</router-link>
        <router-link class="site-navigation__quote" :to="{ name: 'public.contact', query: { type: 'quote' }, hash: '#quote-request' }" @click="closeMenu">
          Get a Quote
        </router-link>
      </nav>
    </div>
  </header>
</template>

<script>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

export default {
  name: 'PublicHeader',
  setup() {
    const route = useRoute()
    const isSolid = ref(route.name !== 'public.home' || window.scrollY > 24)
    const menuOpen = ref(false)

    const updateHeader = () => {
      isSolid.value = route.name !== 'public.home' || window.scrollY > 24
    }

    const closeMenu = () => {
      menuOpen.value = false
    }

    watch(() => route.fullPath, () => {
      closeMenu()
      updateHeader()
    })

    onMounted(() => {
      window.addEventListener('scroll', updateHeader, { passive: true })
      updateHeader()
    })

    onBeforeUnmount(() => {
      window.removeEventListener('scroll', updateHeader)
    })

    return {
      closeMenu,
      isHome: computed(() => route.name === 'public.home'),
      isSolid,
      menuOpen
    }
  }
}
</script>
