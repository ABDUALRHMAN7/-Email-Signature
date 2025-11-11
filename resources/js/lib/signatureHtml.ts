/**
 * Email signature HTML generation utilities
 */

export const BRAND_MAIN = '#237760'
export const BRAND_ACCENT = '#9a682b'

export interface SignatureFormData {
  full_name: string
  job_title: string
  department: string
  phone: string
  email: string
  website: string
  signature_title: string
  message: string
  linkedin_url: string
  include_college_logo: boolean
  include_vision_logo: boolean
  include_qr_code: boolean
  qr_code_url?: string // Optional: stores generated QR code image (base64)
  qr_code_size: number
}

/**
 * Escape HTML special characters
 */
function esc(s: string = ''): string {
  return String(s || '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

/**
 * Generate vCard format from form data
 */
export function generateVCard(form: SignatureFormData): string {
  const lines: string[] = []
  
  lines.push('BEGIN:VCARD')
  lines.push('VERSION:3.0')
  
  // Full name (FN is required)
  if (form.full_name) {
    lines.push(`FN:${form.full_name}`)
    lines.push(`N:${form.full_name};;;;`)
  }
  
  // Email
  if (form.email) {
    lines.push(`EMAIL;TYPE=INTERNET;TYPE=WORK:${form.email}`)
  }
  
  // Phone
  if (form.phone) {
    lines.push(`TEL;TYPE=WORK:${form.phone}`)
  }
  
  // Organization
  const orgParts: string[] = []
  if (form.department) {
    orgParts.push(form.department)
  }
  if (form.job_title) {
    orgParts.push(form.job_title)
  }
  if (orgParts.length > 0) {
    lines.push(`ORG:${orgParts.join(' - ')}`)
  }
  
  // Title
  if (form.job_title) {
    lines.push(`TITLE:${form.job_title}`)
  }
  
  // URL
  if (form.website) {
    const websiteUrl = form.website.startsWith('http') ? form.website : `http://${form.website}`
    lines.push(`URL:${websiteUrl}`)
  }
  
  // LinkedIn
  if (form.linkedin_url) {
    lines.push(`X-SOCIALPROFILE;TYPE=linkedin:${form.linkedin_url}`)
  }
  
  // Add note with department if available
  if (form.department) {
    lines.push(`NOTE:${form.department}`)
  }
  
  lines.push('END:VCARD')
  
  return lines.join('\n')
}

/**
 * Generate email signature HTML with base64 encoded images
 */
export function generateEmailSignatureHtmlWithBase64(
  form: SignatureFormData,
  collegeLogoBase64: string,
  visionLogoBase64: string,
  brandMain: string = BRAND_MAIN
): string {
  const websiteUrl = form.website ? (form.website.startsWith('http') ? form.website : 'http://' + form.website) : '#'
  
  return `
<!--[if mso]>
<center>
<table><tr><td width="680">
<![endif]-->
<table dir="rtl" cellpadding="0" cellspacing="0" border="0" width="100%" style="font-family: 'Segoe UI', 'Tahoma', Arial, Helvetica, sans-serif; font-size: 12px; line-height: 1.6; color: #1f2937; background-color: #ffffff; max-width: 680px; margin: 0 auto;">
  <tr>
    <td style="border-right: 10px solid ${brandMain}; padding: 24px 24px 24px 0; background-color: #ffffff;">
      <!-- Professional Horizontal Banner Layout -->
      <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #ffffff;">
        <tr>
          <!-- Leftmost Section: QR Code -->
          ${form.include_qr_code ? `
          <td style="vertical-align: middle; padding-left: 0; padding-right: 0; padding-top: 0; padding-bottom: 0; width: ${form.qr_code_size || 100}px;">
            <img src="${form.qr_code_url || ''}" alt="QR Code" width="${form.qr_code_size || 100}" height="${form.qr_code_size || 100}" style="width: ${form.qr_code_size || 100}px; height: ${form.qr_code_size || 100}px; max-width: ${form.qr_code_size || 100}px; max-height: ${form.qr_code_size || 100}px; display: block; border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic;" data-imagetype="Attachment" />
          </td>` : ''}
          
          <!-- Middle Section: Contact Information -->
          <td style="vertical-align: top; padding: 0 ${form.include_qr_code ? '24px' : '0'} 0 ${form.include_college_logo || form.include_vision_logo ? '24px' : '0'}; ${form.include_college_logo || form.include_vision_logo ? 'border-right: 1px solid #e5e7eb; padding-right: 24px;' : ''}">
            <!-- Name -->
            <table cellpadding="0" cellspacing="0" border="0" width="100%">
              <tr>
                <td style="font-weight: 700; font-size: 24px; color: ${brandMain}; margin: 0; padding: 0 0 10px 0; line-height: 1.25; font-family: 'Segoe UI', 'Tahoma', Arial, sans-serif; letter-spacing: -0.02em; text-align: right;">${esc(form.full_name)}</td>
              </tr>
              ${form.job_title ? `
              <tr>
                <td style="color: ${BRAND_ACCENT}; font-size: 16px; font-weight: 600; margin: 0; padding: 0 0 18px 0; line-height: 1.35; text-align: right; letter-spacing: -0.01em;">${esc(form.job_title)}</td>
              </tr>` : ''}
            </table>
            
            <!-- Contact Information -->
            <table cellpadding="0" cellspacing="0" border="0" width="100%">
              ${form.phone ? `
              <tr>
                <td style="font-size: 13px; color: #1f2937; padding: 0 0 8px 0; line-height: 1.7; margin: 0; text-align: right;">
                  <span style="color: ${brandMain}; font-weight: 600; margin-left: 10px; font-size: 15px; vertical-align: middle; display: inline-block;">📞</span>
                  <span style="color: #1f2937; font-weight: 400;">${esc(form.phone)}</span>
                </td>
              </tr>` : ''}
              ${form.email ? `
              <tr>
                <td style="font-size: 13px; color: #1f2937; padding: 0 0 8px 0; line-height: 1.7; margin: 0; text-align: right;">
                  <span style="color: ${brandMain}; font-weight: 600; margin-left: 10px; font-size: 15px; vertical-align: middle; display: inline-block;">✉️</span>
                  <a href="mailto:${esc(form.email)}" style="color: #2563eb; text-decoration: underline; font-weight: 500;">${esc(form.email)}</a>
                </td>
              </tr>` : ''}
              ${form.website ? `
              <tr>
                <td style="font-size: 13px; color: #1f2937; padding: 0 0 8px 0; line-height: 1.7; margin: 0; text-align: right;">
                  <span style="color: ${brandMain}; font-weight: 600; margin-left: 10px; font-size: 15px; vertical-align: middle; display: inline-block;">🌐</span>
                  <a href="${websiteUrl}" target="_blank" style="color: ${brandMain}; text-decoration: underline; font-weight: 500;">${esc(form.website)}</a>
                </td>
              </tr>` : ''}
              ${form.linkedin_url ? `
              <tr>
                <td style="font-size: 13px; color: #1f2937; padding: 6px 0 0 0; line-height: 1.7; margin: 0; text-align: right;">
                  <a href="${esc(form.linkedin_url)}" target="_blank" style="color: ${brandMain}; text-decoration: underline; font-weight: 500;">${esc(form.linkedin_url)}</a>
                </td>
              </tr>` : ''}
            </table>
            
            ${form.message || form.signature_title ? `
            <!-- Message -->
            <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top: 16px;">
              <tr>
                <td style="padding-top: 16px; border-top: 1px solid #e5e7eb;">
                  <div style="color: #6b7280; font-size: 11px; line-height: 1.6; margin: 0; text-align: right; font-style: italic;">${esc(form.message || form.signature_title)}</div>
                </td>
              </tr>
            </table>` : ''}
          </td>
          
          <!-- Right Section: University Branding -->
          ${form.include_college_logo || form.include_vision_logo ? `
          <td style="vertical-align: middle; padding: 0 24px 0 0; text-align: right; width: auto;">
            <table cellpadding="0" cellspacing="0" border="0">
              ${form.include_college_logo ? `
              <tr>
                <td style="padding-bottom: ${form.include_vision_logo ? '16px' : '0'};">
                  <table cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td style="padding-bottom: 10px; text-align: right;">
                        <img src="${collegeLogoBase64}" alt="جامعة المجمعة" width="180" height="117" style="height: 70px; width: auto; max-height: 70px; max-width: 180px; display: block; border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; margin-right: 0; margin-left: auto;" data-imagetype="Attachment" data-attachmentid="college-logo" />
                      </td>
                    </tr>
                    <tr>
                      <td style="text-align: right; padding-top: 0;">
                        <div style="font-size: 16px; font-weight: 700; color: ${brandMain}; margin: 0; padding: 0; line-height: 1.35; letter-spacing: -0.01em;">جامعة المجمعة</div>
                        <div style="font-size: 11px; color: #374151; margin: 4px 0 0 0; padding: 0; line-height: 1.5; font-weight: 500;">Majmaah University</div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>` : ''}
              ${form.include_vision_logo ? `
              <tr>
                <td style="padding-top: ${form.include_college_logo ? '16px' : '0'}; border-top: ${form.include_college_logo ? '1px solid #e5e7eb' : 'none'};">
                  <table cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td style="padding-bottom: 8px; text-align: right;">
                        <img src="${visionLogoBase64}" alt="رؤية 2030" width="140" height="60" style="height: 60px; width: auto; max-height: 60px; display: block; border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; margin-right: 0; margin-left: auto;" data-imagetype="Attachment" data-attachmentid="vision-logo" />
                      </td>
                    </tr>
                    <tr>
                      <td style="text-align: right; padding-top: 6px;">
                        <div style="font-size: 11px; color: #6b7280; margin: 0; padding: 0; font-weight: 500;">المملكة العربية السعودية</div>
                        <div style="font-size: 10px; color: #9ca3af; margin: 3px 0 0 0; padding: 0; font-weight: 400;">KINGDOM OF SAUDI ARABIA</div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>` : ''}
            </table>
          </td>` : ''}
        </tr>
      </table>
    </td>
  </tr>
</table>
<!--[if mso]>
</td></tr></table>
</center>
<![endif]-->`
}

/**
 * Generate email signature HTML with URLs (for preview)
 */
export function generateEmailSignatureHtml(
  form: SignatureFormData,
  brandMain: string = BRAND_MAIN
): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://signature.mu.edu.sa'
  const websiteUrl = form.website ? (form.website.startsWith('http') ? form.website : 'http://' + form.website) : '#'
  const collegeLogoUrl = encodeURI(`${origin}/images/logo_s01 (1).svg`)
  const visionLogoUrl = encodeURI(`${origin}/images/شعار رؤية المملكة 2030 – Saudi vision 2030 Logo SVG.svg`)
  
  return `
<!--[if mso]>
<center>
<table><tr><td width="680">
<![endif]-->
<table dir="rtl" cellpadding="0" cellspacing="0" border="0" width="100%" style="font-family: 'Segoe UI', 'Tahoma', Arial, Helvetica, sans-serif; font-size: 12px; line-height: 1.6; color: #1f2937; background-color: #ffffff; max-width: 680px; margin: 0 auto;">
  <tr>
    <td style="border-right: 10px solid ${brandMain}; padding: 24px 24px 24px 0; background-color: #ffffff;">
      <!-- Professional Horizontal Banner Layout -->
      <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #ffffff;">
        <tr>
          <!-- Leftmost Section: QR Code -->
          ${form.include_qr_code ? `
          <td style="vertical-align: middle; padding-left: 0; padding-right: 0; padding-top: 0; padding-bottom: 0; width: ${form.qr_code_size || 100}px;">
            <img src="${form.qr_code_url || ''}" alt="QR Code" width="${form.qr_code_size || 100}" height="${form.qr_code_size || 100}" style="width: ${form.qr_code_size || 100}px; height: ${form.qr_code_size || 100}px; max-width: ${form.qr_code_size || 100}px; max-height: ${form.qr_code_size || 100}px; display: block; border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic;" data-imagetype="Attachment" />
          </td>` : ''}
          
          <!-- Middle Section: Contact Information -->
          <td style="vertical-align: top; padding: 0 ${form.include_qr_code ? '24px' : '0'} 0 ${form.include_college_logo || form.include_vision_logo ? '24px' : '0'}; ${form.include_college_logo || form.include_vision_logo ? 'border-right: 1px solid #e5e7eb; padding-right: 24px;' : ''}">
            <!-- Name -->
            <table cellpadding="0" cellspacing="0" border="0" width="100%">
              <tr>
                <td style="font-weight: 700; font-size: 24px; color: ${brandMain}; margin: 0; padding: 0 0 10px 0; line-height: 1.25; font-family: 'Segoe UI', 'Tahoma', Arial, sans-serif; letter-spacing: -0.02em; text-align: right;">${esc(form.full_name)}</td>
              </tr>
              ${form.job_title ? `
              <tr>
                <td style="color: ${BRAND_ACCENT}; font-size: 16px; font-weight: 600; margin: 0; padding: 0 0 18px 0; line-height: 1.35; text-align: right; letter-spacing: -0.01em;">${esc(form.job_title)}</td>
              </tr>` : ''}
            </table>
            
            <!-- Contact Information -->
            <table cellpadding="0" cellspacing="0" border="0" width="100%">
              ${form.phone ? `
              <tr>
                <td style="font-size: 13px; color: #1f2937; padding: 0 0 8px 0; line-height: 1.7; margin: 0; text-align: right;">
                  <span style="color: ${brandMain}; font-weight: 600; margin-left: 10px; font-size: 15px; vertical-align: middle; display: inline-block;">📞</span>
                  <span style="color: #1f2937; font-weight: 400;">${esc(form.phone)}</span>
                </td>
              </tr>` : ''}
              ${form.email ? `
              <tr>
                <td style="font-size: 13px; color: #1f2937; padding: 0 0 8px 0; line-height: 1.7; margin: 0; text-align: right;">
                  <span style="color: ${brandMain}; font-weight: 600; margin-left: 10px; font-size: 15px; vertical-align: middle; display: inline-block;">✉️</span>
                  <a href="mailto:${esc(form.email)}" style="color: #2563eb; text-decoration: underline; font-weight: 500;">${esc(form.email)}</a>
                </td>
              </tr>` : ''}
              ${form.website ? `
              <tr>
                <td style="font-size: 13px; color: #1f2937; padding: 0 0 8px 0; line-height: 1.7; margin: 0; text-align: right;">
                  <span style="color: ${brandMain}; font-weight: 600; margin-left: 10px; font-size: 15px; vertical-align: middle; display: inline-block;">🌐</span>
                  <a href="${websiteUrl}" target="_blank" style="color: ${brandMain}; text-decoration: underline; font-weight: 500;">${esc(form.website)}</a>
                </td>
              </tr>` : ''}
              ${form.linkedin_url ? `
              <tr>
                <td style="font-size: 13px; color: #1f2937; padding: 6px 0 0 0; line-height: 1.7; margin: 0; text-align: right;">
                  <a href="${esc(form.linkedin_url)}" target="_blank" style="color: ${brandMain}; text-decoration: underline; font-weight: 500;">${esc(form.linkedin_url)}</a>
                </td>
              </tr>` : ''}
            </table>
            
            ${form.message || form.signature_title ? `
            <!-- Message -->
            <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top: 16px;">
              <tr>
                <td style="padding-top: 16px; border-top: 1px solid #e5e7eb;">
                  <div style="color: #6b7280; font-size: 11px; line-height: 1.6; margin: 0; text-align: right; font-style: italic;">${esc(form.message || form.signature_title)}</div>
                </td>
              </tr>
            </table>` : ''}
          </td>
          
          <!-- Right Section: University Branding -->
          ${form.include_college_logo || form.include_vision_logo ? `
          <td style="vertical-align: middle; padding: 0 24px 0 0; text-align: right; width: auto;">
            <table cellpadding="0" cellspacing="0" border="0">
              ${form.include_college_logo ? `
              <tr>
                <td style="padding-bottom: ${form.include_vision_logo ? '16px' : '0'};">
                  <table cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td style="padding-bottom: 10px; text-align: right;">
                        <img src="${collegeLogoUrl}" alt="جامعة المجمعة" width="180" height="117" style="height: 70px; width: auto; max-height: 70px; max-width: 180px; display: block; border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; margin-right: 0; margin-left: auto;" />
                      </td>
                    </tr>
                    <tr>
                      <td style="text-align: right; padding-top: 0;">
                        <div style="font-size: 16px; font-weight: 700; color: ${brandMain}; margin: 0; padding: 0; line-height: 1.35; letter-spacing: -0.01em;">جامعة المجمعة</div>
                        <div style="font-size: 11px; color: #374151; margin: 4px 0 0 0; padding: 0; line-height: 1.5; font-weight: 500;">Majmaah University</div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>` : ''}
              ${form.include_vision_logo ? `
              <tr>
                <td style="padding-top: ${form.include_college_logo ? '16px' : '0'}; border-top: ${form.include_college_logo ? '1px solid #e5e7eb' : 'none'};">
                  <table cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td style="padding-bottom: 8px; text-align: right;">
                        <img src="${visionLogoUrl}" alt="رؤية 2030" width="140" height="60" style="height: 60px; width: auto; max-height: 60px; display: block; border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; margin-right: 0; margin-left: auto;" />
                      </td>
                    </tr>
                    <tr>
                      <td style="text-align: right; padding-top: 6px;">
                        <div style="font-size: 11px; color: #6b7280; margin: 0; padding: 0; font-weight: 500;">المملكة العربية السعودية</div>
                        <div style="font-size: 10px; color: #9ca3af; margin: 3px 0 0 0; padding: 0; font-weight: 400;">KINGDOM OF SAUDI ARABIA</div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>` : ''}
            </table>
          </td>` : ''}
        </tr>
      </table>
    </td>
  </tr>
</table>
<!--[if mso]>
</td></tr></table>
</center>
<![endif]-->`
}

