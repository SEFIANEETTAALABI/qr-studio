import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'
import Header from './components/Header.jsx'
import QRTypeSelector from './components/QRTypeSelector.jsx'
import QRForm from './components/QRForm.jsx'
import QRCustomizer from './components/QRCustomizer.jsx'
import QRPreview from './components/QRPreview.jsx'
import { checkHealth, generateQr } from './services/qrService.js'
import { validateContent, validateOptions } from './utils/validation.js'
import { INITIAL_FORM, INITIAL_OPTIONS, buildPayload } from './utils/payload.js'

export default function App() {
  const [type, setType] = useState('URL')
  const [form, setForm] = useState(INITIAL_FORM)
  const [options, setOptions] = useState(INITIAL_OPTIONS)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')
  const [result, setResult] = useState(null) // { url, key }
  const [apiOnline, setApiOnline] = useState(null)

  const objectUrl = useRef(null)
  const previewRef = useRef(null)

  useEffect(() => {
    checkHealth().then(setApiOnline)
    return () => {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    }
  }, [])

  const currentKey = useMemo(() => JSON.stringify(buildPayload(type, form, options)), [type, form, options])
  const stale = result !== null && result.key !== currentKey

  const updateForm = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => ({ ...e, [field]: undefined }))
  }

  const updateOptions = (field, value) => {
    setOptions((o) => ({ ...o, [field]: value }))
    setErrors((e) => ({ ...e, [field]: undefined, contrast: undefined }))
  }

  const changeType = (next) => {
    setType(next)
    setErrors({})
    setApiError('')
  }

  const clearImage = useCallback(() => {
    if (objectUrl.current) {
      URL.revokeObjectURL(objectUrl.current)
      objectUrl.current = null
    }
    setResult(null)
  }, [])

  const generate = async () => {
    const found = { ...validateContent(type, form), ...validateOptions(options) }
    setErrors(found)
    if (Object.values(found).some(Boolean)) return

    const payload = buildPayload(type, form, options)
    setLoading(true)
    setApiError('')
    try {
      const blob = await generateQr(payload)
      const url = URL.createObjectURL(blob)
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
      objectUrl.current = url
      setResult({ url, key: JSON.stringify(payload) })
      setApiOnline(true)
      if (window.innerWidth < 900) previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch (err) {
      setApiError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    generate()
  }

  const reset = () => {
    setForm(INITIAL_FORM)
    setOptions(INITIAL_OPTIONS)
    setErrors({})
    setApiError('')
    clearImage()
  }

  return (
    <div className="app">
      <Header apiOnline={apiOnline} />

      <main className="layout">
        <form className="panel-stack" onSubmit={handleSubmit} noValidate>
          <section className="card">
            <h2>
              <span className="step">1</span>Type de QR Code
            </h2>
            <QRTypeSelector value={type} onChange={changeType} />
          </section>

          <section className="card">
            <h2>
              <span className="step">2</span>Informations
            </h2>
            <QRForm type={type} form={form} onChange={updateForm} errors={errors} />
          </section>

          <section className="card">
            <h2>
              <span className="step">3</span>Personnalisation
            </h2>
            <QRCustomizer options={options} onChange={updateOptions} errors={errors} />
          </section>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            <Sparkles size={18} />
            {loading ? 'Génération…' : 'Générer le QR Code'}
          </button>
        </form>

        <aside className="preview-col" ref={previewRef}>
          <QRPreview
            result={result}
            loading={loading}
            error={apiError}
            stale={stale}
            type={type}
            onRegenerate={generate}
            onReset={reset}
          />
        </aside>
      </main>

      <footer className="footer">QR Studio · aucune donnée n&rsquo;est conservée sur le serveur</footer>
    </div>
  )
}
