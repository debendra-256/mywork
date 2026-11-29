import { PDFDocument } from 'pdf-lib'
import type {
  CertificateTemplate,
  WatermarkConfig,
  CertificateField,
  CertificateTheme,
  CertificateLogoItem,
} from './types'

export interface RenderOptions {
  scale?: number // 1 for 1920x1358, 2 for 3840x2716 (Ultra HD)
  theme?: CertificateTheme
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let currentLine = words[0] || ''

  for (let i = 1; i < words.length; i++) {
    const word = words[i]
    const width = ctx.measureText(currentLine + ' ' + word).width
    if (width < maxWidth) {
      currentLine += ' ' + word
    } else {
      lines.push(currentLine)
      currentLine = word
    }
  }
  if (currentLine) lines.push(currentLine)
  return lines
}

async function drawWatermarkLayer(
  ctx: CanvasRenderingContext2D,
  watermark: WatermarkConfig,
  width: number,
  height: number,
  _scale: number
): Promise<void> {
  if (!watermark.enabled || !watermark.logoUrl) return

  await new Promise<void>((resolve) => {
    const logoImg = new Image()
    logoImg.crossOrigin = 'anonymous'
    logoImg.onload = () => {
      ctx.save()

      // Target position: watermark.x and watermark.y are strictly percentage based (0 to 100%)
      const targetX = (width * watermark.x) / 100
      const targetY = (height * watermark.y) / 100

      // Proportional size matching the preview canvas
      const percentBase = watermark.isWatermark ? 0.36 : 0.22
      const targetWidth = width * percentBase * (watermark.scale || 1)
      const aspect =
        (logoImg.naturalWidth || logoImg.width || 1) /
        (logoImg.naturalHeight || logoImg.height || 1)
      const renderW = targetWidth
      const renderH = targetWidth / aspect

      ctx.globalAlpha = Math.max(0.02, Math.min(1, watermark.opacity))
      if (watermark.grayscale) {
        ctx.filter = 'grayscale(100%)'
      }

      ctx.translate(targetX, targetY)
      if (watermark.rotation) {
        ctx.rotate((watermark.rotation * Math.PI) / 180)
      }

      ctx.drawImage(logoImg, -renderW / 2, -renderH / 2, renderW, renderH)

      ctx.restore()
      resolve()
    }
    logoImg.onerror = () => resolve()
    logoImg.src = watermark.logoUrl!
  })
}

async function drawLogoItem(
  ctx: CanvasRenderingContext2D,
  logo: CertificateLogoItem,
  width: number,
  height: number,
  _scale: number
): Promise<void> {
  if (!logo.enabled || !logo.url) return

  await new Promise<void>((resolve) => {
    const logoImg = new Image()
    logoImg.crossOrigin = 'anonymous'
    logoImg.onload = () => {
      ctx.save()

      const targetX = (width * logo.x) / 100
      const targetY = (height * logo.y) / 100

      const percentBase = logo.isWatermark ? 0.36 : 0.22
      const targetWidth = width * percentBase * (logo.scale || 1)
      const aspect =
        (logoImg.naturalWidth || logoImg.width || 1) /
        (logoImg.naturalHeight || logoImg.height || 1)
      const renderW = targetWidth
      const renderH = targetWidth / aspect

      ctx.globalAlpha = Math.max(0.02, Math.min(1, logo.opacity))
      if (logo.grayscale) {
        ctx.filter = 'grayscale(100%)'
      }

      ctx.translate(targetX, targetY)
      if (logo.rotation) {
        ctx.rotate((logo.rotation * Math.PI) / 180)
      }

      ctx.drawImage(logoImg, -renderW / 2, -renderH / 2, renderW, renderH)

      ctx.restore()
      resolve()
    }
    logoImg.onerror = () => resolve()
    logoImg.src = logo.url
  })
}

export async function renderCertificateToCanvas(
  template: CertificateTemplate,
  watermark: WatermarkConfig,
  customFields?: CertificateField[],
  options: RenderOptions = {},
  logos?: CertificateLogoItem[]
): Promise<HTMLCanvasElement> {
  const scale = options.scale || 1
  const width = (template.defaultWidth || 1920) * scale
  const height = (template.defaultHeight || 1358) * scale

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    throw new Error('Failed to get 2D context')
  }

  // 1. Draw SVG Background
  if (template.background) {
    await new Promise<void>((resolve) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        ctx.save()
        if (options.theme === 'navy-gold') {
          ctx.filter = 'hue-rotate(0deg) saturate(1.15)'
        } else if (options.theme === 'emerald-gold') {
          ctx.filter = 'hue-rotate(95deg) saturate(1.1)'
        } else if (options.theme === 'crimson-gold') {
          ctx.filter = 'hue-rotate(300deg) saturate(1.2)'
        } else if (options.theme === 'dark-gold') {
          ctx.filter = 'brightness(0.92) contrast(1.12)'
        } else if (options.theme === 'vintage-parchment') {
          ctx.filter = 'sepia(0.28) brightness(0.97)'
        }

        ctx.drawImage(img, 0, 0, width, height)
        ctx.restore()
        resolve()
      }
      img.onerror = () => {
        // Fallback clean parchment background
        ctx.fillStyle = '#fbfaf5'
        ctx.fillRect(0, 0, width, height)
        ctx.strokeStyle = '#c59b27'
        ctx.lineWidth = 12 * scale
        ctx.strokeRect(40 * scale, 40 * scale, width - 80 * scale, height - 80 * scale)
        resolve()
      }
      img.src = template.background
    })
  }

  // 2. Draw Background Watermarks & Logos (placed behind text)
  if (logos && logos.length > 0) {
    for (const l of logos) {
      const isBehind = l.isWatermark || l.layerOrder !== 'front'
      if (isBehind && l.enabled && l.url) {
        await drawLogoItem(ctx, l, width, height, scale)
      }
    }
  } else {
    const isBehind = watermark.isWatermark || watermark.layerOrder !== 'front'
    if (watermark.enabled && watermark.logoUrl && isBehind) {
      await drawWatermarkLayer(ctx, watermark, width, height, scale)
    }
  }

  // 3. Render Editable Text Fields
  const fieldsToRender = customFields || template.fields

  for (const field of fieldsToRender) {
    if (field.visible === false) continue

    const fieldX = (width * field.x) / 100
    const fieldY = field.y * scale

    // Handle Cover / Patch Box
    if (field.isCoverPatch) {
      ctx.save()
      const patchW = (field.patchWidth || 400) * scale
      const patchH = (field.patchHeight || 80) * scale
      const patchX = fieldX - patchW / 2
      const patchY = fieldY - patchH / 2
      const radius = (field.patchRadius || 0) * scale

      ctx.globalAlpha = field.patchOpacity ?? 1
      ctx.fillStyle = field.patchColor || '#ffffff'

      if (radius > 0 && typeof (ctx as any).roundRect === 'function') {
        ctx.beginPath()
        ;(ctx as any).roundRect(patchX, patchY, patchW, patchH, radius)
        ctx.fill()
      } else {
        ctx.fillRect(patchX, patchY, patchW, patchH)
      }

      if (field.patchBorderWidth && field.patchBorderWidth > 0) {
        ctx.lineWidth = field.patchBorderWidth * scale
        ctx.strokeStyle = field.patchBorderColor || '#cbd5e1'
        if (radius > 0 && typeof (ctx as any).roundRect === 'function') {
          ctx.beginPath()
          ;(ctx as any).roundRect(patchX, patchY, patchW, patchH, radius)
          ctx.stroke()
        } else {
          ctx.strokeRect(patchX, patchY, patchW, patchH)
        }
      }

      const textInside = (field.value !== undefined ? field.value : '').trim()
      if (textInside) {
        const fontSize = (field.fontSize || 20) * scale
        const fontFamily = field.fontFamily || 'Montserrat'
        const fontWeight = field.fontWeight || 'normal'
        const fontStyle = field.fontStyle || 'normal'
        ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px '${fontFamily}', serif, sans-serif`
        ctx.fillStyle = field.color || '#0f172a'
        ctx.textAlign = field.align || 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(textInside, fieldX, fieldY)
      }

      ctx.restore()
      continue
    }

    const textToPrint = (field.value !== undefined ? field.value : '').trim()
    if (!textToPrint) continue

    ctx.save()
    const fontSize = field.fontSize * scale
    const fontFamily = field.fontFamily || 'Playfair Display'
    const fontWeight = field.fontWeight || 'normal'
    const fontStyle = field.fontStyle || 'normal'

    ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px '${fontFamily}', serif, sans-serif`
    ctx.fillStyle = field.color || '#0f172a'
    ctx.textAlign = field.align || 'center'
    ctx.textBaseline = 'middle'

    // Letter spacing support
    if (field.letterSpacing) {
      // @ts-ignore canvas letterSpacing standard
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${field.letterSpacing * scale}px`
    }

    // Background cover mask to hide old pre-printed template text
    const hasBg = Boolean(
      field.bgColor &&
        field.bgColor !== 'transparent' &&
        field.bgColor !== 'rgba(0,0,0,0)'
    )
    const padX = (field.bgPadding || 12) * scale
    const padY = (field.bgPadding || 6) * scale

    // Check single line vs multiline wrapping
    const isMultiline =
      field.multiline === true || (field.multiline === undefined && Boolean(field.maxWidth))

    if (isMultiline) {
      const maxW = (field.maxWidth || 1200) * scale
      const lines = wrapText(ctx, textToPrint, maxW)
      const lineHeight = (field.lineHeight || 1.4) * fontSize
      const totalH = lines.length * lineHeight
      let startY = fieldY - totalH / 2 + lineHeight / 2

      if (hasBg) {
        ctx.save()
        ctx.fillStyle = field.bgColor!
        let maxLineW = 0
        lines.forEach((l) => {
          const w = ctx.measureText(l).width
          if (w > maxLineW) maxLineW = w
        })
        const boxLeft =
          field.align === 'center'
            ? fieldX - maxLineW / 2
            : field.align === 'right'
              ? fieldX - maxLineW
              : fieldX
        ctx.fillRect(
          boxLeft - padX,
          fieldY - totalH / 2 - padY,
          maxLineW + padX * 2,
          totalH + padY * 2
        )
        ctx.restore()
      }

      lines.forEach((line) => {
        ctx.fillText(line, fieldX, startY)
        startY += lineHeight
      })
    } else {
      if (hasBg) {
        ctx.save()
        ctx.fillStyle = field.bgColor!
        const metrics = ctx.measureText(textToPrint)
        const textW = metrics.width
        const boxH = fontSize * 1.3
        const boxLeft =
          field.align === 'center'
            ? fieldX - textW / 2
            : field.align === 'right'
              ? fieldX - textW
              : fieldX
        ctx.fillRect(
          boxLeft - padX,
          fieldY - boxH / 2 - padY,
          textW + padX * 2,
          boxH + padY * 2
        )
        ctx.restore()
      }
      ctx.fillText(textToPrint, fieldX, fieldY)
    }

    ctx.restore()
  }

  // 4. Draw Foreground Watermark / Seal Layer (if placed in front of text)
  if (logos && logos.length > 0) {
    for (const l of logos) {
      const isFront = !l.isWatermark && l.layerOrder === 'front'
      if (isFront && l.enabled && l.url) {
        await drawLogoItem(ctx, l, width, height, scale)
      }
    }
  } else {
    const isBehind = watermark.isWatermark || watermark.layerOrder !== 'front'
    if (watermark.enabled && watermark.logoUrl && !isBehind) {
      await drawWatermarkLayer(ctx, watermark, width, height, scale)
    }
  }

  return canvas
}

export async function downloadCertificateAsImage(
  canvas: HTMLCanvasElement,
  filename = 'certificate.png'
): Promise<void> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to create image blob'))
        return
      }
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(url), 2000)
      resolve()
    }, 'image/png', 1.0)
  })
}

export async function downloadCertificateAsPdf(
  canvas: HTMLCanvasElement,
  filename = 'certificate.pdf'
): Promise<void> {
  const pngDataUrl = canvas.toDataURL('image/png', 1.0)
  const pngImageBytes = await fetch(pngDataUrl).then((res) => res.arrayBuffer())

  const pdfDoc = await PDFDocument.create()

  // Standard A4 Landscape in points: 841.89 x 595.28 pt
  const page = pdfDoc.addPage([841.89, 595.28])
  const embeddedImage = await pdfDoc.embedPng(pngImageBytes)

  page.drawImage(embeddedImage, {
    x: 0,
    y: 0,
    width: 841.89,
    height: 595.28,
  })

  const pdfBytes = await pdfDoc.save()
  const blob = new Blob([pdfBytes], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
