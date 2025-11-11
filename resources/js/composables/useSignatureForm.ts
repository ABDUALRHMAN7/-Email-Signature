import { ref, watch, onMounted, computed } from 'vue'
import { useForm, usePage } from '@inertiajs/vue3'
import { useDebounceFn } from '@vueuse/core'
import { BRAND_MAIN, type SignatureFormData, generateVCard } from '@/lib/signatureHtml'
import { generateEmailSignatureHtmlWithBase64, generateEmailSignatureHtml } from '@/lib/signatureHtml'
import { imageToBase64 } from '@/lib/imageUtils'
import { copyToClipboard } from '@/lib/clipboardUtils'
import { useTranslations } from '@/composables/useTranslations'
import QRCode from 'qrcode'

const STORAGE_KEY = 'email_signature_draft'

export function useSignatureForm() {
  const { t } = useTranslations()
  const page = usePage()
  
  // Check if user is authenticated
  const isAuthenticated = computed(() => {
    return !!(page.props.auth as { user?: any })?.user
  })
  
  const form = useForm<SignatureFormData>({
    full_name: '',
    job_title: '',
    department: '',
    phone: '',
    email: '',
    website: '',
    signature_title: '',
    message: '',
    linkedin_url: '',
    include_college_logo: true,
    include_vision_logo: true,
    include_qr_code: false,
    qr_code_size: 100
  })

  const activeTab = ref<'personal' | 'additional'>('personal')
  const savedMessage = ref('')
  const showModal = ref(false)
  const modalTab = ref('text')
  const isCopying = ref(false)
  const autoSaveStatus = ref<'idle' | 'saving' | 'saved'>('idle')

  // Auto-save functionality
  function saveToLocalStorage() {
    if (typeof window === 'undefined') return
    
    try {
      const formData = form.data()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formData))
      autoSaveStatus.value = 'saved'
      
      // Reset status after 2 seconds
      setTimeout(() => {
        if (autoSaveStatus.value === 'saved') {
          autoSaveStatus.value = 'idle'
        }
      }, 2000)
    } catch (error) {
      console.error('Failed to save to localStorage:', error)
    }
  }

  function loadFromLocalStorage() {
    if (typeof window === 'undefined') return
    
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const data = JSON.parse(saved) as SignatureFormData
        // Restore form data - directly assign to form properties
        if (data.full_name !== undefined) form.full_name = data.full_name
        if (data.job_title !== undefined) form.job_title = data.job_title
        if (data.department !== undefined) form.department = data.department
        if (data.phone !== undefined) form.phone = data.phone
        if (data.email !== undefined) form.email = data.email
        if (data.website !== undefined) form.website = data.website
        if (data.signature_title !== undefined) form.signature_title = data.signature_title
        if (data.message !== undefined) form.message = data.message
        if (data.linkedin_url !== undefined) form.linkedin_url = data.linkedin_url
        if (data.include_college_logo !== undefined) form.include_college_logo = data.include_college_logo
        if (data.include_vision_logo !== undefined) form.include_vision_logo = data.include_vision_logo
        if (data.include_qr_code !== undefined) form.include_qr_code = data.include_qr_code
        if (data.qr_code_size !== undefined) form.qr_code_size = data.qr_code_size
      }
    } catch (error) {
      console.error('Failed to load from localStorage:', error)
    }
  }

  function loadSignature(signature: {
    full_name: string
    job_title?: string
    department?: string
    phone?: string
    email?: string
    website?: string
    signature_title?: string
    message?: string
  }) {
    // Clear localStorage when loading server data to prevent conflicts
    clearLocalStorage()
    
    // Load signature data into form
    form.full_name = signature.full_name || ''
    form.job_title = signature.job_title || ''
    form.department = signature.department || ''
    form.phone = signature.phone || ''
    form.email = signature.email || ''
    form.website = signature.website || ''
    form.signature_title = signature.signature_title || ''
    form.message = signature.message || ''
  }

  function clearLocalStorage() {
    if (typeof window === 'undefined') return
    localStorage.removeItem(STORAGE_KEY)
  }

  // Debounced auto-save function (saves 1 second after user stops typing)
  const debouncedAutoSave = useDebounceFn(() => {
    autoSaveStatus.value = 'saving'
    saveToLocalStorage()
  }, 1000)

  // Watch form changes and auto-save to localStorage (only for unauthenticated users/draft mode)
  // For authenticated users, database is the source of truth
  watch(
    () => form.data(),
    () => {
      // Only auto-save to localStorage if user is not authenticated (draft mode)
      if (!isAuthenticated) {
        autoSaveStatus.value = 'saving'
        debouncedAutoSave()
      }
    },
    { deep: true }
  )

  // Load saved data on mount - only for unauthenticated users (draft mode)
  // For authenticated users, signature data comes from server via props
  onMounted(() => {
    // Only load from localStorage if user is not authenticated (draft mode)
    if (!isAuthenticated) {
      loadFromLocalStorage()
    }
  })

  function generateSignature() {
    if (!form.full_name) {
      savedMessage.value = t('please_enter_full_name')
      setTimeout(() => (savedMessage.value = ''), 3000)
      return
    }
    showModal.value = true
    modalTab.value = 'text'
  }

  function submit() {
    form.post('/signatures', {
      preserveState: true,
      onSuccess: () => {
        savedMessage.value = t('signature_saved_successfully')
        showModal.value = true
        modalTab.value = 'text'
        // Clear draft after successful save - database is source of truth
        clearLocalStorage()
      },
      onError: () => {
        savedMessage.value = t('error_saving')
        setTimeout(() => (savedMessage.value = ''), 3000)
      }
    })
  }

  function generateSignaturePreviewHtml(): string {
    return generateEmailSignatureHtml(form.data() as SignatureFormData)
  }

  async function generateQRCodeBase64(formData: SignatureFormData, size: number): Promise<string> {
    try {
      // Generate vCard from form data
      const vCardText = generateVCard(formData)
      
      return await QRCode.toDataURL(vCardText, {
        width: size,
        margin: 1,
        color: {
          dark: '#237760',
          light: '#FFFFFF'
        }
      })
    } catch (error) {
      console.error('Error generating QR code:', error)
      throw error
    }
  }

  async function copySignatureHtml() {
    if (isCopying.value) return
    isCopying.value = true
    savedMessage.value = t('preparing_signature_with_images')
    
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://signature.mu.edu.sa'
    const collegeLogoPath = `${origin}/images/logo_s01 (1).svg`
    const visionLogoPath = `${origin}/images/شعار رؤية المملكة 2030 – Saudi vision 2030 Logo SVG.svg`
    
    try {
      savedMessage.value = t('converting_images_to_base64')
      
      // Convert images to base64 - ensure they are fully converted
      let finalCollegeLogo = ''
      let finalVisionLogo = ''
      
      // Convert college logo if needed
      if (form.include_college_logo) {
        savedMessage.value = t('converting_college_logo')
        let attempts = 0
        while (attempts < 3 && !finalCollegeLogo?.startsWith('data:')) {
          finalCollegeLogo = await imageToBase64(collegeLogoPath)
          if (!finalCollegeLogo?.startsWith('data:')) {
            attempts++
            await new Promise(resolve => setTimeout(resolve, 500))
          }
        }
        if (!finalCollegeLogo?.startsWith('data:')) {
          throw new Error(t('failed_to_convert_college_logo'))
        }
      }
      
      // Convert vision logo if needed
      if (form.include_vision_logo) {
        savedMessage.value = t('converting_vision_logo')
        let attempts = 0
        while (attempts < 3 && !finalVisionLogo?.startsWith('data:')) {
          finalVisionLogo = await imageToBase64(visionLogoPath)
          if (!finalVisionLogo?.startsWith('data:')) {
            attempts++
            await new Promise(resolve => setTimeout(resolve, 500))
          }
        }
        if (!finalVisionLogo?.startsWith('data:')) {
          throw new Error(t('failed_to_convert_vision_logo'))
        }
      }
      
      // Generate QR code if needed
      let finalQRCode = ''
      const formData = form.data() as SignatureFormData
      if (form.include_qr_code && form.full_name && form.email) {
        savedMessage.value = t('generating_qr_code')
        try {
          finalQRCode = await generateQRCodeBase64(formData, form.qr_code_size || 100)
          // Temporarily update form with QR code base64 for signature generation
          form.qr_code_url = finalQRCode
        } catch (error) {
          console.error('Failed to generate QR code:', error)
          throw new Error(t('failed_to_generate_qr_code'))
        }
      }
      
      // Verify all images are base64
      if (form.include_college_logo && !finalCollegeLogo?.startsWith('data:')) {
        throw new Error(t('college_logo_not_converted'))
      }
      if (form.include_vision_logo && !finalVisionLogo?.startsWith('data:')) {
        throw new Error(t('vision_logo_not_converted'))
      }
      
      savedMessage.value = t('creating_signature')
      
      // Ensure QR code URL is set in form data before generating HTML
      const formDataForHtml = form.data() as SignatureFormData
      if (form.include_qr_code && finalQRCode) {
        formDataForHtml.qr_code_url = finalQRCode
      }
      
      // Generate HTML with base64 images
      let html = generateEmailSignatureHtmlWithBase64(
        formDataForHtml,
        finalCollegeLogo,
        finalVisionLogo
      )
      
      // Verify HTML contains base64 images
      const hasBase64Images = html.includes('data:image')
      if (form.include_college_logo && !hasBase64Images) {
        console.warn('Warning: HTML may not contain base64 images')
      }
      
      // Double-check that base64 strings are present
      if (form.include_college_logo && finalCollegeLogo && !html.includes(finalCollegeLogo.substring(0, 50))) {
        throw new Error(t('college_logo_not_converted'))
      }
      if (form.include_vision_logo && finalVisionLogo && !html.includes(finalVisionLogo.substring(0, 50))) {
        throw new Error(t('vision_logo_not_converted'))
      }
      
      // Verify QR code is present if enabled
      if (form.include_qr_code && finalQRCode) {
        // Check if QR code base64 is in the HTML
        const qrCodeInHtml = html.includes(finalQRCode.substring(0, 50)) || 
                            html.includes(finalQRCode.substring(0, 30)) ||
                            (html.includes('QR Code') && html.includes('data:image/png;base64'))
        
        if (!qrCodeInHtml) {
          console.error('QR code base64 not found in HTML, attempting to fix...')
          // Try to manually insert QR code if missing
          const imgTagMatch = html.match(/<img[^>]*alt=["']QR Code["'][^>]*>/i)
          if (imgTagMatch) {
            // Replace the img tag with one containing the base64 QR code
            html = html.replace(
              /<img([^>]*)alt=["']QR Code["']([^>]*)>/i,
              `<img$1src="${finalQRCode}" alt="QR Code"$2>`
            )
          } else {
            throw new Error('QR code image tag not found in HTML')
          }
        }
      }
      
      // Clear QR code URL after generation (it's stored in the HTML)
      if (form.include_qr_code) {
        form.qr_code_url = undefined
      }
      
      console.log('Generated HTML length:', html.length)
      console.log('Contains base64 images:', hasBase64Images)
      console.log('College logo length:', finalCollegeLogo?.length || 0)
      console.log('Vision logo length:', finalVisionLogo?.length || 0)
      console.log('QR code length:', finalQRCode?.length || 0)
      if (form.include_qr_code && finalQRCode) {
        const qrCheck = html.includes(finalQRCode.substring(0, 50)) || html.includes(finalQRCode.substring(0, 30))
        console.log('QR code verified in HTML:', qrCheck)
        if (!qrCheck) {
          console.error('WARNING: QR code may not be properly embedded!')
        }
      }
      
      savedMessage.value = t('copying_signature')
      
      // Copy to clipboard
      await copyToClipboard(html)
      
      // Save/update signature after successful copy (if authenticated)
      if (isAuthenticated.value && form.full_name) {
        savedMessage.value = t('saving_signature')
        // Use the same store endpoint which uses updateOrCreate
        // Wrap in promise to await it
        await new Promise<void>((resolve) => {
          let resolved = false
          form.post('/signatures', {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
              // Clear localStorage after successful save
              clearLocalStorage()
              if (!resolved) {
                resolved = true
                resolve()
              }
            },
            onError: () => {
              // Don't show error if save fails, just log it
              console.error('Failed to save signature after copy')
              if (!resolved) {
                resolved = true
                resolve() // Resolve anyway so copy success message shows
              }
            },
            onFinish: () => {
              // Fallback resolve if callbacks don't fire
              if (!resolved) {
                resolved = true
                resolve()
              }
            }
          })
        })
      }
      
      savedMessage.value = t('signature_copied_successfully')
      setTimeout(() => {
        savedMessage.value = ''
        showModal.value = false
        isCopying.value = false
      }, 3000)
    } catch (error) {
      console.error('Error:', error)
      const errorMessage = error instanceof Error ? error.message : t('error_occurred_while_copying')
      savedMessage.value = t('error_copying', { error: errorMessage })
      setTimeout(() => {
        savedMessage.value = ''
        isCopying.value = false
      }, 4000)
    }
  }

  return {
    form,
    activeTab,
    savedMessage,
    showModal,
    modalTab,
    isCopying,
    autoSaveStatus,
    generateSignature,
    submit,
    generateSignaturePreviewHtml,
    copySignatureHtml,
    loadSignature
  }
}

