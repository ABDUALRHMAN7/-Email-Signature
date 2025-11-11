<template>
  <Head :title="`${t('my_signature')} - ${t('app_name')}`" />
  <div class="min-h-screen bg-gradient-to-br from-gray-50 to-white" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <!-- Header -->
    <SignatureHeader />

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ t('my_signature') }}</h1>
        <p class="text-gray-600">{{ t('edit_your_signature') }}</p>
      </div>

      <!-- Success/Error Messages -->
      <div v-if="$page.props.flash?.success" class="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
        {{ $page.props.flash.success }}
      </div>
      <div v-if="$page.props.flash?.error" class="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
        {{ $page.props.flash.error }}
      </div>

      <!-- Signature Display/Edit -->
      <div v-if="signature" class="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <div class="flex justify-between items-start mb-6">
          <div>
            <h2 class="text-xl font-semibold text-gray-900">{{ signature.full_name }}</h2>
            <p v-if="signature.job_title" class="text-sm text-gray-600 mt-1">{{ signature.job_title }}</p>
            <p v-if="signature.department" class="text-sm text-gray-500 mt-1">{{ signature.department }}</p>
          </div>
          <Button
            variant="outline"
            @click="showEditForm = !showEditForm"
          >
            <Pencil :size="18" class="mr-2" />
            {{ showEditForm ? t('cancel') : t('edit_signature') }}
          </Button>
        </div>

        <!-- View Mode -->
        <div v-if="!showEditForm" class="space-y-4">
          <div class="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <div v-html="generateSignaturePreview(signature)"></div>
          </div>
          <div class="text-xs text-gray-400">
            {{ t('last_updated') }}: {{ formatDate(signature.updated_at) }}
          </div>
        </div>

        <!-- Edit Form -->
        <Form
          v-else
          :action="`/signatures/${signature.id}`"
          method="put"
          class="space-y-4"
          v-slot="{ errors, processing }"
          @success="handleUpdateSuccess"
        >
          <div class="grid gap-2">
            <Label for="full_name">{{ t('full_name') }} *</Label>
            <Input
              id="full_name"
              name="full_name"
              :default-value="signature.full_name"
              required
            />
            <InputError :message="errors.full_name" />
          </div>

          <div class="grid gap-2">
            <Label for="job_title">{{ t('job_title') }}</Label>
            <Input
              id="job_title"
              name="job_title"
              :default-value="signature.job_title"
            />
            <InputError :message="errors.job_title" />
          </div>

          <div class="grid gap-2">
            <Label for="department">{{ t('department') }}</Label>
            <Input
              id="department"
              name="department"
              :default-value="signature.department"
            />
            <InputError :message="errors.department" />
          </div>

          <div class="grid gap-2">
            <Label for="phone">{{ t('phone') }}</Label>
            <Input
              id="phone"
              name="phone"
              :default-value="signature.phone"
            />
            <InputError :message="errors.phone" />
          </div>

          <div class="grid gap-2">
            <Label for="email">{{ t('email') }}</Label>
            <Input
              id="email"
              type="email"
              name="email"
              :default-value="signature.email"
            />
            <InputError :message="errors.email" />
          </div>

          <div class="grid gap-2">
            <Label for="website">{{ t('website') }}</Label>
            <Input
              id="website"
              name="website"
              :default-value="signature.website"
            />
            <InputError :message="errors.website" />
          </div>

          <div class="grid gap-2">
            <Label for="signature_title">{{ t('signature_title') }}</Label>
            <Input
              id="signature_title"
              name="signature_title"
              :default-value="signature.signature_title"
            />
            <InputError :message="errors.signature_title" />
          </div>

          <div class="grid gap-2">
            <Label for="message">{{ t('message') }}</Label>
            <textarea
              id="message"
              name="message"
              rows="4"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              :default-value="signature.message"
            ></textarea>
            <InputError :message="errors.message" />
          </div>

          <div class="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" @click="showEditForm = false">
              {{ t('cancel') }}
            </Button>
            <Button type="submit" :disabled="processing">
              {{ processing ? t('saving') : t('save') }}
            </Button>
          </div>
        </Form>
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-12">
        <div class="max-w-md mx-auto">
          <FileText :size="64" class="mx-auto text-gray-400 mb-4" />
          <h3 class="text-xl font-semibold text-gray-900 mb-2">{{ t('no_signature') }}</h3>
          <p class="text-gray-600 mb-6">{{ t('create_your_signature') }}</p>
          <Button @click="goToCreate" variant="default">
            {{ t('create_signature') }}
          </Button>
        </div>
      </div>
    </main>

    <!-- Footer -->
    <SignatureFooter />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Head, Form, router } from '@inertiajs/vue3'
import { Pencil, FileText } from 'lucide-vue-next'
import SignatureHeader from '@/components/signature/SignatureHeader.vue'
import SignatureFooter from '@/components/signature/SignatureFooter.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import InputError from '@/components/InputError.vue'
import { useTranslations } from '@/composables/useTranslations'
import { generateEmailSignatureHtml, type SignatureFormData } from '@/lib/signatureHtml'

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
  created_at: string
  updated_at: string
}

interface Props {
  signature: Signature | null
}

const props = defineProps<Props>()
const { t, locale } = useTranslations()

const showEditForm = ref(false)

function handleUpdateSuccess() {
  showEditForm.value = false
  router.reload()
}

function goToCreate() {
  router.visit('/')
}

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
</script>
