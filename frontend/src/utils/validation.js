// Les règles reprennent celles du backend (QrService / QrRequest).

export const LIMITS = {
  content: 2000,
  subject: 200,
  message: 1000,
  ssid: 32,
  password: 63,
  sizeMin: 100,
  sizeMax: 1000,
  marginMin: 0,
  marginMax: 10,
}

export const MIN_CONTRAST = 3

export const HEX_RE = /^#[0-9A-Fa-f]{6}$/
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
const PHONE_RE = /^\+?[0-9]{6,15}$/

function channel(value) {
  const c = value / 255
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16)
  const r = channel((n >> 16) & 0xff)
  const g = channel((n >> 8) & 0xff)
  const b = channel(n & 0xff)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Ratio de contraste (WCAG) entre deux couleurs #RRGGBB, ou null si l'une est invalide. */
export function contrastRatio(hex1, hex2) {
  if (!HEX_RE.test(hex1) || !HEX_RE.test(hex2)) return null
  const l1 = luminance(hex1)
  const l2 = luminance(hex2)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

function isHttpUrl(value) {
  try {
    const url = new URL(value.trim())
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname.length > 0
  } catch {
    return false
  }
}

/** Valide les champs d'informations selon le type. Retourne { champ: message }. */
export function validateContent(type, form) {
  const errors = {}

  switch (type) {
    case 'TEXT':
      if (!form.content.trim()) errors.content = 'Le texte est obligatoire.'
      else if (form.content.length > LIMITS.content)
        errors.content = `Maximum ${LIMITS.content} caractères.`
      break

    case 'URL':
      if (!form.content.trim()) errors.content = "L'URL est obligatoire."
      else if (!isHttpUrl(form.content))
        errors.content = 'URL invalide : elle doit commencer par http:// ou https://.'
      else if (form.content.length > LIMITS.content)
        errors.content = `Maximum ${LIMITS.content} caractères.`
      break

    case 'EMAIL':
      if (!form.email.trim()) errors.email = "L'adresse email est obligatoire."
      else if (!EMAIL_RE.test(form.email.trim())) errors.email = 'Adresse email invalide.'
      if (form.subject.length > LIMITS.subject)
        errors.subject = `Maximum ${LIMITS.subject} caractères.`
      if (form.message.length > LIMITS.message)
        errors.message = `Maximum ${LIMITS.message} caractères.`
      break

    case 'PHONE': {
      const cleaned = form.content.replace(/[\s\-().]/g, '')
      if (!cleaned) errors.content = 'Le numéro de téléphone est obligatoire.'
      else if (!PHONE_RE.test(cleaned))
        errors.content = 'Numéro invalide (6 à 15 chiffres, « + » autorisé au début).'
      break
    }

    case 'WIFI':
      if (!form.ssid.trim()) errors.ssid = 'Le nom du réseau (SSID) est obligatoire.'
      else if (form.ssid.length > LIMITS.ssid) errors.ssid = `Maximum ${LIMITS.ssid} caractères.`
      if (form.security !== 'NONE') {
        if (!form.password) errors.password = 'Le mot de passe est obligatoire.'
        else if (form.security === 'WPA' && (form.password.length < 8 || form.password.length > 63))
          errors.password = 'Un mot de passe WPA contient entre 8 et 63 caractères.'
        else if (form.password.length > LIMITS.password)
          errors.password = `Maximum ${LIMITS.password} caractères.`
      }
      break

    default:
      break
  }
  return errors
}

/** Valide les options de personnalisation. */
export function validateOptions(options) {
  const errors = {}
  const size = Number(options.size)
  const margin = Number(options.margin)

  if (options.size === '' || !Number.isInteger(size) || size < LIMITS.sizeMin || size > LIMITS.sizeMax)
    errors.size = `La taille doit être comprise entre ${LIMITS.sizeMin} et ${LIMITS.sizeMax} px.`
  if (options.margin === '' || !Number.isInteger(margin) || margin < LIMITS.marginMin || margin > LIMITS.marginMax)
    errors.margin = `La marge doit être comprise entre ${LIMITS.marginMin} et ${LIMITS.marginMax}.`
  if (!HEX_RE.test(options.foregroundColor)) errors.foregroundColor = 'Format attendu : #RRGGBB.'
  if (!HEX_RE.test(options.backgroundColor)) errors.backgroundColor = 'Format attendu : #RRGGBB.'

  if (!errors.foregroundColor && !errors.backgroundColor) {
    const ratio = contrastRatio(options.foregroundColor, options.backgroundColor)
    if (ratio < MIN_CONTRAST)
      errors.contrast = 'Contraste insuffisant : le QR Code risquerait d\u2019être illisible.'
  }
  return errors
}
