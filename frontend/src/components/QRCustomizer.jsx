import { AlertTriangle } from 'lucide-react'
import Field from './Field.jsx'
import { HEX_RE, LIMITS, MIN_CONTRAST, contrastRatio } from '../utils/validation.js'

const EC_LEVELS = [
  { id: 'L', label: 'L – Faible (≈ 7 %)' },
  { id: 'M', label: 'M – Moyen (≈ 15 %)' },
  { id: 'Q', label: 'Q – Élevé (≈ 25 %)' },
  { id: 'H', label: 'H – Maximal (≈ 30 %)' },
]

function ColorField({ id, label, value, onChange, error }) {
  return (
    <Field id={id} label={label} error={error}>
      <div className="color-row">
        <input
          type="color"
          aria-label={`${label} (sélecteur)`}
          value={HEX_RE.test(value) ? value : '#000000'}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
        />
        <input
          id={id}
          type="text"
          maxLength={7}
          spellCheck={false}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </Field>
  )
}

export default function QRCustomizer({ options, onChange, errors }) {
  const ratio = contrastRatio(options.foregroundColor, options.backgroundColor)
  const lowContrast = ratio !== null && ratio < MIN_CONTRAST

  return (
    <>
      <div className="grid-2">
        <ColorField
          id="fg"
          label="Couleur des modules"
          value={options.foregroundColor}
          onChange={(v) => onChange('foregroundColor', v)}
          error={errors.foregroundColor}
        />
        <ColorField
          id="bg"
          label="Couleur de fond"
          value={options.backgroundColor}
          onChange={(v) => onChange('backgroundColor', v)}
          error={errors.backgroundColor}
        />
      </div>

      {(lowContrast || errors.contrast) && (
        <p className="warning" role="alert">
          <AlertTriangle size={16} />
          Contraste insuffisant (ratio {ratio ? ratio.toFixed(1) : '?'} / minimum {MIN_CONTRAST}) : le QR Code
          risque d&rsquo;être illisible.
        </p>
      )}

      <Field id="size" label={`Taille : ${options.size} px`} error={errors.size}>
        <input
          id="size"
          type="range"
          min={LIMITS.sizeMin}
          max={LIMITS.sizeMax}
          step={10}
          value={options.size}
          onChange={(e) => onChange('size', e.target.value)}
        />
      </Field>

      <Field id="margin" label={`Marge : ${options.margin}`} error={errors.margin}>
        <input
          id="margin"
          type="range"
          min={LIMITS.marginMin}
          max={LIMITS.marginMax}
          step={1}
          value={options.margin}
          onChange={(e) => onChange('margin', e.target.value)}
        />
      </Field>

      <Field
        id="ec"
        label="Correction d'erreurs"
        hint="Plus le niveau est élevé, plus le QR Code résiste aux dégâts, mais plus il est dense."
      >
        <select id="ec" value={options.errorCorrection} onChange={(e) => onChange('errorCorrection', e.target.value)}>
          {EC_LEVELS.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
      </Field>
    </>
  )
}
