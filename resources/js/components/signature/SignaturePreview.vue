<template>
  <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
    <div class="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 px-4 py-3">
      <div class="flex items-center gap-2 mb-2">
        <div class="w-3 h-3 rounded-full bg-red-400"></div>
        <div class="w-3 h-3 rounded-full bg-yellow-400"></div>
        <div class="w-3 h-3 rounded-full bg-green-400"></div>
      </div>
      <div class="text-xs text-gray-600 space-y-1">
        <div class="font-medium">{{ t('email_to') }}: ahmed@mu.edu.ds</div>
        <div class="text-gray-500">{{ t('email_subject') }}: {{ form.signature_title || t('default_signature_title') }}</div>
      </div>
    </div>
    <div class="p-4 bg-gray-50 border-b border-gray-200">
      <p class="text-sm text-gray-700 leading-relaxed">{{ t('preview_email_message') }}</p>
    </div>
    <div class="p-6 transition-colors duration-300 bg-white" :style="{ [locale === 'ar' ? 'borderRightColor' : 'borderLeftColor']: brandMain, [locale === 'ar' ? 'borderRightWidth' : 'borderLeftWidth']: '10px', [locale === 'ar' ? 'borderRightStyle' : 'borderLeftStyle']: 'solid' }">
      <!-- Professional Horizontal Banner Layout -->
      <div class="flex items-start gap-6" style="font-family: 'Segoe UI', 'Tahoma', Arial, Helvetica, sans-serif;">
        <!-- Left Section: QR Code -->
        <div v-if="form.include_qr_code && form.full_name && form.email" class="flex-shrink-0 flex items-center">
          <img 
            v-if="qrCodePreviewImage" 
            :src="qrCodePreviewImage" 
            alt="QR Code" 
            class="block"
            :style="{ width: (form.qr_code_size || 100) + 'px', height: (form.qr_code_size || 100) + 'px' }"
          />
          <div v-else class="w-24 h-24 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-500">
            {{ t('qr_code_preview') }}
          </div>
        </div>
        
        <!-- Middle Section: Contact Information -->
        <div class="flex-1" :style="{ borderRight: (form.include_college_logo || form.include_vision_logo) ? '1px solid #e5e7eb' : 'none', paddingRight: (form.include_college_logo || form.include_vision_logo) ? '24px' : '0', paddingLeft: form.include_qr_code ? '24px' : '0' }">
          <!-- Name -->
          <div class="mb-2.5 text-right" :style="{ fontWeight: 700, fontSize: '24px', lineHeight: '1.25', fontFamily: 'Segoe UI, Tahoma, Arial, sans-serif', color: brandMain, letterSpacing: '-0.02em' }">
            {{ form.full_name || t('full_name') }}
          </div>
          
          <!-- Job Title -->
          <div v-if="form.job_title" class="mb-4.5 text-right" style="font-size: 16px; font-weight: 600; line-height: 1.35; color: #9a682b; letter-spacing: -0.01em;">
            {{ form.job_title }}
          </div>
          
          <!-- Contact Information -->
          <div class="space-y-2">
            <div v-if="form.phone" class="text-right" style="font-size: 13px; color: #1f2937; line-height: 1.7;">
              <span style="color: #237760; font-weight: 600; margin-right: 10px; font-size: 15px; vertical-align: middle; display: inline-block;">📞</span>
              <span style="color: #1f2937; font-weight: 400;">{{ form.phone }}</span>
            </div>
            <div v-if="form.email" class="text-right" style="font-size: 13px; color: #1f2937; line-height: 1.7;">
              <span style="color: #237760; font-weight: 600; margin-right: 10px; font-size: 15px; vertical-align: middle; display: inline-block;">✉️</span>
              <a :href="'mailto:' + form.email" class="hover:underline" style="color: #2563eb; text-decoration: underline; font-weight: 500;">{{ form.email || '@mu.edu.ds' }}</a>
            </div>
            <div v-if="form.website" class="text-right" style="font-size: 13px; color: #1f2937; line-height: 1.7;">
              <span style="color: #237760; font-weight: 600; margin-right: 10px; font-size: 15px; vertical-align: middle; display: inline-block;">🌐</span>
              <a :href="form.website.startsWith('http') ? form.website : 'http://' + form.website" target="_blank" class="hover:underline" :style="{ color: brandMain, textDecoration: 'underline', fontWeight: 500 }">{{ form.website }}</a>
            </div>
            <div v-if="form.linkedin_url" class="text-right mt-1.5" style="font-size: 13px; color: #1f2937; line-height: 1.7;">
              <a :href="form.linkedin_url" target="_blank" class="hover:underline" :style="{ color: brandMain, textDecoration: 'underline', fontWeight: 500 }">{{ form.linkedin_url }}</a>
            </div>
          </div>
          
          <!-- Message -->
          <div v-if="form.message || form.signature_title" class="mt-4 pt-4 border-t border-gray-200">
            <div class="text-right italic" style="color: #6b7280; font-size: 11px; line-height: 1.6;">{{ form.message || form.signature_title }}</div>
          </div>
        </div>
        
        <!-- Right Section: University Branding -->
        <div v-if="form.include_college_logo || form.include_vision_logo" class="flex-shrink-0 text-right" style="padding-right: 24px;">
          <div class="space-y-4">
            <!-- College Logo -->
            <div v-if="form.include_college_logo">
              <div class="mb-2.5 text-right">
                <img src="/images/logo_s01 (1).svg" :alt="t('university_name')" class="h-16 w-auto opacity-100 inline-block" style="filter: none; max-height: 70px;" />
              </div>
              <div style="font-size: 16px; font-weight: 700; color: #237760; margin: 0; padding: 0; text-align: right; line-height: 1.35; letter-spacing: -0.01em;">جامعة المجمعة</div>
              <div style="font-size: 11px; color: #374151; margin: 4px 0 0 0; padding: 0; text-align: right; line-height: 1.5; font-weight: 500;">Majmaah University</div>
            </div>
            
            <!-- Vision Logo -->
            <div v-if="form.include_vision_logo" :class="form.include_college_logo ? 'pt-4 border-t border-gray-200' : ''">
              <div class="mb-2 text-right">
                <img src="/images/شعار رؤية المملكة 2030 – Saudi vision 2030 Logo SVG.svg" :alt="t('vision_2030')" class="h-14 w-auto opacity-100 inline-block" style="filter: none; max-height: 60px;" />
              </div>
              <div style="font-size: 11px; color: #6b7280; margin: 0; padding: 0; text-align: right; font-weight: 500;">المملكة العربية السعودية</div>
              <div style="font-size: 10px; color: #9ca3af; margin: 3px 0 0 0; padding: 0; text-align: right; font-weight: 400;">KINGDOM OF SAUDI ARABIA</div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="p-6 border-t border-gray-200 bg-gray-50">
      <button 
        :style="createBtnStyle" 
        @click="$emit('generate')" 
        class="w-full px-6 py-3.5 rounded-xl text-white font-semibold hover:opacity-90 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        {{ t('create_signature') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { BRAND_MAIN, type SignatureFormData, generateVCard } from '@/lib/signatureHtml'
import { useTranslations } from '@/composables/useTranslations'
import QRCode from 'qrcode'

const { t, locale } = useTranslations()

const props = defineProps<{
  form: SignatureFormData
}>()

defineEmits<{
  generate: []
}>()

const brandMain = BRAND_MAIN

const createBtnStyle = computed(() => ({ 
  background: brandMain 
}))

// Generate QR code preview
const qrCodePreviewImage = ref<string | null>(null)

watch(
  () => [props.form.full_name, props.form.email, props.form.qr_code_size, props.form.include_qr_code, props.form.phone, props.form.job_title, props.form.department],
  async () => {
    if (props.form.include_qr_code && props.form.full_name && props.form.email) {
      try {
        // Generate vCard from form data
        const vCardText = generateVCard(props.form)
        
        qrCodePreviewImage.value = await QRCode.toDataURL(vCardText, {
          width: props.form.qr_code_size || 100,
          margin: 1,
          color: {
            dark: '#237760',
            light: '#FFFFFF'
          }
        })
      } catch (error) {
        console.error('Error generating QR code preview:', error)
        qrCodePreviewImage.value = null
      }
    } else {
      qrCodePreviewImage.value = null
    }
  },
  { immediate: true }
)
</script>


