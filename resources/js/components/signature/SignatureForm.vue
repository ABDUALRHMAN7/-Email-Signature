<template>
  <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
    <div class="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
      <div class="flex gap-2">
        <button
          @click="$emit('update:activeTab', 'personal')"
          :class="[
            'pb-3 px-4 text-sm font-semibold transition-all duration-200 relative',
            activeTab === 'personal' 
              ? 'text-gray-900' 
              : 'text-gray-500 hover:text-gray-700'
          ]"
        >
          {{ t('personal_info') }}
          <span 
            v-if="activeTab === 'personal'"
            class="absolute bottom-0 right-0 left-0 h-0.5 rounded-full transition-all duration-200"
            :style="{ backgroundColor: brandMain }"
          ></span>
        </button>
        <button
          @click="$emit('update:activeTab', 'additional')"
          :class="[
            'pb-3 px-4 text-sm font-semibold transition-all duration-200 relative',
            activeTab === 'additional' 
              ? 'text-gray-900' 
              : 'text-gray-500 hover:text-gray-700'
          ]"
        >
          {{ t('additional_options') }}
          <span 
            v-if="activeTab === 'additional'"
            class="absolute bottom-0 right-0 left-0 h-0.5 rounded-full transition-all duration-200"
            :style="{ backgroundColor: brandMain }"
          ></span>
        </button>
      </div>
    </div>
    <form @submit.prevent="$emit('submit')" class="p-6 space-y-5">
      <div v-show="activeTab === 'personal'" class="space-y-5 animate-fade-in">
        <div>
          <label class="block mb-2 text-sm font-semibold text-gray-700">{{ t('full_name_required') }} <span class="text-red-500">*</span></label>
          <input 
            v-model="form.full_name"
            :placeholder="t('enter_full_name')" 
            class="w-full border-2 border-gray-200 rounded-xl p-3.5 text-right transition-all duration-200 focus:outline-none hover:border-gray-300" 
            @focus="$event.target.style.borderColor = brandMain"
            @blur="$event.target.style.borderColor = 'rgb(229, 231, 235)'"
          />
        </div>
        <div>
          <label class="block mb-2 text-sm font-semibold text-gray-700">{{ t('job_title') }}</label>
          <input 
            v-model="form.job_title"
            :placeholder="t('job_title_example')"
            class="w-full border-2 border-gray-200 rounded-xl p-3.5 text-right transition-all duration-200 focus:outline-none hover:border-gray-300" 
            @focus="$event.target.style.borderColor = brandMain"
            @blur="$event.target.style.borderColor = 'rgb(229, 231, 235)'"
          />
        </div>
        <div>
          <label class="block mb-2 text-sm font-semibold text-gray-700">{{ t('department') }}</label>
          <input 
            v-model="form.department"
            :placeholder="t('department_example')"
            class="w-full border-2 border-gray-200 rounded-xl p-3.5 text-right transition-all duration-200 focus:outline-none hover:border-gray-300" 
            @focus="$event.target.style.borderColor = brandMain"
            @blur="$event.target.style.borderColor = 'rgb(229, 231, 235)'"
          />
        </div>
        <div>
          <label class="block mb-2 text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Phone :size="16" class="text-gray-500" />
            {{ t('phone') }}
          </label>
          <input 
            v-model="form.phone"
            :placeholder="t('phone_placeholder')" 
            class="w-full border-2 border-gray-200 rounded-xl p-3.5 text-right transition-all duration-200 focus:outline-none hover:border-gray-300" 
            @focus="$event.target.style.borderColor = brandMain"
            @blur="$event.target.style.borderColor = 'rgb(229, 231, 235)'"
          />
        </div>
        <div>
          <label class="block mb-2 text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Mail :size="16" class="text-gray-500" />
            {{ t('email') }}
          </label>
          <input 
            v-model="form.email"
            type="email" 
            :placeholder="t('email_placeholder')" 
            class="w-full border-2 border-gray-200 rounded-xl p-3.5 text-right transition-all duration-200 focus:outline-none hover:border-gray-300" 
            @focus="$event.target.style.borderColor = brandMain"
            @blur="$event.target.style.borderColor = 'rgb(229, 231, 235)'"
          />
        </div>
      </div>
      <div v-show="activeTab === 'additional'" class="space-y-5 animate-fade-in">
        <div>
          <label class="block mb-2 text-sm font-semibold text-gray-700">{{ t('signature_title') }}</label>
          <input 
            v-model="form.signature_title"
            :placeholder="t('signature_title_example')"
            class="w-full border-2 border-gray-200 rounded-xl p-3.5 text-right transition-all duration-200 focus:outline-none hover:border-gray-300" 
            @focus="$event.target.style.borderColor = brandMain"
            @blur="$event.target.style.borderColor = 'rgb(229, 231, 235)'"
          />
        </div>
        <div>
          <label class="block mb-2 text-sm font-semibold text-gray-700">{{ t('message') }}</label>
          <textarea 
            v-model="form.message"
            rows="4" 
            :placeholder="t('message_placeholder')"
            class="w-full border-2 border-gray-200 rounded-xl p-3.5 text-right transition-all duration-200 focus:outline-none hover:border-gray-300 resize-none" 
            @focus="$event.target.style.borderColor = brandMain"
            @blur="$event.target.style.borderColor = 'rgb(229, 231, 235)'"
          ></textarea>
        </div>
        <div>
          <label class="block mb-2 text-sm font-semibold text-gray-700">{{ t('linkedin_url') }}</label>
          <input 
            v-model="form.linkedin_url"
            :placeholder="t('linkedin_placeholder')"
            class="w-full border-2 border-gray-200 rounded-xl p-3.5 text-right transition-all duration-200 focus:outline-none hover:border-gray-300" 
            @focus="$event.target.style.borderColor = brandMain"
            @blur="$event.target.style.borderColor = 'rgb(229, 231, 235)'"
          />
        </div>
        <div>
          <label class="block mb-3 text-sm font-semibold text-gray-700">{{ t('include_images') }}</label>
          <div class="space-y-3">
            <label class="flex items-center gap-3 cursor-pointer p-3 rounded-xl border-2 border-gray-200 hover:border-gray-300 transition-all duration-200 hover:bg-gray-50">
              <input 
                type="checkbox" 
                v-model="form.include_college_logo"
                class="w-5 h-5 rounded border-gray-300 focus:ring-2 focus:ring-opacity-50 transition-all" 
                :style="{ accentColor: brandMain }"
              />
              <span class="text-sm font-medium text-gray-700">{{ t('include_college_logo') }}</span>
            </label>
            <label class="flex items-center gap-3 cursor-pointer p-3 rounded-xl border-2 border-gray-200 hover:border-gray-300 transition-all duration-200 hover:bg-gray-50">
              <input 
                type="checkbox" 
                v-model="form.include_vision_logo"
                class="w-5 h-5 rounded border-gray-300 focus:ring-2 focus:ring-opacity-50 transition-all" 
                :style="{ accentColor: brandMain }"
              />
              <span class="text-sm font-medium text-gray-700">{{ t('include_vision_logo') }}</span>
            </label>
          </div>
        </div>
        
        <!-- QR Code Section -->
        <div class="border-t border-gray-200 pt-5 mt-5">
          <label class="block mb-3 text-sm font-semibold text-gray-700">{{ t('qr_code') }}</label>
          <div class="space-y-4">
            <label class="flex items-center gap-3 cursor-pointer p-3 rounded-xl border-2 border-gray-200 hover:border-gray-300 transition-all duration-200 hover:bg-gray-50">
              <input 
                type="checkbox" 
                v-model="form.include_qr_code"
                class="w-5 h-5 rounded border-gray-300 focus:ring-2 focus:ring-opacity-50 transition-all" 
                :style="{ accentColor: brandMain }"
              />
              <span class="text-sm font-medium text-gray-700">{{ t('include_qr_code') }}</span>
            </label>
            <div v-if="form.include_qr_code" class="space-y-3 animate-fade-in">
              <div class="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-xl">
                <p class="text-xs text-blue-700">{{ t('qr_code_info') }}</p>
              </div>
              <div>
                <label class="block mb-2 text-sm font-semibold text-gray-700">{{ t('qr_code_size') }}</label>
                <input 
                  v-model.number="form.qr_code_size"
                  type="number"
                  min="50"
                  max="200"
                  :placeholder="t('qr_code_size_placeholder')"
                  class="w-full border-2 border-gray-200 rounded-xl p-3.5 text-right transition-all duration-200 focus:outline-none hover:border-gray-300" 
                  @focus="$event.target.style.borderColor = brandMain"
                  @blur="$event.target.style.borderColor = 'rgb(229, 231, 235)'"
                />
              </div>
              <div v-if="form.full_name && form.email" class="mt-3 p-4 bg-gray-50 rounded-xl border-2 border-gray-200">
                <p class="text-xs text-gray-600 mb-2">{{ t('qr_code_preview') }}</p>
                <div class="flex justify-end">
                  <img 
                    v-if="qrCodePreview" 
                    :src="qrCodePreview" 
                    alt="QR Code Preview" 
                    class="border-2 border-gray-300 rounded-lg"
                    :style="{ width: (form.qr_code_size || 100) + 'px', height: (form.qr_code_size || 100) + 'px' }"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
    <div v-if="savedMessage" class="px-6 pb-6">
      <div 
        :class="[
          'p-4 rounded-xl text-sm text-center font-medium transition-all duration-300',
          savedMessage.includes('✓') || savedMessage.includes(t('success')) 
            ? 'bg-green-50 text-green-700 border border-green-200' 
            : savedMessage.includes(t('error'))
            ? 'bg-red-50 text-red-700 border border-red-200'
            : 'bg-blue-50 text-blue-700 border border-blue-200'
        ]"
      >
        {{ savedMessage }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Phone, Mail } from 'lucide-vue-next'
import { BRAND_MAIN } from '@/lib/signatureHtml'
import { useTranslations } from '@/composables/useTranslations'
import QRCode from 'qrcode'

const { t } = useTranslations()

const props = defineProps<{
  form: any // UseForm from Inertia
  activeTab: 'personal' | 'additional'
  savedMessage?: string
  autoSaveStatus?: 'idle' | 'saving' | 'saved'
}>()

defineEmits<{
  'update:activeTab': [tab: 'personal' | 'additional']
  submit: []
}>()

const brandMain = BRAND_MAIN

// QR Code preview generation
const qrCodePreview = ref<string | null>(null)

watch(
  () => [props.form.full_name, props.form.email, props.form.qr_code_size, props.form.include_qr_code, props.form.phone, props.form.job_title, props.form.department],
  async () => {
    if (props.form.include_qr_code && props.form.full_name && props.form.email) {
      try {
        // Generate vCard from form data
        const { generateVCard } = await import('@/lib/signatureHtml')
        const vCardText = generateVCard(props.form as any)
        
        qrCodePreview.value = await QRCode.toDataURL(vCardText, {
          width: props.form.qr_code_size || 100,
          margin: 1,
          color: {
            dark: '#237760',
            light: '#FFFFFF'
          }
        })
      } catch (error) {
        console.error('Error generating QR code:', error)
        qrCodePreview.value = null
      }
    } else {
      qrCodePreview.value = null
    }
  },
  { immediate: true }
)
</script>

<style scoped>
input, textarea { 
  direction: rtl; 
  color: #1f2937;
}
input::placeholder, textarea::placeholder {
  color: #9ca3af;
}

input:focus, textarea:focus {
  --tw-ring-color: #237760;
}

@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fade-in 0.3s ease-out;
}
</style>

