import JSZip from 'jszip'
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import { ACCENT_COLORS } from './resumeData'
import type { AccentColorId, ResumeData, ResumeTemplateId } from './types'

function sanitizeFileName(fullName: string): string {
  const clean = fullName
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]+/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 50)
  return clean || 'My'
}

/** Normalizes characters outside WinAnsi so pdf-lib StandardFonts never throws. */
function pdfSafeText(raw: string): string {
  return (raw || '')
    .replace(/₹/g, 'Rs. ')
    .replace(/[–—]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/•/g, '-')
    .replace(/…/g, '...')
    .replace(/\u00a0/g, ' ')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '')
    .trim()
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2), 16) / 255
  const g = parseInt(clean.slice(2, 4), 16) / 255
  const b = parseInt(clean.slice(4, 6), 16) / 255
  return [r, g, b]
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = pdfSafeText(text)
  if (!safe) return []
  const words = safe.split(/\s+/)
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate
    } else {
      if (current) lines.push(current)
      // Handle exceptionally long single tokens (e.g. URLs)
      if (font.widthOfTextAtSize(word, size) > maxWidth) {
        let chunk = ''
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, size) <= maxWidth) {
            chunk += ch
          } else {
            if (chunk) lines.push(chunk)
            chunk = ch
          }
        }
        current = chunk
      } else {
        current = word
      }
    }
  }
  if (current) lines.push(current)
  return lines
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
}

function getContactParts(resume: ResumeData): string[] {
  const { personal } = resume
  return [
    personal.email.trim(),
    personal.phone.trim(),
    personal.city.trim(),
    personal.linkedin.trim(),
    personal.website.trim(),
  ].filter(Boolean)
}

/* ==================== CLIENT-SIDE ATS PDF EXPORT (pdf-lib) ==================== */

export async function downloadResumePdf(
  resume: ResumeData,
  templateId: ResumeTemplateId,
  accentId: AccentColorId,
): Promise<string> {
  const accent = ACCENT_COLORS.find((c) => c.id === accentId) ?? ACCENT_COLORS[2]
  const [ar, ag, ab] = hexToRgbTuple(accent.hex)
  const [sr, sg, sb] = hexToRgbTuple(accent.softBg)
  const accentColor = rgb(ar, ag, ab)
  const softBgColor = rgb(sr, sg, sb)
  const darkInk = rgb(0.09, 0.1, 0.12)
  const bodyInk = rgb(0.18, 0.2, 0.24)
  const mutedInk = rgb(0.4, 0.43, 0.48)
  const ruleGray = rgb(0.84, 0.86, 0.89)

  const isCompact = templateId === 'compact'
  const isClassic = templateId === 'classic'
  const isMinimal = templateId === 'minimal'
  const isBanner = templateId === 'banner'
  const isTinted = templateId === 'tinted'
  const isBar = templateId === 'bar'

  const doc = await PDFDocument.create()
  doc.setTitle(`${pdfSafeText(resume.personal.fullName) || 'Resume'} - Resume`)
  doc.setAuthor(pdfSafeText(resume.personal.fullName) || 'ImgMojo Resume Builder')
  doc.setCreator('ImgMojo Resume Builder')

  const fontRegular = await doc.embedFont(StandardFonts.Helvetica)
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold)
  const fontItalic = await doc.embedFont(StandardFonts.HelveticaOblique)

  const PAGE_W = 595.28 // A4 width in pt
  const PAGE_H = 841.89 // A4 height in pt
  const MARGIN_X = isCompact ? 38 : 44
  const MARGIN_TOP = isCompact ? 34 : 42
  const MARGIN_BOTTOM = isCompact ? 34 : 40
  const CONTENT_W = PAGE_W - MARGIN_X * 2

  const bodySize = isCompact ? 9.1 : 10
  const lineH = isCompact ? 12.6 : 14.2
  const sectionHeadingSize = isCompact ? 9.5 : 10.2
  const entryTitleSize = isCompact ? 9.6 : 10.5
  const metaSize = isCompact ? 8.6 : 9.2
  const sectionGap = isCompact ? 10 : 14

  let page: PDFPage = doc.addPage([PAGE_W, PAGE_H])
  let cursorY = PAGE_H - MARGIN_TOP

  const ensureSpace = (needed: number) => {
    if (cursorY - needed < MARGIN_BOTTOM) {
      page = doc.addPage([PAGE_W, PAGE_H])
      cursorY = PAGE_H - MARGIN_TOP
    }
  }

  // ---- HEADER ----
  const fullName = pdfSafeText(resume.personal.fullName) || 'Your Name'
  const jobTitle = pdfSafeText(resume.personal.jobTitle)
  const contactLine = getContactParts(resume).map(pdfSafeText).filter(Boolean).join('  |  ')

  if (isBanner) {
    const contactLines = contactLine ? wrapText(contactLine, fontRegular, metaSize, CONTENT_W) : []
    const bannerH =
      26 +
      (jobTitle ? 18 : 0) +
      (contactLines.length ? contactLines.length * 13 + 8 : 0) +
      24
    page.drawRectangle({
      x: 0,
      y: PAGE_H - bannerH,
      width: PAGE_W,
      height: bannerH,
      color: accentColor,
    })
    let hy = PAGE_H - 34
    page.drawText(fullName, {
      x: MARGIN_X,
      y: hy,
      size: isCompact ? 19 : 21,
      font: fontBold,
      color: rgb(1, 1, 1),
    })
    hy -= 18
    if (jobTitle) {
      page.drawText(jobTitle, {
        x: MARGIN_X,
        y: hy,
        size: 11,
        font: fontRegular,
        color: rgb(0.92, 0.95, 1),
      })
      hy -= 15
    }
    for (const cl of contactLines) {
      page.drawText(cl, {
        x: MARGIN_X,
        y: hy,
        size: metaSize,
        font: fontRegular,
        color: rgb(0.95, 0.97, 1),
      })
      hy -= 13
    }
    cursorY = PAGE_H - bannerH - 18
  } else {
    const nameSize = isCompact ? 19 : 21
    const nameW = fontBold.widthOfTextAtSize(fullName, nameSize)
    const nameX = isClassic ? (PAGE_W - nameW) / 2 : MARGIN_X
    page.drawText(fullName, {
      x: nameX,
      y: cursorY,
      size: nameSize,
      font: fontBold,
      color: darkInk,
    })
    cursorY -= isCompact ? 16 : 19

    if (jobTitle) {
      const titleSize = isCompact ? 10.5 : 11.5
      const titleW = fontRegular.widthOfTextAtSize(jobTitle, titleSize)
      const titleX = isClassic ? (PAGE_W - titleW) / 2 : MARGIN_X
      page.drawText(jobTitle, {
        x: titleX,
        y: cursorY,
        size: titleSize,
        font: isClassic ? fontRegular : fontBold,
        color: isMinimal || isClassic ? bodyInk : accentColor,
      })
      cursorY -= isCompact ? 14 : 16
    }

    if (contactLine) {
      const cLines = wrapText(contactLine, fontRegular, metaSize, CONTENT_W)
      for (const cl of cLines) {
        const cw = fontRegular.widthOfTextAtSize(cl, metaSize)
        const cx = isClassic ? (PAGE_W - cw) / 2 : MARGIN_X
        page.drawText(cl, {
          x: cx,
          y: cursorY,
          size: metaSize,
          font: fontRegular,
          color: mutedInk,
        })
        cursorY -= 12.5
      }
    }

    if (isClassic) {
      cursorY -= 3
      page.drawLine({
        start: { x: MARGIN_X, y: cursorY },
        end: { x: PAGE_W - MARGIN_X, y: cursorY },
        thickness: 0.75,
        color: ruleGray,
      })
      cursorY -= 10
    } else {
      cursorY -= 6
    }
  }

  // ---- SECTION HEADING HELPER ----
  const drawSectionHeading = (title: string) => {
    const label = pdfSafeText(title).toUpperCase()
    ensureSpace(44)
    cursorY -= sectionGap * 0.5

    if (isTinted) {
      const stripH = isCompact ? 17 : 19
      page.drawRectangle({
        x: MARGIN_X,
        y: cursorY - 4,
        width: CONTENT_W,
        height: stripH,
        color: softBgColor,
      })
      page.drawText(label, {
        x: MARGIN_X + 7,
        y: cursorY + 1.5,
        size: sectionHeadingSize,
        font: fontBold,
        color: accentColor,
      })
      cursorY -= stripH + 6
      return
    }

    if (isBar) {
      page.drawRectangle({
        x: MARGIN_X,
        y: cursorY - 2,
        width: 3.2,
        height: sectionHeadingSize + 3,
        color: accentColor,
      })
      page.drawText(label, {
        x: MARGIN_X + 9,
        y: cursorY,
        size: sectionHeadingSize,
        font: fontBold,
        color: darkInk,
      })
      cursorY -= isCompact ? 14 : 16
      return
    }

    page.drawText(label, {
      x: MARGIN_X,
      y: cursorY,
      size: sectionHeadingSize,
      font: fontBold,
      color: isMinimal || isClassic ? darkInk : accentColor,
    })

    if (!isMinimal) {
      cursorY -= 4
      page.drawLine({
        start: { x: MARGIN_X, y: cursorY },
        end: { x: PAGE_W - MARGIN_X, y: cursorY },
        thickness: isClassic ? 0.7 : 1.0,
        color: isClassic ? ruleGray : accentColor,
      })
      cursorY -= isCompact ? 11 : 13
    } else {
      cursorY -= isCompact ? 13 : 15
    }
  }

  const drawBullets = (bullets: string[]) => {
    const cleanBullets = bullets.map(pdfSafeText).filter(Boolean)
    const bulletIndent = 11
    for (const bullet of cleanBullets) {
      const wrapped = wrapText(bullet, fontRegular, bodySize, CONTENT_W - bulletIndent)
      ensureSpace(wrapped.length * lineH + 3)
      wrapped.forEach((line, idx) => {
        if (idx === 0) {
          page.drawText('-', {
            x: MARGIN_X + 2,
            y: cursorY,
            size: bodySize,
            font: fontBold,
            color: isMinimal ? darkInk : accentColor,
          })
        }
        page.drawText(line, {
          x: MARGIN_X + bulletIndent,
          y: cursorY,
          size: bodySize,
          font: fontRegular,
          color: bodyInk,
        })
        cursorY -= lineH
      })
      cursorY -= isCompact ? 1 : 2
    }
  }

  // ---- RENDER ORDERED VISIBLE SECTIONS ----
  for (const sec of resume.sections) {
    if (!sec.visible) continue

    if (sec.id === 'summary') {
      const summary = pdfSafeText(resume.summary)
      if (!summary) continue
      drawSectionHeading('Summary')
      const lines = wrapText(summary, fontRegular, bodySize, CONTENT_W)
      for (const line of lines) {
        ensureSpace(lineH)
        page.drawText(line, {
          x: MARGIN_X,
          y: cursorY,
          size: bodySize,
          font: fontRegular,
          color: bodyInk,
        })
        cursorY -= lineH
      }
      cursorY -= 4
      continue
    }

    if (sec.id === 'experience') {
      const filled = resume.experience.filter(
        (e) => e.jobTitle.trim() || e.company.trim() || e.bullets.some((b) => b.trim()),
      )
      if (!filled.length) continue
      drawSectionHeading('Experience')
      for (const exp of filled) {
        ensureSpace(34)
        const title = pdfSafeText(exp.jobTitle) || 'Role'
        const dateRange = [pdfSafeText(exp.startDate), pdfSafeText(exp.endDate)]
          .filter(Boolean)
          .join(' - ')
        const companyLine = [pdfSafeText(exp.company), pdfSafeText(exp.city)]
          .filter(Boolean)
          .join(', ')

        page.drawText(title, {
          x: MARGIN_X,
          y: cursorY,
          size: entryTitleSize,
          font: fontBold,
          color: darkInk,
        })
        if (dateRange) {
          const dw = fontRegular.widthOfTextAtSize(dateRange, metaSize)
          page.drawText(dateRange, {
            x: PAGE_W - MARGIN_X - dw,
            y: cursorY,
            size: metaSize,
            font: fontRegular,
            color: mutedInk,
          })
        }
        cursorY -= isCompact ? 12.5 : 13.8

        if (companyLine) {
          page.drawText(companyLine, {
            x: MARGIN_X,
            y: cursorY,
            size: metaSize,
            font: fontItalic,
            color: mutedInk,
          })
          cursorY -= isCompact ? 12 : 13.5
        }
        drawBullets(exp.bullets)
        cursorY -= isCompact ? 3 : 5
      }
      continue
    }

    if (sec.id === 'projects') {
      const filled = resume.projects.filter(
        (p) => p.name.trim() || p.bullets.some((b) => b.trim()),
      )
      if (!filled.length) continue
      drawSectionHeading('Projects')
      for (const proj of filled) {
        ensureSpace(28)
        const name = pdfSafeText(proj.name) || 'Project'
        const link = pdfSafeText(proj.link)
        page.drawText(name, {
          x: MARGIN_X,
          y: cursorY,
          size: entryTitleSize,
          font: fontBold,
          color: darkInk,
        })
        if (link) {
          const lw = fontRegular.widthOfTextAtSize(link, metaSize)
          page.drawText(link, {
            x: PAGE_W - MARGIN_X - lw,
            y: cursorY,
            size: metaSize,
            font: fontRegular,
            color: isMinimal ? mutedInk : accentColor,
          })
        }
        cursorY -= isCompact ? 12.5 : 14
        drawBullets(proj.bullets)
        cursorY -= isCompact ? 3 : 5
      }
      continue
    }

    if (sec.id === 'education') {
      const filled = resume.education.filter((e) => e.degree.trim() || e.school.trim())
      if (!filled.length) continue
      drawSectionHeading('Education')
      for (const edu of filled) {
        ensureSpace(28)
        const degree = pdfSafeText(edu.degree) || 'Degree'
        const year = pdfSafeText(edu.year)
        const schoolScore = [pdfSafeText(edu.school), pdfSafeText(edu.score)]
          .filter(Boolean)
          .join(' - ')

        page.drawText(degree, {
          x: MARGIN_X,
          y: cursorY,
          size: entryTitleSize,
          font: fontBold,
          color: darkInk,
        })
        if (year) {
          const yw = fontRegular.widthOfTextAtSize(year, metaSize)
          page.drawText(year, {
            x: PAGE_W - MARGIN_X - yw,
            y: cursorY,
            size: metaSize,
            font: fontRegular,
            color: mutedInk,
          })
        }
        cursorY -= isCompact ? 12.5 : 13.8
        if (schoolScore) {
          page.drawText(schoolScore, {
            x: MARGIN_X,
            y: cursorY,
            size: metaSize,
            font: fontRegular,
            color: bodyInk,
          })
          cursorY -= isCompact ? 13 : 15
        }
      }
      continue
    }

    if (sec.id === 'skills') {
      const filled = resume.skills.map(pdfSafeText).filter(Boolean)
      if (!filled.length) continue
      drawSectionHeading('Skills')
      for (const line of filled) {
        const colonIdx = line.indexOf(':')
        const wrapped = wrapText(line, fontRegular, bodySize, CONTENT_W)
        ensureSpace(wrapped.length * lineH + 2)
        if (colonIdx > 0 && colonIdx < 32 && wrapped.length === 1) {
          const groupLabel = line.slice(0, colonIdx + 1)
          const rest = line.slice(colonIdx + 1)
          page.drawText(groupLabel, {
            x: MARGIN_X,
            y: cursorY,
            size: bodySize,
            font: fontBold,
            color: darkInk,
          })
          const lw = fontBold.widthOfTextAtSize(groupLabel, bodySize)
          page.drawText(rest, {
            x: MARGIN_X + lw,
            y: cursorY,
            size: bodySize,
            font: fontRegular,
            color: bodyInk,
          })
          cursorY -= lineH
        } else {
          for (const wl of wrapped) {
            page.drawText(wl, {
              x: MARGIN_X,
              y: cursorY,
              size: bodySize,
              font: fontRegular,
              color: bodyInk,
            })
            cursorY -= lineH
          }
        }
      }
      cursorY -= 4
      continue
    }

    // Custom / Extra section
    const custom = resume.customSections.find((c) => c.id === sec.id)
    if (custom) {
      const items = custom.items.map(pdfSafeText).filter(Boolean)
      if (!items.length) continue
      drawSectionHeading(custom.heading || sec.label || 'Additional')
      drawBullets(items)
      cursorY -= 4
    }
  }

  const pdfBytes = await doc.save()
  const filename = `${sanitizeFileName(resume.personal.fullName)}_Resume.pdf`
  const blob = new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' })
  triggerBlobDownload(blob, filename)
  return filename
}

/* ==================== CLIENT-SIDE WORD (.DOCX) EXPORT (JSZip) ==================== */

function escapeXml(text: string): string {
  return (text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export async function downloadResumeDocx(
  resume: ResumeData,
  templateId: ResumeTemplateId,
  accentId: AccentColorId,
): Promise<string> {
  const accent = ACCENT_COLORS.find((c) => c.id === accentId) ?? ACCENT_COLORS[2]
  const accentHex = accent.hex.replace('#', '').toUpperCase()
  const softHex = accent.softBg.replace('#', '').toUpperCase()

  const isCompact = templateId === 'compact'
  const isClassic = templateId === 'classic'
  const isMinimal = templateId === 'minimal'
  const isBanner = templateId === 'banner'
  const isTinted = templateId === 'tinted'
  const isBar = templateId === 'bar'

  const bodyHalfPt = isCompact ? 19 : 21 // 9.5pt / 10.5pt
  const metaHalfPt = isCompact ? 17 : 19
  const headingHalfPt = isCompact ? 20 : 21
  const nameHalfPt = isCompact ? 38 : 42

  const bodyXml: string[] = []

  const pRun = (
    text: string,
    opts?: { bold?: boolean; italic?: boolean; color?: string; size?: number },
  ) => {
    const rPr: string[] = ['<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>']
    if (opts?.bold) rPr.push('<w:b/>')
    if (opts?.italic) rPr.push('<w:i/>')
    if (opts?.color) rPr.push(`<w:color w:val="${opts.color}"/>`)
    if (opts?.size) rPr.push(`<w:sz w:val="${opts.size}"/><w:szCs w:val="${opts.size}"/>`)
    return `<w:r><w:rPr>${rPr.join('')}</w:rPr><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`
  }

  const fullName = resume.personal.fullName.trim() || 'Your Name'
  const jobTitle = resume.personal.jobTitle.trim()
  const contactLine = getContactParts(resume).join('  |  ')

  // ---- HEADER ----
  if (isBanner) {
    const bannerParagraphs: string[] = [
      `<w:p><w:pPr><w:spacing w:before="80" w:after="40"/></w:pPr>${pRun(fullName, { bold: true, color: 'FFFFFF', size: nameHalfPt })}</w:p>`,
    ]
    if (jobTitle) {
      bannerParagraphs.push(
        `<w:p><w:pPr><w:spacing w:before="0" w:after="40"/></w:pPr>${pRun(jobTitle, { color: 'E8F0FE', size: 22 })}</w:p>`,
      )
    }
    if (contactLine) {
      bannerParagraphs.push(
        `<w:p><w:pPr><w:spacing w:before="0" w:after="80"/></w:pPr>${pRun(contactLine, { color: 'F4F7FF', size: metaHalfPt })}</w:p>`,
      )
    }
    bodyXml.push(`
      <w:tbl>
        <w:tblPr>
          <w:tblW w:w="9600" w:type="dxa"/>
          <w:tblBorders>
            <w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/>
          </w:tblBorders>
          <w:tblCellMar>
            <w:top w:w="140" w:type="dxa"/><w:left w:w="220" w:type="dxa"/>
            <w:bottom w:w="140" w:type="dxa"/><w:right w:w="220" w:type="dxa"/>
          </w:tblCellMar>
        </w:tblPr>
        <w:tr>
          <w:tc>
            <w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="${accentHex}"/></w:tcPr>
            ${bannerParagraphs.join('')}
          </w:tc>
        </w:tr>
      </w:tbl>
    `)
  } else {
    const jc = isClassic ? '<w:jc w:val="center"/>' : ''
    bodyXml.push(
      `<w:p><w:pPr>${jc}<w:spacing w:before="0" w:after="40"/></w:pPr>${pRun(fullName, { bold: true, color: '17171B', size: nameHalfPt })}</w:p>`,
    )
    if (jobTitle) {
      bodyXml.push(
        `<w:p><w:pPr>${jc}<w:spacing w:before="0" w:after="50"/></w:pPr>${pRun(jobTitle, { bold: !isClassic, color: isClassic || isMinimal ? '333842' : accentHex, size: 22 })}</w:p>`,
      )
    }
    if (contactLine) {
      const border = isClassic
        ? '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="6" w:color="D0D5DD"/></w:pBdr>'
        : ''
      bodyXml.push(
        `<w:p><w:pPr>${jc}${border}<w:spacing w:before="0" w:after="120"/></w:pPr>${pRun(contactLine, { color: '5C6370', size: metaHalfPt })}</w:p>`,
      )
    }
  }

  // ---- SECTION HEADING ----
  const addSectionHeading = (label: string) => {
    const upper = label.toUpperCase()
    const before = isCompact ? 130 : 180
    const after = isCompact ? 60 : 80
    if (isTinted) {
      bodyXml.push(
        `<w:p><w:pPr><w:shd w:val="clear" w:color="auto" w:fill="${softHex}"/><w:spacing w:before="${before}" w:after="${after}"/></w:pPr>${pRun(` ${upper}`, { bold: true, color: accentHex, size: headingHalfPt })}</w:p>`,
      )
      return
    }
    if (isBar) {
      bodyXml.push(
        `<w:p><w:pPr><w:pBdr><w:left w:val="single" w:sz="18" w:space="6" w:color="${accentHex}"/></w:pBdr><w:spacing w:before="${before}" w:after="${after}"/></w:pPr>${pRun(upper, { bold: true, color: '17171B', size: headingHalfPt })}</w:p>`,
      )
      return
    }
    const border = isMinimal
      ? ''
      : `<w:pBdr><w:bottom w:val="single" w:sz="${isClassic ? 6 : 10}" w:space="4" w:color="${isClassic ? 'D0D5DD' : accentHex}"/></w:pBdr>`
    bodyXml.push(
      `<w:p><w:pPr>${border}<w:spacing w:before="${before}" w:after="${after}"/></w:pPr>${pRun(upper, { bold: true, color: isClassic || isMinimal ? '17171B' : accentHex, size: headingHalfPt })}</w:p>`,
    )
  }

  const addTitleWithRightMeta = (left: string, right: string, rightColor = '5C6370') => {
    const tabRun = right
      ? `<w:r><w:tab/></w:r>${pRun(right, { color: rightColor, size: metaHalfPt })}`
      : ''
    bodyXml.push(
      `<w:p><w:pPr><w:tabs><w:tab w:val="right" w:pos="9600"/></w:tabs><w:spacing w:before="${isCompact ? 60 : 90}" w:after="20"/></w:pPr>${pRun(left, { bold: true, color: '17171B', size: bodyHalfPt })}${tabRun}</w:p>`,
    )
  }

  const addBullets = (bullets: string[]) => {
    for (const raw of bullets) {
      const text = raw.trim()
      if (!text) continue
      bodyXml.push(
        `<w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr><w:spacing w:before="0" w:after="${isCompact ? 25 : 40}"/></w:pPr>${pRun(text, { color: '272B33', size: bodyHalfPt })}</w:p>`,
      )
    }
  }

  // ---- ORDERED VISIBLE SECTIONS ----
  for (const sec of resume.sections) {
    if (!sec.visible) continue

    if (sec.id === 'summary' && resume.summary.trim()) {
      addSectionHeading('Summary')
      bodyXml.push(
        `<w:p><w:pPr><w:spacing w:before="0" w:after="${isCompact ? 60 : 90}"/></w:pPr>${pRun(resume.summary.trim(), { color: '272B33', size: bodyHalfPt })}</w:p>`,
      )
      continue
    }

    if (sec.id === 'experience') {
      const filled = resume.experience.filter(
        (e) => e.jobTitle.trim() || e.company.trim() || e.bullets.some((b) => b.trim()),
      )
      if (!filled.length) continue
      addSectionHeading('Experience')
      for (const exp of filled) {
        const dates = [exp.startDate.trim(), exp.endDate.trim()].filter(Boolean).join(' - ')
        addTitleWithRightMeta(exp.jobTitle.trim() || 'Role', dates)
        const companyCity = [exp.company.trim(), exp.city.trim()].filter(Boolean).join(', ')
        if (companyCity) {
          bodyXml.push(
            `<w:p><w:pPr><w:spacing w:before="0" w:after="35"/></w:pPr>${pRun(companyCity, { italic: true, color: '5C6370', size: metaHalfPt })}</w:p>`,
          )
        }
        addBullets(exp.bullets)
      }
      continue
    }

    if (sec.id === 'projects') {
      const filled = resume.projects.filter(
        (p) => p.name.trim() || p.bullets.some((b) => b.trim()),
      )
      if (!filled.length) continue
      addSectionHeading('Projects')
      for (const proj of filled) {
        addTitleWithRightMeta(
          proj.name.trim() || 'Project',
          proj.link.trim(),
          isMinimal ? '5C6370' : accentHex,
        )
        addBullets(proj.bullets)
      }
      continue
    }

    if (sec.id === 'education') {
      const filled = resume.education.filter((e) => e.degree.trim() || e.school.trim())
      if (!filled.length) continue
      addSectionHeading('Education')
      for (const edu of filled) {
        addTitleWithRightMeta(edu.degree.trim() || 'Degree', edu.year.trim())
        const schoolScore = [edu.school.trim(), edu.score.trim()].filter(Boolean).join(' - ')
        if (schoolScore) {
          bodyXml.push(
            `<w:p><w:pPr><w:spacing w:before="0" w:after="55"/></w:pPr>${pRun(schoolScore, { color: '333842', size: metaHalfPt })}</w:p>`,
          )
        }
      }
      continue
    }

    if (sec.id === 'skills') {
      const filled = resume.skills.map((s) => s.trim()).filter(Boolean)
      if (!filled.length) continue
      addSectionHeading('Skills')
      for (const line of filled) {
        const colonIdx = line.indexOf(':')
        if (colonIdx > 0 && colonIdx < 32) {
          bodyXml.push(
            `<w:p><w:pPr><w:spacing w:before="0" w:after="35"/></w:pPr>${pRun(line.slice(0, colonIdx + 1), { bold: true, color: '17171B', size: bodyHalfPt })}${pRun(line.slice(colonIdx + 1), { color: '272B33', size: bodyHalfPt })}</w:p>`,
          )
        } else {
          bodyXml.push(
            `<w:p><w:pPr><w:spacing w:before="0" w:after="35"/></w:pPr>${pRun(line, { color: '272B33', size: bodyHalfPt })}</w:p>`,
          )
        }
      }
      continue
    }

    const custom = resume.customSections.find((c) => c.id === sec.id)
    if (custom) {
      const items = custom.items.map((i) => i.trim()).filter(Boolean)
      if (!items.length) continue
      addSectionHeading(custom.heading || sec.label || 'Additional')
      addBullets(items)
    }
  }

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyXml.join('\n')}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="${isCompact ? 680 : 860}" w:right="1150" w:bottom="${isCompact ? 680 : 860}" w:left="1150" w:header="708" w:footer="708" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`

  const numberingXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:abstractNum w:abstractNumId="0">
    <w:lvl w:ilvl="0">
      <w:start w:val="1"/>
      <w:numFmt w:val="bullet"/>
      <w:lvlText w:val="•"/>
      <w:lvlJc w:val="left"/>
      <w:pPr><w:ind w:left="360" w:hanging="180"/></w:pPr>
    </w:lvl>
  </w:abstractNum>
  <w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>
</w:numbering>`

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>
        <w:sz w:val="${bodyHalfPt}"/>
        <w:szCs w:val="${bodyHalfPt}"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
</w:styles>`

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>
</Types>`

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`

  const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>
</Relationships>`

  const zip = new JSZip()
  zip.file('[Content_Types].xml', contentTypesXml)
  zip.folder('_rels')?.file('.rels', rootRelsXml)
  const wordDir = zip.folder('word')
  wordDir?.file('document.xml', documentXml)
  wordDir?.file('styles.xml', stylesXml)
  wordDir?.file('numbering.xml', numberingXml)
  wordDir?.folder('_rels')?.file('document.xml.rels', docRelsXml)

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  })
  const filename = `${sanitizeFileName(resume.personal.fullName)}_Resume.docx`
  triggerBlobDownload(blob, filename)
  return filename
}
