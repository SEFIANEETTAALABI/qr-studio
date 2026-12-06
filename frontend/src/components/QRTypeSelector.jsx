import { Type, Link2, Mail, Phone, Wifi } from 'lucide-react'

const TYPES = [
  { id: 'TEXT', label: 'Texte', Icon: Type },
  { id: 'URL', label: 'URL', Icon: Link2 },
  { id: 'EMAIL', label: 'Email', Icon: Mail },
  { id: 'PHONE', label: 'Téléphone', Icon: Phone },
  { id: 'WIFI', label: 'Wi-Fi', Icon: Wifi },
]

export default function QRTypeSelector({ value, onChange }) {
  return (
    <div className="type-grid" role="radiogroup" aria-label="Type de QR Code">
      {TYPES.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={value === id}
          className={`type-btn ${value === id ? 'active' : ''}`}
          onClick={() => onChange(id)}
        >
          <Icon size={20} />
          <span>{label}</span>
        </button>
      ))}
    </div>
  )
}
