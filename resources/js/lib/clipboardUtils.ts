/**
 * Clipboard utilities for copying email signatures
 */

/**
 * Copy HTML content to clipboard with fallback methods
 */
export async function copyToClipboard(html: string): Promise<void> {
  // Store the original HTML to preserve base64 images
  const originalHtml = html
  
  // Create a temporary container with the HTML for DOM operations
  const tempDiv = document.createElement('div')
  tempDiv.innerHTML = html
  tempDiv.style.position = 'fixed'
  tempDiv.style.left = '-999999px'
  tempDiv.style.top = '-999999px'
  tempDiv.setAttribute('contenteditable', 'true')
  tempDiv.style.width = '650px'
  tempDiv.style.backgroundColor = '#ffffff'
  document.body.appendChild(tempDiv)
  
  // Wait for all images to load
  const images = Array.from(tempDiv.querySelectorAll('img')) as HTMLImageElement[]
  await Promise.all(
    images.map((img) => {
      return new Promise<void>((resolve) => {
        if (img.complete) {
          resolve()
        } else {
          img.onload = () => resolve()
          img.onerror = () => resolve()
          setTimeout(() => resolve(), 1000)
        }
      })
    })
  )
  
  // Create a function to extract base64 images from original HTML
  const extractBase64Images = (htmlStr: string): Map<number, string> => {
    const imageMap = new Map<number, string>()
    const imgRegex = /<img([^>]*)src=["']([^"']+)["']([^>]*)>/gi
    let match
    let index = 0
    
    while ((match = imgRegex.exec(htmlStr)) !== null) {
      const src = match[2]
      if (src.startsWith('data:image')) {
        imageMap.set(index, src)
      }
      index++
    }
    
    return imageMap
  }
  
  const base64Images = extractBase64Images(originalHtml)
  
  // Specifically extract QR code if present
  const qrCodeMatch = originalHtml.match(/<img[^>]*alt=["']QR Code["'][^>]*src=["']([^"']+)["']/i)
  const qrCodeBase64 = qrCodeMatch && qrCodeMatch[1]?.startsWith('data:image') ? qrCodeMatch[1] : null
  
  try {
    // First, try modern clipboard API with HTML format
    if (navigator.clipboard && window.ClipboardItem) {
      try {
        // Use the original HTML directly to preserve base64 images
        let cleanHtml = originalHtml
        
        // Ensure QR code is present if it was in the original
        if (qrCodeBase64) {
          // Check if QR code is still in the HTML
          const qrCodeStillPresent = cleanHtml.includes(qrCodeBase64.substring(0, 50))
          if (!qrCodeStillPresent) {
            // Restore QR code
            cleanHtml = cleanHtml.replace(
              /<img([^>]*)alt=["']QR Code["']([^>]*)src=["'][^"']*["']([^>]*)>/i,
              `<img$1alt="QR Code"$2src="${qrCodeBase64}"$3>`
            )
          }
        }
        
        // Create HTML blob with proper headers for email clients
        const htmlContent = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body>
${cleanHtml}
</body>
</html>`
        
        const htmlBlob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' })
        const textBlob = new Blob([originalHtml.replace(/<[^>]*>/g, '')], { type: 'text/plain' })
        
        const clipboardItem = new ClipboardItem({
          'text/html': htmlBlob,
          'text/plain': textBlob
        })
        
        await navigator.clipboard.write([clipboardItem])
        console.log('Copied using ClipboardItem API')
        return
      } catch (err) {
        console.log('ClipboardItem method failed, trying fallback...', err)
      }
    }
    
    // Fallback: Use execCommand with selection (better for Outlook)
    // Before copying, ensure images have base64 sources in the DOM
    const imagesBeforeCopy = Array.from(tempDiv.querySelectorAll('img')) as HTMLImageElement[]
    let imageIndex = 0
    
    imagesBeforeCopy.forEach((img) => {
      const src = img.getAttribute('src') || ''
      const alt = img.getAttribute('alt') || ''
      
      // Special handling for QR code
      if (alt === 'QR Code' && qrCodeBase64) {
        img.setAttribute('src', qrCodeBase64)
      } else if (!src.startsWith('data:image')) {
        // Restore base64 source from original HTML
        const base64Src = base64Images.get(imageIndex)
        if (base64Src) {
          img.setAttribute('src', base64Src)
        } else {
          // Fallback: try to find in original HTML
          const originalSrcMatch = originalHtml.match(/<img[^>]*src=["']([^"']+)["']/gi)
          if (originalSrcMatch && originalSrcMatch[imageIndex]) {
            const srcMatch = originalSrcMatch[imageIndex].match(/src=["']([^"']+)["']/i)
            if (srcMatch && srcMatch[1]?.startsWith('data:image')) {
              img.setAttribute('src', srcMatch[1])
            }
          }
        }
      }
      imageIndex++
    })
    
    window.getSelection()?.removeAllRanges()
    const range = document.createRange()
    range.selectNodeContents(tempDiv)
    const selection = window.getSelection()
    
    if (!selection) {
      throw new Error('Failed to get selection')
    }
    
    selection.removeAllRanges()
    selection.addRange(range)
    
    // Try to copy
    const success = document.execCommand('copy')
    selection.removeAllRanges()
    
    if (!success) {
      throw new Error('Failed to copy using execCommand')
    }
    
    console.log('Copied using execCommand')
  } finally {
    // Clean up
    if (document.body.contains(tempDiv)) {
      document.body.removeChild(tempDiv)
    }
  }
}

