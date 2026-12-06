export default function Field({ id, label, error, hint, children }) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? (
        <small className="error" role="alert">
          {error}
        </small>
      ) : (
        hint && <small className="hint">{hint}</small>
      )}
    </div>
  )
}
