import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import Field from './Field.jsx'
import { LIMITS } from '../utils/validation.js'

export default function QRForm({ type, form, onChange, errors }) {
  const [showPassword, setShowPassword] = useState(false)
  const set = (field) => (e) => onChange(field, e.target.value)

  switch (type) {
    case 'TEXT':
      return (
        <Field
          id="content"
          label="Texte"
          error={errors.content}
          hint={`${form.content.length} / ${LIMITS.content} caractères`}
        >
          <textarea
            id="content"
            rows={5}
            maxLength={LIMITS.content}
            placeholder="Bienvenue dans QR Studio !"
            value={form.content}
            onChange={set('content')}
          />
        </Field>
      )

    case 'URL':
      return (
        <Field id="content" label="Adresse web" error={errors.content} hint="Doit commencer par http:// ou https://">
          <input
            id="content"
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            placeholder="https://www.google.com"
            value={form.content}
            onChange={set('content')}
          />
        </Field>
      )

    case 'EMAIL':
      return (
        <>
          <Field id="email" label="Adresse email" error={errors.email}>
            <input
              id="email"
              type="email"
              autoComplete="off"
              placeholder="contact@example.com"
              value={form.email}
              onChange={set('email')}
            />
          </Field>
          <Field id="subject" label="Sujet (facultatif)" error={errors.subject}>
            <input
              id="subject"
              type="text"
              maxLength={LIMITS.subject}
              placeholder="Bonjour"
              value={form.subject}
              onChange={set('subject')}
            />
          </Field>
          <Field id="message" label="Message (facultatif)" error={errors.message}>
            <textarea
              id="message"
              rows={3}
              maxLength={LIMITS.message}
              placeholder="Votre message…"
              value={form.message}
              onChange={set('message')}
            />
          </Field>
        </>
      )

    case 'PHONE':
      return (
        <Field id="content" label="Numéro de téléphone" error={errors.content} hint="Format international conseillé">
          <input
            id="content"
            type="tel"
            inputMode="tel"
            autoComplete="off"
            placeholder="+212600000000"
            value={form.content}
            onChange={set('content')}
          />
        </Field>
      )

    case 'WIFI':
      return (
        <>
          <Field id="ssid" label="Nom du réseau (SSID)" error={errors.ssid}>
            <input
              id="ssid"
              type="text"
              maxLength={LIMITS.ssid}
              autoComplete="off"
              placeholder="MonWifi"
              value={form.ssid}
              onChange={set('ssid')}
            />
          </Field>
          <Field id="security" label="Sécurité">
            <select id="security" value={form.security} onChange={set('security')}>
              <option value="WPA">WPA / WPA2 / WPA3</option>
              <option value="WEP">WEP</option>
              <option value="NONE">Aucune (réseau ouvert)</option>
            </select>
          </Field>
          {form.security !== 'NONE' && (
            <Field id="password" label="Mot de passe" error={errors.password}>
              <div className="input-with-action">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  maxLength={LIMITS.password}
                  autoComplete="off"
                  value={form.password}
                  onChange={set('password')}
                />
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </Field>
          )}
        </>
      )

    default:
      return null
  }
}
