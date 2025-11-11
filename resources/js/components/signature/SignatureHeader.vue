<template>
  <header :style="headerStyle" class="relative overflow-hidden shadow-lg">
    <!-- Decorative elements -->
    <div class="absolute inset-0 opacity-10">
      <div class="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl transform translate-x-1/4 -translate-y-1/4"></div>
      <div class="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl transform -translate-x-1/4 translate-y-1/4"></div>
    </div>
    <div class="relative max-w-7xl mx-auto px-6 py-4">
      <div class="flex justify-between items-center mb-6">
        <div class="flex items-center gap-6">
          <div class="flex items-center transition-transform hover:scale-105">
            <img src="/images/logo-accredited.png" :alt="t('university_name')" class="h-16 w-auto object-contain drop-shadow-lg max-height: 64px;" />
          </div>
          <nav class="hidden md:flex gap-5 text-white text-sm font-medium">
            <a href="#" class="hover:text-white/90 transition-all duration-200 relative after:absolute after:bottom-0 after:right-0 after:w-0 after:h-0.5 after:bg-white after:transition-all hover:after:w-full">{{ t('home') }}</a>
            <a href="#" class="hover:text-white/90 transition-all duration-200 relative after:absolute after:bottom-0 after:right-0 after:w-0 after:h-0.5 after:bg-white after:transition-all hover:after:w-full">{{ t('how_to_use') }}</a>
            <a href="#" class="hover:text-white/90 transition-all duration-200 relative after:absolute after:bottom-0 after:right-0 after:w-0 after:h-0.5 after:bg-white after:transition-all hover:after:w-full">{{ t('about_service') }}</a>
          </nav>
        </div>
        <div class="flex items-center gap-3">
          <button
            @click="switchLocale"
            class="text-white hover:text-white/90 text-sm transition-all duration-200 font-medium px-3 py-1.5 rounded-md hover:bg-white/10 flex items-center gap-2 cursor-pointer"
          >
            <Globe :size="18" class="text-white" />
            {{ currentLocale === 'ar' ? 'English' : 'العربية' }}
          </button>
          <UserMenu v-if="user" :user="user" />
        </div>
      </div>
      <div class="flex flex-col items-center text-center text-white py-6">
        <div class="flex items-center gap-3 mb-4 animate-fade-in">
          <div class="p-2 bg-white/20 rounded-full backdrop-blur-sm">
            <Fingerprint :size="36" class="text-white" />
          </div>
          <h1 class="text-3xl md:text-4xl font-bold drop-shadow-lg">{{ t('app_name') }}</h1>
        </div>
        <p class="text-lg md:text-xl text-white/95 font-light max-w-2xl">{{ t('app_tagline') }}</p>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Fingerprint, Globe } from 'lucide-vue-next'
import { BRAND_MAIN, BRAND_ACCENT } from '@/lib/signatureHtml'
import { useTranslations } from '@/composables/useTranslations'
import { router, usePage } from '@inertiajs/vue3'
import UserMenu from './UserMenu.vue'

const { t, locale } = useTranslations()
const currentLocale = computed(() => locale.value)
const page = usePage()
const user = computed(() => (page.props.auth as { user: any })?.user)

const headerStyle = computed(() => ({ 
  background: `linear-gradient(135deg, ${BRAND_MAIN} 0%, ${BRAND_ACCENT} 100%)` 
}))

function switchLocale() {
  const newLocale = currentLocale.value === 'ar' ? 'en' : 'ar'
  router.get(`/locale/${newLocale}`)
}
</script>

