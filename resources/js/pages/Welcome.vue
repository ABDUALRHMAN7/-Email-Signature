<template>
  <Head :title="`${t('app_name')} - ${t('email_signature_service')}`" />
  <div class="min-h-screen bg-gradient-to-br from-gray-50 to-white" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <!-- Header -->
    <SignatureHeader />

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <!-- Logout Button -->
  
      <div class="grid lg:grid-cols-2 gap-8 lg:gap-12">
        <!-- Preview -->
        <SignaturePreview 
          :form="form.data() as SignatureFormData"
          @generate="generateSignature"
        />

        <!-- Form -->
        <SignatureForm
          :form="form"
          :active-tab="activeTab"
          :saved-message="savedMessage"
          @update:active-tab="activeTab = $event"
          @submit="submit"
        />
      </div>
    </main>

    <!-- Footer -->
    <SignatureFooter />

    <!-- Modal -->
    <SignatureModal
      v-model="showModal"
      :signature-html="signatureHtml"
      :is-copying="isCopying"
      @copy="copySignatureHtml"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted } from 'vue'
import { Head, router, usePage } from '@inertiajs/vue3'
import SignatureHeader from '@/components/signature/SignatureHeader.vue'
import SignatureFooter from '@/components/signature/SignatureFooter.vue'
import SignaturePreview from '@/components/signature/SignaturePreview.vue'
import SignatureForm from '@/components/signature/SignatureForm.vue'
import SignatureModal from '@/components/signature/SignatureModal.vue'
import { Button } from '@/components/ui/button'
import { useSignatureForm } from '@/composables/useSignatureForm'
import { useTranslations } from '@/composables/useTranslations'
import { logout } from '@/routes'
import type { SignatureFormData } from '@/lib/signatureHtml'
import { generateEmailSignatureHtml, generateVCard } from '@/lib/signatureHtml'
import QRCode from 'qrcode'
import { LogOut } from 'lucide-vue-next'

interface Signature {
  id: number
  full_name: string
  job_title?: string
  department?: string
  phone?: string
  email?: string
  website?: string
  signature_title?: string
  message?: string
}

interface Props {
  signature?: Signature | null
  canRegister?: boolean
}

const props = defineProps<Props>()
const { t, locale } = useTranslations()
const page = usePage()
const user = computed(() => (page.props.auth as { user: any })?.user)

const {
  form,
  activeTab,
  savedMessage,
  showModal,
  isCopying,
  generateSignature,
  submit,
  copySignatureHtml,
  loadSignature
} = useSignatureForm()

// Load existing signature data immediately if available (before component mounts)
if (props.signature) {
  loadSignature(props.signature)
}

// Also watch for signature prop changes
watch(() => props.signature, (newSignature) => {
  if (newSignature) {
    loadSignature(newSignature)
  }
}, { immediate: true })

// Generate signature HTML with QR code
const signatureHtml = ref<string>('')

async function updateSignatureHtml() {
  const formData = form.data() as SignatureFormData
  let html = ''
  
  // If QR code is enabled, generate it from vCard
  if (formData.include_qr_code && formData.full_name && formData.email) {
    try {
      const vCardText = generateVCard(formData)
      const qrCodeBase64 = await QRCode.toDataURL(vCardText, {
        width: formData.qr_code_size || 100,
        margin: 1,
        color: {
          dark: '#237760',
          light: '#FFFFFF'
        }
      })
      // Create temporary form data with QR code base64
      const tempFormData = { ...formData, qr_code_url: qrCodeBase64 }
      html = generateEmailSignatureHtml(tempFormData)
    } catch (error) {
      console.error('Error generating QR code for preview:', error)
      html = generateEmailSignatureHtml(formData)
    }
  } else {
    html = generateEmailSignatureHtml(formData)
  }
  
  signatureHtml.value = html
}

// Watch form changes and update signature HTML
watch(
  () => form.data(),
  () => {
    updateSignatureHtml()
  },
  { deep: true, immediate: true }
)
</script>

<style scoped>
/* Smooth transitions */
* {
  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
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
