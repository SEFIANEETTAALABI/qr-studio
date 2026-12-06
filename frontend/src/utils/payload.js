export const INITIAL_FORM = {
  content: '',
  email: '',
  subject: '',
  message: '',
  ssid: '',
  password: '',
  security: 'WPA',
}

export const INITIAL_OPTIONS = {
  size: 400,
  foregroundColor: '#000000',
  backgroundColor: '#FFFFFF',
  errorCorrection: 'M',
  margin: 2,
}

/** Construit le corps JSON attendu par POST /api/qr/generate. */
export function buildPayload(type, form, options) {
  const base = {
    type,
    size: Number(options.size),
    foregroundColor: options.foregroundColor,
    backgroundColor: options.backgroundColor,
    errorCorrection: options.errorCorrection,
    margin: Number(options.margin),
  }

  switch (type) {
    case 'TEXT':
      return { ...base, content: form.content }
    case 'URL':
    case 'PHONE':
      return { ...base, content: form.content.trim() }
    case 'EMAIL':
      return {
        ...base,
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      }
    case 'WIFI':
      return {
        ...base,
        ssid: form.ssid,
        password: form.security === 'NONE' ? '' : form.password,
        security: form.security,
      }
    default:
      return base
  }
}
