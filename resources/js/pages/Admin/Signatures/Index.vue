<template>
  <Head :title="`${t('admin_dashboard')} - ${t('app_name')}`" />
  <div class="min-h-screen bg-gradient-to-br from-gray-50 to-white flex flex-col" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <!-- Header -->
    <SignatureHeader />

    <!-- Main Content -->
    <main class="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-32">
      <div class="mb-8">
        <div class="flex justify-between items-center mb-4">
          <div>
            <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ t('admin_dashboard') }}</h1>
            <p class="text-gray-600">{{ t('manage_all_signatures') }}</p>
          </div>
          <Button @click="router.visit('/')" size="sm" class="btn btn-light-secondary">
            <ArrowLeft :size="18" :class="locale === 'ar' ? 'ml-2' : 'mr-2'" />
            {{ t('back_to_home') }}
          </Button>
        </div>

        <!-- Search -->
        <div class="mb-6">
          <div class="flex gap-2">
            <Input
              v-model="searchQuery"
              :placeholder="t('search_signatures')"
              class="max-w-md"
            />
            <Button v-if="filters.search" @click="clearSearch" variant="outline">
              {{ t('clear') }}
            </Button>
          </div>
        </div>
      </div>

      <!-- Success/Error Messages -->
      <div v-if="$page.props.flash?.success" class="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
        {{ $page.props.flash.success }}
      </div>
      <div v-if="$page.props.flash?.error" class="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
        {{ $page.props.flash.error }}
      </div>

      <!-- Signatures Table -->
      <div v-if="signatures.data.length > 0" class="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50 border-b border-gray-200">
              <tr>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {{ t('creator') }}
                </th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {{ t('full_name') }}
                </th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {{ t('created_at') }}
                </th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {{ t('actions') }}
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="signature in signatures.data" :key="signature.id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">
                    {{ signature.user?.name_ar || signature.user?.name_en || t('unknown') }}
                  </div>
                  <div class="text-sm text-gray-500">
                    {{ signature.user?.email || '-' }}
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-900">{{ signature.full_name }}</div>
                  <div v-if="signature.job_title" class="text-sm text-gray-500">{{ signature.job_title }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ formatDate(signature.created_at) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div class="flex gap-2">
                    <Button
                      @click="router.visit(`/admin/signatures/${signature.id}`)"
                      size="sm"
                      class="bg-green-500 hover:bg-green text-white border-0"
                    >
                      {{ t('view') }}
                    </Button>
                    <Button
                      @click="confirmDelete(signature)"
                      variant="destructive"
                      size="sm"
                    >
                      {{ t('delete') }}
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="signatures.links && signatures.links.length > 3" class="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div class="text-sm text-gray-700">
            {{ t('showing') }} {{ signatures.from }} {{ t('to') }} {{ signatures.to }} {{ t('of') }} {{ signatures.total }} {{ t('results') }}
          </div>
          <div class="flex gap-2">
            <button
              v-for="link in signatures.links"
              :key="link.label"
              @click="link.url && router.visit(link.url)"
              :disabled="!link.url"
              :class="[
                'px-3 py-1 text-sm rounded-md transition-colors',
                link.active 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50',
                !link.url && 'opacity-50 cursor-not-allowed'
              ]"
              v-html="link.label"
            />
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
        <div class="flex flex-col items-center justify-center py-16 px-6">
          <div class="mb-6 p-4 bg-gray-100 rounded-full">
            <FileX :size="64" class="text-gray-400" />
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">
            {{ filters.search ? t('no_results_found') : t('no_signatures_found') }}
          </h3>
          <p class="text-gray-500 text-center mb-6 max-w-md">
            {{ filters.search 
              ? t('try_different_search') 
              : t('no_signatures_description') 
            }}
          </p>
          <div class="flex gap-3">
            <Button 
              v-if="filters.search" 
              @click="clearSearch" 
              variant="default"
            >
              <X :size="18" :class="locale === 'ar' ? 'mr-2' : 'ml-2'" />
              {{ t('clear_search') }}
            </Button>
            <Button 
              @click="router.visit('/')" 
              variant="outline"
            >
              <ArrowLeft :size="18" :class="locale === 'ar' ? 'mr-2' : 'ml-2'" />
              {{ t('back_to_home') }}
            </Button>
          </div>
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
import { ref, watch } from 'vue'
import { Head, router } from '@inertiajs/vue3'
import { useDebounceFn } from '@vueuse/core'
import { ArrowLeft, FileX, X } from 'lucide-vue-next'
import SignatureHeader from '@/components/signature/SignatureHeader.vue'
import SignatureFooter from '@/components/signature/SignatureFooter.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useTranslations } from '@/composables/useTranslations'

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

interface PaginatedSignatures {
  data: Signature[]
  current_page: number
  from: number
  to: number
  total: number
  links: Array<{
    url: string | null
    label: string
    active: boolean
  }>
}

interface Props {
  signatures: PaginatedSignatures
  filters: {
    search?: string
  }
}

const props = defineProps<Props>()
const { t, locale } = useTranslations()

const searchQuery = ref(props.filters.search || '')

function performSearch() {
  router.get('/admin/signatures', { search: searchQuery.value }, {
    preserveState: true,
    preserveScroll: true,
  })
}

const debouncedSearch = useDebounceFn(performSearch, 500)

watch(searchQuery, () => {
  debouncedSearch()
})

function clearSearch() {
  searchQuery.value = ''
  router.get('/admin/signatures', {}, {
    preserveState: true,
    preserveScroll: true,
  })
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString(locale.value === 'ar' ? 'ar-SA' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function confirmDelete(signature: Signature) {
  if (confirm(t('confirm_delete_signature'))) {
    router.delete(`/admin/signatures/${signature.id}`, {
      preserveScroll: true,
    })
  }
}
</script>

