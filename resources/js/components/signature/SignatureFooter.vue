<template>
  <footer :style="footerStyle" class="relative overflow-hidden w-full">
    <div class="absolute inset-0 opacity-10">
      <div class="absolute top-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl transform -translate-x-1/4 -translate-y-1/4"></div>
      <div class="absolute bottom-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl transform translate-x-1/4 translate-y-1/4"></div>
    </div>
    <div class="relative max-w-7xl mx-auto px-6 py-8">
      <div class="flex flex-col md:flex-row justify-between items-center gap-4 text-white text-sm">
        <div class="font-medium">© 2025 جامعة المجمعة. جميع الحقوق محفوظة.</div>
        <div class="flex flex-wrap justify-center gap-4 md:gap-6">
          <a href="#" class="hover:text-white/90 transition-all duration-200 relative after:absolute after:bottom-0 after:right-0 after:w-0 after:h-0.5 after:bg-white after:transition-all hover:after:w-full">سياسة الخصوصية</a>
          <span class="text-white/50">|</span>
          <a href="#" class="hover:text-white/90 transition-all duration-200 relative after:absolute after:bottom-0 after:right-0 after:w-0 after:h-0.5 after:bg-white after:transition-all hover:after:w-full">حقوق النشر</a>
          <span class="text-white/50">|</span>
          <a href="#" class="hover:text-white/90 transition-all duration-200 relative after:absolute after:bottom-0 after:right-0 after:w-0 after:h-0.5 after:bg-white after:transition-all hover:after:w-full">شروط الإستخدام</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { BRAND_MAIN, BRAND_ACCENT } from '@/lib/signatureHtml'

const footerStyle = computed(() => ({ 
  background: `linear-gradient(135deg, ${BRAND_MAIN} 0%, ${BRAND_ACCENT} 100%)`, 
  color: '#ffffff' 
}))
</script>

