const W = 720
const STATUS_H = 48
const HEADER_H = 110
const INPUT_H = 104
const MIN_H = 1280
const SIDE = 22
const BUBBLE_MAX = 560
const PAD_X = 18
const PAD_Y = 12
const LINE_H = 34
const META_H = 24
const BUBBLE_GAP = 14
const DATE_H = 36
const DATE_GAP = 18
const PAD_TOP = 18
const PAD_BOTTOM = 18

const FONT_TEXT = '500 25px "Inter", "Segoe UI", system-ui, sans-serif'
const FONT_TIME = '600 17px "Inter", "Segoe UI", system-ui, sans-serif'
const FONT_SMALL = '600 17px "Inter", "Segoe UI", system-ui, sans-serif'

export const STYLE_OPTIONS = [
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'telegram', label: 'Telegram' },
  { id: 'messenger', label: 'Messenger' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'imessage', label: 'iMessage' },
  { id: 'x', label: 'X' },
  { id: 'custom', label: 'Custom' },
]

export const STATUS_OPTIONS = [
  { id: 'sent', label: 'Sent' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'read', label: 'Read' },
]

const THEMES = {
  whatsapp: {
    light: {
      accent: '#00a884',
      headerBg: '#075e54',
      headerBorder: 'rgba(0,0,0,.14)',
      headerText: '#ffffff',
      headerSub: 'rgba(255,255,255,.94)',
      headerIcon: '#ffffff',
      statusColor: '#ffffff',
      bodyBg: '#efeae2',
      doodle: 'rgba(112,92,62,.13)',
      incomingBg: '#ffffff',
      incomingText: '#0b141a',
      outgoingBg: '#d9fdd3',
      outgoingText: '#0b141a',
      metaIn: '#465862',
      metaOut: '#3c5749',
      readTick: '#1da1f2',
      dividerBg: 'rgba(255,255,255,.96)',
      dividerText: '#3b4a54',
      barBg: '#f0f2f5',
      barBorder: '#d9d6cf',
      fieldBg: '#ffffff',
      fieldText: '#5f6c75',
      barIcon: '#54656f',
      sendBg: '#1dab61',
      sendIcon: '#ffffff',
    },
    dark: {
      accent: '#00a884',
      headerBg: '#1f2c34',
      headerBorder: 'rgba(255,255,255,.06)',
      headerText: '#e9edef',
      headerSub: 'rgba(233,237,239,.88)',
      headerIcon: '#aebac1',
      statusColor: '#e9edef',
      bodyBg: '#0b141a',
      doodle: 'rgba(233,237,239,.05)',
      incomingBg: '#202c33',
      incomingText: '#f4f7f9',
      outgoingBg: '#005c4b',
      outgoingText: '#f4f7f9',
      metaIn: '#b4c2ca',
      metaOut: 'rgba(233,237,239,.88)',
      readTick: '#53bdeb',
      dividerBg: '#182229',
      dividerText: '#b4c2ca',
      barBg: '#1f2c34',
      barBorder: '#2a3942',
      fieldBg: '#202c33',
      fieldText: '#8696a0',
      barIcon: '#8696a0',
      sendBg: '#1dab61',
      sendIcon: '#ffffff',
    },
  },
  telegram: {
    light: {
      accent: '#2481cc',
      headerBg: '#527da3',
      headerBorder: 'rgba(0,0,0,.08)',
      headerText: '#ffffff',
      headerSub: 'rgba(255,255,255,.94)',
      headerIcon: '#ffffff',
      statusColor: '#ffffff',
      bodyBg: '#99b3c6',
      doodle: null,
      incomingBg: '#ffffff',
      incomingText: '#111c26',
      outgoingBg: '#eeffde',
      outgoingText: '#111c26',
      metaIn: '#5a6e7e',
      metaOut: '#348a34',
      readTick: '#348a34',
      dividerBg: 'rgba(0,0,0,.2)',
      dividerText: '#ffffff',
      barBg: '#ffffff',
      barBorder: '#d9dce0',
      fieldBg: '#f4f4f5',
      fieldText: '#8a9aa7',
      barIcon: '#82868a',
      sendBg: '#2481cc',
      sendIcon: '#ffffff',
    },
    dark: {
      accent: '#5288c1',
      headerBg: '#212d3b',
      headerBorder: 'rgba(255,255,255,.06)',
      headerText: '#f5f5f5',
      headerSub: 'rgba(245,245,245,.88)',
      headerIcon: '#6c7883',
      statusColor: '#f5f5f5',
      bodyBg: '#0e1621',
      doodle: null,
      incomingBg: '#182533',
      incomingText: '#f5f5f5',
      outgoingBg: '#2b5278',
      outgoingText: '#f5f5f5',
      metaIn: '#9eb1c0',
      metaOut: '#9ec4e8',
      readTick: '#9ec4e8',
      dividerBg: '#182229',
      dividerText: '#6c7883',
      barBg: '#182533',
      barBorder: '#242f3d',
      fieldBg: '#242f3d',
      fieldText: '#6c7883',
      barIcon: '#6c7883',
      sendBg: '#5288c1',
      sendIcon: '#ffffff',
    },
  },
  messenger: {
    light: {
      accent: '#0084ff',
      headerBg: '#ffffff',
      headerBorder: '#e4e6eb',
      headerText: '#050505',
      headerSub: '#65676b',
      headerIcon: '#0084ff',
      statusColor: '#050505',
      bodyBg: '#ffffff',
      doodle: null,
      incomingBg: '#e4e6eb',
      incomingText: '#050505',
      outgoingBg: '#0084ff',
      outgoingText: '#ffffff',
      metaIn: '#55585c',
      metaOut: 'rgba(255,255,255,.94)',
      readTick: '#ffffff',
      dividerBg: '#f0f2f5',
      dividerText: '#65676b',
      barBg: '#ffffff',
      barBorder: '#e4e6eb',
      fieldBg: '#f0f2f5',
      fieldText: '#8a8d91',
      barIcon: '#0084ff',
      sendBg: '#0084ff',
      sendIcon: '#ffffff',
    },
    dark: {
      accent: '#0084ff',
      headerBg: '#242526',
      headerBorder: '#3e4042',
      headerText: '#e4e6eb',
      headerSub: '#b0b3b8',
      headerIcon: '#0084ff',
      statusColor: '#e4e6eb',
      bodyBg: '#18191a',
      doodle: null,
      incomingBg: '#3a3b3c',
      incomingText: '#e4e6eb',
      outgoingBg: '#0084ff',
      outgoingText: '#ffffff',
      metaIn: '#b0b3b8',
      metaOut: 'rgba(255,255,255,.82)',
      readTick: '#ffffff',
      dividerBg: '#3e4042',
      dividerText: '#b0b3b8',
      barBg: '#242526',
      barBorder: '#3e4042',
      fieldBg: '#3a3b3c',
      fieldText: '#8a8d91',
      barIcon: '#0084ff',
      sendBg: '#0084ff',
      sendIcon: '#ffffff',
    },
  },
  instagram: {
    light: {
      accent: '#e1306c',
      headerBg: '#ffffff',
      headerBorder: '#dbdbdb',
      headerText: '#262626',
      headerSub: '#8e8e8e',
      headerIcon: '#262626',
      statusColor: '#262626',
      bodyBg: '#ffffff',
      doodle: null,
      incomingBg: '#efefef',
      incomingText: '#262626',
      outgoingBg: '#3797f0',
      outgoingText: '#ffffff',
      metaIn: '#595959',
      metaOut: 'rgba(255,255,255,.94)',
      readTick: '#ffffff',
      dividerBg: '#efefef',
      dividerText: '#8e8e8e',
      barBg: '#ffffff',
      barBorder: '#dbdbdb',
      fieldBg: '#efefef',
      fieldText: '#8e8e8e',
      barIcon: '#262626',
      sendBg: '#3797f0',
      sendIcon: '#ffffff',
    },
    dark: {
      accent: '#e1306c',
      headerBg: '#000000',
      headerBorder: '#262626',
      headerText: '#fafafa',
      headerSub: '#a8a8a8',
      headerIcon: '#fafafa',
      statusColor: '#fafafa',
      bodyBg: '#000000',
      doodle: null,
      incomingBg: '#262626',
      incomingText: '#fafafa',
      outgoingBg: '#3797f0',
      outgoingText: '#ffffff',
      metaIn: '#a8a8a8',
      metaOut: 'rgba(255,255,255,.82)',
      readTick: '#ffffff',
      dividerBg: '#262626',
      dividerText: '#a8a8a8',
      barBg: '#000000',
      barBorder: '#262626',
      fieldBg: '#262626',
      fieldText: '#a8a8a8',
      barIcon: '#fafafa',
      sendBg: '#3797f0',
      sendIcon: '#ffffff',
    },
  },
  imessage: {
    light: {
      accent: '#007aff',
      headerBg: '#f6f6f6',
      headerBorder: '#d1d1d6',
      headerText: '#000000',
      headerSub: '#8e8e93',
      headerIcon: '#007aff',
      statusColor: '#000000',
      bodyBg: '#ffffff',
      doodle: null,
      incomingBg: '#e9e9eb',
      incomingText: '#000000',
      outgoingBg: '#007aff',
      outgoingText: '#ffffff',
      metaIn: '#55555a',
      metaOut: 'rgba(255,255,255,.94)',
      readTick: '#007aff',
      dividerBg: '#e5e5ea',
      dividerText: '#8e8e93',
      barBg: '#f6f6f6',
      barBorder: '#d1d1d6',
      fieldBg: '#ffffff',
      fieldText: '#8e8e93',
      barIcon: '#007aff',
      sendBg: '#007aff',
      sendIcon: '#ffffff',
    },
    dark: {
      accent: '#0a84ff',
      headerBg: '#1c1c1e',
      headerBorder: '#38383a',
      headerText: '#ffffff',
      headerSub: '#b5b5bc',
      headerIcon: '#0a84ff',
      statusColor: '#ffffff',
      bodyBg: '#000000',
      doodle: null,
      incomingBg: '#26252a',
      incomingText: '#ffffff',
      outgoingBg: '#0a84ff',
      outgoingText: '#ffffff',
      metaIn: '#c2c2c8',
      metaOut: 'rgba(255,255,255,.94)',
      readTick: '#0a84ff',
      dividerBg: '#2c2c2e',
      dividerText: '#8e8e93',
      barBg: '#1c1c1e',
      barBorder: '#38383a',
      fieldBg: '#2c2c2e',
      fieldText: '#8e8e93',
      barIcon: '#0a84ff',
      sendBg: '#0a84ff',
      sendIcon: '#ffffff',
    },
  },
  custom: {
    light: {
      accent: '#7c3aed',
      headerBg: '#6d28d9',
      headerBorder: 'rgba(0,0,0,.1)',
      headerText: '#ffffff',
      headerSub: 'rgba(255,255,255,.94)',
      headerIcon: '#ffffff',
      statusColor: '#ffffff',
      bodyBg: '#f5f3ff',
      doodle: null,
      incomingBg: '#ffffff',
      incomingText: '#1e1b4b',
      outgoingBg: '#ddd6fe',
      outgoingText: '#1e1b4b',
      metaIn: '#4b5563',
      metaOut: '#4b5563',
      readTick: '#7c3aed',
      dividerBg: '#ede9fe',
      dividerText: '#6d28d9',
      barBg: '#ffffff',
      barBorder: '#e2e8f0',
      fieldBg: '#f1f5f9',
      fieldText: '#64748b',
      barIcon: '#7c3aed',
      sendBg: '#7c3aed',
      sendIcon: '#ffffff',
    },
    dark: {
      accent: '#8b5cf6',
      headerBg: '#1e1b4b',
      headerBorder: '#312e81',
      headerText: '#f5f3ff',
      headerSub: 'rgba(245,243,255,.7)',
      headerIcon: '#a78bfa',
      statusColor: '#f5f5ff',
      bodyBg: '#0f172a',
      doodle: null,
      incomingBg: '#1e293b',
      incomingText: '#f8fafc',
      outgoingBg: '#6d28d9',
      outgoingText: '#ffffff',
      metaIn: '#94a3b8',
      metaOut: 'rgba(255,255,255,.8)',
      readTick: '#a78bfa',
      dividerBg: '#1e293b',
      dividerText: '#94a3b8',
      barBg: '#1e1b4b',
      barBorder: '#312e81',
      fieldBg: '#1e293b',
      fieldText: '#94a3b8',
      barIcon: '#a78bfa',
      sendBg: '#8b5cf6',
      sendIcon: '#ffffff',
    },
  },
  x: {
    light: {
      accent: '#1d9bf0',
      bodyBg: '#ffffff',
      nameColor: '#0f1419',
      textColor: '#0f1419',
      metaColor: '#536471',
      dotsColor: '#8b98a5',
      linkColor: '#1d9bf0',
      divider: '#eff3f4',
      threadLine: '#cfd9de',
      imageBorder: '#cfd9de',
      verifiedBlue: '#1d9bf0',
    },
    dark: {
      accent: '#1d9bf0',
      bodyBg: '#000000',
      nameColor: '#e7e9ea',
      textColor: '#e7e9ea',
      metaColor: '#71767b',
      dotsColor: '#71767b',
      linkColor: '#1d9bf0',
      divider: '#2f3336',
      threadLine: '#333639',
      imageBorder: '#2f3336',
      verifiedBlue: '#1d9bf0',
    },
  },
}

const ICONS = {
  back: 'm15 18-6-6 6-6',
  video: 'm16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5M2 8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z',
  phone: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
  smile: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM8 14s1.5 2 4 2 4-2 4-2',
  camera: 'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3',
  send: 'm22 2-7 20-4-9-9-4zM22 2 11 13',
}

export function formatChatTime(date = new Date()) {
  let hours = date.getHours()
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const suffix = hours >= 12 ? 'PM' : 'AM'
  hours = hours % 12 || 12
  return `${hours}:${minutes} ${suffix}`
}

function themeFor(style, dark) {
  const mode = dark ? 'dark' : 'light'
  const chosen = THEMES[style] || THEMES.whatsapp
  return chosen[mode] || THEMES.whatsapp[mode]
}

function roundedRectPath(ctx, x, y, w, h, radius) {
  const r = Math.min(radius, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function fillRoundRect(ctx, x, y, w, h, radius, fill) {
  ctx.fillStyle = fill
  roundedRectPath(ctx, x, y, w, h, radius)
  ctx.fill()
}

function wrapText(ctx, text, maxWidth) {
  const lines = []
  const paragraphs = String(text ?? '').split('\n')
  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) { lines.push(''); continue }
    const words = paragraph.trim().split(/\s+/)
    let line = ''
    for (const word of words) {
      if (ctx.measureText(word).width > maxWidth) {
        if (line) { lines.push(line); line = '' }
        let chunk = ''
        for (const char of word) {
          if (chunk && ctx.measureText(chunk + char).width > maxWidth) { lines.push(chunk); chunk = char }
          else chunk += char
        }
        line = chunk
        continue
      }
      const test = line ? `${line} ${word}` : word
      if (ctx.measureText(test).width <= maxWidth) line = test
      else { lines.push(line); line = word }
    }
    if (line) lines.push(line)
  }
  return lines
}

function fitText(ctx, text, maxWidth) {
  const value = String(text ?? '')
  if (ctx.measureText(value).width <= maxWidth) return value
  let trimmed = value
  while (trimmed.length && ctx.measureText(`${trimmed}…`).width > maxWidth) trimmed = trimmed.slice(0, -1)
  return `${trimmed}…`
}

function strokeIcon(ctx, name, cx, cy, size, color, width = 1.9) {
  const path = ICONS[name]
  if (!path) return
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(size / 24, size / 24)
  ctx.strokeStyle = color
  ctx.lineWidth = (width * 24) / size
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(path))
  ctx.restore()
}

function drawAvatar(ctx, image, name, cx, cy, radius, accent) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.clip()
  if (image) {
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    const scale = Math.max((radius * 2) / image.width, (radius * 2) / image.height)
    const w = image.width * scale
    const h = image.height * scale
    ctx.drawImage(image, cx - w / 2, cy - h / 2, w, h)
  } else {
    ctx.fillStyle = accent
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2)
    ctx.fillStyle = '#ffffff'
    ctx.font = '700 26px "Inter", "Segoe UI", system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const initial = String(name ?? '').trim().slice(0, 1).toUpperCase() || '?'
    ctx.fillText(initial, cx, cy + 1)
  }
  ctx.restore()
  if (image) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)'
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.restore()
  }
}

function drawCover(ctx, image, x, y, w, h, radius, placeholder) {
  ctx.save()
  roundedRectPath(ctx, x, y, w, h, radius)
  ctx.clip()
  if (image) {
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    const scale = Math.max(w / image.width, h / image.height)
    const dw = image.width * scale
    const dh = image.height * scale
    ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
  } else {
    ctx.fillStyle = placeholder
    ctx.fillRect(x, y, w, h)
  }
  ctx.restore()
}

function drawSignalBars(ctx, x, baseline, color) {
  ctx.fillStyle = color
  for (let i = 0; i < 4; i += 1) {
    const height = 6 + i * 3.6
    ctx.fillRect(x + i * 6.8, baseline - height, 3.8, height)
  }
}

function drawStatusBar(ctx, theme) {
  const color = theme.statusColor
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.font = '700 20px "Inter", "Segoe UI", system-ui, sans-serif'
  ctx.fillStyle = color
  ctx.fillText('9:41', 30, 32)

  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineCap = 'round'

  // Two SIM signal meters sit side by side, as on a dual-SIM Android phone.
  drawSignalBars(ctx, W - 232, 31, color)
  drawSignalBars(ctx, W - 196, 31, color)

  const wifiX = W - 138
  const wifiY = 30
  ctx.lineWidth = 2.2
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath()
    ctx.arc(wifiX, wifiY, 5.5 + i * 5.2, -Math.PI * 0.78, -Math.PI * 0.22)
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.arc(wifiX, wifiY, 2.2, 0, Math.PI * 2)
  ctx.fill()

  ctx.font = '700 18px "Inter", "Segoe UI", system-ui, sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText('84%', W - 74, 30.5)

  ctx.lineWidth = 2
  roundedRectPath(ctx, W - 64, 14, 34, 18, 4)
  ctx.stroke()
  ctx.fillRect(W - 28, 19.5, 3, 7)
  ctx.save()
  roundedRectPath(ctx, W - 61, 17, 28, 12, 2)
  ctx.clip()
  ctx.fillRect(W - 61, 17, 28 * 0.84, 12)
  ctx.restore()

  // Punch-hole camera keeps the screenshot looking like a real phone.
  ctx.beginPath()
  ctx.arc(W / 2, 24, 8.5, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(0,0,0,.62)'
  ctx.fill()
  ctx.beginPath()
  ctx.arc(W / 2 - 2.3, 21.7, 2.2, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255,255,255,.16)'
  ctx.fill()
  ctx.restore()
}

function drawHeader(ctx, chat, theme, images) {
  ctx.fillStyle = theme.headerBg
  ctx.fillRect(0, 0, W, STATUS_H + HEADER_H)
  drawStatusBar(ctx, theme)

  const centerY = STATUS_H + HEADER_H / 2
  strokeIcon(ctx, 'back', 28, centerY, 28, theme.headerIcon, 2.6)

  const avatarImage = chat.contact?.avatar ? images.get(chat.contact.avatar) : null
  drawAvatar(ctx, avatarImage, chat.contact?.name, 82, centerY, 32, theme.accent)

  const iconStart = W - 166
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = theme.headerText
  ctx.font = '700 26px "Inter", "Segoe UI", system-ui, sans-serif'
  ctx.fillText(fitText(ctx, chat.contact?.name || 'Contact', iconStart - 136), 130, centerY - 6)
  ctx.fillStyle = theme.headerSub
  ctx.font = '500 18px "Inter", "Segoe UI", system-ui, sans-serif'
  ctx.fillText(fitText(ctx, chat.contact?.lastSeen || 'online', iconStart - 136), 130, centerY + 21)

  if (chat.style === 'messenger' || chat.style === 'instagram') {
    strokeIcon(ctx, 'info', W - 32, centerY, 27, theme.headerIcon, 2.4)
    strokeIcon(ctx, 'video', W - 82, centerY, 27, theme.headerIcon, 2.4)
    strokeIcon(ctx, 'phone', W - 134, centerY, 26, theme.headerIcon, 2.4)
  } else {
    ctx.fillStyle = theme.headerIcon
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath()
      ctx.arc(W - 32, centerY + i * 8, 2.3, 0, Math.PI * 2)
      ctx.fill()
    }
    strokeIcon(ctx, 'phone', W - 82, centerY, 26, theme.headerIcon, 2.4)
    strokeIcon(ctx, 'video', W - 134, centerY, 27, theme.headerIcon, 2.4)
  }

  if (theme.headerBorder) {
    ctx.fillStyle = theme.headerBorder
    ctx.fillRect(0, STATUS_H + HEADER_H - 1, W, 1)
  }
}

function layoutMessages(ctx, messages, images) {
  return messages.map((message) => {
    ctx.font = FONT_TEXT
    const hasImage = Boolean(message.image)
    const textLines = message.text ? wrapText(ctx, message.text, BUBBLE_MAX - PAD_X * 2) : []
    let textWidth = 0
    for (const line of textLines) textWidth = Math.max(textWidth, ctx.measureText(line).width)

    let imageWidth = 0
    let imageHeight = 0
    if (hasImage) {
      const maxImageW = BUBBLE_MAX - PAD_X * 2
      const maxImageH = 520
      const image = images.get(message.image)
      if (image && image.width && image.height) {
        const fit = Math.min(maxImageW / image.width, maxImageH / image.height)
        imageWidth = Math.max(180, Math.round(image.width * fit))
        imageHeight = Math.max(120, Math.round(image.height * fit))
      } else {
        imageWidth = maxImageW
        imageHeight = Math.round(maxImageW * 0.75)
      }
    }

    ctx.font = FONT_TIME
    const metaWidth = message.time ? ctx.measureText(message.time).width + (message.side === 'me' && message.status ? 28 : 0) : 0
    const innerWidth = Math.max(textWidth, imageWidth, metaWidth, 84)
    const bubbleWidth = Math.min(BUBBLE_MAX, Math.ceil(innerWidth) + PAD_X * 2)
    const textHeight = textLines.length * LINE_H
    const metaHeight = message.time ? META_H : 0
    const imageBlock = hasImage ? imageHeight + (textLines.length ? 10 : 0) : 0
    const bubbleHeight = PAD_Y * 2 + imageBlock + textHeight + metaHeight

    return { message, textLines, bubbleWidth, bubbleHeight, imageWidth, imageHeight }
  })
}

function drawChecks(ctx, x, baseline, status, color) {
  const drawOne = (offset) => {
    ctx.beginPath()
    ctx.moveTo(x + offset, baseline - 5.5)
    ctx.lineTo(x + offset + 4.4, baseline - 1)
    ctx.lineTo(x + offset + 12, baseline - 10.5)
    ctx.stroke()
  }
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  drawOne(0)
  if (status && status !== 'sent') drawOne(7)
  ctx.restore()
}

function drawBubble(ctx, item, theme, images, x, y) {
  const { message, textLines, bubbleWidth, bubbleHeight, imageWidth, imageHeight } = item
  const outgoing = message.side === 'me'
  const fill = outgoing ? theme.outgoingBg : theme.incomingBg
  const textColor = outgoing ? theme.outgoingText : theme.incomingText
  const radius = theme === THEMES.messenger.light || theme === THEMES.messenger.dark ? 22 : 16

  ctx.save()
  ctx.shadowColor = 'rgba(0, 0, 0, 0.08)'
  ctx.shadowBlur = 4
  ctx.shadowOffsetY = 1
  ctx.fillStyle = fill
  roundedRectPath(ctx, x, y, bubbleWidth, bubbleHeight, radius)
  ctx.fill()
  ctx.restore()

  ctx.fillStyle = fill
  ctx.beginPath()
  if (outgoing) {
    ctx.moveTo(x + bubbleWidth - 24, y + bubbleHeight - 1)
    ctx.lineTo(x + bubbleWidth, y + bubbleHeight + 8)
    ctx.lineTo(x + bubbleWidth - 9, y + bubbleHeight - 1)
  } else {
    ctx.moveTo(x + 24, y + bubbleHeight - 1)
    ctx.lineTo(x, y + bubbleHeight + 8)
    ctx.lineTo(x + 9, y + bubbleHeight - 1)
  }
  ctx.closePath()
  ctx.fill()

  let cursorY = y + PAD_Y
  if (message.image) {
    const imgX = x + Math.round((bubbleWidth - imageWidth) / 2)
    drawCover(ctx, images.get(message.image), imgX, cursorY, imageWidth, imageHeight, 12, theme.dividerBg)
    cursorY += imageHeight + (textLines.length ? 10 : 0)
  }

  if (textLines.length) {
    ctx.fillStyle = textColor
    ctx.font = FONT_TEXT
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    for (const line of textLines) {
      ctx.fillText(line, x + PAD_X, cursorY + 24)
      cursorY += LINE_H
    }
  }

  if (message.time) {
    const meta = outgoing ? theme.metaOut : theme.metaIn
    const metaY = y + bubbleHeight - PAD_Y
    ctx.font = FONT_TIME
    ctx.textAlign = 'right'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = meta
    if (outgoing && message.status) {
      const tickWidth = message.status === 'sent' ? 14 : 21
      drawChecks(ctx, x + bubbleWidth - PAD_X - tickWidth, metaY, message.status, message.status === 'read' ? theme.readTick : meta)
      ctx.fillText(message.time, x + bubbleWidth - PAD_X - tickWidth - 6, metaY)
    } else {
      ctx.fillText(message.time, x + bubbleWidth - PAD_X, metaY)
    }
  }
}

function drawDoodle(ctx, top, bottom, color) {
  let seed = 23
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = 1.8
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (let row = top - 10; row < bottom + 20; row += 82) {
    for (let col = 0; col < W + 40; col += 78) {
      const x = col + random() * 34
      const y = row + random() * 34
      const kind = Math.floor(random() * 6)
      ctx.beginPath()
      if (kind === 0) {
        ctx.arc(x, y, 5, 0, Math.PI * 2)
      } else if (kind === 1) {
        ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y)
        ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5)
      } else if (kind === 2) {
        ctx.moveTo(x, y + 5)
        ctx.bezierCurveTo(x - 9, y - 2, x - 1, y - 8, x, y - 3)
        ctx.bezierCurveTo(x + 1, y - 8, x + 9, y - 2, x, y + 5)
      } else if (kind === 3) {
        ctx.moveTo(x - 7, y)
        ctx.bezierCurveTo(x - 3, y - 6, x + 1, y + 6, x + 7, y)
      } else if (kind === 4) {
        ctx.moveTo(x, y - 6); ctx.lineTo(x + 2, y - 1); ctx.lineTo(x + 7, y)
        ctx.lineTo(x + 2, y + 2); ctx.lineTo(x, y + 7); ctx.lineTo(x - 2, y + 2)
        ctx.lineTo(x - 7, y); ctx.lineTo(x - 2, y - 1)
        ctx.closePath()
      } else {
        ctx.arc(x, y, 3.5, 0, Math.PI * 2)
        ctx.moveTo(x + 9, y - 6)
        ctx.lineTo(x + 9, y + 2)
      }
      ctx.stroke()
    }
  }
  ctx.restore()
}

function drawWhatsAppStickerSmile(ctx, cx, cy, size, color, bgColor) {
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(size / 24, size / 24)

  // Open happy mouth tucked cleanly behind the peeled corner
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(7.4, 13.1)
  ctx.lineTo(16.6, 13.1)
  ctx.arc(12, 13.1, 4.6, 0, Math.PI, false)
  ctx.closePath()
  ctx.fill()

  // Mask bottom-right peeled triangle so mouth tucks under the fold
  ctx.fillStyle = bgColor
  ctx.beginPath()
  ctx.moveTo(13.4, 22)
  ctx.lineTo(13.4, 16.2)
  ctx.quadraticCurveTo(13.4, 13.4, 16.2, 13.4)
  ctx.lineTo(22, 13.4)
  ctx.lineTo(22, 22)
  ctx.closePath()
  ctx.fill()

  // Two crisp round eyes
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(8.6, 8.9, 1.6, 0, Math.PI * 2)
  ctx.arc(15.4, 8.9, 1.6, 0, Math.PI * 2)
  ctx.fill()

  // Rounded-square sticker outline with peeled bottom-right corner
  ctx.strokeStyle = color
  ctx.lineWidth = 2.15
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(7, 2)
  ctx.lineTo(17, 2)
  ctx.quadraticCurveTo(22, 2, 22, 7)
  ctx.lineTo(22, 13.4)
  ctx.lineTo(13.4, 22)
  ctx.lineTo(7, 22)
  ctx.quadraticCurveTo(2, 22, 2, 17)
  ctx.lineTo(2, 7)
  ctx.quadraticCurveTo(2, 2, 7, 2)
  ctx.closePath()
  ctx.stroke()

  // Folded corner flap
  ctx.beginPath()
  ctx.moveTo(13.4, 22)
  ctx.lineTo(13.4, 16.2)
  ctx.quadraticCurveTo(13.4, 13.4, 16.2, 13.4)
  ctx.lineTo(22, 13.4)
  ctx.stroke()

  ctx.restore()
}

function drawWhatsAppPaperclip(ctx, cx, cy, size, color) {
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(size / 24, size / 24)
  ctx.strokeStyle = color
  ctx.lineWidth = 2.15
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  ctx.beginPath()
  ctx.moveTo(10.6, 8.0)
  ctx.lineTo(10.6, 15.2)
  ctx.arc(12.2, 15.2, 1.6, Math.PI, 0, true)
  ctx.lineTo(13.8, 6.2)
  ctx.arc(10.7, 6.2, 3.1, 0, Math.PI, true)
  ctx.lineTo(7.6, 15.8)
  ctx.arc(12.05, 15.8, 4.45, Math.PI, 0, true)
  ctx.lineTo(16.5, 7.6)
  ctx.stroke()

  ctx.restore()
}

function drawWhatsAppRupee(ctx, cx, cy, radius, color) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = 3.0
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Outer circle
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.stroke()

  // Crisp vector ₹ symbol centered inside
  const s = radius / 17.5
  ctx.translate(cx, cy)
  ctx.scale(s, s)
  ctx.lineWidth = 2.35

  // Top & middle horizontal bars
  ctx.beginPath()
  ctx.moveTo(-5.0, -7.2)
  ctx.lineTo(5.6, -7.2)
  ctx.moveTo(-5.0, -2.9)
  ctx.lineTo(5.6, -2.9)
  ctx.stroke()

  // Curved belly & diagonal leg
  ctx.beginPath()
  ctx.moveTo(-1.0, -7.2)
  ctx.bezierCurveTo(4.2, -7.2, 4.2, 1.4, -4.4, 1.4)
  ctx.lineTo(3.4, 8.4)
  ctx.stroke()

  ctx.restore()
}

function drawWhatsAppCamera(ctx, cx, cy, size, color) {
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(size / 24, size / 24)
  ctx.strokeStyle = color
  ctx.lineWidth = 2.15
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  ctx.beginPath()
  ctx.moveTo(4.5, 7.6)
  ctx.lineTo(7.7, 7.6)
  ctx.lineTo(9.4, 5.1)
  ctx.lineTo(14.6, 5.1)
  ctx.lineTo(16.3, 7.6)
  ctx.lineTo(19.5, 7.6)
  ctx.quadraticCurveTo(22, 7.6, 22, 10.1)
  ctx.lineTo(22, 18.4)
  ctx.quadraticCurveTo(22, 20.9, 19.5, 20.9)
  ctx.lineTo(4.5, 20.9)
  ctx.quadraticCurveTo(2, 20.9, 2, 18.4)
  ctx.lineTo(2, 10.1)
  ctx.quadraticCurveTo(2, 7.6, 4.5, 7.6)
  ctx.closePath()
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(12, 14.2, 3.8, 0, Math.PI * 2)
  ctx.stroke()

  ctx.restore()
}

function drawWhatsAppMic(ctx, cx, cy, color) {
  ctx.save()
  ctx.fillStyle = color
  ctx.strokeStyle = color
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Solid filled microphone capsule
  roundedRectPath(ctx, cx - 6, cy - 17, 12, 21.5, 6)
  ctx.fill()

  // U-shaped cradle around capsule
  ctx.lineWidth = 3.2
  ctx.beginPath()
  ctx.moveTo(cx - 10.5, cy - 4)
  ctx.lineTo(cx - 10.5, cy - 1)
  ctx.arc(cx, cy - 1, 10.5, Math.PI, 0, true)
  ctx.lineTo(cx + 10.5, cy - 4)
  ctx.stroke()

  // Vertical stand stem
  ctx.beginPath()
  ctx.moveTo(cx, cy + 9.5)
  ctx.lineTo(cx, cy + 16.5)
  ctx.stroke()

  ctx.restore()
}

function drawInputBar(ctx, theme, style, top) {
  const barY = top - INPUT_H

  if (style === 'whatsapp') {
    const fieldX = 16
    const fieldH = 74
    const fieldY = top - fieldH - 14
    const centerY = fieldY + fieldH / 2
    const micR = fieldH / 2
    const micX = W - 16 - micR
    const fieldW = micX - micR - 12 - fieldX

    // Floating white input capsule with soft shadow
    ctx.save()
    ctx.shadowColor = 'rgba(0, 0, 0, 0.14)'
    ctx.shadowBlur = 8
    ctx.shadowOffsetY = 2
    fillRoundRect(ctx, fieldX, fieldY, fieldW, fieldH, fieldH / 2, theme.fieldBg)
    ctx.restore()

    // Left sticker-smile icon
    drawWhatsAppStickerSmile(ctx, fieldX + 44, centerY, 34, theme.barIcon, theme.fieldBg)

    // Green vertical typing cursor right before "Message"
    const cursorX = fieldX + 90
    ctx.fillStyle = theme.sendBg
    ctx.fillRect(cursorX, centerY - 20, 3.2, 40)

    // "Message" placeholder text
    ctx.fillStyle = theme.fieldText
    ctx.font = '400 29px "Inter", "Segoe UI", system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText('Message', cursorX + 4, centerY + 1)

    // Right icons inside pill: vertical paperclip, ₹ circle, camera
    const camX = fieldX + fieldW - 48
    const rupeeX = camX - 88
    const clipX = rupeeX - 92
    drawWhatsAppPaperclip(ctx, clipX, centerY, 36, theme.barIcon)
    drawWhatsAppRupee(ctx, rupeeX, centerY, 17.5, theme.barIcon)
    drawWhatsAppCamera(ctx, camX, centerY, 36, theme.barIcon)

    // Floating green circular mic button
    ctx.save()
    ctx.shadowColor = 'rgba(0, 0, 0, 0.16)'
    ctx.shadowBlur = 8
    ctx.shadowOffsetY = 2
    ctx.beginPath()
    ctx.arc(micX, centerY, micR, 0, Math.PI * 2)
    ctx.fillStyle = theme.sendBg
    ctx.fill()
    ctx.restore()

    drawWhatsAppMic(ctx, micX, centerY, theme.sendIcon)
    return
  }

  ctx.fillStyle = theme.barBg
  ctx.fillRect(0, barY, W, INPUT_H)
  ctx.fillStyle = theme.barBorder
  ctx.fillRect(0, barY, W, 1)

  const fieldX = 20
  const fieldY = barY + 21
  const fieldW = W - 122
  const fieldH = 62
  fillRoundRect(ctx, fieldX, fieldY, fieldW, fieldH, 31, theme.fieldBg)

  strokeIcon(ctx, 'smile', fieldX + 34, fieldY + fieldH / 2, 27, theme.barIcon, 2.2)
  ctx.fillStyle = theme.fieldText
  ctx.font = '400 22px "Inter", "Segoe UI", system-ui, sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText('Message', fieldX + 64, fieldY + fieldH / 2 + 1)

  strokeIcon(ctx, 'camera', fieldX + fieldW - 32, fieldY + fieldH / 2, 26, theme.barIcon, 2.2)

  const sendX = W - 50
  const sendY = barY + INPUT_H / 2
  ctx.beginPath()
  ctx.arc(sendX, sendY, 30, 0, Math.PI * 2)
  ctx.fillStyle = theme.sendBg
  ctx.fill()
  strokeIcon(ctx, 'send', sendX, sendY, 27, theme.sendIcon, 2.3)
}

const X_AVATAR_PALETTE = ['#8b5cf6', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#6366f1']

function xAutoHandle(name) {
  const cleaned = String(name ?? '')
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9_]/g, '')
  return `@${cleaned || 'user'}`
}

function xAvatarColor(name) {
  const text = String(name ?? '')
  let hash = 0
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) | 0
  return X_AVATAR_PALETTE[Math.abs(hash) % X_AVATAR_PALETTE.length]
}

function drawXVerifiedBadge(ctx, cx, cy, size, color) {
  ctx.save()
  ctx.translate(cx, cy)
  const outerR = size * 0.5
  const innerR = size * 0.39
  const points = 8
  ctx.beginPath()
  for (let i = 0; i < points * 2; i += 1) {
    const angle = (i * Math.PI) / points - Math.PI / 2
    const r = i % 2 === 0 ? outerR : innerR
    const px = Math.cos(angle) * r
    const py = Math.sin(angle) * r
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()

  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = Math.max(1.8, size * 0.115)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(-size * 0.19, size * 0.01)
  ctx.lineTo(-size * 0.04, size * 0.16)
  ctx.lineTo(size * 0.21, -size * 0.14)
  ctx.stroke()
  ctx.restore()
}

const X_REPLY_SVG_D =
  'M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01zm8.005-6c-3.317 0-6.005 2.69-6.005 6 0 3.37 2.77 6.08 6.138 6.01l.351-.01h1.761v2.3l5.087-2.81c1.951-1.08 3.163-3.13 3.163-5.36 0-3.39-2.744-6.13-6.129-6.13H9.756z'

function drawXReplyIcon(ctx, cx, cy, size, color) {
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(size / 24, size / 24)
  ctx.fillStyle = color
  ctx.fill(new Path2D(X_REPLY_SVG_D))
  ctx.restore()
}

function drawXRepostIcon(ctx, cx, cy, size, color) {
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(size / 24, size / 24)
  ctx.strokeStyle = color
  ctx.lineWidth = 1.9
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(4.5, 7.5)
  ctx.lineTo(7.5, 4.5)
  ctx.lineTo(10.5, 7.5)
  ctx.moveTo(7.5, 4.5)
  ctx.lineTo(7.5, 16.5)
  ctx.quadraticCurveTo(7.5, 19, 10, 19)
  ctx.lineTo(13, 19)
  ctx.moveTo(19.5, 16.5)
  ctx.lineTo(16.5, 19.5)
  ctx.lineTo(13.5, 16.5)
  ctx.moveTo(16.5, 19.5)
  ctx.lineTo(16.5, 7.5)
  ctx.quadraticCurveTo(16.5, 5, 14, 5)
  ctx.lineTo(11, 5)
  ctx.stroke()
  ctx.restore()
}

function drawXHeartIcon(ctx, cx, cy, size, color) {
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(size / 24, size / 24)
  ctx.strokeStyle = color
  ctx.lineWidth = 1.9
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(12, 20.2)
  ctx.bezierCurveTo(12, 20.2, 3.5, 14.8, 3.5, 8.8)
  ctx.bezierCurveTo(3.5, 5.7, 5.9, 3.8, 8.5, 3.8)
  ctx.bezierCurveTo(10.2, 3.8, 11.4, 4.7, 12, 5.8)
  ctx.bezierCurveTo(12.6, 4.7, 13.8, 3.8, 15.5, 3.8)
  ctx.bezierCurveTo(18.1, 3.8, 20.5, 5.7, 20.5, 8.8)
  ctx.bezierCurveTo(20.5, 14.8, 12, 20.2, 12, 20.2)
  ctx.closePath()
  ctx.stroke()
  ctx.restore()
}

function drawXGrokIcon(ctx, cx, cy, size, color) {
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(size / 24, size / 24)

  // Broken orbital ring (upper-left arc + lower-right arc)
  ctx.strokeStyle = color
  ctx.lineWidth = 2.15
  ctx.lineCap = 'round'

  ctx.beginPath()
  ctx.arc(12, 12, 7.4, 0.8 * Math.PI, 1.68 * Math.PI, false)
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(12, 12, 7.4, -0.12 * Math.PI, 0.66 * Math.PI, false)
  ctx.stroke()

  // Tapered diagonal slash slicing cleanly through both ring gaps
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(2.6, 21.8)
  ctx.quadraticCurveTo(11.0, 11.2, 21.8, 2.2)
  ctx.quadraticCurveTo(13.0, 12.8, 2.6, 21.8)
  ctx.closePath()
  ctx.fill()

  ctx.restore()
}

function drawXBookmarkIcon(ctx, cx, cy, size, color) {
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(size / 24, size / 24)
  ctx.strokeStyle = color
  ctx.lineWidth = 1.9
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(6, 4.5)
  ctx.quadraticCurveTo(6, 3.2, 7.3, 3.2)
  ctx.lineTo(16.7, 3.2)
  ctx.quadraticCurveTo(18, 3.2, 18, 4.5)
  ctx.lineTo(18, 20.5)
  ctx.lineTo(12, 16.4)
  ctx.lineTo(6, 20.5)
  ctx.closePath()
  ctx.stroke()
  ctx.restore()
}

function drawXShareIcon(ctx, cx, cy, size, color) {
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(size / 24, size / 24)
  ctx.strokeStyle = color
  ctx.lineWidth = 1.9
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(12, 3.8)
  ctx.lineTo(12, 14.5)
  ctx.moveTo(8.2, 7.6)
  ctx.lineTo(12, 3.8)
  ctx.lineTo(15.8, 7.6)
  ctx.moveTo(4.5, 13.5)
  ctx.lineTo(4.5, 18.2)
  ctx.quadraticCurveTo(4.5, 20, 6.3, 20)
  ctx.lineTo(17.7, 20)
  ctx.quadraticCurveTo(19.5, 20, 19.5, 18.2)
  ctx.lineTo(19.5, 13.5)
  ctx.stroke()
  ctx.restore()
}

const X_LINK_RE = /(https?:\/\/[^\s]+|[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/[^\s]*)?|@[a-zA-Z0-9_]+|#[a-zA-Z0-9_]+)/g

function drawRichXLine(ctx, line, startX, baselineY, textColor, linkColor) {
  if (!line) return
  let cursorX = startX
  let lastIndex = 0
  X_LINK_RE.lastIndex = 0
  let match = X_LINK_RE.exec(line)
  while (match) {
    if (match.index > lastIndex) {
      const normal = line.slice(lastIndex, match.index)
      ctx.fillStyle = textColor
      ctx.fillText(normal, cursorX, baselineY)
      cursorX += ctx.measureText(normal).width
    }
    const token = match[0]
    ctx.fillStyle = linkColor
    ctx.fillText(token, cursorX, baselineY)
    cursorX += ctx.measureText(token).width
    lastIndex = match.index + token.length
    match = X_LINK_RE.exec(line)
  }
  if (lastIndex < line.length) {
    ctx.fillStyle = textColor
    ctx.fillText(line.slice(lastIndex), cursorX, baselineY)
  }
}

function drawXChat(canvas, chat, images = new Map(), exportWidth = 1080) {
  const theme = themeFor('x', chat.dark)
  const messages = Array.isArray(chat.messages) ? chat.messages : []
  const ctx = canvas.getContext('2d')

  const XW = 860
  const PAD_L = 24
  const PAD_R = 28
  const AVATAR_R = 28
  const CONTENT_X = PAD_L + AVATAR_R * 2 + 16
  const CONTENT_W = XW - CONTENT_X - PAD_R
  const FONT_X_NAME = '700 22px "Inter", "Segoe UI", system-ui, sans-serif'
  const FONT_X_META = '400 21px "Inter", "Segoe UI", system-ui, sans-serif'
  const FONT_X_BODY = '400 22px "Inter", "Segoe UI", system-ui, sans-serif'
  const FONT_X_COUNT = '400 18px "Inter", "Segoe UI", system-ui, sans-serif'
  const X_LINE_H = 31
  const HEADER_ROW_H = 32
  const ACTION_ROW_H = 38
  const POST_PAD_TOP = 18
  const POST_PAD_BOTTOM = 16

  const defaultStats = [
    { replies: '15', reposts: '4', likes: '879' },
    { replies: '34', reposts: '52', likes: '3.4K' },
    { replies: '', reposts: '675', likes: '6.9K' },
    { replies: '12', reposts: '9', likes: '240' },
    { replies: '7', reposts: '3', likes: '118' },
  ]

  const items = messages.map((message, index) => {
    const isMe = message.side === 'me'
    const profile = isMe ? chat.meProfile : chat.contact
    const authorName = profile?.name?.trim() || (isMe ? 'You' : 'Contact')
    const rawHandle = profile?.handle?.trim() || xAutoHandle(authorName)
    const handle = rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`
    const avatarSrc = profile?.avatar || ''
    const verified = profile?.verified !== false
    const threaded = index > 0 && Boolean(message.threaded)

    ctx.font = FONT_X_BODY
    const textLines = message.text ? wrapText(ctx, message.text, CONTENT_W) : []
    const textHeight = textLines.length * X_LINE_H

    let imageWidth = 0
    let imageHeight = 0
    if (message.image) {
      const maxImageW = CONTENT_W
      const maxImageH = 420
      const img = images.get(message.image)
      if (img && img.width && img.height) {
        const fit = Math.min(maxImageW / img.width, maxImageH / img.height)
        imageWidth = Math.max(200, Math.round(img.width * fit))
        imageHeight = Math.max(140, Math.round(img.height * fit))
      } else {
        imageWidth = maxImageW
        imageHeight = Math.round(maxImageW * 0.62)
      }
    }

    const imageBlock = message.image ? imageHeight + 14 : 0
    const bodyGap = textLines.length ? 6 : 0
    const statsFallback = defaultStats[index % defaultStats.length]
    const replies = message.replies !== undefined ? String(message.replies) : statsFallback.replies
    const reposts = message.reposts !== undefined ? String(message.reposts) : statsFallback.reposts
    const likes = message.likes !== undefined ? String(message.likes) : statsFallback.likes

    const contentHeight = HEADER_ROW_H + bodyGap + textHeight + imageBlock + 10 + ACTION_ROW_H
    const postHeight = POST_PAD_TOP + Math.max(AVATAR_R * 2 + 10, contentHeight) + POST_PAD_BOTTOM

    return {
      message,
      authorName,
      handle,
      avatarSrc,
      verified,
      threaded,
      textLines,
      imageWidth,
      imageHeight,
      replies,
      reposts,
      likes,
      postHeight,
    }
  })

  const TOP_MARGIN = 10
  const BOTTOM_MARGIN = 12
  const totalHeight = Math.max(
    320,
    TOP_MARGIN + items.reduce((sum, item) => sum + item.postHeight, 0) + BOTTOM_MARGIN
  )

  const scale = Math.max(1, Number(exportWidth) || 1080) / XW
  canvas.width = Math.round(XW * scale)
  canvas.height = Math.round(totalHeight * scale)

  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.clearRect(0, 0, XW, totalHeight)
  ctx.fillStyle = theme.bodyBg
  ctx.fillRect(0, 0, XW, totalHeight)

  let cursorY = TOP_MARGIN
  const avatarX = PAD_L + AVATAR_R

  items.forEach((item, index) => {
    const postTop = cursorY
    const avatarY = postTop + POST_PAD_TOP + AVATAR_R
    const nextItem = items[index + 1]
    const connectsNext = Boolean(nextItem && nextItem.threaded)

    // Vertical thread connector line down to next post's avatar
    if (connectsNext) {
      const nextAvatarY = postTop + item.postHeight + POST_PAD_TOP + AVATAR_R
      ctx.save()
      ctx.strokeStyle = theme.threadLine
      ctx.lineWidth = 2.6
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(avatarX, avatarY + AVATAR_R + 6)
      ctx.lineTo(avatarX, nextAvatarY - AVATAR_R - 6)
      ctx.stroke()
      ctx.restore()
    }

    // Author avatar
    const avatarImg = item.avatarSrc ? images.get(item.avatarSrc) : null
    drawAvatar(ctx, avatarImg, item.authorName, avatarX, avatarY, AVATAR_R, xAvatarColor(item.authorName))

    // Header row: Name + Verified badge + @handle · Date + right menu dots
    const headerBaseline = postTop + POST_PAD_TOP + 22
    const dotsRightX = XW - PAD_R
    ctx.fillStyle = theme.dotsColor
    for (let d = 0; d < 3; d += 1) {
      ctx.beginPath()
      ctx.arc(dotsRightX - 18 + d * 7, headerBaseline - 7, 2.1, 0, Math.PI * 2)
      ctx.fill()
    }

    const maxHeaderX = dotsRightX - 36
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.font = FONT_X_NAME
    ctx.fillStyle = theme.nameColor
    const nameText = fitText(ctx, item.authorName, maxHeaderX - CONTENT_X - 80)
    ctx.fillText(nameText, CONTENT_X, headerBaseline)
    let headerX = CONTENT_X + ctx.measureText(nameText).width

    if (item.verified) {
      drawXVerifiedBadge(ctx, headerX + 16, headerBaseline - 7, 20, theme.verifiedBlue)
      headerX += 30
    } else {
      headerX += 8
    }

    const datePart = item.message.time ? ` · ${item.message.time}` : ''
    const metaLabel = `${item.handle}${datePart}`
    ctx.font = FONT_X_META
    ctx.fillStyle = theme.metaColor
    const remainingMetaW = Math.max(0, maxHeaderX - headerX - 4)
    if (remainingMetaW > 20) {
      ctx.fillText(fitText(ctx, metaLabel, remainingMetaW), headerX + 4, headerBaseline)
    }

    // Body text with blue links / @mentions / #hashtags
    let bodyY = postTop + POST_PAD_TOP + HEADER_ROW_H + (item.textLines.length ? 6 : 0)
    if (item.textLines.length) {
      ctx.font = FONT_X_BODY
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'
      for (const line of item.textLines) {
        drawRichXLine(ctx, line, CONTENT_X, bodyY + 22, theme.textColor, theme.linkColor)
        bodyY += X_LINE_H
      }
    }

    // Optional attached photo (full uncropped aspect ratio, rounded 16px)
    if (item.message.image) {
      bodyY += 12
      drawCover(ctx, images.get(item.message.image), CONTENT_X, bodyY, item.imageWidth, item.imageHeight, 16, theme.divider)
      ctx.save()
      roundedRectPath(ctx, CONTENT_X, bodyY, item.imageWidth, item.imageHeight, 16)
      ctx.strokeStyle = theme.imageBorder
      ctx.lineWidth = 1.2
      ctx.stroke()
      ctx.restore()
      bodyY += item.imageHeight + 2
    }

    // Bottom engagement action bar
    const actionY = bodyY + 26
    const iconSize = 22
    ctx.font = FONT_X_COUNT
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'

    // 1. Reply
    const replyX = CONTENT_X + 11
    drawXReplyIcon(ctx, replyX, actionY, iconSize, theme.metaColor)
    if (item.replies) {
      ctx.fillStyle = theme.metaColor
      ctx.fillText(item.replies, replyX + 17, actionY + 1)
    }

    // 2. Repost
    const repostX = CONTENT_X + 208
    drawXRepostIcon(ctx, repostX, actionY, iconSize + 1, theme.metaColor)
    if (item.reposts) {
      ctx.fillStyle = theme.metaColor
      ctx.fillText(item.reposts, repostX + 18, actionY + 1)
    }

    // 3. Like
    const likeX = CONTENT_X + 412
    drawXHeartIcon(ctx, likeX, actionY, iconSize, theme.metaColor)
    if (item.likes) {
      ctx.fillStyle = theme.metaColor
      ctx.fillText(item.likes, likeX + 17, actionY + 1)
    }

    // 4. Grok / slash-circle
    drawXGrokIcon(ctx, CONTENT_X + 616, actionY, iconSize, theme.metaColor)

    // 5. Bookmark
    drawXBookmarkIcon(ctx, CONTENT_X + 668, actionY, iconSize, theme.metaColor)

    // 6. Share
    drawXShareIcon(ctx, CONTENT_X + 716, actionY, iconSize, theme.metaColor)

    cursorY += item.postHeight

    // Horizontal divider between non-threaded posts
    if (nextItem && !connectsNext) {
      ctx.fillStyle = theme.divider
      ctx.fillRect(0, cursorY - 1, XW, 1.4)
    }
  })

  return { width: Math.round(XW * scale), height: Math.round(totalHeight * scale) }
}

export function drawChat(canvas, chat, images = new Map(), exportWidth = 1080) {
  if (chat.style === 'x') {
    return drawXChat(canvas, chat, images, exportWidth)
  }
  const theme = themeFor(chat.style, chat.dark)
  const messages = Array.isArray(chat.messages) ? chat.messages : []
  const ctx = canvas.getContext('2d')
  ctx.font = FONT_TEXT
  const laidOut = layoutMessages(ctx, messages, images)
  const totalMessages = laidOut.reduce((sum, item) => sum + item.bubbleHeight + BUBBLE_GAP, 0)
  const hasDate = Boolean(chat.dateLabel)
  const dateBlock = hasDate ? DATE_H + DATE_GAP : 0
  const blockHeight = PAD_TOP + dateBlock + Math.max(0, totalMessages - BUBBLE_GAP) + PAD_BOTTOM
  const height = Math.max(MIN_H, STATUS_H + HEADER_H + INPUT_H + blockHeight)

  const scale = Math.max(1, Number(exportWidth) || 1080) / W
  canvas.width = Math.round(W * scale)
  canvas.height = Math.round(height * scale)

  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.clearRect(0, 0, W, height)
  ctx.fillStyle = theme.bodyBg
  ctx.fillRect(0, 0, W, height)
  if (theme.doodle) drawDoodle(ctx, STATUS_H + HEADER_H, height, theme.doodle)

  drawHeader(ctx, chat, theme, images)

  const bodyTop = STATUS_H + HEADER_H
  const bodyBottom = height - INPUT_H
  const available = bodyBottom - bodyTop
  const offset = Math.max(10, available - blockHeight)
  let cursorY = bodyTop + offset + PAD_TOP

  if (hasDate) {
    ctx.font = FONT_SMALL
    const label = String(chat.dateLabel)
    const width = ctx.measureText(label).width + 34
    ctx.save()
    ctx.shadowColor = 'rgba(0, 0, 0, 0.06)'
    ctx.shadowBlur = 3
    ctx.shadowOffsetY = 1
    fillRoundRect(ctx, (W - width) / 2, cursorY, width, DATE_H, 18, theme.dividerBg)
    ctx.restore()
    ctx.fillStyle = theme.dividerText
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, W / 2, cursorY + DATE_H / 2 + 1)
    cursorY += DATE_H + DATE_GAP
  }

  for (const item of laidOut) {
    const x = item.message.side === 'me' ? W - SIDE - item.bubbleWidth : SIDE
    drawBubble(ctx, item, theme, images, x, cursorY)
    cursorY += item.bubbleHeight + BUBBLE_GAP
  }

  drawInputBar(ctx, theme, chat.style, height)

  return { width: Math.round(W * scale), height: Math.round(height * scale) }
}
