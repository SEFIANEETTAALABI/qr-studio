import { QrCode } from 'lucide-react'

export default function Header({ apiOnline }) {
  const status =
    apiOnline === null
      ? { label: 'Connexion à l\u2019API…', cls: 'pending' }
      : apiOnline
        ? { label: 'API en ligne', cls: 'online' }
        : { label: 'API hors ligne', cls: 'offline' }

  return (
    <header className="header">
      <div className="brand">
        <span className="brand-icon">
          <QrCode size={22} />
        </span>
        <div>
          <h1>QR Studio</h1>
          <p>Générez et personnalisez vos QR Codes</p>
        </div>
      </div>
      <span className={`api-status ${status.cls}`} role="status">
        <span className="dot" />
        {status.label}
      </span>
    </header>
  )
}
