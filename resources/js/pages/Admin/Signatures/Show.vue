<template>
  <Head :title="`${t('view_signature')} - ${t('app_name')}`" />
  <div class="min-h-screen bg-gradient-to-br from-gray-50 to-white flex flex-col" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <!-- Header -->
    <SignatureHeader />

    <!-- Main Content -->
    <main class="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-32">
      <div class="mb-8">
        <Button @click="router.visit('/admin/signatures')" variant="outline" class="mb-4">
          <ArrowLeft :size="18" class="mr-2" />
          {{ t('back_to_list') }}
        </Button>
        <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ t('view_signature') }}</h1>
        <p class="text-gray-600">{{ t('signature_details') }}</p>
      </div>

      <!-- Success/Error Messages -->
      <div v-if="$page.props.flash?.success" class="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
        {{ $page.props.flash.success }}
      </div>
      <div v-if="$page.props.flash?.error" class="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
        {{ $page.props.flash.error }}
      </div>

      <div class="grid lg:grid-cols-2 gap-8">
        <!-- Signature Details -->
        <div class="bg-white rounded-lg shadow-md border border-gray-200 p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-6">{{ t('signature_information') }}</h2>
          
          <div class="space-y-4">
            <div>
              <label class="text-sm font-medium text-gray-500">{{ t('full_name') }}</label>
              <p class="mt-1 text-sm text-gray-900">{{ signature.full_name }}</p>
            </div>

            <div v-if="signature.job_title">
              <label class="text-sm font-medium text-gray-500">{{ t('job_title') }}</label>
              <p class="mt-1 text-sm text-gray-900">{{ signature.job_title }}</p>
            </div>

            <div v-if="signature.department">
              <label class="text-sm font-medium text-gray-500">{{ t('department') }}</label>
              <p class="mt-1 text-sm text-gray-900">{{ signature.department }}</p>
            </div>

            <div v-if="signature.phone">
              <label class="text-sm font-medium text-gray-500">{{ t('phone') }}</label>
              <p class="mt-1 text-sm text-gray-900">{{ signature.phone }}</p>
            </div>

            <div v-if="signature.email">
              <label class="text-sm font-medium text-gray-500">{{ t('email') }}</label>
              <p class="mt-1 text-sm text-gray-900">{{ signature.email }}</p>
            </div>

            <div v-if="signature.website">
              <label class="text-sm font-medium text-gray-500">{{ t('website') }}</label>
              <p class="mt-1 text-sm text-gray-900">
                <a :href="signature.website" target="_blank" class="text-blue-600 hover:underline">
                  {{ signature.website }}
                </a>
              </p>
            </div>

            <div v-if="signature.signature_title">
              <label class="text-sm font-medium text-gray-500">{{ t('signature_title') }}</label>
              <p class="mt-1 text-sm text-gray-900">{{ signature.signature_title }}</p>
            </div>

            <div v-if="signature.message">
              <label class="text-sm font-medium text-gray-500">{{ t('message') }}</label>
              <p class="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{{ signature.message }}</p>
            </div>
          </div>
        </div>

        <!-- Creator Information -->
        <div class="bg-white rounded-lg shadow-md border border-gray-200 p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-6">{{ t('creator_information') }}</h2>
          
          <div class="space-y-4">
            <div>
              <label class="text-sm font-medium text-gray-500">{{ t('creator_name') }}</label>
              <p class="mt-1 text-sm text-gray-900">
                {{ signature.user?.name_ar || signature.user?.name_en || t('unknown') }}
              </p>
            </div>

            <div>
              <label class="text-sm font-medium text-gray-500">{{ t('creator_email') }}</label>
              <p class="mt-1 text-sm text-gray-900">{{ signature.user?.email || '-' }}</p>
            </div>

            <div>
              <label class="text-sm font-medium text-gray-500">{{ t('created_at') }}</label>
              <p class="mt-1 text-sm text-gray-900">{{ formatDate(signature.created_at) }}</p>
            </div>

            <div>
              <label class="text-sm font-medium text-gray-500">{{ t('last_updated') }}</label>
              <p class="mt-1 text-sm text-gray-900">{{ formatDate(signature.updated_at) }}</p>
            </div>
          </div>

          <div class="mt-6 pt-6 border-t border-gray-200">
            <Button
              @click="confirmDelete"
              variant="destructive"
              class="w-full"
            >
              {{ t('delete_signature') }}
            </Button>
          </div>
        </div>
      </div>

      <!-- Signature Preview -->
      <div class="mt-8 bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <h2 class="text-xl font-semibold text-gray-900 mb-6">{{ t('signature_preview') }}</h2>
        <div class="bg-gray-50 border border-gray-200 rounded-lg p-6">
          <div v-html="generateSignaturePreview(signature)"></div>
        </div>
      </div>
    </main>

    <!-- Footer -->
    <div class="mt-auto">
      <SignatureFooter />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Head, router } from '@inertiajs/vue3'
import { ArrowLeft } from 'lucide-vue-next'
import SignatureHeader from '@/components/signature/SignatureHeader.vue'
import SignatureFooter from '@/components/signature/SignatureFooter.vue'
import { Button } from '@/components/ui/button'
import { useTranslations } from '@/composables/useTranslations'
import { generateEmailSignatureHtml, type SignatureFormData } from '@/lib/signatureHtml'

interface User {
  id: number
  name_ar?: string
  name_en?: string
  email: string
}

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
  user_id: number
  user?: User
  created_at: string
  updated_at: string
}

interface Props {
  signature: Signature
}

const props = defineProps<Props>()
const { t, locale } = useTranslations()

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString(locale.value === 'ar' ? 'ar-SA' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function generateSignaturePreview(signature: Signature): string {
  const formData: SignatureFormData = {
    full_name: signature.full_name,
    job_title: signature.job_title || '',
    department: signature.department || '',
    phone: signature.phone || '',
    email: signature.email || '',
    website: signature.website || '',
    signature_title: signature.signature_title || '',
    message: signature.message || '',
    linkedin_url: '',
    include_college_logo: true,
    include_vision_logo: true,
    include_qr_code: false,
    qr_code_size: 100
  }
  return generateEmailSignatureHtml(formData)
}

function confirmDelete() {
  if (confirm(t('confirm_delete_signature'))) {
    router.delete(`/admin/signatures/${props.signature.id}`, {
      onSuccess: () => {
        router.visit('/admin/signatures')
      }
    })
  }
}
</script>

