<template>
  <Dialog v-model:open="showModal">
    <DialogContent class="signature-modal-content max-w-4xl max-h-[90vh] overflow-y-auto p-0 bg-white" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
      <!-- Header with gradient background -->
      <div :style="headerStyle" class="relative overflow-hidden rounded-t-lg px-6 py-5">
        <div class="relative z-10">
          <DialogHeader class="mb-0">
            <DialogTitle class="text-2xl md:text-3xl font-bold text-center mb-2 text-white drop-shadow-sm">
              {{ t('signature_ready') }}
            </DialogTitle>
            <p class="text-center text-white/90 text-sm font-medium">
              {{ t('copy_signature_instruction') }}
            </p>
          </DialogHeader>
        </div>
        <!-- Decorative elements -->
        <div class="absolute inset-0 opacity-10">
          <div class="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-2xl"></div>
          <div class="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full blur-2xl"></div>
        </div>
      </div>

      <!-- Content Area -->
      <div class="px-6 py-6 space-y-6">
        <!-- Tab Navigation -->
        <div class="flex gap-2 border-b border-gray-200 -mx-6 px-6">
          <button
            @click="modalTab = 'text'"
            :class="[
              'pb-3 px-4 text-sm font-semibold transition-all duration-200 relative',
              modalTab === 'text' 
                ? 'text-gray-900' 
                : 'text-gray-500 hover:text-gray-700'
            ]"
          >
            {{ t('formatted_text') }}
            <span 
              v-if="modalTab === 'text'"
              class="absolute bottom-0 right-0 left-0 h-0.5 rounded-full transition-all duration-200"
              :style="{ backgroundColor: brandMain }"
            ></span>
          </button>
        </div>

        <!-- Signature Preview Container -->
        <div v-show="modalTab === 'text'" class="space-y-6">
          <div class="relative">
            <div class="absolute inset-0 bg-gradient-to-br from-gray-100 to-white rounded-xl blur-sm opacity-50"></div>
            <div class="relative bg-white border-2 border-gray-200 rounded-xl p-6 overflow-x-auto shadow-md hover:shadow-lg transition-all duration-200">
              <div class="min-h-[200px]" v-html="signatureHtml"></div>
            </div>
          </div>

          <!-- Instructions Section -->
          <div class="mb-6">
            <div class="flex items-center gap-3 mb-4">
              <div class="p-2 rounded-lg" :style="{ backgroundColor: brandMain + '15' }">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" :style="{ color: brandMain }" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 class="font-bold text-lg text-gray-900">{{ t('how_to_add_signature') }}</h3>
            </div>
            <div class="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 border-2 border-blue-200 rounded-xl p-6 space-y-4 shadow-sm">
              <div 
                v-for="(step, index) in steps" 
                :key="index"
                class="flex items-start gap-4 group hover:bg-white/50 rounded-lg p-2 -m-2 transition-all duration-200"
              >
                <div class="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-md group-hover:scale-110 transition-transform duration-200">
                  {{ index + 1 }}
                </div>
                <p class="pt-1 text-sm text-gray-700 font-medium leading-relaxed group-hover:text-gray-900 transition-colors">
                  {{ step }}
                </p>
              </div>
            </div>
          </div>

          <!-- Copy Button -->
          <button
            @click="$emit('copy')"
            :disabled="isCopying"
            :style="createBtnStyle"
            class="w-full px-6 py-4 rounded-xl text-white font-semibold hover:opacity-90 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3 relative overflow-hidden group"
          >
            <!-- Button background gradient effect -->
            <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
            
            <!-- Button content -->
            <div class="relative z-10 flex items-center gap-3">
              <svg v-if="!isCopying" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <svg v-else class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{{ isCopying ? t('copying') : t('copy_to_clipboard') }}</span>
            </div>
          </button>
        </div>
      </div>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { BRAND_MAIN, BRAND_ACCENT } from '@/lib/signatureHtml'
import { useTranslations } from '@/composables/useTranslations'

const props = defineProps<{
  modelValue: boolean
  signatureHtml: string
  isCopying: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  copy: []
}>()

const { t, locale } = useTranslations()
const brandMain = BRAND_MAIN
const brandAccent = BRAND_ACCENT
const modalTab = ref('text')

const steps = computed(() => [
  t('step_copy_signature'),
  t('step_open_outlook'),
  t('step_go_to_settings'),
  t('step_paste_signature'),
  t('step_save_signature')
])

const showModal = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const headerStyle = computed(() => ({ 
  background: `linear-gradient(135deg, ${brandMain} 0%, ${brandAccent} 100%)` 
}))

const createBtnStyle = computed(() => ({ 
  background: `linear-gradient(135deg, ${brandMain} 0%, ${brandAccent} 100%)`
}))
</script>

<style scoped>
/* Smooth scrollbar */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: #237760;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #1a5a4a;
}
</style>

<style>
/* Custom overlay background for SignatureModal */
/* This targets the overlay when signature modal content is present */
body:has(.signature-modal-content[data-state="open"]) [data-slot="dialog-overlay"] {
  background: rgba(0, 0, 0, 0.45) !important;
  backdrop-filter: blur(6px);
}

/* Fallback: Direct selector (will affect all dialogs, but can be overridden) */
/* Uncomment the line below if :has() is not supported */
/* [data-slot="dialog-overlay"] {
  background: rgba(0, 0, 0, 0.45) !important;
  backdrop-filter: blur(6px);
} */

/* Alternative: Lighter overlay */
/* body:has(.signature-modal-content[data-state="open"]) [data-slot="dialog-overlay"] {
  background: rgba(0, 0, 0, 0.3) !important;
  backdrop-filter: blur(4px);
} */

/* Alternative: Darker overlay */
/* body:has(.signature-modal-content[data-state="open"]) [data-slot="dialog-overlay"] {
  background: rgba(0, 0, 0, 0.6) !important;
  backdrop-filter: blur(8px);
} */

/* Alternative: Gradient overlay with brand colors */
/* body:has(.signature-modal-content[data-state="open"]) [data-slot="dialog-overlay"] {
  background: linear-gradient(135deg, rgba(35, 119, 96, 0.1) 0%, rgba(154, 104, 43, 0.1) 100%), rgba(0, 0, 0, 0.4) !important;
  backdrop-filter: blur(6px);
} */
</style>
