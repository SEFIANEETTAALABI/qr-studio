import { AlertCircle, Download, Loader2, QrCode, RefreshCw, RotateCcw } from 'lucide-react'

export default function QRPreview({ result, loading, error, stale, type, onRegenerate, onReset }) {
  const filename = `qr-studio-${type.toLowerCase()}.png`

  return (
    <section className="card preview-card" aria-live="polite">
      <h2>Aperçu</h2>

      <div className="preview-box">
        {result && <img src={result.url} alt="QR Code généré" className={loading ? 'dim' : ''} />}

        {!result && !loading && (
          <div className="placeholder">
            <QrCode size={56} strokeWidth={1.2} />
            <p>Votre QR Code apparaîtra ici.</p>
          </div>
        )}

        {loading && (
          <div className="overlay">
            <Loader2 size={32} className="spin" />
            <span>Génération…</span>
          </div>
        )}
      </div>

      {error && (
        <p className="alert" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </p>
      )}

      {result && stale && !loading && (
        <p className="warning">
          <RefreshCw size={16} />
          Les paramètres ont changé : régénérez le QR Code pour mettre à jour l&rsquo;image.
        </p>
      )}

      <div className="actions">
        {result ? (
          <a className="btn btn-primary" href={result.url} download={filename}>
            <Download size={18} />
            Télécharger PNG
          </a>
        ) : (
          <button type="button" className="btn btn-primary" disabled>
            <Download size={18} />
            Télécharger PNG
          </button>
        )}
        <button type="button" className="btn btn-ghost" onClick={onRegenerate} disabled={loading}>
          <RefreshCw size={18} />
          Régénérer
        </button>
        <button type="button" className="btn btn-ghost" onClick={onReset} disabled={loading}>
          <RotateCcw size={18} />
          Réinitialiser
        </button>
      </div>
    </section>
  )
}
