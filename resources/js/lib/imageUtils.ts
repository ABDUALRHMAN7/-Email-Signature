/**
 * Image conversion utilities for email signatures
 */

/**
 * Convert an image URL to base64 data URL
 * Handles SVG files by converting them to PNG for better email compatibility
 */
export async function imageToBase64(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    // Add timeout to prevent hanging
    const timeout = setTimeout(() => {
      reject(new Error('Timeout: Image conversion took too long'))
    }, 15000)
    
    const clearTimeoutAndResolve = (result: string) => {
      clearTimeout(timeout)
      resolve(result)
    }
    
    const clearTimeoutAndReject = (error: Error) => {
      clearTimeout(timeout)
      reject(error)
    }
    
    // Handle SVG files - convert to PNG for better email compatibility
    if (url.endsWith('.svg') || url.includes('.svg')) {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      
      // Set expected dimensions based on logo type
      if (url.includes('logo_s01') || url.includes('images/logo_s01')) {
        img.width = 235
        img.height = 152
      } else if (url.includes('شعار رؤية') || url.includes('images/شعار')) {
        img.width = 280
        img.height = 120
      } else {
        img.width = 300
        img.height = 150
      }
      
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas')
          const width = img.naturalWidth || img.width || 300
          const height = img.naturalHeight || img.height || 150
          const scale = 2 // Higher quality
          canvas.width = width * scale
          canvas.height = height * scale
          const ctx = canvas.getContext('2d')
          
          if (!ctx) {
            throw new Error('Failed to get canvas context')
          }
          
          // White background for transparent SVGs
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(0, 0, canvas.width, canvas.height)
          
          // Draw image with scaling
          ctx.scale(scale, scale)
          ctx.drawImage(img, 0, 0, width, height)
          
          // Convert to base64 PNG
          const base64 = canvas.toDataURL('image/png', 1.0)
          if (base64 && base64.startsWith('data:image')) {
            clearTimeoutAndResolve(base64)
          } else {
            clearTimeoutAndReject(new Error('Failed to convert SVG to base64'))
          }
        } catch (err) {
          console.error('Canvas conversion error:', err)
          clearTimeoutAndReject(err as Error)
        }
      }
      
      img.onerror = () => {
        console.error('Image load error')
        // Try fetch method as fallback
        fetch(url)
          .then(response => {
            if (!response.ok) throw new Error('Fetch failed')
            return response.blob()
          })
          .then(blob => {
            const reader = new FileReader()
            reader.onloadend = () => {
              const result = reader.result
              if (result && typeof result === 'string' && result.startsWith('data:')) {
                clearTimeoutAndResolve(result)
              } else {
                clearTimeoutAndReject(new Error('Failed to convert image'))
              }
            }
            reader.onerror = () => clearTimeoutAndReject(new Error('FileReader error'))
            reader.readAsDataURL(blob)
          })
          .catch(() => clearTimeoutAndReject(new Error('Failed to fetch image')))
      }
      
      img.src = url
      return
    }
    
    // Handle other image types (PNG, JPG, etc.)
    fetch(url)
      .then(response => {
        if (!response.ok) throw new Error('Fetch failed')
        return response.blob()
      })
      .then(blob => {
        const reader = new FileReader()
        reader.onloadend = () => {
          const result = reader.result
          if (result && typeof result === 'string' && result.startsWith('data:')) {
            clearTimeoutAndResolve(result)
          } else {
            // Fallback: try canvas conversion
            const img = new Image()
            img.crossOrigin = 'anonymous'
            img.onload = () => {
              try {
                const canvas = document.createElement('canvas')
                canvas.width = img.naturalWidth || img.width || 300
                canvas.height = img.naturalHeight || img.height || 150
                const ctx = canvas.getContext('2d')
                
                if (!ctx) {
                  throw new Error('Failed to get canvas context')
                }
                
                ctx.drawImage(img, 0, 0)
                clearTimeoutAndResolve(canvas.toDataURL('image/png', 1.0))
              } catch (err) {
                clearTimeoutAndReject(err as Error)
              }
            }
            img.onerror = () => clearTimeoutAndReject(new Error('Image load failed'))
            img.src = url
          }
        }
        reader.onerror = () => clearTimeoutAndReject(new Error('FileReader error'))
        reader.readAsDataURL(blob)
      })
      .catch(() => {
        // Final fallback: direct image load
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas')
            canvas.width = img.naturalWidth || img.width || 300
            canvas.height = img.naturalHeight || img.height || 150
            const ctx = canvas.getContext('2d')
            
            if (!ctx) {
              throw new Error('Failed to get canvas context')
            }
            
            ctx.drawImage(img, 0, 0)
            clearTimeoutAndResolve(canvas.toDataURL('image/png', 1.0))
          } catch (err) {
            clearTimeoutAndReject(err as Error)
          }
        }
        img.onerror = () => clearTimeoutAndReject(new Error('Image load failed'))
        img.src = url
      })
  })
}

