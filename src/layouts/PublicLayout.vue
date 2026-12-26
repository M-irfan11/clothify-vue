<template>
  <div class="public-site">
    <PublicHeader />
    <main id="main-content">
      <router-view />
    </main>
    <PublicFooter />
  </div>
</template>

<script>
import PublicFooter from '../components/public/PublicFooter.vue'
import PublicHeader from '../components/public/PublicHeader.vue'
import '../assets/public.css'

export default {
  name: 'PublicLayout',
  components: {
    PublicFooter,
    PublicHeader
  }
}
</script>
